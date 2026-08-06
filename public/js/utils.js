/**
 * Frontend Utilities
 * -------------------
 * Shared helper functions for the frontend.
 */

const Utils = {
  /**
   * Format price from paisa to INR display string.
   * @param {number} paisa
   * @returns {string}
   */
  formatPrice(paisa) {
    const rupees = paisa / 100;
    return `₹${rupees.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  },

  /**
   * Render star rating HTML.
   * @param {number} rating - Rating 0-5
   * @returns {string} HTML string
   */
  renderStars(rating) {
    const full = Math.floor(rating);
    const half = rating - full >= 0.5 ? 1 : 0;
    const empty = 5 - full - half;
    return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
  },

  /**
   * Get category icon emoji.
   * @param {string} category
   * @returns {string}
   */
  categoryIcon(category) {
    const icons = {
      electronics: '💻',
      groceries: '🥑',
      fashion: '👗',
      general: '🏠',
    };
    return icons[category] || '📦';
  },

  /**
   * Get signal type icon.
   * @param {string} signalType
   * @returns {string}
   */
  signalIcon(signalType) {
    const icons = {
      semantic_match: '🎯',
      rating: '⭐',
      category_preference: '📂',
      tag_match: '🏷️',
      price_fit: '💰',
      past_purchase: '🔄',
      popularity: '🔥',
    };
    return icons[signalType] || '✨';
  },

  /**
   * Generate a session ID.
   * @returns {string}
   */
  generateSessionId() {
    return `sess_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  },

  /**
   * Simple debounce.
   * @param {Function} fn
   * @param {number} delay
   * @returns {Function}
   */
  debounce(fn, delay) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  },

  /**
   * Make an API request.
   * @param {string} url
   * @param {object} [options]
   * @returns {Promise<object>}
   */
  async api(url, options = {}) {
    const config = {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    };
    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body);
    }
    const response = await fetch(url, config);
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }
    return response.json();
  },

  /**
   * Escape HTML to prevent XSS.
   * @param {string} str
   * @returns {string}
   */
  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },
};
