// DOM Elements
const messagesArea = document.getElementById('messages');
const messageInput = document.getElementById('message-input');
const sendButton = document.getElementById('send-button');
const loadingIndicator = document.getElementById('loading-indicator');
const statusText = document.getElementById('status-text');
const suggestedPrompts = document.getElementById('suggested-prompts');

// State
let isProcessing = false;
let isFirstMessage = true;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Focus on input
    messageInput.focus();

    // Send message on button click
    sendButton.addEventListener('click', sendMessage);

    // Send message on Enter key
    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !isProcessing) {
            sendMessage();
        }
    });

    // Handle prompt chip clicks
    const promptChips = document.querySelectorAll('.prompt-chip');
    promptChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const promptText = chip.getAttribute('data-prompt');
            messageInput.value = promptText;
            sendMessage();
        });
    });

    // Check if webhook is configured
    if (!CONFIG.N8N_WEBHOOK_URL || CONFIG.N8N_WEBHOOK_URL === 'YOUR_WEBHOOK_URL_HERE') {
        updateStatus('Not configured', false);
        console.warn('n8n webhook URL not configured. Please update config.js');
    } else {
        updateStatus('Ready', true);
    }
});

// Send message function
async function sendMessage() {
    const message = messageInput.value.trim();

    // Validate input
    if (!message || isProcessing) {
        return;
    }

    // Check if webhook is configured
    if (!CONFIG.N8N_WEBHOOK_URL || CONFIG.N8N_WEBHOOK_URL === 'YOUR_WEBHOOK_URL_HERE') {
        addBotMessage('Please configure the n8n webhook URL in config.js');
        return;
    }

    // Clear input
    messageInput.value = '';

    // Add user message to UI
    addUserMessage(message);

    // Set processing state
    setProcessing(true);

    try {
        // Send to n8n webhook
        const response = await fetch(CONFIG.N8N_WEBHOOK_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message,
                timestamp: new Date().toISOString()
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        // Extract bot response (adjust based on your n8n workflow response format)
        const botResponse = data.response || data.message || data.output || 'No response from bot';

        // Add bot response to UI
        addBotMessage(botResponse);

    } catch (error) {
        console.error('Error communicating with chatbot:', error);
        addBotMessage('Sorry, I encountered an error. Please try again.');
        updateStatus('Error', false);
        setTimeout(() => updateStatus('Ready', true), 3000);
    } finally {
        setProcessing(false);
    }
}

// Add user message to chat
function addUserMessage(text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user-message';
    messageDiv.innerHTML = `
        <div class="message-bubble">
            <p>${escapeHtml(text)}</p>
        </div>
    `;
    messagesArea.appendChild(messageDiv);
    scrollToBottom();

    // Hide suggested prompts after first message
    if (isFirstMessage && suggestedPrompts) {
        suggestedPrompts.style.display = 'none';
        isFirstMessage = false;
    }
}

// Add bot message to chat
function addBotMessage(text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot-message';
    messageDiv.innerHTML = `
        <div class="message-bubble">
            <p>${escapeHtml(text)}</p>
        </div>
    `;
    messagesArea.appendChild(messageDiv);
    scrollToBottom();
}

// Set processing state
function setProcessing(processing) {
    isProcessing = processing;
    messageInput.disabled = processing;
    sendButton.disabled = processing;

    if (processing) {
        loadingIndicator.style.display = 'flex';
        updateStatus('Processing...', true);
    } else {
        loadingIndicator.style.display = 'none';
        updateStatus('Ready', true);
        messageInput.focus();
    }
}

// Update status indicator
function updateStatus(text, isOnline) {
    statusText.textContent = text;
    const statusDot = document.querySelector('.status-dot');
    if (statusDot) {
        statusDot.style.background = isOnline ? '#4ade80' : '#ef4444';
    }
}

// Scroll to bottom of messages
function scrollToBottom() {
    messagesArea.scrollTop = messagesArea.scrollHeight;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Optional: Load chat history from localStorage
function loadChatHistory() {
    const history = localStorage.getItem('chatHistory');
    if (history) {
        try {
            const messages = JSON.parse(history);
            messages.forEach(msg => {
                if (msg.type === 'user') {
                    addUserMessage(msg.text);
                } else {
                    addBotMessage(msg.text);
                }
            });
        } catch (error) {
            console.error('Error loading chat history:', error);
        }
    }
}

// Optional: Save message to chat history
function saveToChatHistory(type, text) {
    try {
        const history = JSON.parse(localStorage.getItem('chatHistory') || '[]');
        history.push({ type, text, timestamp: new Date().toISOString() });

        // Keep only last 50 messages
        if (history.length > 50) {
            history.shift();
        }

        localStorage.setItem('chatHistory', JSON.stringify(history));
    } catch (error) {
        console.error('Error saving to chat history:', error);
    }
}

// Uncomment to enable chat history persistence
// loadChatHistory();
