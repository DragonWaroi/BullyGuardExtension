let incidents = [];

document.addEventListener('DOMContentLoaded', async () => {
  checkApiKey();
  
  document.getElementById('saveApiKey').addEventListener('click', saveApiKey);
  document.getElementById('refreshBtn').addEventListener('click', loadIncidents);
  document.getElementById('settingsBtn').addEventListener('click', showSettings);
  document.getElementById('backToMain').addEventListener('click', showMain);
  document.getElementById('updateApiKey').addEventListener('click', updateApiKey);
  
  document.getElementById('incidentsContainer').addEventListener('click', handleIncidentAction);
  
  chrome.runtime.onMessage.addListener((request) => {
    if (request.type === 'NEW_INCIDENT') {
      loadIncidents();
    }
  });
});

function handleIncidentAction(event) {
  const target = event.target;
  const incidentId = target.dataset.incidentId;
  
  if (!incidentId) return;
  
  if (target.classList.contains('btn-confirm')) {
    confirmIncident(incidentId, true);
  } else if (target.classList.contains('btn-reject')) {
    confirmIncident(incidentId, false);
  } else if (target.classList.contains('btn-screenshot')) {
    captureScreenshot(incidentId);
  } else if (target.classList.contains('btn-view-screenshot')) {
    viewScreenshot(incidentId);
  }
}

async function checkApiKey() {
  chrome.runtime.sendMessage({ type: 'GET_API_KEY' }, (response) => {
    if (response.apiKey) {
      showMain();
      loadIncidents();
    } else {
      showSetup();
    }
  });
}

function showSetup() {
  document.getElementById('setupSection').style.display = 'block';
  document.getElementById('mainSection').style.display = 'none';
  document.getElementById('settingsSection').style.display = 'none';
}

function showMain() {
  document.getElementById('setupSection').style.display = 'none';
  document.getElementById('mainSection').style.display = 'block';
  document.getElementById('settingsSection').style.display = 'none';
}

function showSettings() {
  document.getElementById('setupSection').style.display = 'none';
  document.getElementById('mainSection').style.display = 'none';
  document.getElementById('settingsSection').style.display = 'block';
  
  chrome.runtime.sendMessage({ type: 'GET_API_KEY' }, (response) => {
    if (response.apiKey) {
      document.getElementById('settingsApiKey').value = response.apiKey;
    }
  });
}

function saveApiKey() {
  const apiKey = document.getElementById('apiKeyInput').value.trim();
  
  if (!apiKey) {
    alert('Please enter a valid API key');
    return;
  }
  
  if (!apiKey.startsWith('gsk_')) {
    alert('Invalid API key format. Groq API keys start with "gsk_"');
    return;
  }
  
  chrome.runtime.sendMessage({ 
    type: 'SAVE_API_KEY', 
    apiKey: apiKey 
  }, (response) => {
    if (response.success) {
      showMain();
      loadIncidents();
    }
  });
}

function updateApiKey() {
  const apiKey = document.getElementById('settingsApiKey').value.trim();
  
  if (!apiKey || !apiKey.startsWith('gsk_')) {
    alert('Invalid API key format. Groq API keys start with "gsk_"');
    return;
  }
  
  chrome.runtime.sendMessage({ 
    type: 'SAVE_API_KEY', 
    apiKey: apiKey 
  }, (response) => {
    if (response.success) {
      alert('API key updated successfully');
      showMain();
    }
  });
}

function loadIncidents() {
  chrome.runtime.sendMessage({ type: 'GET_INCIDENTS' }, (response) => {
    incidents = response.incidents || [];
    updateStats();
    renderIncidents();
  });
}

function updateStats() {
  const total = incidents.length;
  const pending = incidents.filter(i => i.confirmed === null).length;
  const confirmed = incidents.filter(i => i.confirmed === true).length;
  
  document.getElementById('totalIncidents').textContent = total;
  document.getElementById('pendingIncidents').textContent = pending;
  document.getElementById('confirmedIncidents').textContent = confirmed;
}

function renderIncidents() {
  const container = document.getElementById('incidentsContainer');
  
  if (incidents.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">✅</div>
        <p>No cyberbullying detected yet.</p>
        <p style="font-size: 12px; margin-top: 10px;">The extension is actively monitoring websites.</p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = incidents.map(incident => {
    const timestamp = new Date(incident.timestamp).toLocaleString();
    const isConfirmed = incident.confirmed !== null;
    
    return `
      <div class="incident-card severity-${incident.analysis.severity}">
        <div class="incident-header">
          <span class="severity-badge ${incident.analysis.severity}">${incident.analysis.severity}</span>
          <span style="font-size: 11px; color: #9ca3af;">${getTimeAgo(incident.timestamp)}</span>
        </div>
        
        <div class="incident-category">${incident.analysis.category}</div>
        <div class="incident-text">"${truncateText(incident.text, 100)}"</div>
        <div class="incident-meta">
          📍 ${truncateText(incident.tabTitle, 30)}<br>
          🕐 ${timestamp}
        </div>
        
        ${isConfirmed ? `
          <div class="confirmed-badge ${incident.confirmed ? 'yes' : 'no'}">
            ${incident.confirmed ? '✅ Confirmed as Cyberbullying' : '❌ Marked as False Positive'}
          </div>
        ` : `
          <div class="incident-actions">
            <button class="btn-small btn-confirm" data-incident-id="${incident.id}">
              ✅ Confirm
            </button>
            <button class="btn-small btn-reject" data-incident-id="${incident.id}">
              ❌ Reject
            </button>
            <button class="btn-small btn-screenshot" data-incident-id="${incident.id}">
              📸 Screenshot
            </button>
          </div>
        `}
        
        ${incident.screenshot ? `
          <div style="margin-top: 10px;">
            <button class="btn-small btn-view-screenshot" data-incident-id="${incident.id}" style="background: #6366f1; color: white;">
              🖼️ View Screenshot
            </button>
          </div>
        ` : ''}
      </div>
    `;
  }).join('');
}

function confirmIncident(incidentId, confirmed) {
  chrome.runtime.sendMessage({
    type: 'CONFIRM_INCIDENT',
    incidentId: incidentId,
    confirmed: confirmed
  }, () => {
    loadIncidents();
  });
}

function captureScreenshot(incidentId) {
  chrome.runtime.sendMessage({
    type: 'CAPTURE_SCREENSHOT',
    incidentId: incidentId
  }, (response) => {
    if (response.success) {
      alert('Screenshot captured successfully!');
      loadIncidents();
    } else {
      alert('Failed to capture screenshot. Make sure the tab is still open.');
    }
  });
}

function viewScreenshot(incidentId) {
  const incident = incidents.find(i => i.id === incidentId);
  if (incident && incident.screenshot) {
    const win = window.open();
    win.document.write(`
      <html>
        <head><title>Evidence Screenshot</title></head>
        <body style="margin: 0; background: #000;">
          <img src="${incident.screenshot}" style="width: 100%; height: auto;">
        </body>
      </html>
    `);
  }
}

function truncateText(text, maxLength) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

function getTimeAgo(timestamp) {
  const now = new Date();
  const past = new Date(timestamp);
  const diffMs = now - past;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
}
