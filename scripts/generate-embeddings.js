/**
 * Embedding Generation Script
 * ----------------------------
 * One-time script to generate and cache embeddings for all catalog products.
 * Run: node scripts/generate-embeddings.js
 * Or:  npm run generate-embeddings
 * 
 * This must be run ONCE after seeding the database, before starting the server.
 * Embeddings are saved to src/data/embeddings.json and loaded at startup.
 */

import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = join(__dirname, '..');

dotenv.config({ path: join(PROJECT_ROOT, '.env') });

import { initDatabase } from '../src/db/init.js';
import { CatalogStore } from '../src/stores/CatalogStore.js';
import { VectorStore } from '../src/stores/VectorStore.js';
import { initLLM } from '../src/services/llm.js';
import { generateCatalogEmbeddings } from '../src/services/embeddings.js';

async function main() {
  console.log('═══════════════════════════════════════════');
  console.log('  ShopWise AI — Embedding Generation');
  console.log('═══════════════════════════════════════════\n');

  // Check for API key
  if (!process.env.GEMINI_API_KEY) {
    console.error('✗ GEMINI_API_KEY not found in .env file');
    console.error('  Copy .env.example to .env and add your key.');
    process.exit(1);
  }

  // Initialize LLM (only need Gemini for embeddings)
  initLLM({
    geminiKey: process.env.GEMINI_API_KEY,
    anthropicKey: null, // Not needed for embeddings
  });

  // Initialize database and stores
  const db = initDatabase();
  const catalogStore = new CatalogStore(db);
  const vectorStore = new VectorStore();

  // Generate embeddings
  const count = await generateCatalogEmbeddings(catalogStore, vectorStore);

  console.log(`\n✓ Done! Generated ${count} embeddings.`);
  console.log('  Saved to: src/data/embeddings.json');
  
  db.close();
}

main().catch(error => {
  console.error('✗ Embedding generation failed:', error);
  process.exit(1);
});
