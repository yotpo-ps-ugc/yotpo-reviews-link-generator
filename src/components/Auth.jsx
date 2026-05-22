import React, { useState, useEffect } from 'react';
import { Lock, AlertTriangle, Key, ShieldCheck, Loader2 } from 'lucide-react';

const Github = (props) => (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    stroke="currentColor"
    strokeWidth="2.5"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ marginRight: '8px', ...props.style }}
    {...props}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const TARGET_ORG = 'yotpo-ps-ugc';
const TARGET_REPO = '2026';

export default function Auth({ onAuthSuccess, token, setToken }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [username, setUsername] = useState('');
  const [clientId, setClientId] = useState(
    import.meta.env.VITE_GITHUB_CLIENT_ID || localStorage.getItem('github_client_id') || ''
  );
  const [showConfig, setShowConfig] = useState(!import.meta.env.VITE_GITHUB_CLIENT_ID);

  useEffect(() => {
    // Save client ID to localStorage if user edits it
    if (clientId) {
      localStorage.setItem('github_client_id', clientId);
    } else {
      localStorage.removeItem('github_client_id');
    }
  }, [clientId]);

  useEffect(() => {
    // Check url params for OAuth redirect code
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');

    if (code) {
      // Clean url code parameter immediately to prevent reuse
      window.history.replaceState({}, document.title, window.location.pathname);
      exchangeCodeForToken(code);
    } else if (token) {
      // If we already have a token, verify it
      verifyUser(token);
    }
  }, []);

  const exchangeCodeForToken = async (code) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code,
          client_id: clientId,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error_description || data.error || 'Failed to exchange code');
      }

      if (data.access_token) {
        verifyUser(data.access_token);
      } else {
        throw new Error('Access token not found in exchange response');
      }
    } catch (err) {
      console.error(err);
      setError(`Auth Exchange Failed: ${err.message}`);
      setLoading(false);
    }
  };

  const verifyUser = async (authToken) => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch user profile
      const userRes = await fetch('https://api.github.com/user', {
        headers: {
          Authorization: `Bearer ${authToken}`,
          Accept: 'application/vnd.github+json',
        },
      });

      if (!userRes.ok) {
        throw new Error('Failed to retrieve GitHub profile.');
      }

      const userData = await userRes.json();
      const loginUsername = userData.login;
      setUsername(loginUsername);

      // 2. Check collaborator status on target repo: GET /repos/{owner}/{repo}/collaborators/{username}
      const collabRes = await fetch(
        `https://api.github.com/repos/${TARGET_ORG}/${TARGET_REPO}/collaborators/${loginUsername}`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
            Accept: 'application/vnd.github+json',
          },
        }
      );

      // Status 204 No Content means authorized
      if (collabRes.status === 204) {
        localStorage.setItem('github_access_token', authToken);
        localStorage.setItem('github_username', loginUsername);
        setToken(authToken);
        onAuthSuccess(authToken, loginUsername);
      } else if (collabRes.status === 404) {
        throw new Error(`Unauthorized: User "${loginUsername}" is not a collaborator or owner of repository "${TARGET_ORG}/${TARGET_REPO}".`);
      } else {
        throw new Error(`Auth verification failed with status: ${collabRes.status}`);
      }
    } catch (err) {
      console.error(err);
      setError(err.message);
      // Clean up token on error to prevent broken states
      localStorage.removeItem('github_access_token');
      localStorage.removeItem('github_username');
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => {
    const effectiveClientId = clientId.trim();
    if (!effectiveClientId) {
      setError('Please provide a GitHub Client ID to initiate login.');
      return;
    }

    setLoading(true);
    setError(null);
    
    // Redirect to GitHub OAuth
    const redirectUri = window.location.origin;
    const scope = 'repo,read:user';
    const authUrl = `https://github.com/login/oauth/authorize?client_id=${effectiveClientId}&scope=${scope}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}`;
    window.location.href = authUrl;
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', padding: '20px' }}>
      <div className="glass-panel glass-panel-glow" style={{ width: '100%', maxWidth: '480px', padding: '40px', position: 'relative', overflow: 'hidden' }}>
        
        {/* Glow backgrounds */}
        <div style={{
          position: 'absolute',
          top: '-150px',
          right: '-150px',
          width: '300px',
          height: '300px',
          background: 'rgba(99, 102, 241, 0.15)',
          filter: 'blur(80px)',
          borderRadius: '50%',
          pointerEvents: 'none'
        }} />

        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '64px',
            height: '64px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(139, 92, 246, 0.1))',
            border: '1px solid rgba(99, 102, 241, 0.2)',
            marginBottom: '16px',
            color: '#6366f1'
          }}>
            <Lock size={32} />
          </div>
          <h1 style={{ fontSize: '28px', marginBottom: '8px', background: 'linear-gradient(to right, #ffffff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Yotpo Link Generator
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6' }}>
            Staging & Staging Page Deployment workspace for <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>yotpo-ps-ugc/2026</span>
          </p>
        </div>

        {error && (
          <div className="animate-fade-in" style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
            background: 'rgba(239, 68, 68, 0.08)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            borderRadius: '8px',
            padding: '16px',
            color: '#f87171',
            fontSize: '14px',
            marginBottom: '24px',
            lineHeight: '1.5'
          }}>
            <AlertTriangle size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong style={{ display: 'block', marginBottom: '2px' }}>Access Refused</strong>
              {error}
            </div>
          </div>
        )}

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '30px 0', gap: '16px' }}>
            <Loader2 size={36} className="animate-spin" style={{ color: 'var(--accent-indigo)' }} />
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
              {username ? `Verifying rights for user: ${username}...` : 'Authenticating with GitHub...'}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {showConfig && (
              <div className="glass-panel" style={{ padding: '16px', border: '1px solid rgba(255,255,255,0.04)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Key size={14} /> GITHUB CLIENT ID
                </label>
                <input
                  type="text"
                  className="custom-input"
                  placeholder="Enter GitHub OAuth Client ID..."
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  style={{ width: '100%' }}
                />
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                  Provide the GitHub OAuth Application Client ID configured to callback to this domain.
                </p>
              </div>
            )}

            <button
              onClick={handleLogin}
              className="btn btn-primary"
              style={{ width: '100%', padding: '14px', fontSize: '15px' }}
            >
              <Github size={20} />
              Login with GitHub
            </button>

            {!import.meta.env.VITE_GITHUB_CLIENT_ID && (
              <button
                type="button"
                onClick={() => setShowConfig(!showConfig)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  fontSize: '13px',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  textAlign: 'center',
                  marginTop: '4px'
                }}
              >
                {showConfig ? 'Hide Client ID settings' : 'Show Client ID settings'}
              </button>
            )}

            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              borderTop: '1px solid var(--glass-border)',
              paddingTop: '20px',
              color: 'var(--text-muted)',
              fontSize: '12px'
            }}>
              <ShieldCheck size={16} />
              Secure connection verified via GitHub OAuth
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
