/**
 * LLM Service — Model Routing Layer
 * -----------------------------------
 * Central gateway for all LLM calls. Implements the model routing strategy:
 * 
 * CHEAP/FAST tier (Gemini Flash-Lite):
 *   - Intent classification, segmentation tagging, filter extraction
 * 
 * STRONG tier (Claude Sonnet):
 *   - Conversational replies, recommendation explanations, upsell rationale
 * 
 * EMBED tier (Gemini Embedding):
 *   - Text embedding for catalog and query vectors
 * 
 * Every call is logged with the tier used, for demo/judge visibility.
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import Anthropic from '@anthropic-ai/sdk';

// ── Tier labels for logging ──
const TIERS = {
  CHEAP: 'CHEAP/FAST (Gemini)',
  STRONG: 'STRONG (Claude)',
  EMBED: 'EMBED (Gemini)',
};

let genAI = null;
let anthropic = null;
let callLog = []; // Tracks all LLM calls for demo visibility

/**
 * Initialize LLM clients with API keys.
 * Must be called once at server startup.
 * @param {{ geminiKey: string, anthropicKey: string }} keys
 */
export function initLLM({ geminiKey, anthropicKey }) {
  if (geminiKey) {
    genAI = new GoogleGenerativeAI(geminiKey);
    console.log('✓ Gemini client initialized (cheap/fast + embed tier)');
  } else {
    console.warn('⚠ No GEMINI_API_KEY — cheap/fast and embed tiers will fail');
  }

  if (anthropicKey) {
    anthropic = new Anthropic({ apiKey: anthropicKey });
    console.log('✓ Anthropic client initialized (strong tier)');
  } else {
    console.warn('⚠ No ANTHROPIC_API_KEY — strong tier will fall back to Gemini');
  }
}

/**
 * Log an LLM call for demo visibility.
 * @param {string} tier
 * @param {string} task
 * @param {number} durationMs
 * @param {boolean} success
 */
/**
 * Log an LLM call for demo visibility.
 * @param {string} tier
 * @param {string} task
 * @param {number} durationMs
 * @param {boolean} success
 */
function logCall(tier, task, durationMs, success) {
  const entry = {
    tier,
    task,
    durationMs,
    success,
    timestamp: new Date().toISOString(),
  };
  callLog.push(entry);
  // Keep only last 100 entries
  if (callLog.length > 100) callLog.shift();
  
  const icon = success ? '✓' : '✗';
  console.log(`  [LLM] ${icon} ${tier} | ${task} | ${durationMs}ms`);
}

/**
 * Helper to retry a function with exponential backoff on 429 rate limit errors.
 * @param {Function} fn - Async function to execute
 * @param {number} [retries=3] - Number of retries
 * @param {number} [delay=1000] - Initial delay in ms
 * @returns {Promise<any>}
 */
