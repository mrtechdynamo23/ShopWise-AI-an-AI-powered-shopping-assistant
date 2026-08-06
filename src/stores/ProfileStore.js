/**
 * ProfileStore — Session-Scoped Customer Profile Repository
 * -----------------------------------------------------------
 * Maintains live customer profiles per session. Each profile contains:
 * - stated_preferences: explicit, timestamped, append-only
 * - inferred_signals: behavioral (categories viewed, price ranges seen)
 * - segment: computed from RFM-style rules
 * - cart: current shopping cart items
 * - declined_bundles: tracks declined upsell suggestions (never re-show)
 * 
 * All agents access profile data ONLY through this interface.
 * Session-scoped in-memory — no persistence across server restarts.
 */

export class ProfileStore {
  constructor() {
    /**
     * In-memory store: Map<sessionId, ProfileObject>
     * @type {Map<string, object>}
     */
    this._profiles = new Map();
  }

  /**
   * Create a fresh profile for a new session.
   * @param {string} sessionId
   * @param {object} [initialData] - Optional initial data (e.g., from a selected persona)
   * @returns {object} The created profile
   */
  createProfile(sessionId, initialData = {}) {
    const profile = {
      sessionId,
      customerId: initialData.customerId || null,
      personaName: initialData.personaName || null,
      stated_preferences: initialData.stated_preferences || [],
      inferred_signals: {
        categories_viewed: [],
        price_ranges_seen: [],
        tags_interacted: [],
        products_viewed: [],
      },
      segment: initialData.segment || 'new_customer',
      cart: [],
      declined_bundles: new Set(),
      conversation_history: [],
      created_at: new Date().toISOString(),
      last_activity: new Date().toISOString(),
    };

    this._profiles.set(sessionId, profile);
    return profile;
  }

  /**
   * Get the profile for a session. Creates one if it doesn't exist.
   * @param {string} sessionId
   * @returns {object}
   */
  getProfile(sessionId) {
    if (!this._profiles.has(sessionId)) {
      return this.createProfile(sessionId);
    }
    const profile = this._profiles.get(sessionId);
    profile.last_activity = new Date().toISOString();
    return profile;
  }

  /**
   * Add a stated preference. Append-only with supersede logic:
   * if a newer preference contradicts an older one of the same type,
   * the older one is marked as superseded (never deleted).
   * 
   * @param {string} sessionId
   * @param {{ type: string, value: string }} preference
   */
  addStatedPreference(sessionId, preference) {
    const profile = this.getProfile(sessionId);
    const timestamped = {
      ...preference,
      timestamp: new Date().toISOString(),
      superseded: false,
    };

    // Mark older preferences of the same type as superseded
    for (const existing of profile.stated_preferences) {
      if (existing.type === preference.type && !existing.superseded) {
        if (existing.value !== preference.value) {
          existing.superseded = true;
          existing.superseded_by = timestamped.timestamp;
        }
      }
    }

    profile.stated_preferences.push(timestamped);
  }

  /**
   * Get active (non-superseded) stated preferences.
   * @param {string} sessionId
   * @returns {object[]}
   */
  getActivePreferences(sessionId) {
    const profile = this.getProfile(sessionId);
    return profile.stated_preferences.filter(p => !p.superseded);
  }

  /**
   * Add an inferred signal from user behavior.
   * @param {string} sessionId
   * @param {'category_viewed' | 'price_range_seen' | 'tag_interacted' | 'product_viewed'} signalType
   * @param {string} value
   */
  addInferredSignal(sessionId, signalType, value) {
    const profile = this.getProfile(sessionId);

    switch (signalType) {
      case 'category_viewed':
        if (!profile.inferred_signals.categories_viewed.includes(value)) {
          profile.inferred_signals.categories_viewed.push(value);
        }
        break;
      case 'price_range_seen':
        profile.inferred_signals.price_ranges_seen.push(value);
        break;
      case 'tag_interacted':
        if (!profile.inferred_signals.tags_interacted.includes(value)) {
          profile.inferred_signals.tags_interacted.push(value);
        }
        break;
      case 'product_viewed':
        if (!profile.inferred_signals.products_viewed.includes(value)) {
          profile.inferred_signals.products_viewed.push(value);
        }
        break;
    }
  }

