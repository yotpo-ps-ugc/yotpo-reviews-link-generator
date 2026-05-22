import React, { useState } from 'react';
import { Loader2, Search, Sliders, RefreshCw, AlertCircle } from 'lucide-react';

export default function ConfigPanel({
  appKey,
  setAppKey,
  productId,
  setProductId,
  onWidgetsLoaded,
  onReset,
  isLoadingWidgets,
  setIsLoadingWidgets
}) {
  const [error, setError] = useState(null);

  const loadYotpoScript = () => {
    const key = appKey.trim();
    if (!key) {
      setError('App Key is required to load widgets.');
      return;
    }

    setError(null);
    setIsLoadingWidgets(true);

    // 1. Check if the script is already loaded
    const scriptId = `yotpo-loader-${key}`;
    let script = document.getElementById(scriptId);

    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = `https://cdn-widgetsrepository.yotpo.com/v1/loader/${key}`;
      script.async = true;
      document.head.appendChild(script);
    }

    // 2. Poll for the global Yotpo object and configuration
    let attempts = 0;
    const maxAttempts = 60; // 6 seconds total
    const pollInterval = setInterval(() => {
      attempts++;
      
      const container = window.yotpoWidgetsContainer;
      const guidData = container?.guids?.[key];
      const widgets = guidData?.config?.widgets;

      if (widgets) {
        clearInterval(pollInterval);
        
        // Parse widgets safely (could be array or object)
        try {
          const parsedWidgets = [];
          if (typeof widgets === 'object' && !Array.isArray(widgets)) {
            Object.entries(widgets).forEach(([instanceId, widgetDetails]) => {
              parsedWidgets.push({
                instanceId,
                widgetType: widgetDetails.widgetType || widgetDetails.type || 'Unknown Widget',
                version: widgetDetails.version || widgetDetails.v || 'v1',
                cssUrl: widgetDetails.cssUrl || widgetDetails.customCssUrl || widgetDetails.css_override_url || 'Default / None'
              });
            });
          } else if (Array.isArray(widgets)) {
            widgets.forEach((widget) => {
              parsedWidgets.push({
                instanceId: widget.instanceId || widget.id || widget.guid,
                widgetType: widget.widgetType || widget.type || 'Unknown Widget',
                version: widget.version || widget.v || 'v1',
                cssUrl: widget.cssUrl || widget.customCssUrl || 'Default / None'
              });
            });
          }
          
          if (parsedWidgets.length === 0) {
            setError('No widget configurations found in the loaded App Key.');
            onWidgetsLoaded([]);
          } else {
            onWidgetsLoaded(parsedWidgets);
          }
        } catch (parseError) {
          setError(`Failed parsing widget structures: ${parseError.message}`);
        } finally {
          setIsLoadingWidgets(false);
        }
      } else if (attempts >= maxAttempts) {
        clearInterval(pollInterval);
        setError('Loading timed out. Ensure the Yotpo App Key is correct and public.');
        setIsLoadingWidgets(false);
      }
    }, 100);
  };

  const handleReset = () => {
    setError(null);
    onReset();
  };

  return (
    <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '14px' }}>
        <Sliders size={20} style={{ color: 'var(--accent-indigo)' }} />
        <h2 style={{ fontSize: '18px', fontWeight: '700' }}>Configuration</h2>
      </div>

      {error && (
        <div className="animate-fade-in" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          background: 'rgba(239, 68, 68, 0.08)',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          borderRadius: '8px',
          padding: '12px 16px',
          color: 'var(--danger)',
          fontSize: '13px'
        }}>
          <AlertCircle size={16} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)' }}>
            YOTPO APP KEY <span style={{ color: 'var(--danger)' }}>*</span>
          </label>
          <input
            type="text"
            className="custom-input"
            placeholder="e.g. abcd1234EFGH..."
            value={appKey}
            onChange={(e) => setAppKey(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)' }}>
            PRODUCT ID <span style={{ color: 'var(--text-muted)' }}>(Optional)</span>
          </label>
          <input
            type="text"
            className="custom-input"
            placeholder="e.g. prod_991823 (leave empty for Preview mode)"
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
          />
          <p style={{ fontSize: '11px', color: 'var(--text-muted)', lineHeight: '1.4' }}>
            Empty Product ID switches widgets to <code>mode-preview="true"</code>. Providing an ID applies <code>data-yotpo-product-id</code> instead.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '12px', marginTop: '8px' }}>
          <button
            onClick={loadYotpoScript}
            disabled={isLoadingWidgets || !appKey.trim()}
            className={`btn btn-primary ${(isLoadingWidgets || !appKey.trim()) ? 'btn-disabled' : ''}`}
          >
            {isLoadingWidgets ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Loading Widgets...
              </>
            ) : (
              <>
                <Search size={16} />
                Load Widgets
              </>
            )}
          </button>

          <button
            onClick={handleReset}
            className="btn btn-secondary"
            title="Reset dashboard configuration"
          >
            <RefreshCw size={16} />
            Reset All
          </button>
        </div>
      </div>
    </div>
  );
}
