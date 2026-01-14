# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A simple landing page with an integrated chat interface for communicating with an n8n chatbot. Built with vanilla HTML/CSS/JavaScript for easy deployment without a build process.

## Project Structure

```
├── index.html    # Main landing page with chat interface
├── styles.css    # All styling (responsive design, chat UI)
├── chat.js       # Chat functionality and n8n integration
├── config.js     # Configuration (webhook URL)
└── CLAUDE.md     # This file
```

## Configuration

### Setting up n8n Webhook

1. **Update config.js** with your n8n webhook URL:
   ```javascript
   const CONFIG = {
       N8N_WEBHOOK_URL: 'https://your-n8n-instance.com/webhook/chatbot'
   };
   ```

2. **n8n Workflow Requirements**:
   - Must accept POST requests
   - Enable CORS in webhook settings
   - Expected request format:
     ```json
     {
       "message": "user message text",
       "timestamp": "ISO timestamp"
     }
     ```
   - Expected response format (adjust chat.js if different):
     ```json
     {
       "response": "bot response text"
     }
     ```
   - Alternative response formats supported: `data.message` or `data.output`

## Development

### Local Testing
```bash
# Simply open index.html in a browser
open index.html
```

No build process or dependencies required.

### Testing Checklist
1. Open index.html in browser
2. Verify hero section displays with headline, CTAs, and trust indicators
3. Check social proof section with three stat cards
4. Verify chat UI loads and is styled correctly
5. Test suggested prompt chips (click should auto-send message)
6. Verify suggested prompts hide after first message
7. Test typing and sending messages manually (UI should update)
8. Test CTA buttons (Try Live Demo should scroll to chat)
9. Once webhook configured: test actual bot communication
10. Test on mobile/responsive view (CTAs stack, stats adjust)
11. Test error handling (invalid webhook URL, network issues)
12. Verify hover effects on buttons, cards, and prompt chips

## Architecture

### File Responsibilities

**index.html**:
- Hero section with benefit-focused headline and subheadline
- Primary CTA ("Try Live Demo") and secondary CTA ("Watch Demo")
- Trust indicators (no credit card, 2-min setup, 300+ integrations)
- Social proof section with statistics cards (messages processed, uptime, response time)
- Chat interface with suggested prompt chips
- Message display area with scrolling
- Input field and send button
- Loading indicator for bot responses

**styles.css**:
- Gradient background and hero styling with animations
- Hero CTAs with hover effects and transitions
- Social proof section with glassmorphism cards and gradient text
- Suggested prompts section with interactive chips
- Card-based chat window design
- Message bubbles (user: right-aligned purple gradient, bot: left-aligned white)
- Responsive breakpoints for mobile/tablet/desktop
- Smooth animations for message appearance, scroll, and interactions
- Loading indicator animation

**chat.js**:
- Message handling (display, send, receive)
- n8n webhook integration via fetch API
- Suggested prompt chips functionality (click to auto-fill and send)
- Auto-hide suggested prompts after first message
- Input validation and state management
- Auto-scroll to latest message
- Error handling and status updates
- XSS prevention with HTML escaping
- Optional: localStorage for chat history (commented out by default)

**config.js**:
- Single source for n8n webhook URL
- Easy to update without touching code

### Key Functions in chat.js

- `sendMessage()`: Main function to send user message to n8n and handle response
- `addUserMessage(text)`: Adds user message bubble to chat
- `addBotMessage(text)`: Adds bot message bubble to chat
- `setProcessing(bool)`: Manages loading state, disables input during processing
- `updateStatus(text, isOnline)`: Updates status indicator in chat header
- `escapeHtml(text)`: Prevents XSS attacks by escaping HTML in messages

## Customization

### Hero Section
To customize hero content, edit index.html:
- **Headline**: Update the h1 text for your specific use case
- **Subheadline**: Modify the description paragraph
- **Trust indicators**: Change the three checkmark items
- **CTAs**: Update button text and onclick behavior

### Social Proof Stats
Update the statistics in index.html:
- **Stat numbers**: Change values like "500K+", "99.8%", "2.4s"
- **Stat labels**: Modify descriptions like "Messages Processed"
- Add or remove stat cards by duplicating/removing `.stat-card` divs

### Suggested Prompts
Customize prompt chips in index.html:
- Edit existing prompts in `.prompt-chip` buttons
- Add more prompts by duplicating button elements
- Each prompt needs a `data-prompt` attribute with the full text

### Styling Changes
All styles are in styles.css. Key variables to customize:
- Colors: Update gradient values (currently purple/blue theme: `#667eea` to `#764ba2`)
- Chat height: `.chat-container { height: 600px; }`
- Max message width: `.message-bubble { max-width: 70%; }`
- CTA button styles: `.cta-primary` and `.cta-secondary`
- Stat card colors: `.stat-number` gradient

### Response Format
If your n8n workflow returns a different response format, update chat.js line 67:
```javascript
const botResponse = data.response || data.message || data.output || 'No response from bot';
```

### Enable Chat History
Uncomment the last line in chat.js to persist messages in localStorage:
```javascript
loadChatHistory();
```

## Deployment

This is a static site and can be deployed anywhere:
- GitHub Pages
- Netlify
- Vercel
- Any static hosting service
- Or simply open index.html locally

**Before deploying**: Ensure config.js has the correct n8n webhook URL.

## CORS Considerations

If you encounter CORS errors:
1. Check n8n webhook settings - CORS must be enabled
2. Ensure n8n workflow includes proper CORS headers in the response
3. For production, consider setting up a proxy if CORS cannot be configured on n8n
