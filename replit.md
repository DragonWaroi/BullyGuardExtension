# Digital AI Safety Assistant - Chrome Extension

## Project Overview
A Chrome extension for real-time cyberbullying detection across websites using AI-powered analysis. The extension monitors web content, identifies harmful behavior, and provides evidence capture and user confirmation interfaces.

**Team:** Technova (VIT Chennai)
**Project Type:** Hackathon - Cyberbullying Detection System
**Technology:** Chrome Extension (Manifest V3) + OpenAI API

## Recent Changes
- **2025-10-29**: Initial project setup
  - Created Chrome extension with Manifest V3 configuration
  - Implemented content script for real-time web monitoring
  - Built background service worker with OpenAI API integration
  - Created popup UI for incident review and confirmation
  - Added evidence capture (timestamps, screenshots, text logs)
  - Implemented browser notifications for detected incidents
  - Created test page for demonstration
  - Added comprehensive README with installation instructions

## Project Architecture

### Chrome Extension Components

1. **manifest.json**
   - Chrome Extension configuration (Manifest V3)
   - Permissions: storage, notifications, activeTab, scripting, tabs
   - Content scripts for all URLs
   - Background service worker

2. **content.js** (Content Script)
   - Monitors DOM changes using MutationObserver
   - Extracts text content from web pages
   - Captures element context (URL, timestamp, HTML, XPath)
   - Sends detected text to background worker for analysis
   - Highlights flagged elements on request

3. **background.js** (Service Worker)
   - Manages OpenAI API integration
   - Processes text analysis queue
   - Stores detected incidents in Chrome storage
   - Triggers browser notifications
   - Handles screenshot capture
   - Manages incident confirmation workflow

4. **popup.html/js/css** (User Interface)
   - Extension popup dashboard
   - API key setup and configuration
   - Incident review interface
   - Statistics display (total, pending, confirmed)
   - Evidence viewing (text, screenshots)
   - Confirmation workflow (confirm/reject)

5. **test-page.html**
   - Demonstration page with sample content
   - Contains both safe and harmful message examples
   - Dynamic content generation for testing
   - Simulates social media and gaming chats

### Key Features Implemented

1. **Real-time Content Monitoring**
   - Scans all websites for text content
   - Detects new content as it's added to the page
   - Works across social media, forums, and chat platforms

2. **AI-Powered Detection**
   - Uses OpenAI GPT-4o-mini for analysis
   - Categorizes by severity (Low/Medium/High)
   - Identifies cyberbullying categories
   - Provides reasoning for each detection

3. **Visual Alert System**
   - Browser notifications with severity-based priority
   - Real-time popup updates
   - Color-coded severity indicators

4. **Evidence Capture**
   - Timestamp recording
   - Text log preservation
   - Screenshot capture capability
   - XPath tracking for element location

5. **User Confirmation Interface**
   - Review detected incidents
   - Confirm or reject detections
   - View evidence and context
   - Track confirmation statistics

## Tech Stack

**Frontend:**
- HTML5, CSS3, JavaScript (ES6+)
- Chrome Extension APIs

**Backend/Processing:**
- OpenAI API (GPT-4o-mini)
- Chrome Storage API
- Chrome Notifications API
- Chrome Tabs/Scripting APIs

**Security:**
- Local storage encryption
- Secure API key management
- Privacy-focused design (no external data sharing)

## Installation

1. Download extension files
2. Open Chrome → `chrome://extensions/`
3. Enable Developer Mode
4. Click "Load unpacked"
5. Select extension folder
6. Enter OpenAI API key in extension popup

## Testing

**Test Page:** Access `http://localhost:5000/test-page.html` when the server is running
- Contains sample harmful and safe content
- Dynamic content generation
- Simulates real social media scenarios

## API Key Setup

The extension requires an OpenAI API key:
1. Visit https://platform.openai.com/
2. Create API key (starts with `sk-`)
3. Enter in extension setup screen
4. Key is stored locally and never shared

## User Preferences

**Development Approach:**
- Chrome extension with no server-side backend
- Client-side processing with AI API calls
- Local-first storage architecture
- Privacy-focused design

**Code Style:**
- Modern JavaScript (ES6+)
- Clear variable naming
- Comprehensive comments for complex logic
- Modular function design

## Project Structure

```
/
├── manifest.json           # Extension configuration
├── background.js           # Service worker
├── content.js              # Content monitoring script
├── popup.html              # Extension popup UI
├── popup.js                # Popup functionality
├── popup.css               # Popup styling
├── test-page.html          # Testing demonstration page
├── icons/                  # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── README.md               # Installation and usage guide
└── replit.md               # Project documentation (this file)
```

## Future Enhancements (Next Phase)

- PDF report generation for documented incidents
- Multi-language support for global detection
- Integration with law enforcement portals
- Admin dashboard for aggregated analytics
- Automatic reporting system
- Enhanced detection models
- Customizable sensitivity settings
- Parent/guardian notification system

## Notes

- This is a Chrome extension, not a web app
- No server-side workflow needed for the extension itself
- Test page server runs on port 5000 for demonstration only
- Extension works independently of the test server
- All data stored locally in browser storage
