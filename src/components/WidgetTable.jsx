import React from 'react';
import { Eye, CloudLightning, FileCode, CheckSquare, Square, Search, Filter } from 'lucide-react';

export default function WidgetTable({
  widgets,
  selectedWidgetIds,
  onSelectWidget,
  onSelectAll,
  onPreviewClick,
  onDeployClick,
  isDeploying
}) {
  const allSelected = widgets.length > 0 && selectedWidgetIds.length === widgets.length;
  const someSelected = selectedWidgetIds.length > 0 && selectedWidgetIds.length < widgets.length;

  return (
    <div className="glass-panel animate-fade-in" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <FileCode size={20} style={{ color: 'var(--accent-indigo)' }} />
          <h2 style={{ fontSize: '18px', fontWeight: '700' }}>Discovered Widgets ({widgets.length})</h2>
        </div>
        
        {/* CTAs */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={onPreviewClick}
            disabled={selectedWidgetIds.length === 0}
            className={`btn btn-secondary ${selectedWidgetIds.length === 0 ? 'btn-disabled' : ''}`}
            style={{
              borderColor: selectedWidgetIds.length > 0 ? 'rgba(99, 102, 241, 0.4)' : 'transparent',
              color: selectedWidgetIds.length > 0 ? '#a5b4fc' : 'var(--text-muted)'
            }}
          >
            <Eye size={16} />
            &lt;&lt;Preview&gt;&gt;
          </button>
          
          <button
            onClick={onDeployClick}
            disabled={selectedWidgetIds.length === 0 || isDeploying}
            className={`btn btn-success ${selectedWidgetIds.length === 0 || isDeploying ? 'btn-disabled' : ''}`}
          >
            <CloudLightning size={16} />
            &lt;&lt;Deploy&gt;&gt;
          </button>
        </div>
      </div>

      {widgets.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
          <p style={{ fontSize: '14px', marginBottom: '8px' }}>No widgets loaded yet.</p>
          <p style={{ fontSize: '12px' }}>Enter a Yotpo App Key and click "Load Widgets" to fetch instances.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="custom-table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th style={{ width: '40px', textAlign: 'center' }}>
                    <button
                      type="button"
                      onClick={onSelectAll}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: allSelected ? 'var(--accent-indigo)' : 'var(--text-muted)',
                        cursor: 'pointer',
                        padding: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto'
                      }}
                    >
                      {allSelected ? (
                        <CheckSquare size={18} />
                      ) : (
                        <Square size={18} />
                      )}
                    </button>
                  </th>
                  <th>WIDGET TYPE</th>
                  <th>INSTANCE ID</th>
                  <th>VERSION</th>
                  <th>CSS OVERRIDE URL</th>
                </tr>
              </thead>
              <tbody>
                {widgets.map((widget) => {
                  const isChecked = selectedWidgetIds.includes(widget.instanceId);
                  return (
                    <tr key={widget.instanceId}>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => onSelectWidget(widget.instanceId)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: isChecked ? 'var(--accent-indigo)' : 'var(--text-muted)',
                            cursor: 'pointer',
                            padding: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto'
                          }}
                        >
                          {isChecked ? (
                            <CheckSquare size={18} />
                          ) : (
                            <Square size={18} />
                          )}
                        </button>
                      </td>
                      <td>
                        <span className="badge badge-indigo">
                          {widget.widgetType}
                        </span>
                      </td>
                      <td style={{ fontFamily: 'monospace', color: '#e2e8f0', fontSize: '13px' }}>
                        {widget.instanceId}
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>
                        {widget.version}
                      </td>
                      <td style={{ fontSize: '12px', color: widget.cssUrl !== 'Default / None' ? '#38bdf8' : 'var(--text-muted)' }}>
                        <div style={{
                          maxWidth: '220px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }} title={widget.cssUrl}>
                          {widget.cssUrl}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: 'var(--text-muted)', padding: '0 4px' }}>
            <span>
              Showing {widgets.length} discovered instances
            </span>
            <span>
              {selectedWidgetIds.length} instance(s) selected
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
