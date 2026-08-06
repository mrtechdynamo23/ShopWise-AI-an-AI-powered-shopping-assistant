/**
 * Embeddings Service
 * -------------------
 * Handles embedding generation for catalog items and user queries.
 * 
 * - generateCatalogEmbeddings(): batch-embeds all products (run once, saved to disk)
 * - generateQueryEmbedding(): embeds a user message + profile context for search
 */

import { embed, batchEmbed } from './llm.js';

/**
 * Generate embeddings for all catalog products.
 * Embeds: name + description + tags (concatenated).
 * Results are saved to disk via VectorStore.saveToDisk().
 * 
 * @param {import('../stores/CatalogStore.js').CatalogStore} catalogStore
 * @param {import('../stores/VectorStore.js').VectorStore} vectorStore
 * @returns {Promise<number>} Number of embeddings generated
 */
export async function generateCatalogEmbeddings(catalogStore, vectorStore) {
  const products = catalogStore.getAll();
  console.log(`Generating embeddings for ${products.length} products...`);

  // Build embedding text: name + description + tags
  const items = products.map(product => ({
    id: product.id,
    text: buildProductEmbeddingText(product),
  }));

  // Batch embed with rate limiting
  const embeddings = await batchEmbed(items, 150);

  // Store in VectorStore
  for (const [id, vector] of embeddings) {
    vectorStore.addEmbedding(id, vector);
  }

  // Persist to disk
  vectorStore.saveToDisk();

  return embeddings.size;
}

/**
 * Build the text to embed for a product.
 * Concatenates name, description, and tags for rich semantic content.
 * @param {object} product
 * @returns {string}
 */
export function buildProductEmbeddingText(product) {
  const parts = [
    product.name,
    product.description,
    `Category: ${product.category}`,
    `Tags: ${product.tags.join(', ')}`,
  ];
  return parts.join('. ');
}

/**
 * Generate an embedding for a user query, enriched with profile context.
 * This creates a "contextualized query" that better matches relevant products.
 * 
 * @param {string} userMessage - The raw user message
 * @param {object} [profileContext] - Optional profile context to enrich the query
 * @param {string[]} [profileContext.active_preferences] - Active stated preferences
 * @param {string} [profileContext.segment] - Customer segment
 * @param {string[]} [profileContext.categories_viewed] - Categories browsed this session
 * @returns {Promise<number[]>} Query embedding vector
 */
export async function generateQueryEmbedding(userMessage, profileContext = null) {
  let queryText = userMessage;

  // Enrich with profile context if available
  if (profileContext) {
    const contextParts = [userMessage];

    if (profileContext.active_preferences && profileContext.active_preferences.length > 0) {
      const prefStrings = profileContext.active_preferences.map(
        p => `${p.type}: ${p.value}`
      );
      contextParts.push(`User preferences: ${prefStrings.join(', ')}`);
    }

    if (profileContext.categories_viewed && profileContext.categories_viewed.length > 0) {
      contextParts.push(`Recently browsed: ${profileContext.categories_viewed.join(', ')}`);
    }

    queryText = contextParts.join('. ');
  }

  return await embed(queryText, { task: 'query-embedding' });
}
