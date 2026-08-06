/**
 * ShopWise AI — Express Server Entry Point
 * -------------------------------------------
 * Initializes database, stores, LLM clients, and serves the application.
 */

import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

import { initDatabase } from './src/db/init.js';
import { CatalogStore } from './src/stores/CatalogStore.js';
import { VectorStore } from './src/stores/VectorStore.js';
import { ProfileStore } from './src/stores/ProfileStore.js';
import { initLLM } from './src/services/llm.js';
import { createApiRouter } from './src/routes/api.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, '.env') });

const PORT = process.env.PORT || 3000;

async function main() {
  console.log('═══════════════════════════════════════════════════');
  console.log('  ShopWise AI — Agentic Shopping Assistant');
  console.log('  Hexaware Mavericks Designathon');
  console.log('═══════════════════════════════════════════════════\n');

  // ── 1. Initialize Database ──
  console.log('Initializing database...');
  const db = initDatabase();

  // ── 2. Initialize Stores (Repository Interfaces) ──
  const catalogStore = new CatalogStore(db);
  const vectorStore = new VectorStore();
  const profileStore = new ProfileStore();

  // Load pre-computed embeddings
  const embeddingCount = vectorStore.loadFromDisk();
  if (embeddingCount === 0) {
    console.warn('⚠ No embeddings loaded. Run: npm run generate-embeddings');
    console.warn('  Recommendations will use text-search fallback.\n');
  }

  const stores = { catalogStore, vectorStore, profileStore };

  // ── 3. Initialize LLM Clients ──
  initLLM({
    geminiKey: process.env.GEMINI_API_KEY,
    anthropicKey: process.env.ANTHROPIC_API_KEY,
  });

  // ── 4. Load Personas Data ──
  const personas = JSON.parse(
    readFileSync(join(__dirname, 'src', 'data', 'personas.json'), 'utf-8')
  );
  console.log(`✓ Loaded ${personas.length} mock personas`);

  // ── 5. Create Express App ──
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());

  // Serve static frontend
  app.use(express.static(join(__dirname, 'public')));

  // API routes
  app.use('/api', createApiRouter(stores, personas));

  // Health check
  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      embeddings_loaded: vectorStore.isReady(),
      embedding_count: vectorStore.size,
      catalog_size: catalogStore.getAll().length,
      gemini_configured: !!process.env.GEMINI_API_KEY,
      anthropic_configured: !!process.env.ANTHROPIC_API_KEY,
    });
  });

  // SPA fallback — serve index.html for non-API, non-static routes
  app.get('*', (req, res) => {
    res.sendFile(join(__dirname, 'public', 'index.html'));
  });

  // ── 6. Start Server ──
  app.listen(PORT, () => {
    console.log(`\n✓ ShopWise AI is running at http://localhost:${PORT}`);
    console.log(`  Health check: http://localhost:${PORT}/health`);
    console.log(`  API base:     http://localhost:${PORT}/api\n`);
  });

  // Graceful shutdown
  process.on('SIGINT', () => {
    console.log('\nShutting down...');
    db.close();
    process.exit(0);
  });
}

main().catch(error => {
  console.error('✗ Server failed to start:', error);
  process.exit(1);
});
