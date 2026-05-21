import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { passwordService } from '../services/passwordService';
import { encryptPassword, decryptPassword, isValidEncryptedData } from '../utils/cryptoEngine';

const EncryptionPanel = ({ password, onPasswordEncrypted }) => {
  const { user } = useAuth();
  const [localPassword, setLocalPassword] = useState(password || '');
  const [passphrase, setPassphrase] = useState('');
  const [encryptedData, setEncryptedData] = useState('');
  const [decryptedPassword, setDecryptedPassword] = useState('');
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [error, setError] = useState('');
  const [copySuccess, setCopySuccess] = useState('');
  const [mode, setMode] = useState('encrypt');
  const [useCustomPassword, setUseCustomPassword] = useState(false);
  const [savedUniqueCode, setSavedUniqueCode] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  // Clear sensitive data on unmount
  useEffect(() => {
    return () => {
      setPassphrase('');
      setEncryptedData('');
      setDecryptedPassword('');
      setLocalPassword('');
    };
  }, []);
  
  // Update local password when generated password changes
  useEffect(() => {
    if (!useCustomPassword && password) {
      setLocalPassword(password);
    }
  }, [password, useCustomPassword]);
  
  const handleEncrypt = async () => {
    if (!localPassword) {
      setError('No password to encrypt');
      return;
    }
    
    if (!passphrase || passphrase.length < 8) {
      setError('Passphrase must be at least 8 characters');
      return;
    }
    
    setIsEncrypting(true);
    setError('');
    setSaveSuccess(false);
    
    try {
      const encrypted = await encryptPassword(localPassword, passphrase);
      setEncryptedData(encrypted);
      onPasswordEncrypted(true);
      
      // Auto-save to database if user is logged in
      if (user) {
        try {
          const saved = await passwordService.saveEncryptedPassword(encrypted, passphrase);
          setSavedUniqueCode(saved.unique_code);
          setSaveSuccess(true);
        } catch (saveErr) {
          setError(`Encrypted locally but failed to save: ${saveErr.message}`);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsEncrypting(false);
    }
  };
  
  const handleDecrypt = async () => {
    if (!encryptedData) {
      setError('No encrypted data to decrypt');
      return;
    }
    
    if (!passphrase) {
      setError('Passphrase is required');
      return;
    }
    
    if (!isValidEncryptedData(encryptedData)) {
      setError('Invalid encrypted data format');
      return;
    }
    
    setIsDecrypting(true);
    setError('');
    
    try {
      const decrypted = await decryptPassword(encryptedData, passphrase);
      setDecryptedPassword(decrypted);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsDecrypting(false);
    }
  };
  
  const handleCopyEncrypted = async () => {
    if (encryptedData) {
      await navigator.clipboard.writeText(encryptedData);
      setCopySuccess('Encrypted password copied!');
      setTimeout(() => setCopySuccess(''), 2000);
    }
  };
  
  const handleCopyUniqueCode = async () => {
    if (savedUniqueCode) {
      await navigator.clipboard.writeText(savedUniqueCode);
      setCopySuccess('Unique code copied!');
      setTimeout(() => setCopySuccess(''), 2000);
    }
  };
  
  const handleClearMemory = () => {
    setPassphrase('');
    setEncryptedData('');
    setDecryptedPassword('');
    setError('');
    setCopySuccess('');
    setLocalPassword(password || '');
    setUseCustomPassword(false);
    setSavedUniqueCode('');
    setSaveSuccess(false);
    onPasswordEncrypted(false);
  };
  
  const switchMode = (newMode) => {
    setMode(newMode);
    setError('');
    setDecryptedPassword('');
    setSaveSuccess(false);
  };
  
  return (
    <div className="encryption-panel">
      <div className="panel-header">
        <h2>Encryption & Decryption</h2>
      </div>
      
      <div className="mode-toggle">
        <button
          className={`mode-btn ${mode === 'encrypt' ? 'active' : ''}`}
          onClick={() => switchMode('encrypt')}
        >
          Encrypt
        </button>
        <button
          className={`mode-btn ${mode === 'decrypt' ? 'active' : ''}`}
          onClick={() => switchMode('decrypt')}
        >
          Decrypt
        </button>
      </div>
      
      {mode === 'encrypt' ? (
        <div className="encrypt-section">
          <div className="input-group">
            <label className="input-label">
              Password to Encrypt
              <span className="label-hint">(enter custom password or use generated)</span>
            </label>
            <div className="password-source-toggle">
              <button
                className={`source-btn ${!useCustomPassword ? 'active' : ''}`}
                onClick={() => {
                  setUseCustomPassword(false);
                  setLocalPassword(password || '');
                }}
                disabled={!password}
                title={password ? "Use generated password" : "Generate a password first"}
              >
                Use Generated
              </button>
              <button
                className={`source-btn ${useCustomPassword ? 'active' : ''}`}
                onClick={() => {
                  setUseCustomPassword(true);
                  setLocalPassword('');
                }}
              >
                Custom Password
              </button>
            </div>
            {useCustomPassword ? (
              <input
                type="text"
                value={localPassword}
                onChange={(e) => setLocalPassword(e.target.value)}
                placeholder="Enter your custom password"
                className="text-input"
              />
            ) : (
              <div className="generated-password-display">
                <input
                  type="text"
                  value={localPassword}
                  readOnly
                  placeholder="No generated password available"
                  className="text-input readonly"
                />
                {!password && (
                  <p className="hint-text">Generate a password first or use custom password option above</p>
                )}
              </div>
            )}
          </div>
          
          <div className="input-group">
            <label className="input-label">
              Encryption Passphrase
              <span className="label-hint">(minimum 8 characters)</span>
            </label>
            <input
              type="password"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              placeholder="Enter a strong passphrase"
              className="text-input"
            />
          </div>
          
          <button
            onClick={handleEncrypt}
            disabled={!localPassword || !passphrase || isEncrypting}
            className="action-btn primary"
          >
            {isEncrypting ? 'Encrypting...' : '🔒 Encrypt Password'}
          </button>
          
          {encryptedData && (
            <div className="result-section">
              <label className="input-label">Encrypted Output</label>
              <div className="encrypted-box">
                <textarea
                  value={encryptedData}
                  readOnly
                  className="encrypted-textarea"
                  rows={4}
                />
              </div>
              <div className="action-buttons">
                <button onClick={handleCopyEncrypted} className="copy-btn">
                  {copySuccess === 'Encrypted password copied!' ? '✓ Copied!' : 'Copy Encrypted'}
                </button>
                <button 
                  onClick={() => switchMode('decrypt')} 
                  className="test-decrypt-btn"
                >
                  Test Decrypt
                </button>
              </div>
              
              {user && saveSuccess && savedUniqueCode && (
                <div className="saved-info">
                  <p className="success-text">
                    ✓ Encrypted password saved to your secure folder!
                  </p>
                  <div className="unique-code-box">
                    <div className="unique-code-label">Your Unique Code:</div>
                    <div className="unique-code-display">
                      <code>{savedUniqueCode}</code>
                      <button 
                        onClick={handleCopyUniqueCode} 
                        className="copy-code-btn"
                        title="Copy unique code"
                      >
                        {copySuccess === 'Unique code copied!' ? '✓' : '📋'}
                      </button>
                    </div>
                    <small className="unique-code-hint">
                      Save this code along with your passphrase to decrypt this password later.
                    </small>
                  </div>
                </div>
              )}
              
              {!user && (
                <div className="info-notice">
                  ℹ️ Sign in to automatically save encrypted passwords to your secure folder
                </div>
              )}
              
              <p className="info-text">
                ✓ Password encrypted with AES-GCM-256
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="decrypt-section">
          <div className="input-group">
            <label className="input-label">Encrypted Data</label>
            <textarea
              value={encryptedData}
              onChange={(e) => setEncryptedData(e.target.value)}
              placeholder="Paste encrypted password here"
              className="text-input"
              rows={4}
            />
          </div>
          
          <div className="input-group">
            <label className="input-label">Decryption Passphrase</label>
            <input
              type="password"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              placeholder="Enter your passphrase"
              className="text-input"
            />
          </div>
          
          <button
            onClick={handleDecrypt}
            disabled={!encryptedData || !passphrase || isDecrypting}
            className="action-btn primary"
          >
            {isDecrypting ? 'Decrypting...' : '🔓 Decrypt Password'}
          </button>
          
          {decryptedPassword && (
            <div className="result-section">
              <label className="input-label">Decrypted Password</label>
              <div className="decrypted-box">
                <code>{decryptedPassword}</code>
              </div>
              <p className="success-text">
                ✓ Successfully decrypted
              </p>
            </div>
          )}
        </div>
      )}
      
      {error && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}
      
      {(encryptedData || decryptedPassword) && (
        <button onClick={handleClearMemory} className="clear-btn">
          Clear All Data
        </button>
      )}
      
      <div className="security-note">
        <strong>Security Notice:</strong> All encryption occurs locally in your browser.
        {user && (
          <> Encrypted passwords are automatically saved to your secure folder with a unique code.</>
        )}
        {!user && (
          <> Sign in to automatically save encrypted passwords.</>
        )}
        <br/><br/>
        <strong>How to use:</strong> After encrypting, {user ? 'save your unique code and passphrase' : 'copy the encrypted password for storage'}. 
        To decrypt later, paste the encrypted data in Decrypt mode and enter your passphrase.
      </div>
    </div>
  );
};

export default EncryptionPanel;