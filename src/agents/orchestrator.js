/**
 * Orchestrator Agent — Single Entry Point
 * -----------------------------------------
 * Classifies each incoming message into an intent category and routes
 * to the appropriate agent. Uses CHEAP/FAST tier for classification.
 * 
 * Intent categories:
 *   - browse_or_ask: User wants to find/browse products
 *   - preference_or_profile_update: User is stating a preference
 *   - cart_or_purchase_action: User wants to add/remove cart items or checkout
 *   - general_chat: Greeting, thanks, or general conversation
 * 
 * Routing rules:
 *   - Explicit UI actions (button clicks) always override text intent
 *   - Low confidence → ask ONE short clarifying question
 */

import { cheap, strong } from '../services/llm.js';

/**
 * Classify the user's message into an intent category.
 * @param {string} message - The user's message
 * @param {object} context - Additional context
 * @param {object[]} [context.conversationHistory] - Recent messages
 * @param {object} [context.profile] - Current profile summary
 * @returns {Promise<{intent: string, confidence: number, extracted_filters: object|null}>}
 */
export async function classifyIntent(message, context = {}) {
  const historySnippet = (context.conversationHistory || [])
    .slice(-4)
    .map(m => `${m.role}: ${m.content}`)
    .join('\n');

  const prompt = `You are an intent classifier for a shopping assistant. Classify the user's message into exactly ONE category.

Categories:
- browse_or_ask: User wants to find, search, browse, or ask about products (e.g., "show me headphones", "what's good for running?", "I need a gift under 2000", "tell me about this product")
- preference_or_profile_update: User is stating a personal preference or updating their profile (e.g., "I prefer organic food", "I'm vegan", "I like premium brands", "my budget is 5000")
- cart_or_purchase_action: User wants to add to cart, remove from cart, view cart, or checkout (e.g., "add this to cart", "remove the headphones", "show my cart", "I want to buy this", "checkout")
- general_chat: Greeting, thanks, goodbye, or general conversation not about shopping (e.g., "hi", "thanks", "how are you?", "what can you do?")

Recent conversation:
${historySnippet || '(no history)'}

User message: "${message}"

Respond with ONLY a JSON object (no markdown, no backticks):
{"intent": "category_name", "confidence": 0.0 to 1.0, "extracted_filters": {"category": null, "max_price": null, "tags": [], "query_essence": "the core search intent in a few words"}}

For extracted_filters:
- category: electronics, groceries, fashion, general, or null if not specified
- max_price: price in paisa if mentioned (e.g., "under 2000 rupees" = 200000), or null
- tags: relevant product tags extracted from the message
- query_essence: a brief rephrasing of what they're looking for`;

  try {
    const response = await cheap(prompt, { task: 'intent-classification', temperature: 0.05 });
    
    // Parse JSON from response (handle potential markdown wrapping)
    let cleaned = response.trim();
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
    }
    
    const parsed = JSON.parse(cleaned);
    
    // Validate intent
    const validIntents = ['browse_or_ask', 'preference_or_profile_update', 'cart_or_purchase_action', 'general_chat'];
    if (!validIntents.includes(parsed.intent)) {
      parsed.intent = 'general_chat';
      parsed.confidence = 0.5;
    }

    return {
      intent: parsed.intent,
      confidence: parsed.confidence || 0.7,
      extracted_filters: parsed.extracted_filters || null,
    };
  } catch (error) {
    console.error('[Orchestrator] Classification failed:', error.message);
    // Fallback: treat as general chat
    return { intent: 'general_chat', confidence: 0.3, extracted_filters: null };
  }
}

/**
 * Generate a conversational response using the STRONG tier.
 * This wraps agent results in warm, natural language.
 * 
 * @param {object} params
 * @param {string} params.userMessage - Original user message
 * @param {string} params.intent - Classified intent
 * @param {object} params.agentResult - Result from the routed agent
 * @param {object} params.profile - Current customer profile
 * @returns {Promise<string>} Natural language response
 */
