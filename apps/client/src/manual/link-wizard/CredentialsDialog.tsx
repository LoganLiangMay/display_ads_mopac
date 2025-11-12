import React, { useState } from 'react';
import { PublisherInfo } from './types';
import './App.css';

interface CredentialsDialogProps {
  publisher: PublisherInfo;
  isOpen: boolean;
  onClose: () => void;
  onNext: (clientId: string, clientSecret: string, redirectUri: string, scope?: string) => void;
}

const CredentialsDialog: React.FC<CredentialsDialogProps> = ({
  publisher,
  isOpen,
  onClose,
  onNext,
}) => {
  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [redirectUri, setRedirectUri] = useState('');
  const [scope, setScope] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (clientId && clientSecret) {
      onNext(clientId, clientSecret, redirectUri, scope || undefined);
      // Reset form
      setClientId('');
      setClientSecret('');
      setRedirectUri('');
      setScope('');
    }
  };

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog-content" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <h2>Configure {publisher.name} OAuth</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit} className="credentials-form">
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
            <label htmlFor="redirectUri">Redirect URI</label>
            <input
              id="redirectUri"
              type="text"
              value={redirectUri}
              onChange={(e) => setRedirectUri(e.target.value)}
              placeholder="http://localhost:3000 (or leave empty to use current page)"
            />
            <small className="form-hint">
              Leave empty to use current page URL, or specify a custom redirect URI
            </small>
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
            <small className="form-hint">
              Space-separated list of scopes to request (optional)
            </small>
          </div>
          <div className="form-actions">
            <button type="button" onClick={onClose} className="button-secondary">
              Cancel
            </button>
            <button type="submit" className="button-primary">
              Next
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CredentialsDialog;

