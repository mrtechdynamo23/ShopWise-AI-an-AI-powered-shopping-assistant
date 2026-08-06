/**
 * VectorStore — In-Memory Vector Search Repository
 * --------------------------------------------------
 * Stores pre-computed embeddings and performs cosine similarity search.
 * With ~70 products, brute-force search is <1ms — no external vector DB needed.
 * 
 * All agents access vector search ONLY through this interface.
 * Swappable for Chroma/FAISS/Pinecone later via same API.
 */

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { cosineSimilarity } from '../utils/helpers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const EMBEDDINGS_PATH = join(__dirname, '..', 'data', 'embeddings.json');

export class VectorStore {
  constructor() {
    /**
     * In-memory store: Map<productId, number[]>
     * @type {Map<string, number[]>}
     */
    this._embeddings = new Map();
    this._dimension = null; // Set on first insertion, enforced on all subsequent
  }

  /**
   * Load pre-computed embeddings from disk.
   * Called once at server startup.
   * @param {string} [filePath] - Path to embeddings JSON file
   * @returns {number} Number of embeddings loaded
   */
  loadFromDisk(filePath) {
    const path = filePath || EMBEDDINGS_PATH;
    if (!existsSync(path)) {
      console.warn('⚠ No embeddings file found. Run: npm run generate-embeddings');
      return 0;
    }

    const data = JSON.parse(readFileSync(path, 'utf-8'));
    let count = 0;

    for (const [id, vector] of Object.entries(data)) {
      this.addEmbedding(id, vector);
      count++;
    }

    console.log(`✓ Loaded ${count} embeddings (dim=${this._dimension})`);
    return count;
  }

  /**
   * Save all embeddings to disk as JSON.
   * Called after batch embedding generation.
   * @param {string} [filePath] - Path to save embeddings JSON file
   */
  saveToDisk(filePath) {
    const path = filePath || EMBEDDINGS_PATH;
    const data = {};
    for (const [id, vector] of this._embeddings) {
      data[id] = vector;
    }
    writeFileSync(path, JSON.stringify(data));
    console.log(`✓ Saved ${this._embeddings.size} embeddings to disk`);
  }

  /**
   * Add or update an embedding for a product.
   * @param {string} id - Product ID
   * @param {number[]} vector - Embedding vector
   */
  addEmbedding(id, vector) {
    if (!Array.isArray(vector) || vector.length === 0) {
      throw new Error(`Invalid embedding for ${id}: must be a non-empty array`);
    }

    // Enforce consistent dimensions
    if (this._dimension === null) {
      this._dimension = vector.length;
    } else if (vector.length !== this._dimension) {
      throw new Error(
        `Dimension mismatch for ${id}: expected ${this._dimension}, got ${vector.length}`
      );
    }

    this._embeddings.set(id, vector);
  }

  /**
   * Get the embedding for a specific product.
   * @param {string} id - Product ID
   * @returns {number[]|null}
   */
  getEmbedding(id) {
    return this._embeddings.get(id) || null;
  }

  /**
   * Check if embeddings have been loaded.
   * @returns {boolean}
   */
  isReady() {
    return this._embeddings.size > 0;
  }

  /**
   * Get the number of stored embeddings.
   * @returns {number}
   */
  get size() {
    return this._embeddings.size;
  }

  /**
   * Search for the most similar items to a query embedding.
   * Returns items sorted by descending cosine similarity.
   * 
   * @param {number[]} queryEmbedding - The query vector
   * @param {number} [topK=20] - Number of results to return
   * @param {Set<string>} [excludeIds] - Product IDs to exclude from results
   * @returns {Array<{id: string, score: number}>} Sorted results with similarity scores
   */
  search(queryEmbedding, topK = 20, excludeIds = new Set()) {
    if (!this.isReady()) {
      console.warn('⚠ VectorStore is empty — returning no results');
      return [];
    }

    const results = [];

    for (const [id, vector] of this._embeddings) {
      if (excludeIds.has(id)) continue;

      const score = cosineSimilarity(queryEmbedding, vector);
      results.push({ id, score });
    }

    // Sort by descending similarity and take top K
    results.sort((a, b) => b.score - a.score);
    return results.slice(0, topK);
  }
}
