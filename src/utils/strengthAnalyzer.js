/**
 * Strength Analyzer
 * Analyzes password strength using multiple factors
 */

import { calculateEntropy, getPoolSize } from './entropyCalculator';
import { detectPatterns, getPatternPenalties } from './patternDetector';

export const analyzeStrength = (password, options) => {
  if (!password) {
    return {
      score: 0,
      level: 'Very Weak',
      entropy: 0,
      breakdown: {},
      warnings: []
    };
  }
  
  let score = 0;
  const breakdown = {};
  
  // 1. Length Score (+2 per character above 8)
  const lengthScore = Math.max(0, (password.length - 8) * 2);
  breakdown.length = lengthScore;
  score += lengthScore;
  
  // 2. Character Diversity
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumbers = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  
  if (hasUppercase) {
    breakdown.uppercase = 10;
    score += 10;
  }
  if (hasLowercase) {
    breakdown.lowercase = 10;
    score += 10;
  }
  if (hasNumbers) {
    breakdown.numbers = 10;
    score += 10;
  }
  if (hasSpecial) {
    breakdown.special = 15;
    score += 15;
  }
  
  // 3. Entropy Score
  const poolSize = getPoolSize(options);
  const entropy = calculateEntropy(password, poolSize);
  const entropyBonus = Math.min(30, Math.floor(entropy / 3));
  breakdown.entropy = entropyBonus;
  score += entropyBonus;
  
  // 4. Pattern Detection Penalties
  const patterns = detectPatterns(password);
  const penalty = getPatternPenalties(patterns);
  breakdown.patternPenalty = -penalty;
  score -= penalty;
  
  // Clamp score between 0-100
  score = Math.max(0, Math.min(100, score));
  
  // Determine level
  let level;
  if (score <= 20) level = 'Very Weak';
  else if (score <= 40) level = 'Weak';
  else if (score <= 60) level = 'Moderate';
  else if (score <= 80) level = 'Strong';
  else level = 'Very Strong';
  
  return {
    score,
    level,
    entropy,
    breakdown,
    patterns
  };
};

export const getSuggestions = (analysis, password) => {
  const suggestions = [];
  
  if (password.length < 12) {
    suggestions.push('Increase length to at least 12 characters');
  }
  
  if (!(/[A-Z]/.test(password) && /[a-z]/.test(password))) {
    suggestions.push('Mix uppercase and lowercase letters');
  }
  
  if (!/[0-9]/.test(password)) {
    suggestions.push('Add numbers for better security');
  }
  
  if (!/[^A-Za-z0-9]/.test(password)) {
    suggestions.push('Include special characters');
  }
  
  if (analysis.patterns) {
    if (analysis.patterns.sequential) {
      suggestions.push('Avoid sequential characters like "abc" or "123"');
    }
    if (analysis.patterns.repeated) {
      suggestions.push('Avoid repeated characters or patterns');
    }
    if (analysis.patterns.keyboard) {
      suggestions.push('Avoid keyboard patterns like "qwerty"');
    }
    if (analysis.patterns.dictionary) {
      suggestions.push('Avoid common words - use random characters');
    }
    if (analysis.patterns.substitution) {
      suggestions.push('Simple substitutions (a→@) are easily cracked');
    }
  }
  
  if (analysis.entropy < 50) {
    suggestions.push('Increase character variety for higher entropy');
  }
  
  return suggestions;
};
