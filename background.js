let detectionQueue = [];
let isProcessing = false;

async function loadState() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['apiKey', 'incidents'], (result) => {
      resolve({
        apiKey: result.apiKey || '',
        incidents: result.incidents || []
      });
    });
  });
}

async function saveIncidents(incidents) {
  return new Promise((resolve) => {
    chrome.storage.local.set({ incidents: incidents }, resolve);
  });
}

chrome.runtime.onInstalled.addListener(() => {
  console.log('Digital AI Safety Assistant installed');
  
  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'icons/icon128.png',
    title: 'Digital AI Safety Assistant',
    message: 'Extension activated. Your online safety is being monitored.'
  });
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'ANALYZE_TEXT') {
    handleTextAnalysis(request.data, sender.tab).then(() => {
      sendResponse({ success: true });
    });
    return true;
  } else if (request.type === 'GET_INCIDENTS') {
    loadState().then(state => {
      sendResponse({ incidents: state.incidents });
    });
    return true;
  } else if (request.type === 'SAVE_API_KEY') {
    chrome.storage.local.set({ apiKey: request.apiKey }, () => {
      sendResponse({ success: true });
    });
    return true;
  } else if (request.type === 'GET_API_KEY') {
    loadState().then(state => {
      sendResponse({ apiKey: state.apiKey });
    });
    return true;
  } else if (request.type === 'CONFIRM_INCIDENT') {
    confirmIncident(request.incidentId, request.confirmed).then(() => {
      sendResponse({ success: true });
    });
    return true;
  } else if (request.type === 'DELETE_INCIDENT') {
    deleteIncident(request.incidentId).then(() => {
      sendResponse({ success: true });
    });
    return true;
  } else if (request.type === 'CAPTURE_SCREENSHOT') {
    captureScreenshot(request.incidentId, sendResponse);
    return true;
  }
  return true;
});

async function handleTextAnalysis(textData, tab) {
  const state = await loadState();
  
  if (!state.apiKey) {
    console.warn('⚠️ API key not set - cannot analyze text. Please set your API key in the extension popup.');
    return;
  }
  
  console.log(`📥 Received ${textData.length} text(s) to analyze from ${tab?.url || 'unknown'}`);
  detectionQueue.push(...textData.map(item => ({ ...item, tab, apiKey: state.apiKey })));
  console.log(`📊 Queue length: ${detectionQueue.length}`);
  
  if (!isProcessing) {
    processQueue();
  }
}

async function processQueue() {
  if (detectionQueue.length === 0) {
    isProcessing = false;
    return;
  }
  
  isProcessing = true;
  const batch = detectionQueue.splice(0, 5);
  
  for (const item of batch) {
    await analyzeText(item.text, item.context, item.tab, item.apiKey);
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  processQueue();
}

async function analyzeText(text, context, tab, apiKey) {
  try {
    console.log(`🔍 Analyzing text from ${tab?.url || context.url}: "${text.substring(0, 50)}..."`);
    
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: 'You are a cyberbullying detection system protecting users from online harassment. Analyze the text and identify ANY form of cyberbullying, harassment, hate speech, threats, insults, toxic behavior, or hurtful language.\n\nExamples of cyberbullying:\n- Personal attacks or insults (stupid, loser, worthless, etc.)\n- Threats or intimidation\n- Encouraging self-harm or saying someone should disappear\n- Hateful or discriminatory language\n- Mockery or belittling\n- Exclusionary language (nobody likes you, everyone hates you)\n\nRespond ONLY with a JSON object: {"isBullying": boolean, "severity": "low"|"medium"|"high", "category": string, "reason": string}\n\nBe thorough and err on the side of user safety. Flag anything that could be hurtful or harmful.'
          },
          {
            role: 'user',
            content: text
          }
        ],
        temperature: 0.3,
        max_tokens: 200
      })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ OpenAI API error:', response.status, errorText);
      return;
    }
    
    const data = await response.json();
    const content = data.choices[0].message.content;
    console.log(`🤖 AI Response: ${content}`);
    
    let analysis;
    try {
      analysis = JSON.parse(content);
    } catch (e) {
      const match = content.match(/\{[\s\S]*\}/);
      if (match) {
        analysis = JSON.parse(match[0]);
      } else {
        console.error('❌ Failed to parse AI response:', content);
        return;
      }
    }
    
    console.log(`📊 Analysis result:`, analysis);
    
    if (analysis.isBullying) {
      console.log(`🚨 Cyberbullying detected! Severity: ${analysis.severity}, Category: ${analysis.category}`);
      
      const incident = {
        id: Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        text: text,
        context: context,
        analysis: analysis,
        timestamp: new Date().toISOString(),
        tabId: tab?.id,
        tabUrl: tab?.url || context.url,
        tabTitle: tab?.title || 'Unknown',
        confirmed: null,
        screenshot: null
      };
      
      const state = await loadState();
      const incidents = state.incidents;
      incidents.unshift(incident);
      
      if (incidents.length > 100) {
        incidents.splice(100);
      }
      
      await saveIncidents(incidents);
      console.log(`💾 Saved incident. Total incidents: ${incidents.length}`);
      
      showNotification(incident);
      
      chrome.runtime.sendMessage({
        type: 'NEW_INCIDENT',
        incident: incident
      }).catch(() => {});
    } else {
      console.log(`✅ Text analyzed - No cyberbullying detected`);
    }
    
  } catch (error) {
    console.error('❌ Error analyzing text:', error);
  }
}

chrome.notifications.onClicked.addListener((notificationId) => {
  chrome.action.openPopup();
});

function showNotification(incident) {
  const severityEmoji = {
    low: '⚠️',
    medium: '🚨',
    high: '🔴'
  };
  
  chrome.notifications.create(incident.id, {
    type: 'basic',
    iconUrl: 'icons/icon128.png',
    title: `${severityEmoji[incident.analysis.severity]} Cyberbullying Detected`,
    message: `${incident.analysis.category}: ${incident.analysis.reason}`,
    priority: incident.analysis.severity === 'high' ? 2 : 1,
    requireInteraction: incident.analysis.severity === 'high'
  });
}

async function confirmIncident(incidentId, confirmed) {
  const state = await loadState();
  const incident = state.incidents.find(i => i.id === incidentId);
  
  if (incident) {
    incident.confirmed = confirmed;
    incident.confirmedAt = new Date().toISOString();
    await saveIncidents(state.incidents);
  }
}

async function deleteIncident(incidentId) {
  const state = await loadState();
  const incidents = state.incidents.filter(i => i.id !== incidentId);
  await saveIncidents(incidents);
}

async function captureScreenshot(incidentId, sendResponse) {
  const state = await loadState();
  const incident = state.incidents.find(i => i.id === incidentId);
  
  if (!incident || !incident.tabId) {
    sendResponse({ success: false });
    return;
  }
  
  chrome.tabs.captureVisibleTab(null, { format: 'png' }, async (dataUrl) => {
    if (chrome.runtime.lastError) {
      console.error('Screenshot error:', chrome.runtime.lastError);
      sendResponse({ success: false });
      return;
    }
    
    incident.screenshot = dataUrl;
    await saveIncidents(state.incidents);
    sendResponse({ success: true, screenshot: dataUrl });
  });
}
