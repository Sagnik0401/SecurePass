import React from 'react';
import { PRESETS } from '../utils/passwordGenerator';

const OptionsPanel = ({ options, setOptions }) => {
  const handleLengthChange = (e) => {
    setOptions({ ...options, length: parseInt(e.target.value) });
  };
  
  const handleToggle = (field) => {
    setOptions({ ...options, [field]: !options[field] });
  };
  
  const handleCustomSpecialChange = (e) => {
    setOptions({ ...options, customSpecial: e.target.value });
  };
  
  const handleExcludeCharsChange = (e) => {
    setOptions({ ...options, excludeChars: e.target.value });
  };
  
  const handlePreset = (presetName) => {
    setOptions({ ...PRESETS[presetName] });
  };
  
  return (
    <div className="options-panel">
      <div className="panel-header">
        <h2>Generation Options</h2>
      </div>
      
      <div className="option-section">
        <div className="length-control">
          <div className="length-header">
            <label>Password Length</label>
            <span className="length-value">{options.length}</span>
          </div>
          <input
            type="range"
            min="4"
            max="64"
            value={options.length}
            onChange={handleLengthChange}
            className="length-slider"
          />
          <div className="slider-labels">
            <span>4</span>
            <span>64</span>
          </div>
        </div>
      </div>
      
      <div className="option-section">
        <h3>Character Types</h3>
        <div className="checkbox-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={options.includeUppercase}
              onChange={() => handleToggle('includeUppercase')}
            />
            <span>Uppercase Letters (A-Z)</span>
          </label>
          
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={options.includeLowercase}
              onChange={() => handleToggle('includeLowercase')}
            />
            <span>Lowercase Letters (a-z)</span>
          </label>
          
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={options.includeNumbers}
              onChange={() => handleToggle('includeNumbers')}
            />
            <span>Numbers (0-9)</span>
          </label>
          
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={options.includeSpecial}
              onChange={() => handleToggle('includeSpecial')}
            />
            <span>Special Characters</span>
          </label>
        </div>
      </div>
      
      {options.includeSpecial && (
        <div className="option-section">
          <label className="input-label">
            Custom Special Characters (optional)
            <input
              type="text"
              value={options.customSpecial}
              onChange={handleCustomSpecialChange}
              placeholder="e.g., !@#$%^&*"
              className="text-input"
            />
          </label>
        </div>
      )}
      
      <div className="option-section">
        <h3>Advanced Options</h3>
        <div className="checkbox-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={options.avoidAmbiguous}
              onChange={() => handleToggle('avoidAmbiguous')}
            />
            <span>Avoid Ambiguous (O, 0, l, 1, I)</span>
          </label>
        </div>
        
        <label className="input-label">
          Exclude Specific Characters
          <input
            type="text"
            value={options.excludeChars}
            onChange={handleExcludeCharsChange}
            placeholder="e.g., \\ / | `"
            className="text-input"
          />
        </label>
      </div>
      
      <div className="option-section">
        <h3>Presets</h3>
        <div className="preset-buttons">
          <button onClick={() => handlePreset('basic')} className="preset-btn">
            Basic
          </button>
          <button onClick={() => handlePreset('balanced')} className="preset-btn">
            Balanced
          </button>
          <button onClick={() => handlePreset('maximum')} className="preset-btn">
            Maximum Security
          </button>
        </div>
      </div>
    </div>
  );
};

export default OptionsPanel;