  /**
   * Update the customer segment.
   * @param {string} sessionId
   * @param {'new_customer' | 'deal_seeker' | 'premium_loyalist'} segment
   */
  setSegment(sessionId, segment) {
    const profile = this.getProfile(sessionId);
    profile.segment = segment;
  }

  /**
   * Get the current segment.
   * @param {string} sessionId
   * @returns {string}
   */
  getSegment(sessionId) {
    return this.getProfile(sessionId).segment;
  }

  // ── Cart operations ──

  /**
   * Add a product to cart.
   * @param {string} sessionId
   * @param {object} product - Product object from CatalogStore
   * @param {number} [quantity=1]
   */
  addToCart(sessionId, product, quantity = 1) {
    const profile = this.getProfile(sessionId);
    const existing = profile.cart.find(item => item.product.id === product.id);

    if (existing) {
      existing.quantity += quantity;
    } else {
      profile.cart.push({ product, quantity, added_at: new Date().toISOString() });
    }
  }

  /**
   * Remove a product from cart.
   * @param {string} sessionId
   * @param {string} productId
   */
  removeFromCart(sessionId, productId) {
    const profile = this.getProfile(sessionId);
    profile.cart = profile.cart.filter(item => item.product.id !== productId);
  }

  /**
   * Get the current cart.
   * @param {string} sessionId
   * @returns {Array<{product: object, quantity: number, added_at: string}>}
   */
  getCart(sessionId) {
    return this.getProfile(sessionId).cart;
  }

  /**
   * Clear the cart.
   * @param {string} sessionId
   */
  clearCart(sessionId) {
    this.getProfile(sessionId).cart = [];
  }

  /**
   * Get cart total in paisa.
   * @param {string} sessionId
   * @returns {number}
   */
  getCartTotal(sessionId) {
    return this.getCart(sessionId).reduce(
      (sum, item) => sum + item.product.price * item.quantity, 0
    );
  }

  // ── Bundle/upsell tracking ──

  /**
   * Record that the customer declined a bundle suggestion.
   * @param {string} sessionId
   * @param {string} bundleKey - e.g., "ELEC-001+ELEC-009"
   */
  declineBundle(sessionId, bundleKey) {
    this.getProfile(sessionId).declined_bundles.add(bundleKey);
  }

  /**
   * Check if a bundle was already declined this session.
   * @param {string} sessionId
   * @param {string} bundleKey
   * @returns {boolean}
   */
  isBundleDeclined(sessionId, bundleKey) {
    return this.getProfile(sessionId).declined_bundles.has(bundleKey);
  }

  // ── Conversation tracking ──

  /**
   * Add a message to conversation history.
   * @param {string} sessionId
   * @param {'user' | 'assistant'} role
   * @param {string} content
   */
  addMessage(sessionId, role, content) {
    const profile = this.getProfile(sessionId);
    profile.conversation_history.push({
      role,
      content,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Get conversation history (last N messages).
   * @param {string} sessionId
   * @param {number} [lastN=10] - Number of recent messages
   * @returns {Array<{role: string, content: string, timestamp: string}>}
   */
  getConversationHistory(sessionId, lastN = 10) {
    const profile = this.getProfile(sessionId);
    return profile.conversation_history.slice(-lastN);
  }

  /**
   * Get a sanitized profile object safe for client/agent consumption.
   * Excludes internal data structures.
   * @param {string} sessionId
   * @returns {object}
   */
  getProfileForDisplay(sessionId) {
    const profile = this.getProfile(sessionId);
    return {
      sessionId: profile.sessionId,
      customerId: profile.customerId,
      personaName: profile.personaName,
      segment: profile.segment,
      active_preferences: this.getActivePreferences(sessionId),
      all_preferences: profile.stated_preferences,
      inferred_signals: profile.inferred_signals,
      cart_size: profile.cart.length,
      cart_total: this.getCartTotal(sessionId),
      created_at: profile.created_at,
      last_activity: profile.last_activity,
    };
  }
}
