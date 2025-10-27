const API_URL = '/api/chat/messages';

const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const chatSend = document.getElementById('chatSend');

// Load messages from server
function loadMessages() {
  fetch(API_URL)
    .then(response => response.json())
    .then(data => {
      chatMessages.innerHTML = '';
      if (data.messages && data.messages.length > 0) {
        data.messages.forEach(msg => {
          displayMessage(msg);
        });
        chatMessages.scrollTop = chatMessages.scrollHeight;
      } else {
        chatMessages.innerHTML = '<p style="text-align: center; color: #999;">No messages yet. Be the first to chat!</p>';
      }
    })
    .catch(error => {
      console.error('Error loading messages:', error);
      showError('Failed to load messages');
    });
}

// Display a message in the chat
function displayMessage(messageText) {
  const messageDiv = document.createElement('div');
  messageDiv.className = 'chat__message';
  
  // Check if it's an AI message
  const isAI = messageText.includes('🤖 AI:');
  if (isAI) {
    messageDiv.classList.add('chat__message--ai');
  }
  
  // Parse timestamp and message
  const match = messageText.match(/^\[(.*?)\] (.*)$/);
  if (match) {
    const timestamp = new Date(match[1]).toLocaleString();
    const text = match[2];
    messageDiv.innerHTML = `
      <div class="chat__message-time">${timestamp}</div>
      <div class="chat__message-text">${escapeHtml(text)}</div>
    `;
  } else {
    messageDiv.innerHTML = `<div class="chat__message-text">${escapeHtml(messageText)}</div>`;
  }
  
  chatMessages.appendChild(messageDiv);
}

// Send a message
function sendMessage() {
  const message = chatInput.value.trim();
  if (!message) {
    return;
  }

  chatSend.disabled = true;
  
  fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ message }),
  })
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        chatInput.value = '';
        loadMessages();
      } else {
        showError(data.error || 'Failed to send message');
      }
    })
    .catch(error => {
      console.error('Error sending message:', error);
      showError('Failed to send message');
    })
    .finally(() => {
      chatSend.disabled = false;
      chatInput.focus();
    });
}

// Show error message
function showError(message) {
  const errorDiv = document.createElement('div');
  errorDiv.className = 'chat__error';
  errorDiv.textContent = message;
  chatMessages.parentElement.insertBefore(errorDiv, chatMessages);
  setTimeout(() => errorDiv.remove(), 3000);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Event listeners
chatSend.addEventListener('click', sendMessage);
chatInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    sendMessage();
  }
});

// Load messages on page load
loadMessages();

// Auto-refresh messages every 5 seconds
setInterval(loadMessages, 5000);
