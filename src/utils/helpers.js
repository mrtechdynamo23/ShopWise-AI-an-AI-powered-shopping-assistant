/**
 * Utility Helpers
 * ---------------
 * Shared utility functions used across the application.
 */

/**
 * Format price from paisa (integer) to display string in INR.
 * Example: 199900 → "₹1,999.00"
 * @param {number} paisa - Price in paisa (smallest currency unit)
 * @returns {string} Formatted price string
 */
export function formatPrice(paisa) {
  const rupees = paisa / 100;
  return `₹${rupees.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Calculate cosine similarity between two vectors.
 * @param {number[]} vecA
 * @param {number[]} vecB
 * @returns {number} Similarity score (-1 to 1)
 */
export function cosineSimilarity(vecA, vecB) {
  if (vecA.length !== vecB.length) {
    throw new Error(`Vector dimension mismatch: ${vecA.length} vs ${vecB.length}`);
  }

  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    magnitudeA += vecA[i] * vecA[i];
    magnitudeB += vecB[i] * vecB[i];
  }

  magnitudeA = Math.sqrt(magnitudeA);
  magnitudeB = Math.sqrt(magnitudeB);

  if (magnitudeA === 0 || magnitudeB === 0) return 0;
  return dotProduct / (magnitudeA * magnitudeB);
}

/**
 * Validate that a product object has all required fields.
 * @param {object} product - Product object to validate
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateProduct(product) {
  const errors = [];
  if (!product.id) errors.push('Missing id');
  if (!product.category) errors.push('Missing category');
  if (!['electronics', 'groceries', 'fashion', 'general'].includes(product.category)) {
    errors.push(`Invalid category: ${product.category}`);
  }
  if (!product.name) errors.push('Missing name');
  if (!product.description) errors.push('Missing description');
  if (typeof product.price !== 'number' || product.price < 0) errors.push('Invalid price');
  return { valid: errors.length === 0, errors };
}

/**
 * Determine similarity band from a cosine similarity score.
 * @param {number} score - Cosine similarity score (0 to 1)
 * @returns {'high' | 'medium' | 'low'}
 */
export function getSimilarityBand(score) {
  if (score >= 0.75) return 'high';
  if (score >= 0.50) return 'medium';
  return 'low';
}

/**
 * Determine rating band from a product rating.
 * @param {number} rating - Product rating (0 to 5)
 * @returns {'excellent' | 'good' | 'average' | 'below_average'}
 */
export function getRatingBand(rating) {
  if (rating >= 4.5) return 'excellent';
  if (rating >= 4.0) return 'good';
  if (rating >= 3.0) return 'average';
  return 'below_average';
}

/**
 * Generate a simple session ID.
 * @returns {string}
 */
export function generateSessionId() {
  return `sess_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Safely parse JSON, returning a default value on failure.
 * @param {string} str - JSON string to parse
 * @param {*} defaultValue - Default value if parsing fails
 * @returns {*}
 */
export function safeJsonParse(str, defaultValue = null) {
  try {
    return JSON.parse(str);
  } catch {
    return defaultValue;
  }
}

/**
 * Clamp a number between min and max.
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
