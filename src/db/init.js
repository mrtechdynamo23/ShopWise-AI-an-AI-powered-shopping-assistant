/**
 * Database Initialization & Seeding
 * ----------------------------------
 * Reads catalog.json and personas.json, creates SQLite tables,
 * and seeds the database with mock data.
 * 
 * Run standalone: node src/db/init.js
 * Or via npm:     npm run seed
 */

import Database from 'better-sqlite3';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = join(__dirname, '..', '..');

/**
 * Initialize the database: create tables and seed data.
 * @param {string} [dbPath] - Path to SQLite database file. Defaults to shopwise.db in project root.
 * @returns {import('better-sqlite3').Database} The initialized database instance.
 */
export function initDatabase(dbPath) {
  const resolvedPath = dbPath || join(PROJECT_ROOT, 'shopwise.db');
  const db = new Database(resolvedPath);

  // Enable WAL mode for better concurrent read performance
  db.pragma('journal_mode = WAL');

  // ── Create tables ──
  const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf-8');
  db.exec(schema);

  // ── Seed catalog ──
  const catalog = JSON.parse(
    readFileSync(join(__dirname, '..', 'data', 'catalog.json'), 'utf-8')
  );

  const insertProduct = db.prepare(`
    INSERT OR REPLACE INTO products (id, category, name, description, price, tags, attributes, image_url, rating)
    VALUES (@id, @category, @name, @description, @price, @tags, @attributes, @image_url, @rating)
  `);

  const insertManyProducts = db.transaction((products) => {
    for (const product of products) {
      insertProduct.run({
        id: product.id,
        category: product.category,
        name: product.name,
        description: product.description,
        price: product.price,
        tags: JSON.stringify(product.tags),
        attributes: JSON.stringify(product.attributes),
        image_url: product.image_url || null,
        rating: product.rating,
      });
    }
  });

  insertManyProducts(catalog);
  console.log(`✓ Seeded ${catalog.length} products into catalog`);

  // ── Seed purchase history from personas ──
  const personas = JSON.parse(
    readFileSync(join(__dirname, '..', 'data', 'personas.json'), 'utf-8')
  );

  const insertPurchase = db.prepare(`
    INSERT OR REPLACE INTO purchase_history (customer_id, product_id, quantity, price_paid, used_discount, purchased_at)
    VALUES (@customer_id, @product_id, @quantity, @price_paid, @used_discount, @purchased_at)
  `);

  let purchaseCount = 0;
  const insertManyPurchases = db.transaction((personas) => {
    for (const persona of personas) {
      for (const purchase of persona.purchase_history) {
        insertPurchase.run({
          customer_id: persona.id,
          product_id: purchase.product_id,
          quantity: purchase.quantity,
          price_paid: purchase.price_paid,
          used_discount: purchase.used_discount,
          purchased_at: purchase.purchased_at,
        });
        purchaseCount++;
      }
    }
  });

  insertManyPurchases(personas);
  console.log(`✓ Seeded ${purchaseCount} purchase records from ${personas.length} personas`);

  return db;
}

// Run standalone if executed directly
if (process.argv[1] && process.argv[1].includes('init.js')) {
  const db = initDatabase();
  console.log('✓ Database initialization complete');
  db.close();
}
