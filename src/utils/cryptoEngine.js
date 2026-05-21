/**
 * Crypto Engine
 * Client-side encryption using Web Crypto API
 * Algorithm: AES-GCM with PBKDF2 key derivation
 */

const PBKDF2_ITERATIONS = 100000;
const SALT_LENGTH = 16; // 16 bytes
const IV_LENGTH = 12; // 12 bytes for AES-GCM
const KEY_LENGTH = 256; // 256-bit key

/**
 * Convert ArrayBuffer to Base64
 */
const arrayBufferToBase64 = (buffer) => {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

/**
 * Convert Base64 to ArrayBuffer
 */
const base64ToArrayBuffer = (base64) => {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
};

/**
 * Generate random bytes
 */
const generateRandomBytes = (length) => {
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return array;
};

/**
 * Derive encryption key from passphrase using PBKDF2
 */
const deriveKey = async (passphrase, salt) => {
  const encoder = new TextEncoder();
  const passphraseKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveBits', 'deriveKey']
  );
  
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256'
    },
    passphraseKey,
    {
      name: 'AES-GCM',
      length: KEY_LENGTH
    },
    false,
    ['encrypt', 'decrypt']
  );
};

/**
 * Encrypt password
 * Returns Base64 encoded string containing: salt + iv + ciphertext
 */
export const encryptPassword = async (password, passphrase) => {
  try {
    if (!password || !passphrase) {
      throw new Error('Password and passphrase are required');
    }
    
    // Generate random salt and IV
    const salt = generateRandomBytes(SALT_LENGTH);
    const iv = generateRandomBytes(IV_LENGTH);
    
    // Derive key from passphrase
    const key = await deriveKey(passphrase, salt);
    
    // Encrypt password
    const encoder = new TextEncoder();
    const ciphertext = await crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: iv
      },
      key,
      encoder.encode(password)
    );
    
    // Combine salt + iv + ciphertext
    const combined = new Uint8Array(
      salt.byteLength + iv.byteLength + ciphertext.byteLength
    );
    combined.set(salt, 0);
    combined.set(iv, salt.byteLength);
    combined.set(new Uint8Array(ciphertext), salt.byteLength + iv.byteLength);
    
    // Encode as Base64
    return arrayBufferToBase64(combined.buffer);
  } catch (error) {
    throw new Error(`Encryption failed: ${error.message}`);
  }
};

/**
 * Decrypt password
 * Takes Base64 encoded string and passphrase
 * Returns original password
 */
export const decryptPassword = async (encryptedData, passphrase) => {
  try {
    if (!encryptedData || !passphrase) {
      throw new Error('Encrypted data and passphrase are required');
    }
    
    // Decode Base64
    const combined = new Uint8Array(base64ToArrayBuffer(encryptedData));
    
    // Extract salt, iv, and ciphertext
    const salt = combined.slice(0, SALT_LENGTH);
    const iv = combined.slice(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
    const ciphertext = combined.slice(SALT_LENGTH + IV_LENGTH);
    
    // Derive key from passphrase
    const key = await deriveKey(passphrase, salt);
    
    // Decrypt
    const decrypted = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: iv
      },
      key,
      ciphertext
    );
    
    // Decode to string
    const decoder = new TextDecoder();
    return decoder.decode(decrypted);
  } catch (error) {
    if (error.name === 'OperationError' || error.message.includes('decrypt')) {
      throw new Error('Decryption failed: Incorrect passphrase or corrupted data');
    }
    throw new Error(`Decryption failed: ${error.message}`);
  }
};

/**
 * Validate encrypted data format
 */
export const isValidEncryptedData = (encryptedData) => {
  try {
    const combined = new Uint8Array(base64ToArrayBuffer(encryptedData));
    // Minimum length: salt + iv + at least some ciphertext
    return combined.byteLength >= SALT_LENGTH + IV_LENGTH + 1;
  } catch {
    return false;
  }
};
