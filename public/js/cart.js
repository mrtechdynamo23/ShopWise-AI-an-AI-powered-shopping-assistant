/**
 * Cart Module
 * ------------
 * Handles shopping cart: add/remove items, drawer toggle,
 * upsell display, checkout flow.
 */

const Cart = {
  /** @type {boolean} */
  isOpen: false,

  /**
   * Initialize the cart module.
   */
  init() {
    // Toggle cart drawer
    document.getElementById('cart-toggle').addEventListener('click', () => this.toggleDrawer());
    document.getElementById('cart-close').addEventListener('click', () => this.closeDrawer());
    document.getElementById('cart-overlay').addEventListener('click', () => this.closeDrawer());

    // Checkout
    document.getElementById('checkout-btn').addEventListener('click', () => this.checkout());

    // Order modal close
    document.getElementById('order-close').addEventListener('click', () => {
      document.getElementById('order-modal').classList.add('hidden');
    });
  },

  /**
   * Add a product to the cart.
   * @param {string} productId
   */
  async addToCart(productId) {
    try {
      const response = await Utils.api('/api/cart/add', {
        method: 'POST',
        body: { sessionId: App.sessionId, productId },
      });

      // Animate the add button
      const btn = document.getElementById(`add-btn-${productId}`);
      if (btn) {
        btn.classList.add('added');
        btn.innerHTML = '✓ Added';
        setTimeout(() => {
          btn.classList.remove('added');
          btn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add to Cart
          `;
        }, 1500);
      }

      // Update cart badge
      this.updateBadge(response.cart.length);

      // Update cart drawer if open
      if (this.isOpen) {
        this.renderCartItems(response.cart, response.cart_total);
      }

      // Show upsells if available
      if (response.upsells && response.upsells.length > 0) {
        this.renderUpsells(response.upsells);
        // Auto-open drawer to show upsells
        this.openDrawer();
      }

      // Update profile
      Explainability.refreshProfile();

    } catch (error) {
      console.error('[Cart] Add failed:', error);
      alert(`Failed to add item: ${error.message}`);
    }
  },

  /**
   * Remove a product from the cart.
   * @param {string} productId
   */
  async removeFromCart(productId) {
    try {
      const response = await Utils.api('/api/cart/remove', {
        method: 'POST',
        body: { sessionId: App.sessionId, productId },
      });

      this.updateBadge(response.cart.length);
      this.renderCartItems(response.cart, response.cart_total);

    } catch (error) {
      console.error('[Cart] Remove failed:', error);
    }
  },

  /**
   * Open cart drawer.
   */
  async openDrawer() {
    this.isOpen = true;
    document.getElementById('cart-drawer').classList.remove('hidden');
    document.getElementById('cart-overlay').classList.remove('hidden');

    // Fetch latest cart data
    try {
      const data = await Utils.api(`/api/cart?sessionId=${App.sessionId}`);
      this.renderCartItems(data.cart, data.cart_total);
    } catch (error) {
      console.error('[Cart] Load failed:', error);
    }
  },

  /**
   * Close cart drawer.
   */
  closeDrawer() {
    this.isOpen = false;
    document.getElementById('cart-drawer').classList.add('hidden');
    document.getElementById('cart-overlay').classList.add('hidden');
  },

  /**
   * Toggle cart drawer.
   */
  toggleDrawer() {
    if (this.isOpen) {
      this.closeDrawer();
    } else {
      this.openDrawer();
    }
  },

  /**
   * Update the cart badge count.
   * @param {number} count
   */
  updateBadge(count) {
    const badge = document.getElementById('cart-badge');
    if (count > 0) {
      badge.textContent = count;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  },

  /**
   * Render cart items in the drawer.
   * @param {Array} cartItems
   * @param {number} total - Total in paisa
   */
  renderCartItems(cartItems, total) {
    const container = document.getElementById('cart-items');
    const checkoutBtn = document.getElementById('checkout-btn');

    if (!cartItems || cartItems.length === 0) {
      container.innerHTML = '<p class="cart-empty-msg">Your cart is empty. Start shopping!</p>';
      document.getElementById('cart-total-amount').textContent = '₹0.00';
      checkoutBtn.disabled = true;
      return;
    }

    container.innerHTML = cartItems.map(item => `
      <div class="cart-item">
        <img
          class="cart-item-image"
          src="${item.product.image_url || ''}"
          alt="${Utils.escapeHtml(item.product.name)}"
          onerror="this.style.display='none'"
        >
        <div class="cart-item-info">
          <div class="cart-item-name">${Utils.escapeHtml(item.product.name)}</div>
          <div class="cart-item-price">${Utils.formatPrice(item.product.price)}</div>
          <div class="cart-item-qty">Qty: ${item.quantity}</div>
        </div>
        <button class="cart-item-remove" onclick="Cart.removeFromCart('${item.product.id}')">✕ Remove</button>
      </div>
    `).join('');

    document.getElementById('cart-total-amount').textContent = Utils.formatPrice(total);
    checkoutBtn.disabled = false;
  },

  /**
   * Render upsell suggestions.
   * @param {Array} upsells
   */
  renderUpsells(upsells) {
    const container = document.getElementById('cart-upsells');
    const itemsContainer = document.getElementById('cart-upsell-items');

    if (!upsells || upsells.length === 0) {
      container.classList.add('hidden');
      return;
    }

    container.classList.remove('hidden');
    itemsContainer.innerHTML = upsells.map(u => `
      <div class="upsell-item">
        <div class="upsell-item-info">
          <div class="upsell-item-name">${Utils.escapeHtml(u.product.name)}</div>
          <div class="upsell-item-rationale">${Utils.escapeHtml(u.rationale)}</div>
          <div class="upsell-item-price">${Utils.formatPrice(u.product.price)}</div>
        </div>
        <div class="upsell-actions">
          <button class="upsell-add" onclick="Cart.addToCart('${u.product.id}')">+ Add</button>
          <button class="upsell-dismiss" onclick="Cart.declineUpsell('${Utils.escapeHtml(u.bundle_key)}', this)">No thanks</button>
        </div>
      </div>
    `).join('');
  },

  /**
   * Decline an upsell suggestion.
   * @param {string} bundleKey
   * @param {HTMLElement} btnEl
   */
  async declineUpsell(bundleKey, btnEl) {
    try {
      await Utils.api('/api/upsell/decline', {
        method: 'POST',
        body: { sessionId: App.sessionId, bundleKey },
      });

      // Remove the upsell item from UI
      const upsellItem = btnEl.closest('.upsell-item');
      if (upsellItem) {
        upsellItem.style.opacity = '0';
        upsellItem.style.transform = 'translateX(20px)';
        upsellItem.style.transition = 'all 0.3s ease';
        setTimeout(() => upsellItem.remove(), 300);
      }
    } catch (error) {
      console.error('[Cart] Decline upsell failed:', error);
    }
  },

  /**
   * Checkout flow.
   */
  async checkout() {
    try {
      const order = await Utils.api('/api/checkout', {
        method: 'POST',
        body: { sessionId: App.sessionId },
      });

      // Close cart drawer
      this.closeDrawer();
      this.updateBadge(0);

      // Show order confirmation modal
      const detailsEl = document.getElementById('order-details');
      detailsEl.innerHTML = `
        <div class="order-detail-item">
          <span>Order ID</span>
          <span><strong>${order.orderId}</strong></span>
        </div>
        ${order.items.map(item => `
          <div class="order-detail-item">
            <span>${Utils.escapeHtml(item.name)} × ${item.quantity}</span>
            <span>${Utils.formatPrice(item.price * item.quantity)}</span>
          </div>
        `).join('')}
        <div class="order-detail-item order-detail-total">
          <span>Total</span>
          <span>${order.total_formatted}</span>
        </div>
      `;

      document.getElementById('order-modal').classList.remove('hidden');

    } catch (error) {
      console.error('[Cart] Checkout failed:', error);
      alert(`Checkout failed: ${error.message}`);
    }
  },
};
