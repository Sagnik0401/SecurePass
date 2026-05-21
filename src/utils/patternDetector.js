/**
 * Pattern Detector
 * Detects common patterns that weaken passwords
 */

const COMMON_WORDS = [
  'password', 'admin', 'user', 'login', 'welcome', 'qwerty',
  'abc', 'test', 'master', 'root', 'pass', 'letmein',
  'monkey', 'dragon', 'baseball', 'iloveyou', 'trustno1',
  'sunshine', 'princess', 'football', 'shadow', 'michael',
  'jennifer', 'computer', 'secret', 'jordan', 'superman'
];

const KEYBOARD_PATTERNS = [
  'qwerty', 'asdfgh', 'zxcvbn', 'qweasd', 'asdzxc',
  '12345', '123456', '1234567', '12345678', '123456789',
  'qwertyuiop', 'asdfghjkl', 'zxcvbnm'
];

export const detectPatterns = (password) => {
  const patterns = {
    sequential: false,
    repeated: false,
    keyboard: false,
    dictionary: false,
    substitution: false
  };
  
  const lower = password.toLowerCase();
  
  // Sequential letters (abc, xyz)
  for (let i = 0; i < password.length - 2; i++) {
    const char1 = password.charCodeAt(i);
    const char2 = password.charCodeAt(i + 1);
    const char3 = password.charCodeAt(i + 2);
    
    if ((char2 === char1 + 1 && char3 === char2 + 1) ||
        (char2 === char1 - 1 && char3 === char2 - 1)) {
      patterns.sequential = true;
      break;
    }
  }
  
  // Repeated characters (aaaa)
  const repeatMatch = password.match(/(.)\1{2,}/);
  if (repeatMatch) {
    patterns.repeated = true;
  }
  
  // Repeated patterns (ababab)
  for (let len = 2; len <= 4; len++) {
    for (let i = 0; i <= password.length - len * 2; i++) {
      const pattern = password.substr(i, len);
      const next = password.substr(i + len, len);
      if (pattern === next) {
        patterns.repeated = true;
        break;
      }
    }
    if (patterns.repeated) break;
  }
  
  // Keyboard patterns
  for (const kbPattern of KEYBOARD_PATTERNS) {
    if (lower.includes(kbPattern)) {
      patterns.keyboard = true;
      break;
    }
  }
  
  // Dictionary words
  for (const word of COMMON_WORDS) {
    if (lower.includes(word)) {
      patterns.dictionary = true;
      break;
    }
  }
  
  // Common substitutions (a→@, o→0, e→3, i→1, s→$)
  const hasSubstitution = /[@03$!]/.test(password);
  const hasLetters = /[a-zA-Z]/.test(password);
  if (hasSubstitution && hasLetters) {
    const desubstituted = password
      .replace(/@/g, 'a')
      .replace(/0/g, 'o')
      .replace(/3/g, 'e')
      .replace(/1/g, 'i')
      .replace(/\$/g, 's')
      .toLowerCase();
    
    for (const word of COMMON_WORDS) {
      if (desubstituted.includes(word)) {
        patterns.substitution = true;
        break;
      }
    }
  }
  
  return patterns;
};

export const getPatternPenalties = (patterns) => {
  let penalty = 0;
  
  if (patterns.sequential) penalty += 15;
  if (patterns.repeated) penalty += 10;
  if (patterns.keyboard) penalty += 15;
  if (patterns.dictionary) penalty += 20;
  if (patterns.substitution) penalty += 15;
  
  return penalty;
};

export const getPatternWarnings = (patterns) => {
  const warnings = [];
  
  if (patterns.sequential) warnings.push('Contains sequential characters');
  if (patterns.repeated) warnings.push('Contains repeated patterns');
  if (patterns.keyboard) warnings.push('Contains keyboard patterns');
  if (patterns.dictionary) warnings.push('Contains dictionary words');
  if (patterns.substitution) warnings.push('Uses predictable substitutions');
  
  return warnings;
};
