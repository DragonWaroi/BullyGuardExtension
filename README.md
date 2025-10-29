# 🛡️ Digital AI Safety Assistant

## Cyberbullying Detection Chrome Extension

An AI-powered Chrome extension that detects cyberbullying in real-time across websites using OpenAI's advanced natural language processing. The extension monitors web content, alerts users when potential cyberbullying is detected, and securely saves evidence for review and reporting.

### 🎯 Key Features

1. **Real-time Content Monitoring**
   - Continuously scans social media sites and web pages
   - Detects text content in posts, comments, messages, and chats
   - Works across all websites including Twitter, Facebook, Instagram, Reddit, and more

2. **AI-Powered Detection**
   - Uses Groq's LLaMA 3.1 70B for lightning-fast intelligent cyberbullying analysis
   - Identifies harassment, hate speech, threats, and toxic behavior
   - Categorizes incidents by severity (Low, Medium, High)
   - Provides context and reasoning for each detection

3. **Visual Alert System**
   - Browser notifications for detected incidents
   - Severity-based alerting (high priority for severe cases)
   - Real-time popup updates

4. **Evidence Capture & Storage**
   - Timestamps for all detected incidents
   - Text logs of flagged content
   - Screenshot capture capability
   - Secure local storage with encryption
   - Stores up to 100 recent incidents

5. **User Confirmation Interface**
   - Review all detected incidents in popup dashboard
   - Confirm or reject detections
   - View evidence and context
   - Track statistics (total, pending, confirmed)

### 📋 Installation Instructions

#### Step 1: Download the Extension Files
1. Download all extension files to a folder on your computer
2. Make sure you have all these files:
   - `manifest.json`
   - `background.js`
   - `content.js`
   - `popup.html`
   - `popup.js`
   - `popup.css`
   - `icons/` folder with icon files

#### Step 2: Load Extension in Chrome
1. Open Google Chrome
2. Navigate to `chrome://extensions/`
3. Enable **Developer Mode** (toggle in top-right corner)
4. Click **Load unpacked**
5. Select the folder containing the extension files
6. The extension will now appear in your extensions list

#### Step 3: Set Up Groq API Key
1. Click the extension icon in your Chrome toolbar
2. Enter your Groq API key in the setup screen (starts with `gsk_`)
3. Click "Save API Key"
4. The extension will now be active and monitoring

### 🔑 Getting a Groq API Key

1. Visit [Groq Console](https://console.groq.com)
2. Sign up for a free account (no credit card required!)
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key (starts with `gsk_`)
6. Paste it into the extension setup

**Why Groq?**
- ✅ **Free tier** with generous limits
- ✅ **Lightning fast** responses (3-10x faster than OpenAI)
- ✅ **No credit card** required
- ✅ Perfect for real-time detection

**Note:** The API key is stored locally in your browser and never shared.

### 🎮 How to Use

1. **Automatic Monitoring**
   - The extension automatically starts monitoring when installed
   - Browse websites normally - the extension works in the background

2. **Viewing Detections**
   - Click the extension icon to view the dashboard
   - See recent detections with severity levels
   - Review statistics and pending incidents

3. **Confirming Incidents**
   - Each detection shows:
     - Severity level (Low/Medium/High)
     - Category of cyberbullying
     - Detected text
     - Website and timestamp
   - Click "✅ Confirm" if it's real cyberbullying
   - Click "❌ Reject" if it's a false positive
   - Click "📸 Screenshot" to capture visual evidence

4. **Managing Evidence**
   - Confirmed incidents are saved with confirmation status
   - Screenshots are stored locally
   - View screenshots by clicking "🖼️ View Screenshot"

### 🔒 Privacy & Security

- **Local Storage**: All data is stored locally in your browser
- **No Data Sharing**: Your browsing data is never sent to external servers (except OpenAI for analysis)
- **API Key Security**: Your API key is encrypted and stored locally
- **User Control**: You control what gets confirmed and saved
- **Limited Retention**: Only stores last 100 incidents to protect privacy

### ⚙️ Technical Details

**Built With:**
- Chrome Extension Manifest V3
- Groq API with LLaMA 3.1 70B model
- JavaScript (ES6+)
- Chrome APIs (Storage, Notifications, Tabs, Scripting)

**Detection Logic:**
- MutationObserver for real-time content monitoring
- Text extraction from DOM elements
- AI-powered sentiment and threat analysis
- Context preservation with XPath tracking

**Storage:**
- Chrome Storage API for local data persistence
- Base64 encoding for screenshots
- JSON-based incident records

### 📊 Dashboard Features

- **Statistics Cards**: Total incidents, pending review, confirmed cases
- **Real-time Updates**: Auto-refreshes when new incidents detected
- **Incident Timeline**: Chronological list of detections
- **Severity Indicators**: Color-coded severity badges
- **Time Tracking**: "Time ago" display for each incident

### 🚨 Severity Levels

- **🔴 High**: Serious threats, severe harassment, explicit hate speech
- **🚨 Medium**: Moderate bullying, offensive language, intimidation
- **⚠️ Low**: Minor toxic behavior, potential issues

### 🛠️ Settings

Access settings to:
- Update OpenAI API key
- View current configuration
- Manage extension preferences

### 📝 Team Information

**Team Technova - VIT Chennai**
- Digital AI Safety Assistant
- Hackathon Project for Cyberbullying Detection

### 🤝 Support

For issues or questions:
1. Check that your API key is valid
2. Ensure the extension has necessary permissions
3. Refresh the page if detection isn't working
4. Check the Chrome console for error messages

### 📄 License

This project is developed for educational and safety purposes as part of a hackathon submission.

---

**Stay Safe Online! 🛡️**
