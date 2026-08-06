/**
 * App Module — Main Application Controller
 * -------------------------------------------
 * Initializes all modules, manages session, and handles persona loading.
 */

const App = {
  /** @type {string} */
  sessionId: null,

  /**
   * Initialize the application.
   */
  async init() {
    console.log('🛍️ ShopWise AI — Initializing...');

    // Generate session ID
    this.sessionId = Utils.generateSessionId();
    console.log(`Session: ${this.sessionId}`);

    // Initialize all modules
    Chat.init();
    Products.init();
    Cart.init();
    Explainability.init();

    // Load personas for demo selector
    await this.loadPersonaSelector();

    // Persona selection handler
    document.getElementById('persona-select').addEventListener('change', (e) => {
      this.selectPersona(e.target.value);
    });

    console.log('✓ ShopWise AI — Ready!');
  },

  /**
   * Load persona options into the selector.
   */
  async loadPersonaSelector() {
    try {
      const personas = await Utils.api('/api/personas');
      const select = document.getElementById('persona-select');

      for (const persona of personas) {
        const option = document.createElement('option');
        option.value = persona.id;
        option.textContent = `${persona.name} (${persona.segment}) — ${persona.purchase_count} orders`;
        select.appendChild(option);
      }
    } catch (error) {
      console.error('[App] Failed to load personas:', error);
    }
  },

  /**
   * Select and load a persona.
   * @param {string} personaId - Persona ID or empty string for new customer
   */
  async selectPersona(personaId) {
    // Generate new session for persona switch
    this.sessionId = Utils.generateSessionId();

    if (!personaId) {
      // New customer — blank profile
      Explainability.updateProfile({
        segment: 'new_customer',
        active_preferences: [],
        all_preferences: [],
        inferred_signals: {},
      });
      return;
    }

    try {
      const result = await Utils.api('/api/personas/load', {
        method: 'POST',
        body: { sessionId: this.sessionId, personaId },
      });

      // Update explainability panel
      Explainability.updateProfile(result.profile);

      // Add welcome message for persona
      Chat.addMessage('assistant',
        `Welcome back, **${result.persona.name}**! I've loaded your profile and preferences. Your segment is **${result.profile.segment}**. How can I help you today?`
      );

    } catch (error) {
      console.error('[App] Persona load failed:', error);
    }
  },
};

// ── Start the app when DOM is ready ──
document.addEventListener('DOMContentLoaded', () => App.init());
