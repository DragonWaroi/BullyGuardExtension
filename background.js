let apiKey = '';
let detectionQueue = [];
let isProcessing = false;
let detectedIncidents = [];

chrome.runtime.onInstalled.addListener(() => {
  console.log('Digital AI Safety Assistant installed');
  
  chrome.storage.local.get(['apiKey', 'incidents'], (result) => {
    if (result.apiKey) {
      apiKey = result.apiKey;
    }
    if (result.incidents) {
      detectedIncidents = result.incidents;
    }
  });
  
  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'icons/icon128.png',
    title: 'Digital AI Safety Assistant',
    message: 'Extension activated. Your online safety is being monitored.'
  });
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'ANALYZE_TEXT') {
    handleTextAnalysis(request.data, sender.tab);
    sendResponse({ success: true });
  } else if (request.type === 'GET_INCIDENTS') {
    sendResponse({ incidents: detectedIncidents });
  } else if (request.type === 'SAVE_API_KEY') {
    apiKey = request.apiKey;
    chrome.storage.local.set({ apiKey: apiKey }, () => {
      sendResponse({ success: true });
    });
    return true;
  } else if (request.type === 'GET_API_KEY') {
    sendResponse({ apiKey: apiKey });
  } else if (request.type === 'CONFIRM_INCIDENT') {
    confirmIncident(request.incidentId, request.confirmed);
    sendResponse({ success: true });
  } else if (request.type === 'DELETE_INCIDENT') {
    deleteIncident(request.incidentId);
    sendResponse({ success: true });
  } else if (request.type === 'CAPTURE_SCREENSHOT') {
    captureScreenshot(request.incidentId, sendResponse);
    return true;
  }
  return true;
});

async function handleTextAnalysis(textData, tab) {
  if (!apiKey) {
    console.log('API key not set');
    return;
  }
  
  detectionQueue.push(...textData.map(item => ({ ...item, tab })));
  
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
    await analyzeText(item.text, item.context, item.tab);
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  processQueue();
}

async function analyzeText(text, context, tab) {
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a cyberbullying detection system. Analyze the following text and determine if it contains cyberbullying, harassment, hate speech, threats, or toxic behavior. Respond with a JSON object containing: {"isBullying": boolean, "severity": "low"|"medium"|"high", "category": string, "reason": string}. Only flag clear cases of harmful content.'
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
      console.error('API error:', response.status);
      return;
    }
    
    const data = await response.json();
    const content = data.choices[0].message.content;
    
    let analysis;
    try {
      analysis = JSON.parse(content);
    } catch (e) {
      const match = content.match(/\{[\s\S]*\}/);
      if (match) {
        analysis = JSON.parse(match[0]);
      } else {
        console.error('Failed to parse AI response');
        return;
      }
    }
    
    if (analysis.isBullying) {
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
      
      detectedIncidents.unshift(incident);
      
      if (detectedIncidents.length > 100) {
        detectedIncidents = detectedIncidents.slice(0, 100);
      }
      
      chrome.storage.local.set({ incidents: detectedIncidents });
      
      showNotification(incident);
      
      chrome.runtime.sendMessage({
        type: 'NEW_INCIDENT',
        incident: incident
      }).catch(() => {});
    }
    
  } catch (error) {
    console.error('Error analyzing text:', error);
  }
}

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
  
  chrome.notifications.onClicked.addListener((notificationId) => {
    if (notificationId === incident.id) {
      chrome.action.openPopup();
    }
  });
}

function confirmIncident(incidentId, confirmed) {
  const incident = detectedIncidents.find(i => i.id === incidentId);
  if (incident) {
    incident.confirmed = confirmed;
    incident.confirmedAt = new Date().toISOString();
    chrome.storage.local.set({ incidents: detectedIncidents });
  }
}

function deleteIncident(incidentId) {
  detectedIncidents = detectedIncidents.filter(i => i.id !== incidentId);
  chrome.storage.local.set({ incidents: detectedIncidents });
}

function captureScreenshot(incidentId, sendResponse) {
  const incident = detectedIncidents.find(i => i.id === incidentId);
  if (!incident || !incident.tabId) {
    sendResponse({ success: false });
    return;
  }
  
  chrome.tabs.captureVisibleTab(null, { format: 'png' }, (dataUrl) => {
    if (chrome.runtime.lastError) {
      console.error('Screenshot error:', chrome.runtime.lastError);
      sendResponse({ success: false });
      return;
    }
    
    incident.screenshot = dataUrl;
    chrome.storage.local.set({ incidents: detectedIncidents }, () => {
      sendResponse({ success: true, screenshot: dataUrl });
    });
  });
}

chrome.storage.local.get(['apiKey'], (result) => {
  if (result.apiKey) {
    apiKey = result.apiKey;
    console.log('API key loaded');
  }
});
