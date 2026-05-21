import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { passwordService } from '../services/passwordService';
import { decryptPassword } from '../utils/cryptoEngine';

const SecureFolder = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  
  const [savedPasswords, setSavedPasswords] = useState([]);
  const [encryptedPasswords, setEncryptedPasswords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Decryption modal state
  // eslint-disable-next-line no-unused-vars
  const [showDecryptModal, setShowDecryptModal] = useState(false);
  const [selectedEncrypted, setSelectedEncrypted] = useState(null);
  const [decryptCode, setDecryptCode] = useState('');
  const [decryptPassphrase, setDecryptPassphrase] = useState('');
  const [decryptedResult, setDecryptedResult] = useState('');
  const [decryptError, setDecryptError] = useState('');
  const [decrypting, setDecrypting] = useState(false);
  
  // View password state
  const [revealedPasswords, setRevealedPasswords] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadPasswords();
  }, [user, navigate]);

  const loadPasswords = async () => {
    try {
      setLoading(true);
      const [plain, encrypted] = await Promise.all([
        passwordService.getSavedPasswords(),
        passwordService.getEncryptedPasswords()
      ]);
      setSavedPasswords(plain);
      setEncryptedPasswords(encrypted);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeletePlain = async (id) => {
    if (!window.confirm('Delete this password?')) return;
    
    try {
      await passwordService.deletePlainPassword(id);
      setSavedPasswords(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteEncrypted = async (id) => {
    if (!window.confirm('Delete this encrypted password? This action cannot be undone.')) return;
    
    try {
      await passwordService.deleteEncryptedPassword(id);
      setEncryptedPasswords(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleReveal = (id) => {
    setRevealedPasswords(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleCopy = async (password, id) => {
    await navigator.clipboard.writeText(password);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const openDecryptModal = (encrypted) => {
    setSelectedEncrypted(encrypted);
    setShowDecryptModal(true);
    setDecryptCode('');
    setDecryptPassphrase('');
    setDecryptedResult('');
    setDecryptError('');
  };

  const closeDecryptModal = () => {
    setShowDecryptModal(false);
    setSelectedEncrypted(null);
    setDecryptCode('');
    setDecryptPassphrase('');
    setDecryptedResult('');
    setDecryptError('');
  };

  const handleDecrypt = async () => {
    if (!decryptCode || !decryptPassphrase) {
      setDecryptError('Both unique code and passphrase are required');
      return;
    }

    try {
      setDecrypting(true);
      setDecryptError('');

      // Verify credentials and get encrypted data
      const verified = await passwordService.verifyAndGetEncrypted(
        decryptCode.toUpperCase(),
        decryptPassphrase
      );

      // Decrypt the password
      const decrypted = await decryptPassword(verified.encrypted_data, decryptPassphrase);
      setDecryptedResult(decrypted);
      
      // Reload to update access count
      loadPasswords();
    } catch (err) {
      setDecryptError(err.message);
    } finally {
      setDecrypting(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="secure-folder-page">
        <div className="loading-container">
          <div className="spinner-large"></div>
          <p>Loading your secure vault...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="secure-folder-page">
      <div className="secure-folder-container">
        <header className="secure-header">
          <div className="secure-header-left">
            <button onClick={() => navigate('/')} className="back-btn">
              ← Generator
            </button>
            <div className="secure-title">
              <span className="folder-icon">🔒</span>
              <h1>Secure Folder</h1>
            </div>
          </div>
          
          <div className="secure-header-right">
            <div className="user-info">
              <img 
                src={user?.user_metadata?.avatar_url || '/default-avatar.png'} 
                alt="User" 
                className="user-avatar"
                onError={(e) => e.target.src = '/default-avatar.png'}
              />
              <span className="user-email">{user?.email}</span>
            </div>
            <button onClick={handleSignOut} className="signout-btn">
              Sign Out
            </button>
          </div>
        </header>

        {error && (
          <div className="error-banner">
            ⚠️ {error}
            <button onClick={() => setError('')}>✕</button>
          </div>
        )}

        <div className="folders-grid">
          {/* Saved Plain Passwords Section */}
          <section className="password-section">
            <div className="section-header">
              <h2>
                <span className="section-icon">📝</span>
                Saved Passwords
              </h2>
              <span className="count-badge">{savedPasswords.length}</span>
            </div>

            {savedPasswords.length === 0 ? (
              <div className="empty-state">
                <p>No saved passwords yet</p>
                <small>Generate a password and choose to save it</small>
              </div>
            ) : (
              <div className="passwords-list">
                {savedPasswords.map((pwd) => (
                  <div key={pwd.id} className="password-card">
                    <div className="card-header">
                      <h3 className="password-purpose">{pwd.purpose}</h3>
                      <span className="password-date">{formatDate(pwd.created_at)}</span>
                    </div>
                    
                    <div className="password-display-row">
                      <div className="password-value">
                        {revealedPasswords[pwd.id] ? pwd.password : '•'.repeat(pwd.password.length)}
                      </div>
                      <div className="password-actions">
                        <button
                          onClick={() => toggleReveal(pwd.id)}
                          className="icon-btn"
                          title={revealedPasswords[pwd.id] ? 'Hide' : 'Show'}
                        >
                          {revealedPasswords[pwd.id] ? '👁️' : '👁️‍🗨️'}
                        </button>
                        <button
                          onClick={() => handleCopy(pwd.password, pwd.id)}
                          className="icon-btn"
                          title="Copy"
                        >
                          {copiedId === pwd.id ? '✓' : '📋'}
                        </button>
                        <button
                          onClick={() => handleDeletePlain(pwd.id)}
                          className="icon-btn delete"
                          title="Delete"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Encrypted Passwords Section */}
          <section className="password-section">
            <div className="section-header">
              <h2>
                <span className="section-icon">🔐</span>
                Encrypted Passwords
              </h2>
              <span className="count-badge">{encryptedPasswords.length}</span>
            </div>

            {encryptedPasswords.length === 0 ? (
              <div className="empty-state">
                <p>No encrypted passwords yet</p>
                <small>Use the encryption panel to create encrypted passwords</small>
              </div>
            ) : (
              <div className="passwords-list">
                {encryptedPasswords.map((pwd) => (
                  <div key={pwd.id} className="password-card encrypted">
                    <div className="card-header">
                      <div className="encrypted-badge">
                        <span className="badge-icon">🔐</span>
                        <span>Encrypted</span>
                      </div>
                      <span className="password-date">{formatDate(pwd.created_at)}</span>
                    </div>
                    
                    <div className="encrypted-info">
                      <div className="info-row">
                        <span className="info-label">Unique Code:</span>
                        <code className="unique-code">{pwd.unique_code}</code>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Accessed:</span>
                        <span>{pwd.access_count || 0} times</span>
                      </div>
                      {pwd.last_accessed_at && (
                        <div className="info-row">
                          <span className="info-label">Last Access:</span>
                          <span className="last-access">{formatDate(pwd.last_accessed_at)}</span>
                        </div>
                      )}
                    </div>

                    <div className="password-actions-row">
                      <button
                        onClick={() => openDecryptModal(pwd)}
                        className="decrypt-btn"
                      >
                        🔓 Decrypt
                      </button>
                      <button
                        onClick={() => handleDeleteEncrypted(pwd.id)}
                        className="icon-btn delete"
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Decrypt Modal */}
      {showDecryptModal && (
        <div className="modal-overlay" onClick={closeDecryptModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>🔓 Decrypt Password</h2>
              <button onClick={closeDecryptModal} className="modal-close">✕</button>
            </div>

            <div className="modal-body">
              <p className="modal-description">
                Enter your unique code and passphrase to decrypt and view your password.
              </p>

              <div className="input-group">
                <label>Unique Code</label>
                <input
                  type="text"
                  value={decryptCode}
                  onChange={(e) => setDecryptCode(e.target.value.toUpperCase())}
                  placeholder="e.g., ABC12345"
                  className="text-input"
                  maxLength={8}
                />
              </div>

              <div className="input-group">
                <label>Passphrase</label>
                <input
                  type="password"
                  value={decryptPassphrase}
                  onChange={(e) => setDecryptPassphrase(e.target.value)}
                  placeholder="Enter your passphrase"
                  className="text-input"
                />
              </div>

              {decryptError && (
                <div className="error-message">
                  ⚠️ {decryptError}
                </div>
              )}

              {decryptedResult && (
                <div className="decrypted-result">
                  <label>Decrypted Password:</label>
                  <div className="decrypted-password-box">
                    <code>{decryptedResult}</code>
                    <button
                      onClick={() => handleCopy(decryptedResult, 'modal')}
                      className="copy-btn-inline"
                    >
                      {copiedId === 'modal' ? '✓ Copied' : '📋 Copy'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button onClick={closeDecryptModal} className="btn-secondary">
                Cancel
              </button>
              <button
                onClick={handleDecrypt}
                disabled={decrypting || !decryptCode || !decryptPassphrase}
                className="btn-primary"
              >
                {decrypting ? 'Decrypting...' : 'Decrypt'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SecureFolder;