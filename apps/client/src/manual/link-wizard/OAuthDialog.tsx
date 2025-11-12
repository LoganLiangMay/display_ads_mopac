import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PublisherInfo } from './types';
import { getAuthorizationUrl, exchangeCodeForTokens, getAccountInfo } from './api';
import { oauthConfig } from './config';
import './App.css';

type Step = 'credentials' | 'code' | 'tokens' | 'account';

interface OAuthDialogProps {
  publisher: PublisherInfo;
  isOpen: boolean;
  onClose: () => void;
}

const OAuthDialog: React.FC<OAuthDialogProps> = ({ publisher, isOpen, onClose }) => {
  // For Google, skip step 1 and use config
  const isGoogle = publisher.id === 'GOOGLE';
  const [step, setStep] = useState<Step>(isGoogle ? 'code' : 'credentials');
  
  // For Google: use config values (read-only). For others: use editable state
  const [clientId, setClientId] = useState(isGoogle ? oauthConfig.clientId : '');
  const [clientSecret, setClientSecret] = useState(isGoogle ? oauthConfig.clientSecret : '');
  const [redirectUri, setRedirectUri] = useState(isGoogle ? oauthConfig.redirectUri : '');
  const [scope, setScope] = useState(isGoogle ? oauthConfig.scope : '');
  
  const [authorizationCode, setAuthorizationCode] = useState('');
  const [callbackUrl, setCallbackUrl] = useState('');
  const [tokens, setTokens] = useState<any>(null);
  const [accountInfo, setAccountInfo] = useState<any>(null);
  const [selectedCustomers, setSelectedCustomers] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [popup, setPopup] = useState<Window | null>(null);
  const codeReceivedRef = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      // Reset state when dialog closes
      setStep(isGoogle ? 'code' : 'credentials');
      if (!isGoogle) {
        setClientId('');
        setClientSecret('');
        setRedirectUri('');
        setScope('');
      } else {
        // Reset to config values for Google
        setClientId(oauthConfig.clientId);
        setClientSecret(oauthConfig.clientSecret);
        setRedirectUri(oauthConfig.redirectUri);
        setScope(oauthConfig.scope);
      }
      setAuthorizationCode('');
      setCallbackUrl('');
      codeReceivedRef.current = false;
      setTokens(null);
      setAccountInfo(null);
      setSelectedCustomers(new Set());
      setError(null);
      if (popup && !popup.closed) {
        popup.close();
      }
    }
  }, [isOpen, isGoogle]);

  // Function to start authentication (used by Google auto-start and other publishers' manual submit)
  const handleStartAuth = useCallback(async () => {
    if (!clientId || !clientSecret) return;

    setLoading(true);
    setError(null);

    try {
      const finalRedirectUri = redirectUri || `${window.location.origin}${window.location.pathname}`;
      const state = `${publisher.id}_${Date.now()}`;

      const response = await getAuthorizationUrl({
        publisher: 'GOOGLE', // Google uses GOOGLE publisher type for API
        clientId,
        redirectUri: finalRedirectUri,
        state,
        scope: scope || undefined,
        accessTypeOffline: true,
      });

      // Open popup for authentication
      const width = 600;
      const height = 700;
      const left = (window.screen.width - width) / 2;
      const top = (window.screen.height - height) / 2;

      const authPopup = window.open(
        response.authorizationUrl,
        'OAuth Authentication',
        `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`
      );

      if (!authPopup) {
        setError('Popup blocked. Please allow popups for this site and try again.');
        setLoading(false);
        return;
      }

      setPopup(authPopup);
      codeReceivedRef.current = false; // Reset code received flag

      // Monitor popup - always proceed to step 2 when closed
      const checkInterval = setInterval(() => {
        if (authPopup.closed) {
          clearInterval(checkInterval);
          setLoading(false);
          // Always proceed to step 2 regardless of error
          setStep('code');
        }
      }, 500);

      // Cleanup after 10 minutes
      setTimeout(() => {
        clearInterval(checkInterval);
        if (!authPopup.closed) {
          authPopup.close();
        }
      }, 600000);

    } catch (err: any) {
      setError(err.message || 'Failed to get authorization URL');
      setLoading(false);
      // Always proceed to step 2 even if there's an error
      setStep('code');
    }
  }, [clientId, clientSecret, redirectUri, scope, publisher.id]);

  // Auto-start authentication for Google when dialog opens
  const authStartedRef = useRef(false);
  useEffect(() => {
    if (isOpen && isGoogle && step === 'code' && !authStartedRef.current && !loading) {
      authStartedRef.current = true;
      handleStartAuth();
    }
    if (!isOpen) {
      authStartedRef.current = false;
    }
  }, [isOpen, isGoogle, step, loading, handleStartAuth]);

  // Listen for OAuth callback
  useEffect(() => {
    const messageHandler = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      
      if (event.data && event.data.type === 'OAUTH_CALLBACK' && event.data.code) {
        const code = event.data.code;
        // Use the callback URL from the message, or construct it from the current location
        const callbackUrl = event.data.callbackUrl || `${window.location.origin}${window.location.pathname}?code=${code}`;
        setAuthorizationCode(code);
        setCallbackUrl(callbackUrl);
        codeReceivedRef.current = true; // Mark that code was received
        setStep('code');
        setLoading(false);
        // Auto-close popup when code is received
        if (popup && !popup.closed) {
          popup.close();
        }
        setPopup(null);
      }
    };

    window.addEventListener('message', messageHandler);
    return () => window.removeEventListener('message', messageHandler);
  }, [popup]);

  // Check URL for code parameter (direct redirect)
  useEffect(() => {
    if (isOpen) {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      if (code) {
        const currentUrl = window.location.href;
        setAuthorizationCode(code);
        setCallbackUrl(currentUrl);
        codeReceivedRef.current = true; // Mark that code was received
        setStep('code');
        setLoading(false);
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
  }, [isOpen]);

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleStartAuth();
  };

  const handleCallbackUrlChange = (url: string) => {
    setCallbackUrl(url);
    
    // Try to extract code parameter from URL
    try {
      const urlObj = new URL(url);
      const code = urlObj.searchParams.get('code');
      if (code) {
        setAuthorizationCode(code);
        // Don't auto-call API, wait for user to click button
      }
    } catch (e) {
      // Not a valid URL, ignore
    }
  };

  const handleCodeChange = (code: string) => {
    setAuthorizationCode(code);
  };

  const handleTokenExchangeWithCode = async (code: string) => {
    if (!code) return;
    
    setLoading(true);
    setError(null);

    try {
      const finalRedirectUri = redirectUri || `${window.location.origin}${window.location.pathname}`;
      
      const tokenResponse = await exchangeCodeForTokens({
        publisher: 'GOOGLE', // Google uses GOOGLE publisher type for API
        clientId,
        clientSecret,
        redirectUri: finalRedirectUri,
        authorizationCode: code,
      });

      setTokens(tokenResponse);
      setStep('tokens');
      setLoading(false);
    } catch (err: any) {
      setError(err.message || 'Failed to exchange code for tokens');
      setLoading(false);
    }
  };

  const handleTokensNext = () => {
    if (!tokens) return;
    setStep('account');
    handleGetAccountInfo();
  };

  const handleGetAccountInfo = async () => {
    setLoading(true);
    setError(null);

    try {
      const accountResponse = await getAccountInfo({
        publisher: 'GOOGLE', // Google uses GOOGLE publisher type for API
        accessToken: tokens.accessToken,
      });

      setAccountInfo(accountResponse);
      setLoading(false);
    } catch (err: any) {
      setError(err.message || 'Failed to get account information');
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog-content oauth-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <h2>{publisher.name} OAuth Setup</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        <div className="step-indicator">
          {!isGoogle && (
            <div className={`step ${step === 'credentials' ? 'active' : ['code', 'tokens', 'account'].includes(step) ? 'completed' : ''}`}>
              <div className="step-number">1</div>
              <div className="step-label">Credentials</div>
            </div>
          )}
          <div className={`step ${step === 'code' ? 'active' : ['tokens', 'account'].includes(step) ? 'completed' : ''}`}>
            <div className="step-number">{isGoogle ? '1' : '2'}</div>
            <div className="step-label">Code</div>
          </div>
          <div className={`step ${step === 'tokens' ? 'active' : step === 'account' ? 'completed' : ''}`}>
            <div className="step-number">{isGoogle ? '2' : '3'}</div>
            <div className="step-label">Tokens</div>
          </div>
          <div className={`step ${step === 'account' ? 'active' : ''}`}>
            <div className="step-number">{isGoogle ? '3' : '4'}</div>
            <div className="step-label">Account</div>
          </div>
        </div>

        {error && (
          <div className="error-message" style={{ marginTop: '20px' }}>
            <strong>Error:</strong> {error}
          </div>
        )}

        {loading && (
          <div className="loading" style={{ margin: '20px 0' }}>
            <div className="spinner"></div>
            <p>Processing...</p>
          </div>
        )}

        {/* Step 1: Credentials */}
        {step === 'credentials' && (
          <form onSubmit={handleCredentialsSubmit} className="credentials-form">
            <div className="form-group">
              <label htmlFor="clientId">Client ID</label>
              <input
                id="clientId"
                type="text"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                placeholder="Enter your Client ID"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="clientSecret">Client Secret</label>
              <input
                id="clientSecret"
                type="password"
                value={clientSecret}
                onChange={(e) => setClientSecret(e.target.value)}
                placeholder="Enter your Client Secret"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="redirectUri">Redirect URI (Optional)</label>
              <input
                id="redirectUri"
                type="text"
                value={redirectUri}
                onChange={(e) => setRedirectUri(e.target.value)}
                placeholder="http://localhost:3000 (or leave empty)"
              />
            </div>
            <div className="form-group">
              <label htmlFor="scope">Scope (Optional)</label>
              <input
                id="scope"
                type="text"
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                placeholder="e.g., https://www.googleapis.com/auth/adwords"
              />
            </div>
            <div className="form-actions">
              <button type="button" onClick={onClose} className="button-secondary">
                Cancel
              </button>
              <button type="submit" className="button-primary" disabled={loading}>
                Authenticate
              </button>
            </div>
          </form>
        )}

        {/* Step 2: Show Code */}
        {step === 'code' && (
          <div className="step-content">
            <h3>Authorization Code</h3>
            <p>Paste the callback URL below. The code will be extracted automatically. Click "Get Tokens" to exchange it for tokens.</p>
            
            <div className="form-group">
              <label>Callback URL (with code parameter):</label>
              <textarea
                value={callbackUrl}
                onChange={(e) => handleCallbackUrlChange(e.target.value)}
                rows={3}
                style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}
                placeholder="Paste the callback URL here (e.g., https://your-app.com/callback?code=...)"
              />
              <small className="form-hint">
                Paste the full callback URL - the code parameter will be extracted automatically
              </small>
            </div>
            
            <div className="form-group">
              <label>Authorization Code (extracted):</label>
              <textarea
                value={authorizationCode}
                onChange={(e) => handleCodeChange(e.target.value)}
                rows={3}
                style={{ fontFamily: 'monospace', fontSize: '0.9rem' }}
                placeholder="Code will be extracted from URL above, or enter manually"
              />
            </div>
            
            {loading && (
              <div className="loading" style={{ margin: '20px 0' }}>
                <div className="spinner"></div>
                <p>Exchanging code for tokens...</p>
              </div>
            )}
            
            <div className="form-actions">
              <button type="button" onClick={onClose} className="button-secondary">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleTokenExchangeWithCode(authorizationCode)}
                className="button-primary"
                disabled={!authorizationCode || loading}
              >
                {loading ? 'Processing...' : 'Get Tokens'}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Show Tokens */}
        {step === 'tokens' && tokens && (
          <div className="step-content">
            <h3>✅ Tokens Retrieved Successfully!</h3>
            <div className="form-group">
              <label>Access Token:</label>
              <textarea
                readOnly
                value={tokens.accessToken}
                rows={2}
                style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}
              />
            </div>
            <div className="form-group">
              <label>Refresh Token:</label>
              <textarea
                readOnly
                value={tokens.refreshToken}
                rows={2}
                style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}
              />
            </div>
            <div className="token-info">
              <p><strong>Token Type:</strong> {tokens.tokenType}</p>
              <p><strong>Expires In:</strong> {tokens.expiresIn} seconds</p>
              {tokens.scope && <p><strong>Scope:</strong> {tokens.scope}</p>}
            </div>
            <div className="form-actions">
              <button type="button" onClick={onClose} className="button-secondary">
                Close
              </button>
              <button
                type="button"
                onClick={handleTokensNext}
                className="button-primary"
                disabled={loading}
              >
                Next: Get Account Info
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Show Account Info */}
        {step === 'account' && accountInfo && (
          <div className="step-content">
            <h3>✅ Account Information</h3>
            
            <div className="account-info">
              <p><strong>Account ID:</strong> {accountInfo.accountId}</p>
              {accountInfo.email && <p><strong>Email:</strong> {accountInfo.email}</p>}
              {accountInfo.name && <p><strong>Name:</strong> {accountInfo.name}</p>}
              {accountInfo.picture && (
                <div>
                  <strong>Picture:</strong>
                  <img src={accountInfo.picture} alt="Profile" style={{ maxWidth: '100px', marginLeft: '10px' }} />
                </div>
              )}
            </div>

            {accountInfo.additionalInfo?.allCustomers && accountInfo.additionalInfo.allCustomers.length > 0 && (
              <div className="customers-section">
                <h4 style={{ marginTop: '24px', marginBottom: '16px' }}>
                  Available Customers ({accountInfo.additionalInfo.allCustomers.length})
                </h4>
                <div className="customers-list">
                  {accountInfo.additionalInfo.allCustomers.map((item: any, index: number) => {
                    const customer = item.customer_client;
                    const isSelected = selectedCustomers.has(customer.id);
                    return (
                      <div
                        key={`${customer.id}-${index}`}
                        className={`customer-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => {
                          const newSelected = new Set(selectedCustomers);
                          if (isSelected) {
                            newSelected.delete(customer.id);
                          } else {
                            newSelected.add(customer.id);
                          }
                          setSelectedCustomers(newSelected);
                        }}
                      >
                        <div className="customer-header">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {
                              const newSelected = new Set(selectedCustomers);
                              if (isSelected) {
                                newSelected.delete(customer.id);
                              } else {
                                newSelected.add(customer.id);
                              }
                              setSelectedCustomers(newSelected);
                            }}
                            onClick={(e) => e.stopPropagation()}
                          />
                          <div className="customer-title">
                            <strong>{customer.descriptive_name}</strong>
                            <span className="customer-id">ID: {customer.id}</span>
                          </div>
                        </div>
                        <div className="customer-details">
                          <div className="customer-detail-item">
                            <span className="detail-label">Customer:</span>
                            <span className="detail-value">{customer.client_customer}</span>
                          </div>
                          <div className="customer-detail-item">
                            <span className="detail-label">Level:</span>
                            <span className="detail-value">{customer.level}</span>
                          </div>
                          <div className="customer-detail-item">
                            <span className="detail-label">Manager:</span>
                            <span className="detail-value">{customer.manager ? 'Yes' : 'No'}</span>
                          </div>
                          <div className="customer-detail-item">
                            <span className="detail-label">Timezone:</span>
                            <span className="detail-value">{customer.time_zone}</span>
                          </div>
                          <div className="customer-detail-item">
                            <span className="detail-label">Currency:</span>
                            <span className="detail-value">{customer.currency_code}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                {accountInfo.additionalInfo.accessibleCustomerIds && (
                  <div className="accessible-customers" style={{ marginTop: '20px', padding: '12px', background: '#f8f9fa', borderRadius: '8px' }}>
                    <strong>Accessible Customer IDs:</strong>
                    <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {accountInfo.additionalInfo.accessibleCustomerIds.map((id: string) => (
                        <span key={id} className="customer-badge">{id}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            
            <div className="form-actions" style={{ marginTop: '24px' }}>
              <button type="button" onClick={onClose} className="button-primary">
                OK ({selectedCustomers.size} selected)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OAuthDialog;

