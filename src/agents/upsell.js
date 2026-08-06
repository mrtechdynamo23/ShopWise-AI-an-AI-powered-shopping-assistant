/**
 * Upsell / Cross-Sell Agent
 * ---------------------------
 * MVP logic: precomputed co-occurrence counts from mock purchase history.
 * For each product in cart, suggest top 2 items most frequently bought alongside.
 * 
 * Safeguards:
 *   - Hard cap: max 2 suggestions per interaction
 *   - Minimum co-occurrence threshold before showing a bundle
 *   - No re-showing declined bundles within the session
 *   - Rationale stays factual ("often bought with this"), never urgency/pressure
 * 
 * Uses STRONG tier for rationale phrasing.
 */

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { strong } from '../services/llm.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load co-occurrence data
const coOccurrenceData = JSON.parse(
  readFileSync(join(__dirname, '..', 'data', 'co-occurrences.json'), 'utf-8')
);
const coOccurrences = coOccurrenceData.co_occurrences;

/** Minimum co-occurrence count before suggesting a bundle */
const MIN_CO_OCCURRENCE = 3;

/** Maximum suggestions per interaction */
const MAX_SUGGESTIONS = 2;

/**
 * Get cross-sell suggestions based on current cart contents.
 * 
 * @param {object} params
 * @param {string} params.sessionId
 * @param {object} params.stores - { catalogStore, profileStore }
 * @returns {Promise<object[]>} Array of upsell suggestion objects
 */
export async function getSuggestions(params) {
  const { sessionId, stores } = params;
  const { catalogStore, profileStore } = stores;

  const cart = profileStore.getCart(sessionId);
  if (cart.length === 0) return [];

  const cartProductIds = new Set(cart.map(item => item.product.id));
  const suggestions = [];

  // Collect all candidate suggestions from co-occurrence table
  for (const cartItem of cart) {
    const productId = cartItem.product.id;
    const coItems = coOccurrences[productId] || [];

    for (const coItem of coItems) {
      // Skip if below threshold
      if (coItem.count < MIN_CO_OCCURRENCE) continue;

      // Skip if already in cart
      if (cartProductIds.has(coItem.product_id)) continue;

      // Skip if already suggested and declined this session
      const bundleKey = `${productId}+${coItem.product_id}`;
      if (profileStore.isBundleDeclined(sessionId, bundleKey)) continue;

      // Skip if this product is already in suggestions
      if (suggestions.find(s => s.product_id === coItem.product_id)) continue;

      suggestions.push({
        product_id: coItem.product_id,
        source_product_id: productId,
        source_product_name: cartItem.product.name,
        co_occurrence_count: coItem.count,
        base_reason: coItem.reason,
        bundle_key: bundleKey,
      });
    }
  }

  // Sort by co-occurrence count (most frequently bought together first)
  suggestions.sort((a, b) => b.co_occurrence_count - a.co_occurrence_count);

  // Take top N suggestions (hard cap)
  const topSuggestions = suggestions.slice(0, MAX_SUGGESTIONS);

  // Fetch full product data and generate rationale
  const enrichedSuggestions = [];
  for (const suggestion of topSuggestions) {
    const product = catalogStore.getById(suggestion.product_id);
    if (!product) continue;

    // Generate factual rationale text
    let rationale;
    try {
      rationale = await generateRationale(suggestion, product);
    } catch {
      // Fallback to base reason
      rationale = suggestion.base_reason;
    }

    enrichedSuggestions.push({
      product,
      source_product_name: suggestion.source_product_name,
      rationale,
      bundle_key: suggestion.bundle_key,
      co_occurrence_count: suggestion.co_occurrence_count,
    });
  }

  return enrichedSuggestions;
}

/**
 * Generate a natural, factual rationale for an upsell suggestion.
 * Uses STRONG tier. Never uses urgency/pressure language.
 * 
 * @param {object} suggestion - Raw suggestion data
 * @param {object} product - Full product object
 * @returns {Promise<string>} Rationale text
 */
async function generateRationale(suggestion, product) {
  const prompt = `Write a brief, factual rationale (1 sentence, max 20 words) for suggesting "${product.name}" as a complement to "${suggestion.source_product_name}".

Facts to use:
- These products are ${suggestion.base_reason}
- ${suggestion.co_occurrence_count} other customers bought them together

Rules:
- Be factual and helpful, never use urgency or pressure language
- No "hurry", "limited time", "don't miss out", "act now"
- Just explain why these items complement each other
- Keep it warm and conversational`;

  const result = await strong(prompt, {
    task: 'upsell-rationale',
    maxTokens: 100,
    temperature: 0.5,
  });

  return result.trim();
}

/**
 * Record that a customer declined a bundle suggestion.
 * @param {string} sessionId
 * @param {string} bundleKey
 * @param {object} stores
 */
export function declineBundle(sessionId, bundleKey, stores) {
  stores.profileStore.declineBundle(sessionId, bundleKey);
}
