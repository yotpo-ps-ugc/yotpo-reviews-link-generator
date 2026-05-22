export function compileWorkspaceHtml({ appKey, productId, selectedWidgets }) {
  const widgetsJson = JSON.stringify(selectedWidgets);
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Yotpo Staging Workspace - Key: ${appKey.substring(0, 6)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  
  <!-- Yotpo Loader Script -->
  <script src="https://cdn-widgetsrepository.yotpo.com/v1/loader/${appKey}" async></script>
  
  <style>
    :root {
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      line-height: 1.5;
      font-weight: 400;
      color-scheme: dark;
      color: rgba(255, 255, 255, 0.87);
      background-color: #07080b;
      
      --bg-primary: #07080b;
      --bg-secondary: #0f111a;
      --bg-tertiary: #171a26;
      --border-color: rgba(255, 255, 255, 0.08);
      --accent-indigo: #6366f1;
      --accent-violet: #8b5cf6;
      --text-primary: #f8fafc;
      --text-secondary: #94a3b8;
      --text-muted: #64748b;
      --success: #10b981;
      --danger: #ef4444;
      --glass-border: rgba(255, 255, 255, 0.06);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      margin: 0;
      min-height: 100vh;
      background: radial-gradient(circle at 50% 0%, rgba(99, 102, 241, 0.08) 0%, rgba(15, 17, 26, 0) 50%), var(--bg-primary);
      display: flex;
      flex-direction: column;
      overflow-x: hidden;
    }

    /* Scrollbars */
    ::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }
    ::-webkit-scrollbar-track {
      background: var(--bg-primary);
    }
    ::-webkit-scrollbar-thumb {
      background: var(--bg-tertiary);
      border-radius: 4px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: var(--accent-indigo);
    }

    /* Header */
    header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: var(--bg-secondary);
      border-bottom: 1px solid var(--glass-border);
      padding: 0 24px;
      height: 64px;
      z-index: 10;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .brand h1 {
      font-family: 'Outfit', sans-serif;
      font-size: 18px;
      font-weight: 700;
      background: linear-gradient(to right, #ffffff, #94a3b8);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .meta-tag {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      background: rgba(255, 255, 255, 0.03);
      padding: 4px 10px;
      border-radius: 6px;
      border: 1px solid var(--glass-border);
    }

    .badge {
      display: inline-flex;
      align-items: center;
      padding: 3px 8px;
      border-radius: 9999px;
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      background: rgba(99, 102, 241, 0.15);
      color: #818cf8;
    }

    /* Layout */
    .workspace {
      display: grid;
      grid-template-columns: 320px 1fr;
      height: calc(100vh - 64px);
      overflow: hidden;
    }

    @media (max-width: 768px) {
      .workspace {
        grid-template-columns: 1fr;
        grid-template-rows: 200px 1fr;
      }
    }

    /* Sidebar */
    .sidebar {
      background: var(--bg-secondary);
      border-right: 1px solid var(--glass-border);
      padding: 20px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .sidebar-title {
      font-size: 11px;
      font-weight: bold;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 4px;
    }

    .widget-btn {
      text-align: left;
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid var(--glass-border);
      border-radius: 10px;
      padding: 12px 14px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 4px;
      transition: all 0.2s ease;
      outline: none;
      width: 100%;
      color: var(--text-primary);
    }

    .widget-btn:hover {
      background: rgba(255, 255, 255, 0.04);
      border-color: var(--text-secondary);
    }

    .widget-btn.active {
      background: linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(139, 92, 246, 0.15));
      border-color: rgba(99, 102, 241, 0.3);
    }

    .widget-btn-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
    }

    .widget-btn-type {
      font-size: 12px;
      font-weight: bold;
      color: var(--text-secondary);
    }

    .widget-btn.active .widget-btn-type {
      color: #a5b4fc;
    }

    .widget-btn-dot {
      width: 6px;
      height: 6px;
      borderRadius: 50%;
      background: var(--accent-indigo);
      display: none;
    }

    .widget-btn.active .widget-btn-dot {
      display: block;
    }

    .widget-btn-id {
      font-size: 11px;
      color: var(--text-muted);
      word-break: break-all;
      font-family: monospace;
    }

    .widget-btn.active .widget-btn-id {
      color: #e0e7ff;
    }

    /* Canvas */
    .canvas-container {
      padding: 30px;
      overflow-y: auto;
      background: radial-gradient(circle at center, rgba(99, 102, 241, 0.02) 0%, transparent 70%), #07080b;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      min-height: 100%;
    }

    .canvas-header {
      display: flex;
      align-items: center;
      gap: 8px;
      align-self: stretch;
      max-width: 1000px;
      margin-bottom: 12px;
      color: var(--text-secondary);
      font-size: 13px;
    }

    .canvas-card {
      width: 100%;
      max-width: 1000px;
      min-height: 500px;
      background: var(--bg-secondary);
      border: 1px solid var(--glass-border);
      border-radius: 12px;
      padding: 24px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
      position: relative;
    }

    .warning-box {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      background: rgba(239, 68, 68, 0.08);
      border: 1px solid rgba(239, 68, 68, 0.2);
      border-radius: 8px;
      padding: 16px;
      color: var(--danger);
      font-size: 14px;
      margin-bottom: 20px;
    }

    /* Footer info */
    .footer-info {
      margin-top: 16px;
      max-width: 1000px;
      width: 100%;
      font-size: 12px;
      color: var(--text-muted);
      text-align: center;
    }
  </style>
</head>
<body>

  <header>
    <div class="brand">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6366f1" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
      </svg>
      <h1>Yotpo Staging Workspace</h1>
    </div>
    
    <div style="display: flex; gap: 12px; align-items: center;">
      <div class="meta-tag">
        <span style="color: var(--text-secondary)">App Key:</span>
        <code style="color: var(--accent-indigo); font-weight: bold;">${appKey}</code>
      </div>
      
      <div class="meta-tag">
        <span style="color: var(--text-secondary)">${productId ? 'Product ID:' : 'Mode:'}</span>
        <strong style="color: ${productId ? 'var(--accent-violet)' : 'var(--success)'}">${productId || 'Preview Mode (mode-preview)'}</strong>
      </div>
    </div>
  </header>

  <div class="workspace">
    <aside class="sidebar">
      <div class="sidebar-title">Select Instance</div>
      <div id="sidebar-buttons"></div>
    </aside>

    <main class="canvas-container">
      <div class="canvas-header">
        <span>Interactive Canvas</span>
        <span>&rarr;</span>
        <span id="active-widget-type" class="badge">None</span>
        <code id="active-widget-id" style="font-size: 11px; color: var(--text-muted);"></code>
      </div>

      <div class="canvas-card">
        <div id="warning-container" style="display: none;"></div>
        <div id="yotpo-render-area"></div>
      </div>

      <div class="footer-info">
        ⚡ Static Staging Page generated on ${new Date().toLocaleString()} • Powered by Yotpo Reviews Link Generator
      </div>
    </main>
  </div>

  <script>
    const widgets = ${widgetsJson};
    const productId = "${productId.trim()}";
    let activeId = widgets[0]?.instanceId || '';

    // Render Sidebar Buttons
    const sidebarEl = document.getElementById('sidebar-buttons');
    function renderSidebar() {
      sidebarEl.innerHTML = '';
      widgets.forEach(w => {
        const btn = document.createElement('button');
        btn.className = 'widget-btn' + (w.instanceId === activeId ? ' active' : '');
        btn.onclick = () => selectWidget(w.instanceId);
        
        btn.innerHTML = \`
          <div class="widget-btn-header">
            <span class="widget-btn-type">\${w.widgetType}</span>
            <span class="widget-btn-dot"></span>
          </div>
          <code class="widget-btn-id">\${w.instanceId}</code>
        \`;
        sidebarEl.appendChild(btn);
      });
    }

    // Initialize Widget
    function selectWidget(id) {
      activeId = id;
      renderSidebar();
      
      const activeWidget = widgets.find(w => w.instanceId === id);
      if (!activeWidget) return;

      // Update header details
      document.getElementById('active-widget-type').innerText = activeWidget.widgetType;
      document.getElementById('active-widget-id').innerText = '(' + id + ')';

      // Re-create rendering node
      const container = document.getElementById('yotpo-render-area');
      container.innerHTML = '';
      
      const widgetEl = document.createElement('div');
      widgetEl.className = 'yotpo-widget-instance';
      widgetEl.setAttribute('data-yotpo-instance-id', id);

      if (productId) {
        widgetEl.setAttribute('data-yotpo-product-id', productId);
      } else {
        widgetEl.setAttribute('mode-preview', 'true');
      }

      container.appendChild(widgetEl);

      // Execute yotpo initialization
      const warningContainer = document.getElementById('warning-container');
      warningContainer.style.display = 'none';

      try {
        if (window.yotpoWidgetsContainer && typeof window.yotpoWidgetsContainer.initWidget === 'function') {
          window.yotpoWidgetsContainer.initWidget(id, widgetEl);
        } else {
          // If script is not loaded yet, wait up to 3 seconds
          let attempts = 0;
          const interval = setInterval(() => {
            attempts++;
            if (window.yotpoWidgetsContainer && typeof window.yotpoWidgetsContainer.initWidget === 'function') {
              clearInterval(interval);
              window.yotpoWidgetsContainer.initWidget(id, widgetEl);
            } else if (attempts >= 15) {
              clearInterval(interval);
              warningContainer.style.display = 'block';
              warningContainer.innerHTML = \`
                <div class="warning-box">
                  <strong>Warning:</strong> Yotpo loader script is still initializing or failed to load. Please verify your internet connection or App Key.
                </div>
              \`;
            }
          }, 200);
        }
      } catch (err) {
        warningContainer.style.display = 'block';
        warningContainer.innerHTML = \`
          <div class="warning-box">
            <strong>Error:</strong> Failed to initialize widget: \${err.message}
          </div>
        \`;
      }
    }

    // Startup
    if (widgets.length > 0) {
      selectWidget(widgets[0].instanceId);
    }
  </script>
</body>
</html>`;
}