async function retryWithBackoff(fn, retries = 3, delay = 1000) {
  try {
    return await fn();
  } catch (error) {
    const isRateLimit = error.message && (
      error.message.includes('429') ||
      error.message.toLowerCase().includes('resource has been exhausted') ||
      error.message.toLowerCase().includes('quota') ||
      error.status === 429
    );
    if (isRateLimit && retries > 0) {
      console.warn(`  [LLM] Rate limit hit. Retrying in ${delay}ms... (${retries} retries left)`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return retryWithBackoff(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

/**
 * Get the LLM call log (for the explainability panel / demo).
 * @returns {object[]}
 */
export function getLLMCallLog() {
  return [...callLog];
}

/**
 * CHEAP/FAST tier — Gemini Flash-Lite
 * For: intent classification, segmentation, filter extraction, structured output.
 * 
 * @param {string} prompt - The prompt to send
 * @param {object} [options]
 * @param {string} [options.task='generic'] - Task label for logging
 * @param {number} [options.maxTokens=1024] - Maximum output tokens
 * @param {number} [options.temperature=0.1] - Low temperature for deterministic output
 * @returns {Promise<string>} The model response text
 */
export async function cheap(prompt, options = {}) {
  const { task = 'generic', maxTokens = 1024, temperature = 0.1 } = options;
  const start = Date.now();

  try {
    if (!genAI) throw new Error('Gemini client not initialized');

    const model = genAI.getGenerativeModel({
      model: 'gemini-3.1-flash-lite',
      generationConfig: {
        maxOutputTokens: maxTokens,
        temperature,
      },
    });

    const text = await retryWithBackoff(async () => {
      const result = await model.generateContent(prompt);
      return result.response.text();
    });

    logCall(TIERS.CHEAP, task, Date.now() - start, true);
    return text;
  } catch (error) {
    logCall(TIERS.CHEAP, task, Date.now() - start, false);
    console.error(`[LLM] Cheap tier error (${task}):`, error.message);
    throw error;
  }
}

/**
 * STRONG tier — Claude Sonnet (falls back to Gemini Pro if no Anthropic key)
 * For: conversational replies, recommendation explanations, upsell rationale.
 * 
 * @param {string} prompt - The prompt to send
 * @param {object} [options]
 * @param {string} [options.task='generic'] - Task label for logging
 * @param {string} [options.systemPrompt] - System prompt for Claude
 * @param {number} [options.maxTokens=1024] - Maximum output tokens
 * @param {number} [options.temperature=0.7] - Higher temperature for natural language
 * @returns {Promise<string>} The model response text
 */
export async function strong(prompt, options = {}) {
  const { task = 'generic', systemPrompt, maxTokens = 1024, temperature = 0.7 } = options;
  const start = Date.now();

  // Try Claude first
  if (anthropic) {
    try {
      const messageParams = {
        model: 'claude-sonnet-4-20250514',
        max_tokens: maxTokens,
        messages: [{ role: 'user', content: prompt }],
      };
      if (systemPrompt) {
        messageParams.system = systemPrompt;
      }

      const text = await retryWithBackoff(async () => {
        const message = await anthropic.messages.create(messageParams);
        return message.content[0].text;
      });

      logCall(TIERS.STRONG, task, Date.now() - start, true);
      return text;
    } catch (error) {
      console.warn(`[LLM] Claude failed for ${task}, falling back to Gemini:`, error.message);
    }
  }

  // Fallback to Gemini Pro/Flash
  try {
    if (!genAI) throw new Error('No LLM client available');

    const fullPrompt = systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt;
    const model = genAI.getGenerativeModel({
      model: 'gemini-3.1-flash-lite',
      generationConfig: {
        maxOutputTokens: maxTokens,
        temperature,
      },
    });

    const text = await retryWithBackoff(async () => {
      const result = await model.generateContent(fullPrompt);
      return result.response.text();
    });

    logCall(TIERS.STRONG + ' (fallback: Gemini)', task, Date.now() - start, true);
    return text;
  } catch (error) {
    logCall(TIERS.STRONG, task, Date.now() - start, false);
    console.error(`[LLM] Strong tier error (${task}):`, error.message);
    throw error;
  }
}

/**
 * EMBED tier — Gemini Embedding Model
 * For: generating text embeddings for catalog items and user queries.
 * 
 * @param {string} text - Text to embed
 * @param {object} [options]
 * @param {string} [options.task='embedding'] - Task label for logging
 * @returns {Promise<number[]>} Embedding vector
 */
export async function embed(text, options = {}) {
  const { task = 'embedding' } = options;
  const start = Date.now();

  try {
    if (!genAI) throw new Error('Gemini client not initialized');

    const model = genAI.getGenerativeModel({ model: 'gemini-embedding-001' });
    
    const values = await retryWithBackoff(async () => {
      const result = await model.embedContent(text);
      return result.embedding.values;
    });

    logCall(TIERS.EMBED, task, Date.now() - start, true);
    return values;
  } catch (error) {
    logCall(TIERS.EMBED, task, Date.now() - start, false);
    console.error(`[LLM] Embed tier error (${task}):`, error.message);
    throw error;
  }
}

/**
 * Batch embed multiple texts (with rate limiting).
 * @param {Array<{id: string, text: string}>} items - Items to embed
 * @param {number} [delayMs=100] - Delay between calls to avoid rate limits
 * @returns {Promise<Map<string, number[]>>} Map of id → embedding vector
 */
export async function batchEmbed(items, delayMs = 100) {
  const results = new Map();
  let completed = 0;

  for (const item of items) {
    try {
      const vector = await embed(item.text, { task: `batch-embed-${item.id}` });
      results.set(item.id, vector);
      completed++;

      if (completed % 10 === 0) {
        console.log(`  Embedded ${completed}/${items.length} items...`);
      }

      // Rate limiting delay
      if (delayMs > 0 && completed < items.length) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    } catch (error) {
      console.error(`  Failed to embed ${item.id}:`, error.message);
      // Continue with remaining items
    }
  }

  console.log(`✓ Batch embedding complete: ${results.size}/${items.length} successful`);
  return results;
}
