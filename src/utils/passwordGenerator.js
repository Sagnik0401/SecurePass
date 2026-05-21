/**
 * Password Generator
 * Uses Web Crypto API for cryptographically secure random generation
 */

const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const SPECIAL = '!@#$%^&*()_+-=[]{}|;:,.<>?/~`';

const AMBIGUOUS_CHARS = 'O0l1I';

/**
 * Generate cryptographically secure random number in range [0, max)
 */
const getSecureRandomInt = (max) => {
  const array = new Uint32Array(1);
  let random;
  
  // Rejection sampling to avoid modulo bias
  const limit = Math.floor(0xFFFFFFFF / max) * max;
  
  do {
    crypto.getRandomValues(array);
    random = array[0];
  } while (random >= limit);
  
  return random % max;
};

/**
 * Shuffle array using Fisher-Yates algorithm with crypto randomness
 */
const shuffleArray = (array) => {
  const shuffled = [...array];
  
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = getSecureRandomInt(i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  
  return shuffled;
};

/**
 * Build character pool based on options
 */
const buildCharacterPool = (options) => {
  let pool = '';
  
  if (options.includeUppercase) pool += UPPERCASE;
  if (options.includeLowercase) pool += LOWERCASE;
  if (options.includeNumbers) pool += NUMBERS;
  
  if (options.includeSpecial) {
    pool += options.customSpecial || SPECIAL;
  }
  
  // Remove ambiguous characters if requested
  if (options.avoidAmbiguous) {
    pool = pool.split('').filter(char => !AMBIGUOUS_CHARS.includes(char)).join('');
  }
  
  // Exclude specific characters
  if (options.excludeChars) {
    const excludeSet = new Set(options.excludeChars.split(''));
    pool = pool.split('').filter(char => !excludeSet.has(char)).join('');
  }
  
  return pool;
};

/**
 * Get random character from pool
 */
const getRandomChar = (pool) => {
  if (!pool || pool.length === 0) return '';
  const index = getSecureRandomInt(pool.length);
  return pool[index];
};

/**
 * Generate password based on options
 */
export const generatePassword = (options) => {
  const {
    length = 16,
    includeUppercase = true,
    includeLowercase = true,
    includeNumbers = true,
    includeSpecial = true,
    customSpecial = '',
    avoidAmbiguous = false,
    excludeChars = ''
  } = options;
  
  // Build character pool
  let pool = buildCharacterPool(options);
  
  if (pool.length === 0) {
    throw new Error('No characters available for password generation');
  }
  
  // Start with empty password array
  const passwordChars = [];
  
  // Ensure at least one character from each selected category
  const requiredChars = [];
  
  if (includeUppercase) {
    let upperPool = UPPERCASE;
    if (avoidAmbiguous) {
      upperPool = upperPool.split('').filter(c => !AMBIGUOUS_CHARS.includes(c)).join('');
    }
    if (excludeChars) {
      const excludeSet = new Set(excludeChars.split(''));
      upperPool = upperPool.split('').filter(c => !excludeSet.has(c)).join('');
    }
    if (upperPool.length > 0) {
      requiredChars.push(getRandomChar(upperPool));
    }
  }
  
  if (includeLowercase) {
    let lowerPool = LOWERCASE;
    if (avoidAmbiguous) {
      lowerPool = lowerPool.split('').filter(c => !AMBIGUOUS_CHARS.includes(c)).join('');
    }
    if (excludeChars) {
      const excludeSet = new Set(excludeChars.split(''));
      lowerPool = lowerPool.split('').filter(c => !excludeSet.has(c)).join('');
    }
    if (lowerPool.length > 0) {
      requiredChars.push(getRandomChar(lowerPool));
    }
  }
  
  if (includeNumbers) {
    let numPool = NUMBERS;
    if (avoidAmbiguous) {
      numPool = numPool.split('').filter(c => !AMBIGUOUS_CHARS.includes(c)).join('');
    }
    if (excludeChars) {
      const excludeSet = new Set(excludeChars.split(''));
      numPool = numPool.split('').filter(c => !excludeSet.has(c)).join('');
    }
    if (numPool.length > 0) {
      requiredChars.push(getRandomChar(numPool));
    }
  }
  
  if (includeSpecial) {
    const specialPool = customSpecial || SPECIAL;
    let finalSpecialPool = specialPool;
    if (excludeChars) {
      const excludeSet = new Set(excludeChars.split(''));
      finalSpecialPool = specialPool.split('').filter(c => !excludeSet.has(c)).join('');
    }
    if (finalSpecialPool.length > 0) {
      requiredChars.push(getRandomChar(finalSpecialPool));
    }
  }
  
  // Add required characters
  passwordChars.push(...requiredChars);
  
  // Fill remaining length with random characters from pool
  const remaining = length - passwordChars.length;
  for (let i = 0; i < remaining; i++) {
    passwordChars.push(getRandomChar(pool));
  }
  
  // Shuffle to avoid predictable patterns
  const shuffled = shuffleArray(passwordChars);
  
  return shuffled.join('');
};

/**
 * Preset configurations
 */
export const PRESETS = {
  basic: {
    length: 12,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSpecial: false,
    avoidAmbiguous: false,
    excludeChars: ''
  },
  balanced: {
    length: 16,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSpecial: true,
    avoidAmbiguous: true,
    excludeChars: ''
  },
  maximum: {
    length: 24,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSpecial: true,
    customSpecial: '!@#$%^&*()_+-=[]{}|;:,.<>?/~`',
    avoidAmbiguous: false,
    excludeChars: ''
  }
};
