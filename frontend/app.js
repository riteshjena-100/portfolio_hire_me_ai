(function () {
  const API_BASE_URL = 'http://127.0.0.1:8000';

  const htmlEl = document.documentElement;
  const lightBtn = document.getElementById('theme-light-btn');
  const darkBtn = document.getElementById('theme-dark-btn');
  const rail = document.getElementById('context-rail');
  const railBackdrop = document.getElementById('rail-backdrop');
  const openRailBtn = document.getElementById('open-rail-btn');
  const closeRailBtn = document.getElementById('close-rail-btn');
  const newChatBtn = document.getElementById('new-chat-btn');
  const chatThread = document.getElementById('chat-thread');
  const starterChipsContainer = document.getElementById('starter-chips-container');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');
  const sendBtn = document.getElementById('send-btn');

  function setTheme(mode) {
    const isDark = mode === 'dark';
    htmlEl.classList.toggle('dark', isDark);
    lightBtn.setAttribute('aria-pressed', String(!isDark));
    darkBtn.setAttribute('aria-pressed', String(isDark));
    localStorage.setItem('hireme-theme', mode);
  }

  setTheme(localStorage.getItem('hireme-theme') || 'light');
  lightBtn.addEventListener('click', () => setTheme('light'));
  darkBtn.addEventListener('click', () => setTheme('dark'));

  function openRail() {
    rail.classList.remove('-translate-x-full');
    railBackdrop.classList.remove('hidden');
  }

  function closeRail() {
    rail.classList.add('-translate-x-full');
    railBackdrop.classList.add('hidden');
  }

  openRailBtn.addEventListener('click', openRail);
  closeRailBtn.addEventListener('click', closeRail);
  railBackdrop.addEventListener('click', closeRail);

  function setDefaultQuestionsVisible(visible) {
    if (starterChipsContainer) {
      starterChipsContainer.classList.toggle('hidden', !visible);
    }
  }

  function getCurrentTime() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function appendUserMessage(text) {
    const row = document.createElement('div');
    row.className = 'flex justify-end';
    row.innerHTML = `
      <div class="max-w-xl rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-gutter-md py-gutter-sm">
        <p class="font-body text-body-md text-pretty whitespace-pre-wrap"></p>
      </div>
    `;
    row.querySelector('p').textContent = text;
    chatThread.appendChild(row);
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }

  function createAssistantBubble() {
    const row = document.createElement('div');
    row.className = 'flex items-start gap-gutter-md';
    row.innerHTML = `
      <div class="w-8 h-8 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container flex items-center justify-center shrink-0 mt-0.5">
        <svg width="18" height="18" aria-hidden="true">
          <use href="#ai-logo-mark"></use>
        </svg>
      </div>
      <div class="flex-1 flex flex-col gap-gutter-xs min-w-0">
        <div class="flex items-center gap-gutter-sm">
          <span class="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">HireMe AI</span>
          <span class="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${getCurrentTime()}</span>
        </div>
        <div class="msg-body font-body text-body-lg text-light-on-surface dark:text-dark-on-surface max-w-prose text-pretty whitespace-pre-wrap"></div>
      </div>
    `;
    chatThread.appendChild(row);
    return row.querySelector('.msg-body');
  }

  function appendAssistantMessage(text, isError = false) {
    const body = createAssistantBubble();
    if (isError) {
      body.className =
        'rounded-md border border-light-error dark:border-dark-error bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-light-on-error-container px-gutter-md py-gutter-sm font-body text-body-md whitespace-pre-wrap';
    }
    body.textContent = text;
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }

  function showTypingIndicator() {
    removeTypingIndicator();
    const loader = document.createElement('div');
    loader.id = 'typing-indicator';
    loader.className = 'flex items-start gap-gutter-md';
    loader.innerHTML = `
      <div class="w-8 h-8 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container flex items-center justify-center shrink-0 mt-0.5">
        <svg width="18" height="18" aria-hidden="true">
          <use href="#ai-logo-mark"></use>
        </svg>
      </div>
      <div class="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container px-gutter-md py-gutter-sm flex items-center gap-1.5 mt-1">
        <span class="w-2 h-2 rounded-full bg-light-primary dark:bg-dark-primary dot-1"></span>
        <span class="w-2 h-2 rounded-full bg-light-primary dark:bg-dark-primary dot-2"></span>
        <span class="w-2 h-2 rounded-full bg-light-primary dark:bg-dark-primary dot-3"></span>
      </div>
    `;
    chatThread.appendChild(loader);
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }

  function removeTypingIndicator() {
    const loader = document.getElementById('typing-indicator');
    if (loader) loader.remove();
  }

  function initWelcomeMessage(candidateName = 'Arun Jena') {
    chatThread.innerHTML = '';
    setDefaultQuestionsVisible(true);
    appendAssistantMessage(
      `Hello! I am HireMe AI, representing ${candidateName}. Ask me anything about his background, education, technical skills, projects, or HR interview questions.`
    );
  }

  async function checkBackend() {
    const statusDot = document.getElementById('status-dot');
    const statusText = document.getElementById('status-text');
    const headerTitle = document.getElementById('header-title');
    const railName = document.getElementById('rail-candidate-name');
    const railSub = document.getElementById('rail-candidate-sub');

    try {
      const res = await fetch(`${API_BASE_URL}/`);
      if (!res.ok) throw new Error();
      const data = await res.json();

      statusDot.className = 'w-1.5 h-1.5 rounded-full bg-success';
      statusText.textContent = 'Online';

      const name = data.candidate && data.candidate !== 'Candidate' ? data.candidate : 'Arun Jena';
      headerTitle.textContent = `HireMe AI — ${name}`;
      railName.textContent = name;
      railSub.textContent = name;
      document.title = `HireMe AI — ${name}`;
    } catch {
      statusDot.className = 'w-1.5 h-1.5 rounded-full bg-light-error dark:bg-dark-error';
      statusText.textContent = 'Offline';
    }
  }

  async function sendQuestion(question) {
    const trimmed = question.trim();
    if (!trimmed) return;

    closeRail();
    setDefaultQuestionsVisible(false);
    appendUserMessage(trimmed);
    chatInput.value = '';
    chatInput.disabled = true;
    sendBtn.disabled = true;
    showTypingIndicator();

    let body = null;

    try {
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed }),
      });

      if (!response.ok || !response.body) throw new Error();

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        if (chunk) {
          if (!body) {
            removeTypingIndicator();
            body = createAssistantBubble();
          }
          body.textContent += chunk;
          window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
        }
      }

      const trailing = decoder.decode();
      if (trailing) {
        if (!body) {
          removeTypingIndicator();
          body = createAssistantBubble();
        }
        body.textContent += trailing;
      }

      if (!body) {
        removeTypingIndicator();
        appendAssistantMessage("I don't have enough information to answer that.");
      }
    } catch {
      removeTypingIndicator();
      appendAssistantMessage(
        'Unable to reach the FastAPI server at http://127.0.0.1:8000. Ensure uvicorn is running and CORS is enabled.',
        true
      );
    } finally {
      chatInput.disabled = false;
      sendBtn.disabled = false;
      chatInput.focus();
    }
  }

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    sendQuestion(chatInput.value);
  });

  document.querySelectorAll('[data-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prompt = btn.getAttribute('data-prompt');
      if (prompt) sendQuestion(prompt);
    });
  });

  newChatBtn.addEventListener('click', () => {
    const currentName = document.getElementById('rail-candidate-name').textContent || 'Arun Jena';
    initWelcomeMessage(currentName);
    closeRail();
  });

  initWelcomeMessage('Arun Jena');
  checkBackend();
})();