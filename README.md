# SecurePass 🔐

**Intelligent Password Generator & Client-Side Encryption System**

A production-grade React application that combines cryptographically secure password generation with advanced strength analysis and AES-GCM encryption—all running locally in your browser.

---

## ✨ Features

### 🎲 Cryptographic Password Generation
- Uses Web Crypto API (`crypto.getRandomValues()`) for true randomness
- Configurable length (4-64 characters)
- Multiple character types: uppercase, lowercase, numbers, special characters
- Custom special character sets
- Avoid ambiguous characters option (O, 0, l, 1, I)
- Exclude specific characters
- 3 security presets: Basic, Balanced, Maximum Security

### 📊 Advanced Strength Analysis
- **Multi-factor scoring system:**
  - Length-based scoring
  - Character diversity analysis
  - Entropy calculation (bits)
  - Pattern detection penalties
- **Pattern Detection:**
  - Sequential characters (abc, 123)
  - Repeated patterns (aaaa, ababab)
  - Keyboard patterns (qwerty, asdfgh)
  - Dictionary words
  - Common substitutions (a→@, o→0)
- **Smart Suggestions:** Real-time recommendations for improvement
- **Crack Time Estimation:** Based on entropy analysis

### 🔐 Client-Side Encryption Engine
- **Algorithm:** AES-GCM-256
- **Key Derivation:** PBKDF2 with 100,000 iterations
- **Features:**
  - Encrypt generated passwords with a passphrase
  - Decrypt encrypted passwords
  - Base64-encoded output for easy copying
  - Auto-masking of original password after encryption
  - No data storage or transmission
  - Complete memory clearing

### 🎨 Professional UI/UX
- Dark cryptographic theme with gradient accents
- Animated strength meter with color coding
- Real-time validation and feedback
- Responsive design for all devices
- Accessibility-focused interface
- Smooth animations and transitions

---

## 🏗️ Architecture

### Project Structure
```
securepass/
│
├── public/
│   └── index.html              # HTML entry point
│
├── src/
│   ├── components/
│   │   ├── PasswordDisplay.js   # Password display with copy/reveal
│   │   ├── OptionsPanel.js      # Configuration controls
│   │   ├── StrengthMeter.js     # Strength visualization
│   │   └── EncryptionPanel.js   # Encryption/decryption UI
│   │
│   ├── utils/
│   │   ├── passwordGenerator.js  # Crypto random generation
│   │   ├── strengthAnalyzer.js   # Multi-factor scoring
│   │   ├── patternDetector.js    # Pattern recognition
│   │   ├── entropyCalculator.js  # Entropy & crack time
│   │   └── cryptoEngine.js       # AES-GCM encryption
│   │
│   ├── App.js                   # Main application
│   ├── index.js                 # React entry point
│   └── styles.css               # Comprehensive styling
│
└── package.json                 # Dependencies
```

### Technology Stack
- **Framework:** React 18.2
- **Cryptography:** Web Crypto API (native browser)
- **Styling:** Pure CSS with custom design system
- **Fonts:** Syne (display), JetBrains Mono (code)
- **No external libraries** for core functionality

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js 14+ and npm

### Quick Start

1. **Extract the project:**
   ```bash
   cd securepass
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm start
   ```

4. **Open in browser:**
   Navigate to `http://localhost:3000`

### Production Build

```bash
npm run build
```

The optimized build will be in the `build/` directory.

---

## 📖 Usage Guide

### Generating a Password

1. **Configure Options:**
   - Set desired length using the slider
   - Select character types (uppercase, lowercase, numbers, special)
   - Optionally add custom special characters
   - Enable "Avoid Ambiguous" to exclude similar-looking characters
   - Exclude specific characters if needed

2. **Choose a Preset (Optional):**
   - **Basic:** 12 characters, no special characters
   - **Balanced:** 16 characters, all types, avoids ambiguous
   - **Maximum Security:** 24 characters, all types, custom special characters

3. **Generate:**
   Click "Generate Password" to create a new password

4. **Review Strength:**
   - Check the strength meter (Very Weak → Very Strong)
   - Review entropy bits and estimated crack time
   - Read any security warnings
   - Follow suggestions for improvement

5. **Copy or Encrypt:**
   - Click "Copy" to copy the password to clipboard
   - Or proceed to encrypt it for secure storage

### Encrypting a Password

1. **Generate a password** (or use an existing one)

2. **Switch to Encryption mode:**
   - Ensure you're on the "Encrypt" tab

3. **Enter a passphrase:**
   - Must be at least 8 characters
   - Use a strong, memorable passphrase
   - **CRITICAL:** Without this passphrase, decryption is impossible

4. **Click "Encrypt Password":**
   - The password is encrypted using AES-GCM-256
   - Original password is automatically hidden
   - Encrypted output appears in the text box

5. **Copy Encrypted Password:**
   - Click "Copy Encrypted Password"
   - Store this encrypted string safely

### Decrypting a Password

1. **Switch to "Decrypt" mode**

2. **Paste encrypted data:**
   - Paste the Base64-encoded encrypted string

