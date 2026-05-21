/**
 * Entropy Calculator
 * Calculates password entropy based on character pool size and length
 */

export const calculateEntropy = (password, poolSize) => {
  if (!password || poolSize <= 0) return 0;
  
  const length = password.length;
  const entropy = length * Math.log2(poolSize);
  
  return Math.round(entropy * 100) / 100;
};

export const getPoolSize = (options) => {
  let poolSize = 0;
  
  if (options.includeUppercase) poolSize += 26;
  if (options.includeLowercase) poolSize += 26;
  if (options.includeNumbers) poolSize += 10;
  if (options.includeSpecial) {
    poolSize += options.customSpecial ? options.customSpecial.length : 32;
  }
  
  return poolSize;
};

export const estimateCrackTime = (entropy) => {
  // Assuming 1 billion guesses per second
  const guessesPerSecond = 1e9;
  const possibleCombinations = Math.pow(2, entropy);
  const seconds = possibleCombinations / (2 * guessesPerSecond);
  
  if (seconds < 1) return 'Instant';
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  if (seconds < 3153600000) return `${Math.round(seconds / 31536000)} years`;
  
  const centuries = Math.round(seconds / 3153600000);
  if (centuries > 1000000000) return 'Effectively unbreakable';
  
  return `${centuries.toLocaleString()} centuries`;
};
