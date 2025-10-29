# 🔧 Troubleshooting Guide

## Extension Not Detecting Content

If the extension shows "No cyberbullying detected yet" even when harmful content is present, follow these steps:

### Step 1: Check Extension Console for Errors

1. Right-click the extension icon and select **"Inspect popup"** (to check popup errors)
2. Go to `chrome://extensions/` and click **"service worker"** under the extension (to check background worker errors)
3. On the test page, press `F12` to open DevTools and check the **Console** tab (to check content script errors)

Look for any error messages in red.

### Step 2: Verify API Key is Set

1. Click the extension icon
2. If you see "Setup Required", enter your API key
3. If you see the main dashboard, click "Settings" to verify the key is saved
4. The key should start with `sk-proj-`

### Step 3: Check Console Logs

Open the browser console on the test page (F12) and look for these messages:

**Expected logs:**
- `Digital AI Safety Assistant: Monitoring started` - Content script is running
- Messages about text being analyzed
- Any API errors

**In the service worker console** (`chrome://extensions/` → service worker):
- Look for "API key loaded" or "API key not set"
- Check for any fetch errors to OpenAI API

### Step 4: Common Issues

**Issue: "API key not set" in console**
- Solution: Open the extension popup and save your API key again

**Issue: CORS or network errors**
- Solution: The OpenAI API should work from extensions. Check if your API key is valid at https://platform.openai.com/

**Issue: Content script not running**
- Solution: Refresh the test page after loading the extension
- Make sure the extension has permission for `<all_urls>` in manifest

**Issue: No text being detected**
- Solution: The content script waits for content to be loaded. Try scrolling or clicking the "Add More Content" button on the test page

### Step 5: Test with Simple Content

1. Visit the test page: http://localhost:5000/test-page.html
2. Open browser console (F12)
3. Look for the message: `Digital AI Safety Assistant: Monitoring started`
4. Click the **"➕ Add More Test Content"** button multiple times
5. Wait 2-3 seconds after clicking
6. Check the extension popup for new detections

### Step 6: Manual Test

You can manually test if the extension is working:

1. Open the test page
2. Open browser console (F12)
3. Type: `console.log('Testing extension')`
4. Scroll through the page to trigger content detection
5. Check the extension popup after 5-10 seconds

### Step 7: Re-install Extension

If nothing works:

1. Go to `chrome://extensions/`
2. Remove the extension
3. Refresh the page
4. Click "Load unpacked" again
5. Select the extension folder
6. Enter your API key
7. Refresh the test page

### Debugging Commands

Open the test page console and run these to check:

```javascript
// Check if content script is loaded
console.log('Extension should log: Monitoring started');

// Check for errors
console.error('Look for any red errors above');
```

### Need More Help?

**Check these files for logs:**
- Background worker console: `chrome://extensions/` → Click "service worker"
- Content script console: F12 on any webpage
- Popup console: Right-click extension icon → Inspect popup

**Common Error Messages:**

- `"API key not set"` → Save your API key in the extension popup
- `"Failed to fetch"` → Check internet connection or API key validity
- `"Failed to parse AI response"` → OpenAI API might be down or rate limited
- `"No content found"` → Content script might not be detecting text properly

### Expected Behavior

When working correctly:

1. You visit a webpage or the test page
2. Within 1-2 seconds, content is scanned
3. If harmful content exists, you see a notification within 5-10 seconds
4. The notification shows severity level
5. Clicking notification or extension icon shows the dashboard
6. Detected incidents appear in the list

### Performance Notes

- The extension processes content in batches of 5
- There's a 1-second delay between API calls to avoid rate limits
- Detection can take 3-10 seconds depending on content amount
- The free tier of OpenAI has rate limits that might cause delays
