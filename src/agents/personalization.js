/**
 * Personalization & Segmentation Agent
 * ---------------------------------------
 * Maintains a live customer profile per session:
 *   - stated_preferences: explicit, timestamped, append-only
 *   - inferred_signals: behavioral (categories viewed, etc.)
 *   - segment: computed from auditable RFM-style rules
 * 
 * Segment rules:
 *   - new_customer: fewer than 2 past orders
 *   - deal_seeker: avg order value < catalog median AND ≥50% used discount
 *   - premium_loyalist: 3+ orders in last 90 days AND avg order value in top 25%
 * 
 * Uses CHEAP/FAST tier for preference extraction from natural language.
 */

import { cheap } from '../services/llm.js';

/**
 * Process a user message that states a preference.
 * Extracts structured preference data and updates the profile.
 * 
 * @param {object} params
 * @param {string} params.message - User's message
 * @param {string} params.sessionId
 * @param {object} params.stores - { catalogStore, vectorStore, profileStore }
 * @returns {Promise<{recorded_preference: object, segment: string, profile: object}>}
 */
export async function processPreference(params) {
  const { message, sessionId, stores } = params;
  const { profileStore } = stores;

  // ── Extract structured preference using cheap tier ──
  const extracted = await extractPreference(message);

  if (extracted) {
    profileStore.addStatedPreference(sessionId, {
      type: extracted.type,
      value: extracted.value,
    });
  }

  // ── Recompute segment ──
  const segment = computeSegment(sessionId, stores);
  profileStore.setSegment(sessionId, segment);

  return {
    recorded_preference: extracted || { type: 'general', value: message },
    segment,
    profile: profileStore.getProfileForDisplay(sessionId),
  };
}

/**
 * Extract a structured preference from a natural language message.
 * Uses the CHEAP/FAST LLM tier.
 * 
 * @param {string} message
 * @returns {Promise<{type: string, value: string}|null>}
 */
async function extractPreference(message) {
  const prompt = `Extract a shopping preference from this message. Return ONLY a JSON object (no markdown, no backticks).

Preference types:
- "dietary": food restrictions (vegan, vegetarian, organic, gluten-free, etc.)
- "category": preferred shopping category (electronics, groceries, fashion, general)
- "price_sensitivity": budget level (budget, mid-range, premium)
- "style": fashion/aesthetic preference (minimalist, casual, formal, streetwear, traditional, etc.)
- "brand_affinity": brand preference level (premium, value, eco-friendly)
- "material": preferred materials (natural-fabrics, leather, cotton, bamboo, etc.)
- "lifestyle": lifestyle context (fitness, yoga, wellness, outdoor, travel, work-from-home, etc.)
- "interest": specific interest areas (home-decor, cooking, tech, reading, etc.)
- "use_case": specific use case (gifting, daily-use, special-occasion, etc.)

Message: "${message}"

{"type": "preference_type", "value": "preference_value"}

If no clear preference can be extracted, respond: {"type": null, "value": null}`;

  try {
    const response = await cheap(prompt, { task: 'preference-extraction', temperature: 0.05 });
    
    let cleaned = response.trim();
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
    }
    
    const parsed = JSON.parse(cleaned);
    
    if (parsed.type && parsed.value) {
      return { type: parsed.type, value: parsed.value };
    }
    return null;
  } catch (error) {
    console.error('[Personalization] Preference extraction failed:', error.message);
    return null;
  }
}

/**
 * Compute the customer segment using auditable RFM-style rules.
 * Rules are deterministic, not black-box.
 * 
 * @param {string} sessionId
 * @param {object} stores - { catalogStore, profileStore }
 * @returns {'new_customer' | 'deal_seeker' | 'premium_loyalist'}
 */
export function computeSegment(sessionId, stores) {
  const { catalogStore, profileStore } = stores;
  const profile = profileStore.getProfile(sessionId);

  // If no customer ID (truly new session, no persona), they're new
  if (!profile.customerId) {
    return 'new_customer';
  }

  const allOrders = catalogStore.getPurchaseHistory(profile.customerId);
  const orderCount = allOrders.length;

  // Rule 1: new_customer — fewer than 2 past orders
  if (orderCount < 2) {
    return 'new_customer';
  }

  // Calculate metrics
  const totalSpent = allOrders.reduce((sum, o) => sum + o.price_paid * o.quantity, 0);
  const avgOrderValue = totalSpent / orderCount;
  const discountedOrders = allOrders.filter(o => o.used_discount === 1).length;
  const discountRate = discountedOrders / orderCount;
  const catalogMedian = catalogStore.getMedianPrice();
  const top25Threshold = catalogStore.getPriceAtPercentile(0.75);

  // Rule 2: deal_seeker — avg order value < catalog median AND ≥50% used discount
  if (avgOrderValue < catalogMedian && discountRate >= 0.5) {
    return 'deal_seeker';
  }

  // Rule 3: premium_loyalist — 3+ orders in last 90 days AND avg order value in top 25%
  const recentOrders = catalogStore.getRecentOrders(profile.customerId, 90);
  if (recentOrders.length >= 3 && avgOrderValue >= top25Threshold) {
    return 'premium_loyalist';
  }

  // Default: new_customer (doesn't fit other segments)
  return 'new_customer';
}

/**
 * Initialize a session with a persona's data.
 * Loads purchase history and preferences from a mock persona.
 * 
 * @param {string} sessionId
 * @param {object} persona - Persona object from personas.json
 * @param {object} stores - { profileStore }
 */
export function loadPersona(sessionId, persona, stores) {
  const { profileStore } = stores;

  const profile = profileStore.createProfile(sessionId, {
    customerId: persona.id,
    personaName: persona.name,
    stated_preferences: persona.stated_preferences || [],
    segment: persona.segment || 'new_customer',
  });

  return profile;
}
