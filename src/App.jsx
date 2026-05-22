import React, { useState } from 'react';
import { Sparkles, LogOut, Copy, ExternalLink, Globe, CheckCircle, LayoutDashboard, CloudLightning, ShieldCheck } from 'lucide-react';
import Auth from './components/Auth';
import ConfigPanel from './components/ConfigPanel';
import WidgetTable from './components/WidgetTable';
import PreviewArea from './components/PreviewArea';
import { compileWorkspaceHtml } from './utils/compiler';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('github_access_token') || null);
  const [username, setUsername] = useState(localStorage.getItem('github_username') || '');
  
  // Dashboard & Configuration States
  const [appKey, setAppKey] = useState('');
  const [productId, setProductId] = useState('');
  const [widgets, setWidgets] = useState([]);
  const [selectedWidgetIds, setSelectedWidgetIds] = useState([]);
  
  // Workspace Views & Actions
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard' | 'preview'
  const [isLoadingWidgets, setIsLoadingWidgets] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);
  const [deployError, setDeployError] = useState(null);
  const [deployResult, setDeployResult] = useState(null); // { url, path }
  const [copied, setCopied] = useState(false);

  const handleAuthSuccess = (validToken, authenticatedUser) => {
    setToken(validToken);
    setUsername(authenticatedUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('github_access_token');
    localStorage.removeItem('github_username');
    setToken(null);
    setUsername('');
    handleResetAll();
  };

  const handleResetAll = () => {
    setAppKey('');
    setProductId('');
    setWidgets([]);
    setSelectedWidgetIds([]);
    setCurrentView('dashboard');
    setDeployResult(null);
    setDeployError(null);
    setCopied(false);
  };

  const handleSelectWidget = (id) => {
    setSelectedWidgetIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedWidgetIds.length === widgets.length) {
      setSelectedWidgetIds([]);
    } else {
      setSelectedWidgetIds(widgets.map((w) => w.instanceId));
    }
  };

  const handleDeploy = async () => {
    if (selectedWidgetIds.length === 0) return;
    
    setIsDeploying(true);
    setDeployError(null);
    setDeployResult(null);
    setCopied(false);

    try {
      const selectedWidgets = widgets.filter(w => selectedWidgetIds.includes(w.instanceId));
      
      // 1. Compile the self-contained HTML page
      const htmlContent = compileWorkspaceHtml({
        appKey: appKey.trim(),
        productId: productId.trim(),
        selectedWidgets
      });

      // 2. Base64 encode the content correctly
      const base64Content = window.btoa(unescape(encodeURIComponent(htmlContent)));

      // 3. Define filename & path using App Key (first 6 chars) and timestamp
      const appKeyPrefix = appKey.trim().slice(0, 6);
      const timestamp = Date.now();
      const filename = `${appKeyPrefix}-${timestamp}.html`;
      const path = `staging/${filename}`;

      // 4. Push to GitHub Contents API: PUT /repos/yotpo-ps-ugc/2026/contents/{path}
      const response = await fetch(
        `https://api.github.com/repos/yotpo-ps-ugc/2026/contents/${path}`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/vnd.github+json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: `Deploy QA Staging Page for Yotpo Key ${appKeyPrefix}`,
            content: base64Content,
          }),
        }
      );

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(
          responseData.message || `GitHub API request failed with status: ${response.status}`
        );
      }

      // 5. Generate and show URLs
      const deployedUrl = `https://yotpo-ps-ugc.github.io/2026/staging/${filename}`;
      setDeployResult({
        url: deployedUrl,
        path: path
      });
    } catch (err) {
      console.error(err);
      setDeployError(`Deployment failed: ${err.message}`);
    } finally {
      setIsDeploying(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Shell Header */}
      <header className="glass-panel" style={{
        margin: '16px',
        padding: '12px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        border: '1px solid var(--glass-border)',
        borderRadius: '12px',
        height: '64px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--accent-indigo), var(--accent-violet))',
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 'bold',
            boxShadow: '0 0 10px rgba(99, 102, 241, 0.4)'
          }}>
            Y
          </div>
          <span style={{ fontFamily: 'Outfit', fontSize: '18px', fontWeight: '800', letterSpacing: '-0.02em' }}>
            Yotpo Reviews Link Generator
          </span>
        </div>

        {token && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
              <img
                src={`https://github.com/${username}.png?size=40`}
                alt={username}
                style={{ width: '28px', height: '28px', borderRadius: '50%', border: '1px solid var(--accent-indigo)' }}
                onError={(e) => { e.target.src = 'https://github.com/identicons/github.png'; }}
              />
              <span style={{ color: 'var(--text-secondary)' }}>Operator:</span>
              <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{username}</span>
              <span className="badge badge-success" style={{ marginLeft: '4px', textTransform: 'none', fontSize: '10px' }}>
                Collaborator Verified
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="btn btn-secondary"
              style={{ padding: '6px 12px', fontSize: '12px', gap: '6px' }}
            >
              <LogOut size={14} />
              Logout
            </button>
          </div>
        )}
      </header>

      {/* Main Workspace */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {!token ? (
          <Auth
            onAuthSuccess={handleAuthSuccess}
            token={token}
            setToken={setToken}
          />
        ) : currentView === 'preview' ? (
          <PreviewArea
            appKey={appKey}
            productId={productId}
            widgets={widgets}
            selectedWidgetIds={selectedWidgetIds}
            onClose={() => setCurrentView('dashboard')}
            onDeployClick={handleDeploy}
            isDeploying={isDeploying}
          />
        ) : (
          <div className="dashboard-grid">
            {/* Left Config Panel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <ConfigPanel
                appKey={appKey}
                setAppKey={setAppKey}
                productId={productId}
                setProductId={setProductId}
                onWidgetsLoaded={(loadedWidgets) => {
                  setWidgets(loadedWidgets);
                  setSelectedWidgetIds(loadedWidgets.map((w) => w.instanceId));
                }}
                onReset={handleResetAll}
                isLoadingWidgets={isLoadingWidgets}
                setIsLoadingWidgets={setIsLoadingWidgets}
              />
              
              <div className="glass-panel" style={{ padding: '20px', fontSize: '12px', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontWeight: 'bold' }}>
                  <ShieldCheck size={14} style={{ color: 'var(--accent-indigo)' }} />
                  SECURITY POLICY
                </div>
                <p>
                  Deployments are sent to <strong>yotpo-ps-ugc/2026</strong>. Only authenticated collaborators of that repository are allowed to load settings and generate staging links.
                </p>
              </div>
            </div>

            {/* Right Widget Table & Deployment feedback */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Deploy Success Screen */}
              {deployResult && (
                <div className="glass-panel glass-panel-glow animate-fade-in" style={{
                  padding: '24px',
                  background: 'linear-gradient(135deg, rgba(16,185,129,0.08), rgba(99,102,241,0.08))',
                  border: '1px solid rgba(16,185,129,0.2)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--success)', marginBottom: '12px' }}>
                    <CheckCircle size={24} />
                    <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Static Staging Page Deployed!</h3>
                  </div>

                  <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '16px', lineHeight: '1.6' }}>
                    Your standalone staging sandbox is live on GitHub Pages. It includes the layout, selected widgets, and a responsive toggle sidebar mimicking the local environment.
                  </p>

                  <div className="glass-panel" style={{
                    padding: '12px 16px',
                    background: 'rgba(7, 8, 11, 0.4)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    marginBottom: '16px'
                  }}>
                    <code style={{ fontSize: '12px', color: '#818cf8', wordBreak: 'break-all', fontFamily: 'monospace' }}>
                      {deployResult.url}
                    </code>
                    
                    <button
                      onClick={() => copyToClipboard(deployResult.url)}
                      className="btn btn-secondary"
                      style={{ padding: '6px 12px', fontSize: '12px', flexShrink: 0 }}
                    >
                      <Copy size={12} />
                      {copied ? 'Copied!' : 'Copy Link'}
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <a
                      href={deployResult.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-success"
                      style={{ padding: '8px 16px', fontSize: '13px', textDecoration: 'none' }}
                    >
                      <ExternalLink size={14} />
                      Launch Live Page
                    </a>
                    
                    <button
                      onClick={() => setDeployResult(null)}
                      className="btn btn-secondary"
                      style={{ padding: '8px 16px', fontSize: '13px' }}
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}

              {/* Deploy Error Screen */}
              {deployError && (
                <div className="glass-panel animate-fade-in" style={{
                  padding: '20px',
                  background: 'rgba(239, 68, 68, 0.08)',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                  color: 'var(--danger)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}>
                  <div style={{ fontWeight: 'bold', fontSize: '14px' }}>Deployment Failed</div>
                  <div style={{ fontSize: '13px', fontFamily: 'monospace' }}>{deployError}</div>
                  <button
                    onClick={() => setDeployError(null)}
                    className="btn btn-secondary"
                    style={{ alignSelf: 'flex-start', padding: '4px 10px', fontSize: '12px' }}
                  >
                    Clear Error
                  </button>
                </div>
              )}

              <WidgetTable
                widgets={widgets}
                selectedWidgetIds={selectedWidgetIds}
                onSelectWidget={handleSelectWidget}
                onSelectAll={handleSelectAll}
                onPreviewClick={() => setCurrentView('preview')}
                onDeployClick={handleDeploy}
                isDeploying={isDeploying}
              />
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={{
        padding: '24px 0',
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: '12px',
        borderTop: '1px solid var(--glass-border)',
        marginTop: 'auto'
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
          <Globe size={14} />
          <span>Deploying directly to https://yotpo-ps-ugc.github.io/2026/</span>
        </div>
      </footer>
    </div>
  );
}
