import React, { useState } from 'react';
import PasswordDisplay from '../components/PasswordDisplay';
import OptionsPanel from '../components/OptionsPanel';
import StrengthMeter from '../components/StrengthMeter';
import EncryptionPanel from '../components/EncryptionPanel';
import { generatePassword } from '../utils/passwordGenerator';
import { analyzeStrength } from '../utils/strengthAnalyzer';

function Home() {
  const [options, setOptions] = useState({
    length: 16,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSpecial: true,
    customSpecial: '',
    avoidAmbiguous: false,
    excludeChars: ''
  });
  
  const [password, setPassword] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [isEncrypted, setIsEncrypted] = useState(false);
  
  const handleGenerate = () => {
    try {
      const newPassword = generatePassword(options);
      setPassword(newPassword);
      setIsEncrypted(false);
      
      // Analyze strength
      const strengthAnalysis = analyzeStrength(newPassword, options);
      setAnalysis(strengthAnalysis);
    } catch (error) {
      alert(error.message);
    }
  };
  
  const handlePasswordEncrypted = (encrypted) => {
    setIsEncrypted(encrypted);
  };
  
  return (
    <div className="app-container">
      <header className="app-header">
        <div className="logo">
          <span className="logo-icon">🔐</span>
          <h1>SecurePass</h1>
        </div>
        <p className="tagline">
          Intelligent Password Generator & Client-Side Encryption System
        </p>
      </header>
      
      <main className="app-main">
        <div className="main-grid">
          <div className="left-column">
            <OptionsPanel options={options} setOptions={setOptions} />
          </div>
          
          <div className="right-column">
            <PasswordDisplay 
              password={password}
              onGenerate={handleGenerate}
              isEncrypted={isEncrypted}
            />
            
            {analysis && password && (
              <StrengthMeter 
                analysis={analysis}
                password={password}
              />
            )}
            
            <EncryptionPanel 
              password={password}
              onPasswordEncrypted={handlePasswordEncrypted}
            />
          </div>
        </div>
      </main>
      
      <footer className="app-footer">
        <p className="disclaimer">
          <strong>Security Disclaimer:</strong> Encryption occurs locally in your browser using
          AES-GCM-256 with PBKDF2 key derivation. If you forget your passphrase,
          encrypted passwords cannot be recovered. No sensitive data is transmitted unencrypted.
        </p>
      </footer>
    </div>
  );
}

export default Home;