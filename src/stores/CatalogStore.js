/**
 * CatalogStore — Repository Interface for Product Data
 * -----------------------------------------------------
 * All agents access product data ONLY through this interface.
 * Backed by SQLite via better-sqlite3. Swappable for managed DB later.
 */

import { safeJsonParse } from '../utils/helpers.js';

export class CatalogStore {
  /**
   * @param {import('better-sqlite3').Database} db - SQLite database instance
   */
  constructor(db) {
    this._db = db;

    // Pre-compile frequently-used statements for performance
    this._stmts = {
      getById: db.prepare('SELECT * FROM products WHERE id = ?'),
      getByCategory: db.prepare('SELECT * FROM products WHERE category = ?'),
      getAll: db.prepare('SELECT * FROM products'),
      getByIds: null, // Built dynamically due to variable IN clause
      getMedianPrice: db.prepare('SELECT price FROM products ORDER BY price LIMIT 1 OFFSET (SELECT COUNT(*) FROM products) / 2'),
      getPricePercentile: db.prepare('SELECT price FROM products ORDER BY price DESC LIMIT 1 OFFSET CAST((SELECT COUNT(*) FROM products) * ? AS INTEGER)'),
      searchByName: db.prepare('SELECT * FROM products WHERE name LIKE ? OR description LIKE ?'),
    };
  }

  /**
   * Hydrate a raw DB row into a structured product object.
   * Parses JSON strings back into arrays/objects.
   * @param {object} row - Raw SQLite row
   * @returns {object} Structured product object
   */
  _hydrate(row) {
    if (!row) return null;
    return {
      ...row,
      tags: safeJsonParse(row.tags, []),
      attributes: safeJsonParse(row.attributes, {}),
    };
  }

  /**
   * Get a single product by ID.
   * @param {string} id - Product ID (e.g., "ELEC-001")
   * @returns {object|null}
   */
  getById(id) {
    return this._hydrate(this._stmts.getById.get(id));
  }

  /**
   * Get all products in a given category.
   * @param {string} category - One of: electronics, groceries, fashion, general
   * @returns {object[]}
   */
  getByCategory(category) {
    return this._stmts.getByCategory.all(category).map(r => this._hydrate(r));
  }

  /**
   * Get all products in the catalog.
   * @returns {object[]}
   */
  getAll() {
    return this._stmts.getAll.all().map(r => this._hydrate(r));
  }

  /**
   * Get multiple products by an array of IDs.
   * @param {string[]} ids - Array of product IDs
   * @returns {object[]}
   */
  getByIds(ids) {
    if (!ids || ids.length === 0) return [];
    const placeholders = ids.map(() => '?').join(',');
    const stmt = this._db.prepare(`SELECT * FROM products WHERE id IN (${placeholders})`);
    return stmt.all(...ids).map(r => this._hydrate(r));
  }

  /**
   * Search products by name or description (case-insensitive LIKE).
   * @param {string} query - Search term
   * @returns {object[]}
   */
  searchByText(query) {
    const pattern = `%${query}%`;
    return this._stmts.searchByName.all(pattern, pattern).map(r => this._hydrate(r));
  }

  /**
   * Get products matching a set of filters.
   * Filters are applied additively (AND logic).
   * @param {object} filters
   * @param {string} [filters.category]
   * @param {number} [filters.maxPrice] - Max price in paisa
   * @param {number} [filters.minRating] - Min rating (0-5)
   * @param {string[]} [filters.tags] - Must contain ALL these tags
   * @returns {object[]}
   */
  search(filters = {}) {
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (filters.category) {
      sql += ' AND category = ?';
      params.push(filters.category);
    }
    if (filters.maxPrice != null) {
      sql += ' AND price <= ?';
      params.push(filters.maxPrice);
    }
    if (filters.minRating != null) {
      sql += ' AND rating >= ?';
      params.push(filters.minRating);
    }

    const rows = this._db.prepare(sql).all(...params).map(r => this._hydrate(r));

    // Tag filtering done in JS (tags stored as JSON array in SQLite)
    if (filters.tags && filters.tags.length > 0) {
      return rows.filter(product =>
        filters.tags.every(tag => product.tags.includes(tag))
      );
    }

    return rows;
  }

  /**
   * Get the catalog median price (for segment calculation).
   * @returns {number} Median price in paisa
   */
  getMedianPrice() {
    const row = this._stmts.getMedianPrice.get();
    return row ? row.price : 0;
  }

  /**
   * Get a price threshold at a given percentile (e.g., 0.75 for top 25%).
   * @param {number} percentile - 0 to 1 (e.g., 0.75 = top 25%)
   * @returns {number} Price in paisa
   */
  getPriceAtPercentile(percentile) {
    const row = this._stmts.getPricePercentile.get(1 - percentile);
    return row ? row.price : 0;
  }

  /**
   * Get purchase history for a customer.
   * @param {string} customerId - Customer ID
   * @returns {object[]}
   */
  getPurchaseHistory(customerId) {
    return this._db
      .prepare('SELECT * FROM purchase_history WHERE customer_id = ? ORDER BY purchased_at DESC')
      .all(customerId);
  }

  /**
   * Get the number of orders for a customer.
   * @param {string} customerId
   * @returns {number}
   */
  getOrderCount(customerId) {
    const row = this._db
      .prepare('SELECT COUNT(*) as count FROM purchase_history WHERE customer_id = ?')
      .get(customerId);
    return row ? row.count : 0;
  }

  /**
   * Get orders from the last N days for a customer.
   * @param {string} customerId
   * @param {number} days
   * @returns {object[]}
   */
  getRecentOrders(customerId, days) {
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
    return this._db
      .prepare('SELECT * FROM purchase_history WHERE customer_id = ? AND purchased_at >= ?')
      .all(customerId, cutoff);
  }
}
