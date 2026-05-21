import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { passwordService } from '../services/passwordService';

const PasswordDisplay = ({ password, onGenerate, isEncrypted }) => {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [revealed, setRevealed] = useState(true);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [purpose, setPurpose] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  const handleCopy = async () => {
    if (password) {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };
  
  const toggleReveal = () => {
    setRevealed(!revealed);
  };
  
  const openSaveModal = () => {
    if (!user) {
      alert('Please sign in to save passwords');
      return;
    }
    setShowSaveModal(true);
    setPurpose('');
    setSaveError('');
    setSaveSuccess(false);
  };
  
  const closeSaveModal = () => {
    setShowSaveModal(false);
    setPurpose('');
    setSaveError('');
  };
  
  const handleSave = async () => {
    if (!purpose.trim()) {
      setSaveError('Please enter a purpose for this password');
      return;
    }
    
    try {
      setSaving(true);
      setSaveError('');
      
      // Check for duplicates
      const existing = await passwordService.checkPurposeExists(purpose.trim());
      
      if (existing.length > 0) {
        const exactMatch = existing.find(
          p => p.purpose.toLowerCase() === purpose.trim().toLowerCase()
        );
        
        if (exactMatch) {
          const choice = window.confirm(
            `A password with purpose "${purpose}" already exists.\n\nClick OK to overwrite, or Cancel to keep both.`
          );
          
          if (choice) {
            // Overwrite existing
            await passwordService.updatePlainPassword(exactMatch.id, password);
          } else {
            // Keep both - get next available name
            const nextName = await passwordService.getNextPurposeName(purpose.trim());
            await passwordService.savePlainPassword(nextName, password);
          }
        } else {
          // Similar name exists but not exact match
          await passwordService.savePlainPassword(purpose.trim(), password);
        }
      } else {
        // No duplicates
        await passwordService.savePlainPassword(purpose.trim(), password);
      }
      
      setSaveSuccess(true);
      setTimeout(() => {
        closeSaveModal();
      }, 1500);
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  };
  
  const displayPassword = () => {
    if (!password) return '';
    if (isEncrypted) return '••••••••••••••••';
    if (!revealed) return '•'.repeat(password.length);
    return password;
  };
  
  return (
    <>
      <div className="password-display">
        <div className="display-header">
          <h2>Generated Password</h2>
          {!isEncrypted && password && (
            <button 
              onClick={toggleReveal}
              className="reveal-btn"
              title={revealed ? 'Hide password' : 'Show password'}
            >
              {revealed ? '👁️' : '👁️‍🗨️'}
            </button>
          )}
        </div>
        
        <div className="password-box">
          <div className="password-text">
            {displayPassword() || 'Click Generate to create a password'}
          </div>
        </div>
        
        <div className="action-buttons">
          <button onClick={onGenerate} className="generate-btn">
            Generate Password
          </button>
          
          {password && !isEncrypted && (
            <>
              <button 
                onClick={handleCopy}
                className={`copy-btn ${copied ? 'copied' : ''}`}
              >
                {copied ? '✓ Copied!' : 'Copy'}
              </button>
              
              {user && (
                <button onClick={openSaveModal} className="save-btn">
                  💾 Save
                </button>
              )}
            </>
          )}
        </div>
        
        {isEncrypted && (
          <div className="encrypted-notice">
            Password encrypted and hidden for security
          </div>
        )}
      </div>

      {/* Save Modal */}
      {showSaveModal && (
        <div className="modal-overlay" onClick={closeSaveModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>💾 Save Password</h2>
              <button onClick={closeSaveModal} className="modal-close">✕</button>
            </div>

            <div className="modal-body">
              <p className="modal-description">
                Give this password a purpose or name so you can easily find it later.
              </p>

              <div className="input-group">
                <label>Purpose / Name</label>
                <input
                  type="text"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="e.g., Supabase Project, Gmail Account"
                  className="text-input"
                  autoFocus
                  onKeyPress={(e) => e.key === 'Enter' && handleSave()}
                />
                <small className="input-hint">
                  If a password with this name exists, you'll be asked to overwrite or keep both.
                </small>
              </div>

              {saveError && (
                <div className="error-message">
                  ⚠️ {saveError}
                </div>
              )}

              {saveSuccess && (
                <div className="success-message">
                  ✓ Password saved successfully!
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button onClick={closeSaveModal} className="btn-secondary">
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !purpose.trim() || saveSuccess}
                className="btn-primary"
              >
                {saving ? 'Saving...' : saveSuccess ? 'Saved!' : 'Save Password'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PasswordDisplay;