export async function generateConversationalResponse(params) {
  const { userMessage, intent, agentResult, profile } = params;

  const systemPrompt = `You are ShopWise AI, a friendly and knowledgeable shopping assistant. You help customers find products across electronics, groceries, fashion, and general merchandise.

Your personality:
- Warm and conversational, but concise (2-4 sentences typically)
- Genuinely helpful, never pushy
- You explain WHY you recommend things based on real data provided to you
- You never fabricate reasons — only reference the signals you're given
- You acknowledge the customer's preferences when relevant
- Use Indian Rupee (₹) for prices

Customer segment: ${profile?.segment || 'new_customer'}
${profile?.active_preferences?.length ? `Known preferences: ${profile.active_preferences.map(p => `${p.type}: ${p.value}`).join(', ')}` : ''}`;

  let prompt = '';

  switch (intent) {
    case 'browse_or_ask':
      if (agentResult.products && agentResult.products.length > 0) {
        const productSummary = agentResult.products.slice(0, 5).map((p, i) =>
          `${i + 1}. ${p.name} (₹${(p.price / 100).toLocaleString('en-IN')}) — Rating: ${p.rating}/5 — Reason: ${p.explanation?.summary || 'relevant match'}`
        ).join('\n');

        prompt = `The user said: "${userMessage}"

I found these products for them:
${productSummary}

Write a brief, warm response presenting these recommendations. Reference the specific reasons each product was recommended. Don't list all products — highlight the top 2-3 and mention there are more to explore. Keep it conversational and under 100 words.`;
      } else {
        prompt = `The user said: "${userMessage}"

I couldn't find matching products. Write a brief, helpful response suggesting they try different search terms or browse a category. Keep it under 50 words.`;
      }
      break;

    case 'preference_or_profile_update':
      prompt = `The user said: "${userMessage}"

I've recorded their preference: ${JSON.stringify(agentResult.recorded_preference || {})}
Their current segment is: ${agentResult.segment || profile?.segment || 'new_customer'}

Write a brief, warm acknowledgment (1-2 sentences). Mention that you'll use this preference to personalize their recommendations.`;
      break;

    case 'cart_or_purchase_action':
      prompt = `The user said: "${userMessage}"

Action result: ${JSON.stringify(agentResult)}

Write a brief, friendly confirmation of the cart action. If items were added, express enthusiasm. If cart was shown, summarize it. Keep it under 50 words.`;
      break;

    case 'general_chat':
    default:
      prompt = `The user said: "${userMessage}"

Write a brief, friendly response. If it's a greeting, welcome them and mention you can help find products across electronics, groceries, fashion, and general merchandise. If it's a thank you, respond warmly. Keep it under 60 words.`;
      break;
  }

  try {
    return await strong(prompt, { task: 'conversational-response', systemPrompt });
  } catch (error) {
    console.error('[Orchestrator] Response generation failed:', error.message);
    // Graceful fallback
    switch (intent) {
      case 'browse_or_ask':
        return agentResult.products?.length
          ? `I found ${agentResult.products.length} products that might interest you! Take a look at the recommendations.`
          : `I couldn't find exactly what you're looking for. Try browsing a category or describing what you need differently.`;
      case 'preference_or_profile_update':
        return `Got it! I've noted your preference and will personalize recommendations accordingly.`;
      case 'cart_or_purchase_action':
        return `Done! Your cart has been updated.`;
      default:
        return `Hi there! I'm ShopWise AI, your personal shopping assistant. I can help you find great products across electronics, groceries, fashion, and more. What are you looking for today?`;
    }
  }
}

