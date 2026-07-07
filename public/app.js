const chatShell = document.getElementById('chatShell');
const messagesEl = document.getElementById('messages');
const chatForm = document.getElementById('chatForm');
const input = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const quickPrompts = document.getElementById('quickPrompts');
const expandButton = document.getElementById('expandButton');
const closeButton = document.getElementById('closeButton');
const expandedBackdrop = document.getElementById('expandedBackdrop');
const expandedMount = document.getElementById('expandedMount');
const cabinetChat = document.querySelector('.cabinet-chat');

const conversation = [];
let isExpanded = false;
let waiting = false;

function scrollToBottom() {
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function addMessage(role, text, extraClass = '') {
  const article = document.createElement('article');
  article.className = `message ${role} ${extraClass}`.trim();
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = text;
  article.appendChild(bubble);
  messagesEl.appendChild(article);
  scrollToBottom();
  return article;
}

function setWaiting(value) {
  waiting = value;
  sendButton.disabled = value;
  input.disabled = value;
}

function resizeTextarea() {
  input.style.height = 'auto';
  input.style.height = `${Math.min(input.scrollHeight, 140)}px`;
}

async function askAgent(message) {
  if (waiting || !message.trim()) return;

  const clean = message.trim();
  addMessage('user', clean);
  conversation.push({ role: 'user', content: clean });
  input.value = '';
  resizeTextarea();
  setWaiting(true);

  const typing = addMessage('assistant', 'Thinking', 'typing');

  try {
    const response = await fetch('/.netlify/functions/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: conversation.slice(-12) })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'The assistant is unavailable right now.');

    typing.remove();
    const answer = data.reply || 'I had trouble putting that answer together. Please try again.';
    addMessage('assistant', answer);
    conversation.push({ role: 'assistant', content: answer });
  } catch (error) {
    typing.remove();
    addMessage('assistant', `${error.message}\n\nYou can also reach Jennifer directly at 954-609-4072.`);
  } finally {
    setWaiting(false);
    input.focus();
  }
}

chatForm.addEventListener('submit', (event) => {
  event.preventDefault();
  askAgent(input.value);
});

input.addEventListener('input', resizeTextarea);
input.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    chatForm.requestSubmit();
  }
});

quickPrompts.addEventListener('click', (event) => {
  const button = event.target.closest('[data-prompt]');
  if (button) askAgent(button.dataset.prompt);
});

function expandChat() {
  if (isExpanded) return;
  isExpanded = true;
  expandedMount.appendChild(chatShell);
  expandedBackdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  input.focus();
  scrollToBottom();
}

function collapseChat() {
  if (!isExpanded) return;
  isExpanded = false;
  cabinetChat.appendChild(chatShell);
  expandedBackdrop.hidden = true;
  document.body.style.overflow = '';
  input.focus();
  scrollToBottom();
}

expandButton.addEventListener('click', expandChat);
closeButton.addEventListener('click', collapseChat);
expandedBackdrop.addEventListener('click', (event) => {
  if (event.target === expandedBackdrop) collapseChat();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && isExpanded) collapseChat();
});
