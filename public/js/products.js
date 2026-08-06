/**
 * Products Module
 * ----------------
 * Handles product grid rendering: cards, skeleton loaders,
 * category filtering, image loading with rich SVG fallbacks,
 * and "Why this?" chip expansion.
 */

const Products = {
  /** @type {HTMLElement} */
  grid: null,
  /** @type {object[]} */
  currentProducts: [],

  /**
   * Colour palettes and icons per product — makes every card visually
   * distinct even when the external image fails to load.
   */
  productVisuals: {
    // Electronics
    'ELEC-001': { grad: ['#1a1a2e','#16213e'], emoji: '🎧', label: 'Headphones' },
    'ELEC-002': { grad: ['#0f3460','#533483'], emoji: '🔋', label: 'Power Bank' },
    'ELEC-003': { grad: ['#2d2d2d','#1a1a1a'], emoji: '🖥️', label: '4K Monitor' },
    'ELEC-004': { grad: ['#1b1b2f','#2c2c54'], emoji: '⌨️', label: 'Keyboard' },
    'ELEC-005': { grad: ['#0a3d62','#1e3799'], emoji: '⌚', label: 'Fitness Band' },
    'ELEC-006': { grad: ['#2c3e50','#34495e'], emoji: '🔊', label: 'BT Speaker' },
    'ELEC-007': { grad: ['#6c5ce7','#a29bfe'], emoji: '📷', label: 'Action Cam' },
    'ELEC-008': { grad: ['#00b894','#00cec9'], emoji: '🖱️', label: 'Mouse' },
    'ELEC-009': { grad: ['#fd79a8','#e84393'], emoji: '💾', label: 'Portable SSD' },
    'ELEC-010': { grad: ['#fdcb6e','#e17055'], emoji: '🎨', label: 'Drawing Tablet' },
    'ELEC-011': { grad: ['#0984e3','#74b9ff'], emoji: '📸', label: 'Webcam' },
    'ELEC-012': { grad: ['#ffeaa7','#fdcb6e'], emoji: '💡', label: 'Desk Lamp' },
    'ELEC-013': { grad: ['#dfe6e9','#b2bec3'], emoji: '🌬️', label: 'Air Purifier' },
    'ELEC-014': { grad: ['#2d3436','#636e72'], emoji: '🎮', label: 'Game Controller' },
    'ELEC-015': { grad: ['#00b894','#55efc4'], emoji: '🔌', label: 'Smart Plug' },
    'ELEC-016': { grad: ['#a29bfe','#6c5ce7'], emoji: '🎵', label: 'Sleep Earbuds' },
    'ELEC-017': { grad: ['#0984e3','#2d3436'], emoji: '🔗', label: 'USB-C Hub' },
    'ELEC-018': { grad: ['#74b9ff','#0984e3'], emoji: '❄️', label: 'Cooling Pad' },

    // Groceries
    'GROC-001': { grad: ['#e17055','#d63031'], emoji: '🧂', label: 'Pink Salt' },
    'GROC-002': { grad: ['#f9ca24','#f0932b'], emoji: '🥥', label: 'Coconut Oil' },
    'GROC-003': { grad: ['#f8f9fa','#e9ecef'], emoji: '🍚', label: 'Basmati Rice' },
    'GROC-004': { grad: ['#2d1b00','#4a2f01'], emoji: '🍫', label: 'Dark Chocolate' },
    'GROC-005': { grad: ['#e17055','#fdcb6e'], emoji: '🥜', label: 'Dry Fruits' },
    'GROC-006': { grad: ['#d4a017','#c9930a'], emoji: '🌾', label: 'Wheat Flour' },
    'GROC-007': { grad: ['#00b894','#55efc4'], emoji: '🍵', label: 'Green Tea' },
    'GROC-008': { grad: ['#f9ca24','#ffd32a'], emoji: '🧈', label: 'Desi Ghee' },
    'GROC-009': { grad: ['#f39c12','#d68910'], emoji: '🍯', label: 'Organic Honey' },
    'GROC-010': { grad: ['#f8f9fa','#dee2e6'], emoji: '🌱', label: 'Quinoa' },
    'GROC-011': { grad: ['#badc58','#6ab04c'], emoji: '🫒', label: 'Olive Oil' },
    'GROC-012': { grad: ['#d63031','#e17055'], emoji: '🌶️', label: 'Masala Mix' },
    'GROC-013': { grad: ['#f9ca24','#e9c46a'], emoji: '🥣', label: 'Muesli' },
    'GROC-014': { grad: ['#f39c12','#e67e22'], emoji: '🟡', label: 'Turmeric' },
    'GROC-015': { grad: ['#b5651d','#8b4513'], emoji: '🥜', label: 'Peanut Butter' },
    'GROC-016': { grad: ['#f5f5f5','#e0e0e0'], emoji: '🌾', label: 'Oats' },
    'GROC-017': { grad: ['#2d8a4e','#1e6b3c'], emoji: '🌿', label: 'Super Seeds' },
    'GROC-018': { grad: ['#c0392b','#e74c3c'], emoji: '🍎', label: 'Apple Cider Vinegar' },

    // Fashion
    'FASH-001': { grad: ['#f8f9fa','#e9ecef'], emoji: '👔', label: 'Cotton Shirt' },
    'FASH-002': { grad: ['#2d3436','#636e72'], emoji: '👟', label: 'Sneakers' },
    'FASH-003': { grad: ['#1a237e','#283593'], emoji: '👘', label: 'Kurta' },
    'FASH-004': { grad: ['#4a2f01','#6d4c41'], emoji: '🪣', label: 'Leather Belt' },
    'FASH-005': { grad: ['#b0bec5','#78909c'], emoji: '🧣', label: 'Wool Scarf' },
    'FASH-006': { grad: ['#1565c0','#1976d2'], emoji: '👖', label: 'Denim Jeans' },
    'FASH-007': { grad: ['#efebe9','#d7ccc8'], emoji: '🛍️', label: 'Canvas Tote' },
    'FASH-008': { grad: ['#37474f','#546e7a'], emoji: '🕶️', label: 'Sunglasses' },
    'FASH-009': { grad: ['#2c3e50','#34495e'], emoji: '👕', label: 'Oversized Tee' },
    'FASH-010': { grad: ['#c8a96e','#a0784a'], emoji: '👖', label: 'Chino Trousers' },
    'FASH-011': { grad: ['#e8f5e9','#c8e6c9'], emoji: '🧦', label: 'Bamboo Socks' },
    'FASH-012': { grad: ['#1a237e','#0d47a1'], emoji: '🧥', label: 'Puffer Jacket' },
    'FASH-013': { grad: ['#3e2723','#4e342e'], emoji: '👜', label: 'Crossbody Bag' },
    'FASH-014': { grad: ['#880e4f','#ad1457'], emoji: '🌸', label: 'Pocket Square' },
    'FASH-015': { grad: ['#004d40','#00695c'], emoji: '🩳', label: 'Sport Shorts' },
    'FASH-016': { grad: ['#e91e63','#f06292'], emoji: '🧕', label: 'Pashmina Shawl' },
    'FASH-017': { grad: ['#37474f','#263238'], emoji: '⌚', label: 'Analog Watch' },
    'FASH-018': { grad: ['#558b2f','#689f38'], emoji: '👕', label: 'Linen Shirt' },

    // General
    'GENR-001': { grad: ['#37474f','#546e7a'], emoji: '💧', label: 'Water Bottle' },
    'GENR-002': { grad: ['#8d6e63','#795548'], emoji: '📦', label: 'Desk Organizer' },
    'GENR-003': { grad: ['#f3e5f5','#e1bee7'], emoji: '🕯️', label: 'Soy Candles' },
    'GENR-004': { grad: ['#6a1b9a','#8e24aa'], emoji: '🧘', label: 'Yoga Mat' },
    'GENR-005': { grad: ['#3e2723','#5d4037'], emoji: '☕', label: 'Pour-Over' },
    'GENR-006': { grad: ['#1b5e20','#2e7d32'], emoji: '📔', label: 'Dot Journal' },
    'GENR-007': { grad: ['#e53935','#ef5350'], emoji: '💪', label: 'Resist. Bands' },
    'GENR-008': { grad: ['#6a1b9a','#7b1fa2'], emoji: '🌫️', label: 'Oil Diffuser' },
    'GENR-009': { grad: ['#b45309','#92400e'], emoji: '☕', label: 'French Press' },
    'GENR-010': { grad: ['#1b5e20','#33691e'], emoji: '🌿', label: 'Herb Garden' },
    'GENR-011': { grad: ['#0277bd','#0288d1'], emoji: '🧹', label: 'Clean Cloths' },
    'GENR-012': { grad: ['#212121','#424242'], emoji: '🍳', label: 'Cast Iron' },
    'GENR-013': { grad: ['#795548','#8d6e63'], emoji: '🔪', label: 'Cutting Boards' },
    'GENR-014': { grad: ['#f57f17','#f9a825'], emoji: '📖', label: 'Book Light' },
    'GENR-015': { grad: ['#00838f','#00acc1'], emoji: '🧳', label: 'Toiletry Bag' },
    'GENR-016': { grad: ['#37474f','#78909c'], emoji: '💻', label: 'Laptop Stand' },
  },

  /**
   * Generate a beautiful SVG placeholder for a product when image fails.
   */
  generateProductSVG(product) {
    const vis = this.productVisuals[product.id] || {
      grad: ['#4a4a6a', '#2d2d4a'],
      emoji: Utils.categoryIcon(product.category),
      label: product.category,
    };
    const [c1, c2] = vis.grad;
    const name = product.name.substring(0, 22) + (product.name.length > 22 ? '…' : '');
    const gradId = `g${product.id.replace('-', '')}`;
    return `data:image/svg+xml;charset=utf-8,` + encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
  <defs>
    <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="100%" stop-color="${c2}"/>
    </linearGradient>
    <pattern id="grid${gradId}" width="30" height="30" patternUnits="userSpaceOnUse">
      <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="600" height="450" fill="url(#${gradId})"/>
  <rect width="600" height="450" fill="url(#grid${gradId})"/>
  <circle cx="300" cy="180" r="100" fill="rgba(255,255,255,0.08)"/>
  <circle cx="300" cy="180" r="70" fill="rgba(255,255,255,0.06)"/>
  <text x="300" y="205" font-size="68" text-anchor="middle" dominant-baseline="middle">${vis.emoji}</text>
  <text x="300" y="320" font-family="system-ui,sans-serif" font-size="22" font-weight="700" fill="rgba(255,255,255,0.95)" text-anchor="middle">${name}</text>
  <text x="300" y="355" font-family="system-ui,sans-serif" font-size="14" fill="rgba(255,255,255,0.55)" text-anchor="middle">${vis.label}</text>
</svg>`);
  },

  /**
   * Initialize the products module.
   */
  init() {
    this.grid = document.getElementById('product-grid');

    // Category navigation
    document.querySelectorAll('.category-btn').forEach(btn => {
      btn.addEventListener('click', () => this.filterByCategory(btn.dataset.category));
    });

    // Load initial products
    this.loadAllProducts();
  },

  /**
   * Load all products from the catalog.
   */
  async loadAllProducts() {
    this.showSkeletons(8);
    try {
      const data = await Utils.api('/api/products');
      this.currentProducts = data.products;
      this.renderProducts(data.products);
      document.getElementById('product-count').textContent = `${data.count} products`;
    } catch (error) {
      console.error('[Products] Failed to load:', error);
      this.grid.innerHTML = '<p style="padding:2rem;color:var(--color-text-muted)">Failed to load products. Is the server running?</p>';
    }
  },

  /**
   * Filter products by category.
   * @param {string} category - Category name or 'all'
   */
  async filterByCategory(category) {
    document.querySelectorAll('.category-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.category === category);
    });

    this.showSkeletons(6);

    try {
      const url = category === 'all' ? '/api/products' : `/api/products?category=${category}`;
      const data = await Utils.api(url);
      this.currentProducts = data.products;
      this.renderProducts(data.products);
      document.getElementById('product-area-title').textContent =
        category === 'all' ? 'Recommended for You' : `${category.charAt(0).toUpperCase() + category.slice(1)}`;
      document.getElementById('product-count').textContent = `${data.count} products`;
    } catch (error) {
      console.error('[Products] Filter failed:', error);
    }
  },

  /**
   * Render product cards into the grid.
   * @param {object[]} products
   */
  renderProducts(products) {
    this.grid.innerHTML = '';
    this.currentProducts = products;

    if (products.length === 0) {
      this.grid.innerHTML = '<p style="padding:2rem;color:var(--color-text-muted);grid-column:1/-1;text-align:center;">No products found. Try a different search!</p>';
      return;
    }

    for (const product of products) {
      const card = this.createProductCard(product);
      this.grid.appendChild(card);
    }
  },

  /**
   * Create a single product card element.
   * Each product gets its own unique generated SVG if the image fails.
   * @param {object} product
   * @returns {HTMLElement}
   */
  createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.dataset.productId = product.id;

    const hasExplanation = product.explanation && product.explanation.signals;
    const signals = hasExplanation ? product.explanation.signals : [];
    const confidence = hasExplanation ? product.explanation.confidence : null;

    // Signal strip HTML
    const signalTypes = ['semantic_match', 'rating', 'category_preference', 'tag_match', 'price_fit', 'past_purchase'];
    const activeSignalTypes = new Set(signals.map(s => s.type));
    const signalStripHtml = signalTypes.map(type => {
      const isLit = activeSignalTypes.has(type);
      const signal = signals.find(s => s.type === type);
      const title = signal ? signal.label : type.replace(/_/g, ' ');
      return `<span class="signal-icon ${isLit ? 'lit' : 'dim'}" title="${Utils.escapeHtml(title)}">${Utils.signalIcon(type)}</span>`;
    }).join('');

    const imgSrc = product.image_url || `/images/${product.id}.svg`;

    card.innerHTML = `
      <div class="product-img-wrap">
        <img
          class="product-card-image"
          src="${imgSrc}"
          alt="${Utils.escapeHtml(product.name)}"
          referrerpolicy="no-referrer"
          loading="lazy"
          onerror="this.onerror=null; this.src='/images/${product.id}.svg';"
        >
      </div>
      <div class="product-card-body">
        <div class="product-card-meta">
          <span class="product-category-tag tag-${product.category}">${product.category}</span>
          <span class="product-rating">
            <span>${Utils.renderStars(product.rating)}</span>
            <span class="product-rating-value">${product.rating}</span>
          </span>
        </div>
        <div class="product-card-name">${Utils.escapeHtml(product.name)}</div>
        <div class="product-card-price">${Utils.formatPrice(product.price)}</div>
        ${hasExplanation ? `
          <div class="signal-strip">${signalStripHtml}</div>
          <button class="why-chip" onclick="Products.toggleWhy(this, '${product.id}')">
            💡 Why this?${confidence ? ` <span class="explain-rec-confidence confidence-${confidence}">${confidence}</span>` : ''}
          </button>
          <div class="why-expanded hidden" id="why-${product.id}">
            ${signals.map(s => `<div>• ${Utils.escapeHtml(s.label)}: ${Utils.escapeHtml(s.detail)}</div>`).join('')}
          </div>
        ` : ''}
        <div class="product-card-actions">
          <button class="btn-add-cart" onclick="Cart.addToCart('${product.id}')" id="add-btn-${product.id}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add to Cart
          </button>
        </div>
      </div>
    `;

    return card;
  },

  /**
   * Toggle "Why this?" explanation expansion.
   * @param {HTMLElement} chipEl
   * @param {string} productId
   */
  toggleWhy(chipEl, productId) {
    const expanded = document.getElementById(`why-${productId}`);
    if (expanded) {
      expanded.classList.toggle('hidden');
    }
  },

  /**
   * Show skeleton loaders while fetching.
   * @param {number} count
   */
  showSkeletons(count) {
    this.grid.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const skeleton = document.createElement('div');
      skeleton.className = 'skeleton-card';
      skeleton.innerHTML = `
        <div class="skeleton-card-image skeleton"></div>
        <div class="skeleton-card-body">
          <div class="skeleton-line w-40 skeleton"></div>
          <div class="skeleton-line w-90 skeleton"></div>
          <div class="skeleton-line w-50 h-lg skeleton"></div>
          <div class="skeleton-line w-70 skeleton"></div>
        </div>
      `;
      this.grid.appendChild(skeleton);
    }
  },

  /**
   * Find a product in the current list by ID.
   * @param {string} productId
   * @returns {object|null}
   */
  findProduct(productId) {
    return this.currentProducts.find(p => p.id === productId) || null;
  },
};
