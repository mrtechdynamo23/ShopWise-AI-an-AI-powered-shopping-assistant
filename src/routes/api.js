/**
 * API Routes
 * -----------
 * RESTful API endpoints for the shopping assistant.
 * All routes are mounted under /api.
 */

import { Router } from 'express';
import { orchestrate } from '../agents/orchestrator.js';
import * as recommendation from '../agents/recommendation.js';
import * as personalization from '../agents/personalization.js';
import * as upsell from '../agents/upsell.js';
import { getLLMCallLog } from '../services/llm.js';
import { formatPrice } from '../utils/helpers.js';

/**
 * Create API router with injected dependencies.
 * @param {object} stores - { catalogStore, vectorStore, profileStore }
 * @param {object} personas - Loaded personas data
 * @returns {Router}
 */
export function createApiRouter(stores, personas) {
  const router = Router();
  const agents = { recommendation, personalization, upsell };

  // ════════════════════════════════════════════
  //  CHAT — Main conversational endpoint
  // ════════════════════════════════════════════

  router.post('/chat', async (req, res) => {
    try {
      const { message, sessionId } = req.body;

      if (!message || !sessionId) {
        return res.status(400).json({ error: 'message and sessionId are required' });
      }

      const result = await orchestrate({
        message,
        sessionId,
        stores,
        agents,
      });

      res.json(result);
    } catch (error) {
      console.error('[API] /chat error:', error);
      res.status(500).json({ error: 'Internal server error', detail: error.message });
    }
  });

  // ════════════════════════════════════════════
  //  PRODUCTS — Browse catalog
  // ════════════════════════════════════════════

  router.get('/products', (req, res) => {
    try {
      const { category } = req.query;
      let products;

      if (category) {
        products = stores.catalogStore.getByCategory(category);
      } else {
        products = stores.catalogStore.getAll();
      }

      res.json({ products, count: products.length });
    } catch (error) {
      console.error('[API] /products error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  router.get('/products/:id', (req, res) => {
    try {
      const product = stores.catalogStore.getById(req.params.id);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }
      res.json(product);
    } catch (error) {
      console.error('[API] /products/:id error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // ════════════════════════════════════════════
  //  CART — Shopping cart management
  // ════════════════════════════════════════════

  router.post('/cart/add', async (req, res) => {
    try {
      const { sessionId, productId, quantity = 1 } = req.body;

      if (!sessionId || !productId) {
        return res.status(400).json({ error: 'sessionId and productId are required' });
      }

      const product = stores.catalogStore.getById(productId);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      stores.profileStore.addToCart(sessionId, product, quantity);

      // Get upsell suggestions after adding to cart
      let upsells = [];
      try {
        upsells = await agents.upsell.getSuggestions({ sessionId, stores });
      } catch (e) {
        console.warn('[API] Upsell suggestion failed:', e.message);
      }

      res.json({
        success: true,
        action: 'added',
        product: { id: product.id, name: product.name, price: product.price },
        cart: stores.profileStore.getCart(sessionId),
        cart_total: stores.profileStore.getCartTotal(sessionId),
        upsells,
      });
    } catch (error) {
      console.error('[API] /cart/add error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  router.post('/cart/remove', (req, res) => {
    try {
      const { sessionId, productId } = req.body;

      if (!sessionId || !productId) {
        return res.status(400).json({ error: 'sessionId and productId are required' });
      }

      stores.profileStore.removeFromCart(sessionId, productId);

      res.json({
        success: true,
        action: 'removed',
        cart: stores.profileStore.getCart(sessionId),
        cart_total: stores.profileStore.getCartTotal(sessionId),
      });
    } catch (error) {
      console.error('[API] /cart/remove error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  router.get('/cart', (req, res) => {
    try {
      const { sessionId } = req.query;
      if (!sessionId) {
        return res.status(400).json({ error: 'sessionId is required' });
      }

      res.json({
        cart: stores.profileStore.getCart(sessionId),
        cart_total: stores.profileStore.getCartTotal(sessionId),
      });
    } catch (error) {
      console.error('[API] /cart error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // ════════════════════════════════════════════
  //  CHECKOUT — Mock checkout flow
  // ════════════════════════════════════════════

  router.post('/checkout', (req, res) => {
    try {
      const { sessionId } = req.body;
      if (!sessionId) {
        return res.status(400).json({ error: 'sessionId is required' });
      }

      const cart = stores.profileStore.getCart(sessionId);
      if (cart.length === 0) {
        return res.status(400).json({ error: 'Cart is empty' });
      }

      const total = stores.profileStore.getCartTotal(sessionId);
      const orderSummary = {
        orderId: `ORD-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
        items: cart.map(item => ({
          id: item.product.id,
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
        })),
        total,
        total_formatted: formatPrice(total),
        status: 'confirmed',
        message: 'Order placed successfully!',
        timestamp: new Date().toISOString(),
      };

      // Clear cart
      stores.profileStore.clearCart(sessionId);

      res.json(orderSummary);
    } catch (error) {
      console.error('[API] /checkout error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // ════════════════════════════════════════════
  //  PROFILE — Customer profile & explainability
  // ════════════════════════════════════════════

  router.get('/profile', (req, res) => {
    try {
      const { sessionId } = req.query;
      if (!sessionId) {
        return res.status(400).json({ error: 'sessionId is required' });
      }

      res.json(stores.profileStore.getProfileForDisplay(sessionId));
    } catch (error) {
      console.error('[API] /profile error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // ════════════════════════════════════════════
  //  PERSONAS — Load mock personas for demo
  // ════════════════════════════════════════════

  router.get('/personas', (req, res) => {
    try {
      res.json(personas.map(p => ({
        id: p.id,
        name: p.name,
        segment: p.segment,
        preference_count: p.stated_preferences?.length || 0,
        purchase_count: p.purchase_history?.length || 0,
      })));
    } catch (error) {
      console.error('[API] /personas error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  router.post('/personas/load', (req, res) => {
    try {
      const { sessionId, personaId } = req.body;
      if (!sessionId || !personaId) {
        return res.status(400).json({ error: 'sessionId and personaId are required' });
      }

      const persona = personas.find(p => p.id === personaId);
      if (!persona) {
        return res.status(404).json({ error: 'Persona not found' });
      }

      personalization.loadPersona(sessionId, persona, stores);

      // Recompute segment based on actual data
      const segment = personalization.computeSegment(sessionId, stores);
      stores.profileStore.setSegment(sessionId, segment);

      res.json({
        success: true,
        persona: { id: persona.id, name: persona.name },
        profile: stores.profileStore.getProfileForDisplay(sessionId),
      });
    } catch (error) {
      console.error('[API] /personas/load error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // ════════════════════════════════════════════
  //  UPSELL — Decline a bundle suggestion
  // ════════════════════════════════════════════

  router.post('/upsell/decline', (req, res) => {
    try {
      const { sessionId, bundleKey } = req.body;
      if (!sessionId || !bundleKey) {
        return res.status(400).json({ error: 'sessionId and bundleKey are required' });
      }

      upsell.declineBundle(sessionId, bundleKey, stores);
      res.json({ success: true });
    } catch (error) {
      console.error('[API] /upsell/decline error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // ════════════════════════════════════════════
  //  DEBUG — LLM call log (for demo/judges)
  // ════════════════════════════════════════════

  router.get('/debug/llm-log', (req, res) => {
    res.json(getLLMCallLog());
  });

  return router;
}