3. **Enter your passphrase:**
   - Must match the passphrase used for encryption

4. **Click "Decrypt Password":**
   - If successful, the original password appears
   - If failed, check your passphrase

5. **Clear data when done:**
   - Click "Clear All Data" to remove sensitive information from memory

---

## 🔒 Security Features

### Cryptographic Randomness
- Uses `crypto.getRandomValues()` for CSPRNG (Cryptographically Secure Pseudo-Random Number Generator)
- Implements rejection sampling to avoid modulo bias
- Fisher-Yates shuffle with cryptographic randomness

### Encryption Implementation
- **Algorithm:** AES-GCM (Galois/Counter Mode)
- **Key Size:** 256-bit
- **Key Derivation:** PBKDF2 with SHA-256
- **Iterations:** 100,000 (OWASP recommended)
- **Salt:** 16 bytes, randomly generated per encryption
- **IV (Initialization Vector):** 12 bytes, randomly generated per encryption
- **Output Format:** Base64(salt + iv + ciphertext)

### Privacy & Data Protection
- **No external requests:** Everything runs in-browser
- **No data storage:** No localStorage, sessionStorage, or cookies
- **No transmission:** Passwords never leave your device
- **Memory clearing:** Sensitive data cleared on component unmount
- **Auto-masking:** Encrypted passwords hide the original

### Pattern Detection
Identifies weak patterns that reduce security:
- Sequential characters (abc, xyz, 123)
- Repeated characters/patterns (aaaa, ababab)
- Keyboard patterns (qwerty, asdfgh)
- Common dictionary words (password, admin, etc.)
- Predictable substitutions (password → p@ssw0rd)

---

## 🧪 Testing Recommendations

Test the following scenarios:

### Password Generation
- [ ] Minimum length (4 characters)
- [ ] Maximum length (64 characters)
- [ ] Only uppercase letters
- [ ] Only numbers
- [ ] Only special characters
- [ ] All character types combined
- [ ] Avoid ambiguous characters works
- [ ] Exclude specific characters works
- [ ] Each preset generates appropriate passwords

### Strength Analysis
- [ ] Sequential patterns detected (abc123)
- [ ] Repeated patterns detected (aaaa)
- [ ] Keyboard patterns detected (qwerty)
- [ ] Dictionary words detected (password)
- [ ] Substitutions detected (p@ssw0rd)
- [ ] Entropy calculation is accurate
- [ ] Crack time estimation is reasonable
- [ ] Suggestions are relevant

### Encryption/Decryption
- [ ] Short password encryption
- [ ] Long password encryption (64 characters)
- [ ] Special characters encrypt/decrypt correctly
- [ ] Unicode characters work (if applicable)
- [ ] Wrong passphrase shows error
- [ ] Empty passphrase prevented
- [ ] Corrupted data shows error
- [ ] Multiple encrypt/decrypt cycles work
- [ ] Clear memory works

---

## 🎯 Use Cases

1. **Personal Password Management:**
   - Generate strong passwords for accounts
   - Encrypt them for secure storage in password managers

2. **Team Security:**
   - Share encrypted passwords securely
   - Recipients decrypt using shared passphrase

3. **Educational:**
   - Learn about password strength
   - Understand entropy and pattern detection
   - Explore cryptographic concepts

4. **Development:**
   - Generate API keys
   - Create secure tokens
   - Test password validation systems

---

## ⚠️ Important Disclaimer

**This application is designed for educational and personal use.**

- Encryption occurs locally in your browser
- **If you forget your passphrase, encrypted passwords CANNOT be recovered**
- No backup or recovery mechanism exists (by design)
- Always store your passphrase securely and separately
- For production systems, use established password managers

---

## 🛠️ Technical Highlights

### Why This Project Stands Out

1. **True Cryptographic Security:**
   - Not using `Math.random()` (insecure)
   - Implements Web Crypto API correctly
   - Follows OWASP guidelines for key derivation

2. **Advanced Analysis:**
   - Multi-factor strength scoring
   - Entropy-based crack time estimation
   - Sophisticated pattern detection

3. **Production-Grade Architecture:**
   - Modular component structure
   - Separation of concerns
   - Clean utility functions
   - Type-safe implementations

4. **No Dependencies for Core Features:**
   - Pure Web Crypto API (no crypto-js, etc.)
   - Custom algorithms throughout
   - Minimal external dependencies

5. **Professional Design:**
   - Custom design system
   - Thoughtful animations
   - Accessibility considerations
   - Responsive layout

---

## 📝 License

This project is provided as-is for educational and personal use.

---

## 🙏 Acknowledgments

- **Web Crypto API:** MDN Web Docs
- **OWASP:** Password storage guidelines
- **NIST:** Entropy calculation standards

---

## 📧 Support

For questions or issues:
1. Review the documentation above
2. Check browser console for errors
3. Ensure you're using a modern browser with Web Crypto API support

**Supported Browsers:**
- Chrome/Edge 60+
- Firefox 57+
- Safari 11+

---

**Built with security, privacy, and user experience in mind. 🔐**
