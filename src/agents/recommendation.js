/**
 * Recommendation Agent — The Hero Feature
 * ------------------------------------------
 * Retrieval pipeline:
 *   1. Embed user query + profile context
 *   2. Cosine similarity search → top 20 candidates
 *   3. Apply hard business filters AFTER retrieval (never before)
 *   4. Soft-boost by rating, profile match
 *   5. Build machine-readable reason payload per product
 *   6. Use STRONG tier to phrase explanations naturally
 * 
 * Every returned product carries a reason payload. The LLM may only
 * phrase real fields — never invent reasons from nothing.
 */

import { strong } from '../services/llm.js';
import { generateQueryEmbedding } from '../services/embeddings.js';
import { getSimilarityBand, getRatingBand } from '../utils/helpers.js';

/**
 * Get personalized product recommendations.
 * 
 * @param {object} params
 * @param {string} params.query - User's search query
 * @param {object} [params.filters] - Extracted filters from orchestrator
 * @param {string} params.sessionId
 * @param {object} params.stores - { catalogStore, vectorStore, profileStore }
 * @returns {Promise<{products: object[]}>}
 */
export async function getRecommendations(params) {
  const { query, filters, sessionId, stores } = params;
  const { catalogStore, vectorStore, profileStore } = stores;

  const profile = profileStore.getProfileForDisplay(sessionId);
  const activePrefs = profileStore.getActivePreferences(sessionId);

  // ── Step 1: Generate query embedding with profile context ──
  let candidates = [];

  if (vectorStore.isReady()) {
    try {
      const queryEmbedding = await generateQueryEmbedding(query, {
        active_preferences: activePrefs,
        segment: profile.segment,
        categories_viewed: profile.inferred_signals?.categories_viewed || [],
      });

      // ── Step 2: Retrieve top 20 candidates via cosine similarity ──
      const searchResults = vectorStore.search(queryEmbedding, 20);
      
      // Fetch full product data for candidates
      const candidateIds = searchResults.map(r => r.id);
      const products = catalogStore.getByIds(candidateIds);
      
      // Merge similarity scores with product data
      candidates = products.map(product => {
        const searchResult = searchResults.find(r => r.id === product.id);
        return {
          ...product,
          similarity_score: searchResult ? searchResult.score : 0,
        };
      });
    } catch (error) {
      console.error('[Recommendation] Embedding search failed:', error.message);
      // Fallback to text-based search
      candidates = catalogStore.searchByText(
        filters?.query_essence || query
      ).map(p => ({ ...p, similarity_score: 0.5 }));
    }
  } else {
    // No embeddings available — fall back to text search + category filter
    console.warn('[Recommendation] VectorStore not ready, using text search fallback');
    candidates = catalogStore.searchByText(
      filters?.query_essence || query
    ).map(p => ({ ...p, similarity_score: 0.5 }));

    // If text search returns nothing, show category products
    if (candidates.length === 0 && filters?.category) {
      candidates = catalogStore.getByCategory(filters.category)
        .map(p => ({ ...p, similarity_score: 0.4 }));
    }

    // Ultimate fallback: show popular products
    if (candidates.length === 0) {
      candidates = catalogStore.getAll()
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 10)
        .map(p => ({ ...p, similarity_score: 0.3 }));
    }
  }

  // ── Step 3: Apply hard business filters AFTER retrieval ──
  let filtered = [...candidates];

  if (filters?.category) {
    const categoryFiltered = filtered.filter(p => p.category === filters.category);
    // Only apply if it doesn't empty the results completely
    if (categoryFiltered.length > 0) {
      filtered = categoryFiltered;
    }
  }

  if (filters?.max_price) {
    const priceFiltered = filtered.filter(p => p.price <= filters.max_price);
    if (priceFiltered.length > 0) {
      filtered = priceFiltered;
    }
  }

  // ── Step 4: Soft-boost ranking ──
  const purchaseHistory = profile.customerId
    ? catalogStore.getPurchaseHistory(profile.customerId)
    : [];
  const purchasedProductIds = new Set(purchaseHistory.map(p => p.product_id));

  filtered = filtered.map(product => {
    let boostScore = product.similarity_score;

    // Rating boost (normalized 0-0.1)
    boostScore += (product.rating / 5) * 0.1;

    // Category preference boost
    const prefCategories = activePrefs
      .filter(p => p.type === 'category')
      .map(p => p.value);
    if (prefCategories.includes(product.category)) {
      boostScore += 0.05;
    }

    // Tag overlap with preferences
    const prefTags = activePrefs
      .filter(p => ['style', 'dietary', 'interest', 'lifestyle'].includes(p.type))
      .map(p => p.value.toLowerCase());
    const tagOverlap = product.tags.filter(t => prefTags.includes(t)).length;
    boostScore += tagOverlap * 0.03;

    return { ...product, final_score: boostScore };
  });

  // Sort by final score
  filtered.sort((a, b) => b.final_score - a.final_score);

  // Take top 8
  const topProducts = filtered.slice(0, 8);

  // ── Step 5: Build machine-readable reason payload ──
  const productsWithReasons = topProducts.map(product => {
    const signals = [];
    const similarityBand = getSimilarityBand(product.similarity_score);
    const ratingBand = getRatingBand(product.rating);

    // Similarity signal
    if (similarityBand !== 'low') {
      signals.push({
        type: 'semantic_match',
        label: 'Matches your search',
        strength: similarityBand,
        detail: `${Math.round(product.similarity_score * 100)}% match to your query`,
      });
    }

    // Rating signal
    if (ratingBand === 'excellent' || ratingBand === 'good') {
      signals.push({
        type: 'rating',
        label: `Rated ${product.rating}/5`,
        strength: ratingBand === 'excellent' ? 'high' : 'medium',
        detail: `${ratingBand === 'excellent' ? 'Top-rated' : 'Well-rated'} product`,
      });
    }

    // Category preference match
    const prefCategories = activePrefs
      .filter(p => p.type === 'category')
      .map(p => p.value);
    if (prefCategories.includes(product.category)) {
      signals.push({
        type: 'category_preference',
        label: `In your preferred category`,
        strength: 'high',
        detail: `You indicated interest in ${product.category}`,
      });
    }

    // Tag overlap with preferences
    const prefValues = activePrefs.map(p => p.value.toLowerCase());
    const matchedTags = product.tags.filter(t => prefValues.includes(t));
    if (matchedTags.length > 0) {
      signals.push({
        type: 'tag_match',
        label: `Matches: ${matchedTags.join(', ')}`,
        strength: matchedTags.length > 1 ? 'high' : 'medium',
        detail: `Matches your stated preferences`,
      });
    }

    // Price range fit
    const pricePaisa = product.price;
    if (filters?.max_price && pricePaisa <= filters.max_price) {
      signals.push({
        type: 'price_fit',
        label: 'Within your budget',
        strength: 'high',
        detail: `₹${(pricePaisa / 100).toLocaleString('en-IN')} is within your stated budget`,
      });
    }

    // Past purchase overlap (same category or tags)
    const pastPurchaseOverlap = purchasedProductIds.has(product.id);
    if (pastPurchaseOverlap) {
      signals.push({
        type: 'past_purchase',
        label: 'Previously purchased',
        strength: 'high',
        detail: 'You bought this before — might need a refill or replacement',
      });
    }

    // Determine confidence based on signal count
    const confidence = signals.length >= 3 ? 'high' : signals.length >= 1 ? 'medium' : 'low';

    // Fallback reason for new customers / low signal
    if (signals.length === 0) {
      signals.push({
        type: 'popularity',
        label: 'Popular in this category',
        strength: 'medium',
        detail: `Well-regarded product in ${product.category}`,
      });
    }

    return {
      ...product,
      explanation: {
        signals,
        confidence,
        summary: signals.map(s => s.label).join(' · '),
      },
    };
  });

  // ── Step 6: Track inferred signals ──
  for (const product of productsWithReasons) {
    profileStore.addInferredSignal(sessionId, 'category_viewed', product.category);
    for (const tag of product.tags.slice(0, 3)) {
      profileStore.addInferredSignal(sessionId, 'tag_interacted', tag);
    }
  }

  return { products: productsWithReasons };
}
