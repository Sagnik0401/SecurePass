import React from 'react';
import { estimateCrackTime } from '../utils/entropyCalculator';
import { getPatternWarnings } from '../utils/patternDetector';
import { getSuggestions } from '../utils/strengthAnalyzer';

const StrengthMeter = ({ analysis, password }) => {
  if (!password) return null;
  
  const { score, level, entropy, patterns } = analysis;
  
  const getColorClass = () => {
    if (score <= 20) return 'very-weak';
    if (score <= 40) return 'weak';
    if (score <= 60) return 'moderate';
    if (score <= 80) return 'strong';
    return 'very-strong';
  };
  
  const crackTime = estimateCrackTime(entropy);
  const warnings = patterns ? getPatternWarnings(patterns) : [];
  const suggestions = getSuggestions(analysis, password);
  
  return (
    <div className="strength-meter">
      <div className="meter-header">
        <h2>Password Strength</h2>
        <span className={`strength-label ${getColorClass()}`}>{level}</span>
      </div>
      
      <div className="meter-bar-container">
        <div 
          className={`meter-bar ${getColorClass()}`}
          style={{ width: `${score}%` }}
        >
          <span className="score-text">{score}/100</span>
        </div>
      </div>
      
      <div className="meter-details">
        <div className="detail-row">
          <span className="detail-label">Entropy:</span>
          <span className="detail-value">{entropy.toFixed(2)} bits</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Crack Time:</span>
          <span className="detail-value">{crackTime}</span>
        </div>
      </div>
      
      {warnings.length > 0 && (
        <div className="warnings-section">
          <h3>⚠️ Security Warnings</h3>
          <ul className="warnings-list">
            {warnings.map((warning, idx) => (
              <li key={idx}>{warning}</li>
            ))}
          </ul>
        </div>
      )}
      
      {suggestions.length > 0 && (
        <div className="suggestions-section">
          <h3>💡 Suggestions</h3>
          <ul className="suggestions-list">
            {suggestions.slice(0, 3).map((suggestion, idx) => (
              <li key={idx}>{suggestion}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default StrengthMeter;
