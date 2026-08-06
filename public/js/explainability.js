/**
 * Explainability Module
 * ----------------------
 * Manages the explainability panel: profile display, preference tracking,
 * signal strips per recommendation, LLM call log, segment badge.
 * 
 * This is the named differentiator — give it real visual weight.
 */

const Explainability = {
  /**
   * Initialize the explainability module.
   */
  init() {
    // Toggle panel on mobile
    document.getElementById('explain-toggle').addEventListener('click', () => {
      const panel = document.getElementById('explain-panel');
      panel.classList.toggle('collapsed');
      panel.classList.toggle('show-mobile');
    });

    document.getElementById('explain-close').addEventListener('click', () => {
      const panel = document.getElementById('explain-panel');
      panel.classList.add('collapsed');
      panel.classList.remove('show-mobile');
    });
  },

  /**
   * Update profile display in the explainability panel.
   * @param {object} profile
   */
  updateProfile(profile) {
    // Update segment badge (both in panel and persona bar)
    const segmentClasses = {
      new_customer: 'segment-new_customer',
      deal_seeker: 'segment-deal_seeker',
      premium_loyalist: 'segment-premium_loyalist',
    };

    const segmentEls = [
      document.getElementById('explain-segment'),
      document.getElementById('segment-badge'),
    ];

    for (const el of segmentEls) {
      if (el) {
        el.className = `segment-badge ${segmentClasses[profile.segment] || 'segment-new_customer'}`;
        el.textContent = profile.segment;
      }
    }

    // Update preferences
    const prefsEl = document.getElementById('explain-preferences');
    if (profile.all_preferences && profile.all_preferences.length > 0) {
      prefsEl.innerHTML = `
        <div class="explain-label" style="margin-bottom:6px;">Stated Preferences</div>
        ${profile.all_preferences.map(p => `
          <span class="explain-pref-tag ${p.superseded ? 'superseded' : ''}" title="${p.timestamp}">
            ${Utils.escapeHtml(p.type)}: ${Utils.escapeHtml(p.value)}
            ${p.superseded ? ' (superseded)' : ''}
          </span>
        `).join('')}
      `;
    } else if (profile.active_preferences && profile.active_preferences.length > 0) {
      prefsEl.innerHTML = `
        <div class="explain-label" style="margin-bottom:6px;">Stated Preferences</div>
        ${profile.active_preferences.map(p => `
          <span class="explain-pref-tag">
            ${Utils.escapeHtml(p.type)}: ${Utils.escapeHtml(p.value)}
          </span>
        `).join('')}
      `;
    } else {
      prefsEl.innerHTML = '<div class="explain-label" style="font-style:italic;color:var(--color-text-muted)">No preferences stated yet. Try saying "I prefer organic food"!</div>';
    }

    // Update inferred signals
    const signalsEl = document.getElementById('explain-signals');
    const signals = profile.inferred_signals;
    if (signals) {
      const parts = [];
      if (signals.categories_viewed && signals.categories_viewed.length > 0) {
        parts.push(`<div class="explain-label" style="margin-bottom:4px;margin-top:8px;">Categories Browsed</div>`);
        parts.push(signals.categories_viewed.map(c =>
          `<span class="explain-signal-tag">${Utils.categoryIcon(c)} ${c}</span>`
        ).join(''));
      }
      if (signals.tags_interacted && signals.tags_interacted.length > 0) {
        parts.push(`<div class="explain-label" style="margin-bottom:4px;margin-top:8px;">Tags Interacted</div>`);
        parts.push(signals.tags_interacted.slice(0, 10).map(t =>
          `<span class="explain-signal-tag">🏷️ ${t}</span>`
        ).join(''));
      }
      signalsEl.innerHTML = parts.join('') || '';
    }
  },

  /**
   * Update recommendation explanations in the panel.
   * @param {object[]} products - Products with explanation payloads
   */
  updateRecommendations(products) {
    const container = document.getElementById('explain-recommendations');

    if (!products || products.length === 0) {
      container.innerHTML = '<p class="explain-placeholder">No recommendations to explain yet.</p>';
      return;
    }

    container.innerHTML = products.slice(0, 6).map(product => {
      const explanation = product.explanation;
      if (!explanation) return '';

      const confidenceClass = `confidence-${explanation.confidence || 'medium'}`;

      // Signal strip for explainability panel
      const signalTypes = ['semantic_match', 'rating', 'category_preference', 'tag_match', 'price_fit', 'past_purchase'];
      const activeSignalTypes = new Set((explanation.signals || []).map(s => s.type));

      const signalStripHtml = signalTypes.map(type => {
        const isLit = activeSignalTypes.has(type);
        const signal = (explanation.signals || []).find(s => s.type === type);
        const title = signal ? signal.label : type.replace(/_/g, ' ');
        return `<span class="signal-icon ${isLit ? 'lit' : 'dim'}" title="${Utils.escapeHtml(title)}">${Utils.signalIcon(type)}</span>`;
      }).join('');

      return `
        <div class="explain-rec-card">
          <div class="explain-rec-name">
            ${Utils.escapeHtml(product.name)}
            <span class="explain-rec-confidence ${confidenceClass}">${explanation.confidence || 'medium'}</span>
          </div>
          <div class="signal-strip">${signalStripHtml}</div>
          <div style="margin-top:6px;font-size:0.75rem;color:var(--color-text-secondary);">
            ${(explanation.signals || []).map(s =>
              `<div style="margin:2px 0;">• ${Utils.escapeHtml(s.label)}</div>`
            ).join('')}
          </div>
        </div>
      `;
    }).join('');
  },

  /**
   * Refresh the LLM call log from the server.
   */
  async refreshLLMLog() {
    try {
      const log = await Utils.api('/api/debug/llm-log');
      const container = document.getElementById('explain-llm-log');

      if (log.length === 0) {
        container.innerHTML = '<p class="explain-placeholder">No LLM calls yet.</p>';
        return;
      }

      // Show latest 15 entries
      container.innerHTML = log.slice(-15).reverse().map(entry => {
        let tierClass = 'cheap';
        if (entry.tier.includes('Claude') || entry.tier.includes('STRONG')) tierClass = 'strong';
        if (entry.tier.includes('EMBED')) tierClass = 'embed';

        return `
          <div class="llm-log-entry">
            <span class="llm-tier ${tierClass}">${entry.tier.split('(')[0].trim()}</span>
            <span>${entry.task}</span>
            <span class="llm-time">${entry.durationMs}ms</span>
          </div>
        `;
      }).join('');
    } catch (error) {
      console.error('[Explainability] LLM log refresh failed:', error);
    }
  },

  /**
   * Refresh the profile display from the server.
   */
  async refreshProfile() {
    try {
      const profile = await Utils.api(`/api/profile?sessionId=${App.sessionId}`);
      this.updateProfile(profile);
    } catch (error) {
      console.error('[Explainability] Profile refresh failed:', error);
    }
  },
};
