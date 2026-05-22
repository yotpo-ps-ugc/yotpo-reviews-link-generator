import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ArrowRight, Eye, Tag, AlertTriangle, Monitor, Sparkles, CloudLightning, Loader2 } from 'lucide-react';

export default function PreviewArea({
  appKey,
  productId,
  widgets,
  selectedWidgetIds,
  onClose,
  onDeployClick,
  isDeploying
}) {
  const [activeInstanceId, setActiveInstanceId] = useState(selectedWidgetIds[0] || '');
  const canvasRef = useRef(null);
  const [initError, setInitError] = useState(null);

  const selectedWidgetsDetails = widgets.filter(w => selectedWidgetIds.includes(w.instanceId));
  const activeWidget = selectedWidgetsDetails.find(w => w.instanceId === activeInstanceId);

  useEffect(() => {
    if (!activeInstanceId || !canvasRef.current) return;

    // Reset error state
    setInitError(null);

    // 1. Clear the canvas container
    canvasRef.current.innerHTML = '';

    // 2. Create the placeholder div
    const widgetEl = document.createElement('div');
    widgetEl.className = 'yotpo-widget-instance';
    widgetEl.setAttribute('data-yotpo-instance-id', activeInstanceId);

    // Dynamic Product Handling
    if (productId.trim()) {
      widgetEl.setAttribute('data-yotpo-product-id', productId.trim());
    } else {
      widgetEl.setAttribute('mode-preview', 'true');
    }

    // 3. Append to canvas
    canvasRef.current.appendChild(widgetEl);

    // 4. Initialize widget
    const initWidgetWithRetry = () => {
      try {
        if (window.yotpoWidgetsContainer && typeof window.yotpoWidgetsContainer.initWidget === 'function') {
          window.yotpoWidgetsContainer.initWidget(activeInstanceId, widgetEl);
        } else {
          throw new Error('Yotpo Widgets initialization function (window.yotpoWidgetsContainer.initWidget) is not available.');
        }
      } catch (err) {
        console.error(err);
        setInitError(`Widget initialization failed: ${err.message}`);
      }
    };

    // Small timeout to allow DOM node registration
    const timer = setTimeout(initWidgetWithRetry, 100);

    return () => clearTimeout(timer);
  }, [activeInstanceId, productId]);

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Sub Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--glass-border)',
        padding: '12px 24px',
        height: '60px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button onClick={onClose} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '13px' }}>
            <ChevronLeft size={16} />
            Back to Dashboard
          </button>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderLeft: '1px solid var(--glass-border)', paddingLeft: '16px' }}>
            <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>App Key:</span>
            <code style={{ fontSize: '13px', color: 'var(--accent-indigo)', fontWeight: 'bold' }}>{appKey}</code>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', background: 'rgba(255,255,255,0.03)', padding: '4px 10px', borderRadius: '6px', border: '1px solid var(--glass-border)' }}>
            <Tag size={13} style={{ color: productId.trim() ? 'var(--accent-violet)' : 'var(--success)' }} />
            <span>
              {productId.trim() ? `Product ID: ${productId.trim()}` : 'Mode: Preview (mode-preview="true")'}
            </span>
          </div>
        </div>

        <button
          onClick={onDeployClick}
          disabled={isDeploying}
          className="btn btn-success"
          style={{ padding: '8px 16px', fontSize: '13px' }}
        >
          {isDeploying ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Deploying...
            </>
          ) : (
            <>
              <CloudLightning size={14} />
              &lt;&lt;Deploy Staging Page&gt;&gt;
            </>
          )}
        </button>
      </div>

      {/* Main Workspace split panel */}
      <div className="split-preview">
        {/* Left list of instances */}
        <aside className="split-sidebar">
          <div style={{ fontSize: '11px', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>
            Selected Instances ({selectedWidgetIds.length})
          </div>
          
          {selectedWidgetsDetails.map((w) => {
            const isActive = w.instanceId === activeInstanceId;
            return (
              <button
                key={w.instanceId}
                onClick={() => setActiveInstanceId(w.instanceId)}
                style={{
                  textAlign: 'left',
                  background: isActive ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(139, 92, 246, 0.15))' : 'rgba(255, 255, 255, 0.02)',
                  border: isActive ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid var(--glass-border)',
                  borderRadius: '10px',
                  padding: '12px 14px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                  transition: 'all 0.2s ease',
                  outline: 'none'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <span style={{ fontSize: '12px', fontWeight: 'bold', color: isActive ? '#a5b4fc' : 'var(--text-secondary)' }}>
                    {w.widgetType}
                  </span>
                  {isActive && <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-indigo)' }} />}
                </div>
                <code style={{ fontSize: '11px', color: isActive ? '#e0e7ff' : 'var(--text-muted)', wordBreak: 'break-all', fontFamily: 'monospace' }}>
                  {w.instanceId}
                </code>
              </button>
            );
          })}
        </aside>

        {/* Right Active Viewport canvas */}
        <main className="split-canvas-container">
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            alignSelf: 'stretch',
            maxWidth: '1000px',
            marginBottom: '12px',
            color: 'var(--text-secondary)',
            fontSize: '13px'
          }}>
            <Monitor size={16} />
            <span>Interactive Staging Canvas</span>
            {activeWidget && (
              <>
                <ArrowRight size={12} />
                <span className="badge badge-indigo">{activeWidget.widgetType}</span>
                <code style={{ fontSize: '11px', color: 'var(--text-muted)' }}>({activeWidget.instanceId})</code>
              </>
            )}
          </div>

          <div className="preview-canvas">
            {initError && (
              <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                background: 'rgba(239, 68, 68, 0.08)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                borderRadius: '8px',
                padding: '16px',
                color: 'var(--danger)',
                fontSize: '14px',
                marginBottom: '20px'
              }}>
                <AlertTriangle size={20} style={{ flexShrink: 0 }} />
                <div>
                  <strong style={{ display: 'block', marginBottom: '2px' }}>Script Initialization Warning</strong>
                  {initError}
                </div>
              </div>
            )}

            {/* DOM Element where Yotpo widget will be dynamically initialized */}
            <div ref={canvasRef} style={{ minHeight: '350px', position: 'relative' }}>
              {!activeInstanceId && (
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '350px',
                  color: 'var(--text-muted)',
                  gap: '12px'
                }}>
                  <Eye size={36} />
                  <span>Select a widget instance from the sidebar to inspect.</span>
                </div>
              )}
            </div>
          </div>
          
          <div style={{
            marginTop: '16px',
            maxWidth: '1000px',
            width: '100%',
            fontSize: '12px',
            color: 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            justifyContent: 'center'
          }}>
            <Sparkles size={14} style={{ color: 'var(--accent-violet)' }} />
            <span>Live widgets are rendered by fetching actual settings and templates from Yotpo Servers.</span>
          </div>
        </main>
      </div>
    </div>
  );
}
