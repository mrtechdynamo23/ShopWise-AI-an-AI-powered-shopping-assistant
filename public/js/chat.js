/**
 * Chat Module
 * ------------
 * Handles the chat panel: sending messages, displaying responses,
 * typing indicators, and message rendering.
 */

const Chat = {
  /** @type {HTMLElement} */
  messagesContainer: null,
  /** @type {HTMLInputElement} */
  input: null,
  /** @type {HTMLButtonElement} */
  sendButton: null,
  /** @type {boolean} */
  isProcessing: false,

  /**
   * Initialize the chat module.
   */
  init() {
    this.messagesContainer = document.getElementById('chat-messages');
    this.input = document.getElementById('chat-input');
    this.sendButton = document.getElementById('chat-send');

    // Event listeners
    this.sendButton.addEventListener('click', () => this.sendMessage());
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.sendMessage();
      }
    });
  },

  /**
   * Send a pre-defined quick prompt (from quick-prompt chips).
   * @param {string} text
   */
  sendQuick(text) {
    this.input.value = text;
    this.sendMessage();
  },

  /**
   * Send the current input message.
   */
  async sendMessage() {
    const text = this.input.value.trim();
    if (!text || this.isProcessing) return;

    this.isProcessing = true;
    this.input.value = '';
    this.input.disabled = true;
    this.sendButton.disabled = true;

    // Render user message
    this.addMessage('user', text);

    // Show typing indicator
    this.showTypingIndicator();

    try {
      // Send to backend
      const response = await Utils.api('/api/chat', {
        method: 'POST',
        body: { message: text, sessionId: App.sessionId },
      });

      // Remove typing indicator
      this.hideTypingIndicator();

      // Render assistant response
      this.addMessage('assistant', response.text);

      // Update products if recommendations were returned
      if (response.products && response.products.length > 0) {
        Products.renderProducts(response.products);
        document.getElementById('product-area-title').textContent = 'Recommended for You';
        document.getElementById('product-count').textContent = `${response.products.length} products`;
      }

      // Update profile/explainability
      if (response.profile) {
        Explainability.updateProfile(response.profile);
      }

      // Update recommendation explanations
      if (response.products && response.products.length > 0) {
        Explainability.updateRecommendations(response.products);
      }

      // Refresh LLM log
      Explainability.refreshLLMLog();

    } catch (error) {
      this.hideTypingIndicator();
      this.addMessage('assistant', `Sorry, I encountered an error: ${error.message}. Please try again.`);
      console.error('[Chat] Error:', error);
    } finally {
      this.isProcessing = false;
      this.input.disabled = false;
      this.sendButton.disabled = false;
      this.input.focus();
    }
  },

  /**
   * Add a message to the chat.
   * @param {'user' | 'assistant'} role
   * @param {string} content - Can contain markdown-like formatting
   */
  addMessage(role, content) {
    const messageEl = document.createElement('div');
    messageEl.className = `chat-message ${role}`;

    const avatar = role === 'user' ? '👤' : '🤖';

    // Simple markdown processing
    let html = Utils.escapeHtml(content);
    // Bold
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Bullet points
    html = html.replace(/^[•\-] (.+)$/gm, '<li>$1</li>');
    if (html.includes('<li>')) {
      html = html.replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>');
    }
    // Paragraphs
    html = html.split('\n\n').map(p => `<p>${p}</p>`).join('');
    html = html.replace(/\n/g, '<br>');

    messageEl.innerHTML = `
      <div class="message-avatar">${avatar}</div>
      <div class="message-content">${html}</div>
    `;

    this.messagesContainer.appendChild(messageEl);
    this.scrollToBottom();
  },

  /**
   * Show typing indicator.
   */
  showTypingIndicator() {
    const indicator = document.createElement('div');
    indicator.className = 'chat-message assistant';
    indicator.id = 'typing-indicator';
    indicator.innerHTML = `
      <div class="message-avatar">🤖</div>
      <div class="message-content">
        <div class="typing-indicator">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
      </div>
    `;
    this.messagesContainer.appendChild(indicator);
    this.scrollToBottom();
  },

  /**
   * Hide typing indicator.
   */
  hideTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) indicator.remove();
  },

  /**
   * Scroll chat to bottom.
   */
  scrollToBottom() {
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  },
};
