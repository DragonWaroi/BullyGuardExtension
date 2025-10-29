# 🚀 Groq API Setup Guide

## The extension now uses Groq API - It's MUCH better!

### Why we switched to Groq:
- ✅ **FREE** - No credit card required
- ✅ **FAST** - 3-10x faster than OpenAI (perfect for real-time detection)
- ✅ **POWERFUL** - Uses LLaMA 3.3 70B model
- ✅ **GENEROUS LIMITS** - Way more requests on free tier

---

## 🔑 Your API Key

You provided: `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`

This is already stored securely in the Replit environment!

---

## ⚡ How to Use It

### **Step 1: Reload the Extension**
The code has been updated to use Groq:
1. Go to `chrome://extensions/`
2. Find "Digital AI Safety Assistant"
3. Click the **🔄 Reload** button

### **Step 2: Enter Your Groq API Key**
1. Click the extension icon in Chrome toolbar
2. You'll see "Setup Required" screen (asking for Groq key now)
3. Enter your key: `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`
4. Click "Save API Key"

### **Step 3: Test It!**
1. Visit: http://localhost:5000/test-page.html
2. Open browser console (F12)
3. You should see: "🛡️ Digital AI Safety Assistant: Monitoring started"
4. Wait 5-10 seconds

### **Step 4: Check Detection**
1. Go to `chrome://extensions/`
2. Click the blue "service worker" link
3. Watch for messages like:
   ```
   🔍 Analyzing text...
   🤖 AI Response: {"isBullying": true, ...}
   🚨 Cyberbullying detected!
   ```

---

## 🎯 What Changed

**Old (OpenAI):**
- API endpoint: `api.openai.com`
- Model: `gpt-4o-mini`
- Key format: `sk-proj-...`
- Requires credit card
- Can be slow

**New (Groq):**
- API endpoint: `api.groq.com`
- Model: `llama-3.3-70b-versatile`
- Key format: `gsk_...`
- FREE tier, no card needed
- Lightning fast! ⚡

---

## 💡 Why It Will Work Better Now

1. **Faster Responses** - Groq responds in milliseconds
2. **Better Detection** - LLaMA 3.3 70B is excellent at understanding context
3. **More Requests** - Free tier allows many more API calls
4. **Improved Prompt** - Updated to be more sensitive to bullying

The improved system prompt now explicitly looks for:
- Personal attacks (stupid, loser, worthless)
- Threats and intimidation
- Self-harm encouragement
- Hate speech
- Mockery and belittling
- Exclusionary language

---

## 🐛 Troubleshooting

**If detection still doesn't work:**

1. **Check service worker console:**
   - Go to `chrome://extensions/`
   - Click "service worker"
   - Look for error messages

2. **Common issues:**
   - `⚠️ API key not set` → Enter the key in extension popup
   - `❌ API error: 401` → Invalid key (double-check it)
   - `❌ API error: 429` → Rate limit (unlikely with Groq's generous limits)

3. **Verify the logs:**
   - You should see `🤖 AI Response: {..."isBullying": true...}`
   - If you see `"isBullying": false`, the AI thinks the content is safe
   - The improved prompt should catch obvious bullying

---

## 🎉 Expected Behavior

With the Groq API and improved prompt:

1. Visit test page
2. Within 2-3 seconds, content starts being analyzed
3. Within 5-10 seconds, you'll see notifications for harmful content
4. Much faster than before!

The test page has obvious cyberbullying like:
- "You're so stupid"
- "Nobody wants you here"
- "You're worthless"
- "Why don't you just disappear"

These should ALL be detected now!
