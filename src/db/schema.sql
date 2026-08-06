-- ============================================
-- ShopWise AI — Database Schema
-- ============================================

-- Products table: unified schema for all categories
CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    category TEXT NOT NULL CHECK(category IN ('electronics', 'groceries', 'fashion', 'general')),
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price INTEGER NOT NULL,            -- stored in paisa (smallest currency unit)
    tags TEXT NOT NULL DEFAULT '[]',    -- JSON array of lowercase, deduplicated tags
    attributes TEXT NOT NULL DEFAULT '{}', -- JSON object for category-specific fields
    image_url TEXT,                     -- nullable; UI must render placeholder if null
    rating REAL NOT NULL DEFAULT 0.0
);

-- Purchase history: mock historical orders for personas
CREATE TABLE IF NOT EXISTS purchase_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    price_paid INTEGER NOT NULL,       -- paisa at time of purchase
    used_discount INTEGER NOT NULL DEFAULT 0,  -- 1 = used promo/discount, 0 = full price
    purchased_at TEXT NOT NULL,        -- ISO 8601 timestamp
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_rating ON products(rating);
CREATE INDEX IF NOT EXISTS idx_purchase_history_customer ON purchase_history(customer_id);
CREATE INDEX IF NOT EXISTS idx_purchase_history_product ON purchase_history(product_id);
