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

function shouldSkipElement(element) {
  if (!element || !element.tagName) return true;
  
  const tagName = element.tagName.toLowerCase();
  const skipTags = ['script', 'style', 'noscript', 'iframe', 'svg', 'path'];
  
  if (skipTags.includes(tagName)) return true;
  
  if (element.getAttribute('aria-hidden') === 'true') return true;
  
  const style = window.getComputedStyle(element);
  if (style.display === 'none' || style.visibility === 'hidden') return true;
  
  return false;
}

function analyzeNewContent(mutations) {
  if (!isMonitoring) return;
  
  const newTexts = [];
  
  mutations.forEach(mutation => {
    mutation.addedNodes.forEach(node => {
      if (node.nodeType === Node.ELEMENT_NODE && !processedElements.has(node)) {
        processedElements.add(node);
        
        if (shouldSkipElement(node)) return;
        
        const textNodes = extractTextContent(node);
        
        textNodes.forEach(({text, element}) => {
          if (text && text.length > 10 && !shouldSkipElement(element)) {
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
  
  console.log('🔍 Scanning all text content on the page...');
  
  const allElements = document.body.querySelectorAll('*');
  const textData = [];
  let scannedCount = 0;
  
  allElements.forEach(element => {
    if (!processedElements.has(element) && !shouldSkipElement(element)) {
      processedElements.add(element);
      
      const textContent = element.childNodes;
      textContent.forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) {
          const text = node.textContent.trim();
          
          if (text && text.length > 10) {
            scannedCount++;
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
    }
  });
  
  console.log(`📊 Scanned ${scannedCount} text nodes from ${allElements.length} elements`);
  
  if (textData.length > 0) {
    console.log(`🔍 Found ${textData.length} text element(s) to analyze`);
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

function scanShadowRoots(rootElement = document.body) {
  const elementsWithShadow = rootElement.querySelectorAll('*');
  elementsWithShadow.forEach(element => {
    if (element.shadowRoot) {
      console.log('🔦 Found shadow DOM, scanning...');
      scanExistingContentInRoot(element.shadowRoot);
      scanShadowRoots(element.shadowRoot);
    }
  });
}

function scanExistingContentInRoot(root) {
  const allElements = root.querySelectorAll('*');
  const textData = [];
  
  allElements.forEach(element => {
    if (!processedElements.has(element) && !shouldSkipElement(element)) {
      processedElements.add(element);
      
      const textContent = element.childNodes;
      textContent.forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) {
          const text = node.textContent.trim();
          
          if (text && text.length > 10) {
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
    }
  });
  
  if (textData.length > 0) {
    console.log(`🔍 Found ${textData.length} text element(s) in shadow DOM`);
    chrome.runtime.sendMessage({
      type: 'ANALYZE_TEXT',
      data: textData
    });
  }
}

function startMonitoring() {
  console.log('🛡️ Digital AI Safety Assistant: Monitoring started on', window.location.href);
  isMonitoring = true;
  
  scanExistingContent();
  
  scanShadowRoots();
  
  observer = new MutationObserver(analyzeNewContent);
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
  
  setInterval(() => {
    if (isMonitoring) {
      scanShadowRoots();
    }
  }, 5000);
  
  console.log('✅ Content monitoring active - scanning ALL text content on the page...');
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
