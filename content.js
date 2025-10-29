let observer = null;
let isMonitoring = true;
let processedElements = new WeakSet();

function extractTextContent(element) {
  const textNodes = [];
  const walker = document.createTreeWalker(
    element,
    NodeFilter.SHOW_TEXT,
    null,
    false
  );
  
  let node;
  while (node = walker.nextNode()) {
    const text = node.textContent.trim();
    if (text.length > 10) {
      textNodes.push({
        text: text,
        element: node.parentElement
      });
    }
  }
  
  return textNodes;
}

function captureElementContext(element) {
  try {
    const rect = element.getBoundingClientRect();
    return {
      url: window.location.href,
      timestamp: new Date().toISOString(),
      elementHTML: element.outerHTML.substring(0, 500),
      position: {
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height
      },
      xpath: getXPath(element)
    };
  } catch (error) {
    console.error('Error capturing context:', error);
    return null;
  }
}

function getXPath(element) {
  if (element.id !== '') {
    return 'id("' + element.id + '")';
  }
  if (element === document.body) {
    return element.tagName;
  }
  
  let ix = 0;
  const siblings = element.parentNode.childNodes;
  for (let i = 0; i < siblings.length; i++) {
    const sibling = siblings[i];
    if (sibling === element) {
      return getXPath(element.parentNode) + '/' + element.tagName + '[' + (ix + 1) + ']';
    }
    if (sibling.nodeType === 1 && sibling.tagName === element.tagName) {
      ix++;
    }
  }
}

function analyzeNewContent(mutations) {
  if (!isMonitoring) return;
  
  const newTexts = [];
  
  mutations.forEach(mutation => {
    mutation.addedNodes.forEach(node => {
      if (node.nodeType === Node.ELEMENT_NODE && !processedElements.has(node)) {
        processedElements.add(node);
        const textNodes = extractTextContent(node);
        
        textNodes.forEach(({text, element}) => {
          if (text && text.length > 15) {
            const context = captureElementContext(element);
            if (context) {
              newTexts.push({
                text: text,
                context: context
              });
            }
          }
        });
      }
    });
  });
  
  if (newTexts.length > 0) {
    console.log(`📝 Sending ${newTexts.length} text(s) for analysis`);
    chrome.runtime.sendMessage({
      type: 'ANALYZE_TEXT',
      data: newTexts
    }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('❌ Error sending to background:', chrome.runtime.lastError);
      } else {
        console.log('✅ Texts sent for analysis');
      }
    });
  }
}

function scanExistingContent() {
  if (!isMonitoring) return;
  
  const contentSelectors = [
    'p', 'div[class*="comment"]', 'div[class*="post"]', 
    'div[class*="message"]', 'span[class*="text"]',
    'article', 'section', '[role="article"]',
    'div[class*="tweet"]', 'div[class*="chat"]'
  ];
  
  const elements = document.querySelectorAll(contentSelectors.join(', '));
  const textData = [];
  
  elements.forEach(element => {
    if (!processedElements.has(element)) {
      processedElements.add(element);
      const text = element.innerText?.trim();
      
      if (text && text.length > 15) {
        const context = captureElementContext(element);
        if (context) {
          textData.push({
            text: text,
            context: context
          });
        }
      }
    }
  });
  
  if (textData.length > 0) {
    console.log(`🔍 Found ${textData.length} existing text element(s) to analyze`);
    chrome.runtime.sendMessage({
      type: 'ANALYZE_TEXT',
      data: textData
    }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('❌ Error sending to background:', chrome.runtime.lastError);
      } else {
        console.log('✅ Existing content sent for analysis');
      }
    });
  } else {
    console.log('ℹ️ No text content found on this page yet');
  }
}

function startMonitoring() {
  console.log('🛡️ Digital AI Safety Assistant: Monitoring started on', window.location.href);
  isMonitoring = true;
  
  scanExistingContent();
  
  observer = new MutationObserver(analyzeNewContent);
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
  
  console.log('✅ Content monitoring active - scanning for text content...');
}

function stopMonitoring() {
  console.log('Digital AI Safety Assistant: Monitoring stopped');
  isMonitoring = false;
  if (observer) {
    observer.disconnect();
  }
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'TOGGLE_MONITORING') {
    if (request.enabled) {
      startMonitoring();
    } else {
      stopMonitoring();
    }
    sendResponse({ success: true });
  } else if (request.type === 'HIGHLIGHT_ELEMENT') {
    highlightElement(request.xpath);
    sendResponse({ success: true });
  }
  return true;
});

function highlightElement(xpath) {
  try {
    const element = document.evaluate(xpath, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
    if (element) {
      element.style.border = '3px solid red';
      element.style.backgroundColor = 'rgba(255, 0, 0, 0.1)';
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      setTimeout(() => {
        element.style.border = '';
        element.style.backgroundColor = '';
      }, 5000);
    }
  } catch (error) {
    console.error('Error highlighting element:', error);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startMonitoring);
} else {
  startMonitoring();
}