/**
 * Main orchestrator entry point. Routes messages through the full pipeline.
 * 
 * @param {object} params
 * @param {string} params.message - User message
 * @param {string} params.sessionId - Session ID
 * @param {string} [params.explicitAction] - Explicit UI action that overrides text intent
 * @param {object} params.stores - Repository interfaces { catalogStore, vectorStore, profileStore }
 * @param {object} params.agents - Agent modules { recommendation, personalization, upsell }
 * @returns {Promise<object>} Full response object with text, products, profile, etc.
 */
export async function orchestrate(params) {
  const { message, sessionId, explicitAction, stores, agents } = params;
  const { profileStore } = stores;

  // Record user message
  profileStore.addMessage(sessionId, 'user', message);
  const profile = profileStore.getProfileForDisplay(sessionId);
  const conversationHistory = profileStore.getConversationHistory(sessionId);

  // ── Step 1: Classify intent (or use explicit action) ──
  let intent, confidence, extracted_filters;

  if (explicitAction) {
    // Explicit UI action overrides text classification
    intent = explicitAction;
    confidence = 1.0;
    extracted_filters = null;
  } else {
    const classification = await classifyIntent(message, {
      conversationHistory,
      profile,
    });
    intent = classification.intent;
    confidence = classification.confidence;
    extracted_filters = classification.extracted_filters;
  }

  // ── Step 2: Low confidence → ask clarifying question ──
  if (confidence < 0.5 && !explicitAction) {
    const clarifyResponse = `I want to make sure I help you the right way! Are you looking to:\n• **Browse products** — find something specific or get recommendations\n• **Update preferences** — tell me what you like so I can personalize\n• **Manage your cart** — add, remove, or checkout\n\nWhich would you like?`;
    
    profileStore.addMessage(sessionId, 'assistant', clarifyResponse);
    return {
      text: clarifyResponse,
      intent: 'clarification_needed',
      confidence,
      products: [],
      profile: profileStore.getProfileForDisplay(sessionId),
      upsells: [],
    };
  }

  // ── Step 3: Route to appropriate agent ──
  let agentResult = {};

  switch (intent) {
    case 'browse_or_ask':
      if (agents.recommendation) {
        agentResult = await agents.recommendation.getRecommendations({
          query: message,
          filters: extracted_filters,
          sessionId,
          stores,
        });
      } else {
        // Stub: return some products from catalog
        const allProducts = stores.catalogStore.getAll();
        agentResult = {
          products: allProducts.slice(0, 6).map(p => ({
            ...p,
            explanation: { summary: 'Popular item in our catalog', confidence: 'medium', signals: [] },
          })),
        };
      }
      break;

    case 'preference_or_profile_update':
      if (agents.personalization) {
        agentResult = await agents.personalization.processPreference({
          message,
          sessionId,
          stores,
        });
      } else {
        // Stub
        agentResult = {
          recorded_preference: { type: 'general', value: message },
          segment: profile.segment,
        };
      }
      break;

    case 'cart_or_purchase_action':
      // Cart actions are handled at the API route level for explicit actions.
      // Text-based cart intents are parsed here.
      agentResult = {
        action: 'cart_info',
        cart: profileStore.getCart(sessionId),
        cart_total: profileStore.getCartTotal(sessionId),
      };
      break;

    case 'general_chat':
    default:
      agentResult = { type: 'greeting' };
      break;
  }

  // ── Step 4: Generate conversational response ──
  const responseText = await generateConversationalResponse({
    userMessage: message,
    intent,
    agentResult,
    profile,
  });

  // Record assistant response
  profileStore.addMessage(sessionId, 'assistant', responseText);

  // ── Step 5: Check for upsell opportunities ──
  let upsells = [];
  if (intent === 'cart_or_purchase_action' && agents.upsell) {
    upsells = await agents.upsell.getSuggestions({
      sessionId,
      stores,
    });
  }

  return {
    text: responseText,
    intent,
    confidence,
    products: agentResult.products || [],
    profile: profileStore.getProfileForDisplay(sessionId),
    upsells,
    agentResult,
  };
}
