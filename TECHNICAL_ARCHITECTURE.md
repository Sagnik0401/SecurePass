# SecurePass - Technical Architecture

## 🏗️ System Design Overview

SecurePass is a client-side React application implementing two core engines:
1. **Password Intelligence Engine** - Generation and analysis
2. **Encryption Engine** - AES-GCM cryptographic operations

---

## 📐 Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    React Application                     │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │                  App.js (State)                    │ │
│  │  • Password state                                  │ │
│  │  • Options state                                   │ │
│  │  • Analysis state                                  │ │
│  └────────────────────────────────────────────────────┘ │
│                           │                              │
│       ┌───────────────────┴───────────────────┐         │
│       │                                       │         │
│  ┌────▼──────┐                          ┌────▼──────┐  │
│  │ Components │                          │  Utils    │  │
│  ├───────────┤                          ├───────────┤  │
│  │ Options   │──────────────────────────│ Generator │  │
│  │ Display   │                          │ Analyzer  │  │
│  │ Strength  │◄─────────────────────────│ Patterns  │  │
│  │ Encryption│                          │ Entropy   │  │
│  └───────────┘                          │ Crypto    │  │
│                                         └───────────┘  │
│                                                          │
│                      ▼ Web Crypto API ▼                 │
└─────────────────────────────────────────────────────────┘
```

---

## 🔧 Component Architecture

### 1. App.js (Container)
**Responsibility:** Central state management and component orchestration

**State:**
```javascript
{
  options: {
    length: number,
    includeUppercase: boolean,
    includeLowercase: boolean,
    includeNumbers: boolean,
    includeSpecial: boolean,
    customSpecial: string,
    avoidAmbiguous: boolean,
    excludeChars: string
  },
  password: string,
  analysis: {
    score: number,
    level: string,
    entropy: number,
    breakdown: object,
    patterns: object
  },
  isEncrypted: boolean
}
```

**Data Flow:**
1. User modifies options → `setOptions()`
2. User clicks generate → `handleGenerate()`
3. Password generated → `setPassword()` → Analysis triggered
4. Analysis complete → `setAnalysis()` → UI updates

---

### 2. OptionsPanel Component
**Responsibility:** User input for password configuration

**Key Features:**
- Range slider for length (4-64)
- Checkbox toggles for character types
- Text inputs for custom/exclude characters
- Preset buttons (Basic, Balanced, Maximum)

**Props:**
```javascript
{
  options: object,
  setOptions: function
}
```

---

### 3. PasswordDisplay Component
**Responsibility:** Show/hide/copy generated password

**Key Features:**
- Reveal/hide toggle
- Copy to clipboard
- Auto-masking when encrypted
- Visual feedback for copy action

**Props:**
```javascript
{
  password: string,
  onGenerate: function,
  isEncrypted: boolean
}
```

**Internal State:**
```javascript
{
  copied: boolean,
  revealed: boolean
}
```

---

### 4. StrengthMeter Component
**Responsibility:** Visualize password strength analysis

**Key Features:**
- Animated progress bar (0-100)
- Color-coded strength levels
- Entropy display
- Crack time estimation
- Pattern warnings
- Improvement suggestions

**Props:**
```javascript
{
  analysis: object,
  password: string
}
```

**Strength Mapping:**
```
0-20   → Very Weak  → Red
21-40  → Weak       → Orange
41-60  → Moderate   → Yellow
61-80  → Strong     → Light Green
81-100 → Very Strong→ Dark Green
```

---

### 5. EncryptionPanel Component
**Responsibility:** Encrypt/decrypt passwords using AES-GCM

**Key Features:**
- Mode toggle (Encrypt/Decrypt)
- Passphrase input (min 8 chars)
- Encrypted output display
- Error handling
- Memory clearing

**Props:**
```javascript
{
  password: string,
  onPasswordEncrypted: function
}
```

**Internal State:**
```javascript
{
  passphrase: string,
  encryptedData: string,
  decryptedPassword: string,
  isEncrypting: boolean,
  isDecrypting: boolean,
  error: string,
  copySuccess: string,
  mode: 'encrypt' | 'decrypt'
}
```

---

## 🛠️ Utility Modules

### 1. passwordGenerator.js
**Purpose:** Generate cryptographically secure passwords

**Key Functions:**
```javascript
generatePassword(options) → string
```

**Algorithm:**
1. Build character pool from options
2. Ensure ≥1 character from each enabled type
3. Use `crypto.getRandomValues()` for random selection
4. Fisher-Yates shuffle for distribution
5. Return password string

**Security Features:**
- CSPRNG via `crypto.getRandomValues()`
- Rejection sampling (avoids modulo bias)
- No predictable patterns

**Constants:**
```javascript
UPPERCASE = 'ABCDEFG...XYZ'
LOWERCASE = 'abcdefg...xyz'
NUMBERS   = '0123456789'
SPECIAL   = '!@#$%^&*...'
AMBIGUOUS = 'O0l1I'
```

---

### 2. strengthAnalyzer.js
**Purpose:** Multi-factor password strength scoring

**Key Functions:**
```javascript
analyzeStrength(password, options) → analysis
getSuggestions(analysis, password) → suggestions[]
```

**Scoring Algorithm:**
```
Base Score = 0

1. Length Score:
   +2 points per character above 8

2. Character Diversity:
   +10 uppercase letters present
   +10 lowercase letters present
   +10 numbers present
   +15 special characters present

3. Entropy Bonus:
   +min(30, floor(entropy / 3))

4. Pattern Penalties:
   -15 sequential characters
   -10 repeated patterns
   -15 keyboard patterns
   -20 dictionary words
   -15 predictable substitutions

Final Score = clamp(Base - Penalties, 0, 100)
```

---

### 3. patternDetector.js
**Purpose:** Identify weak password patterns

**Key Functions:**
```javascript
detectPatterns(password) → patterns
getPatternPenalties(patterns) → number
getPatternWarnings(patterns) → warnings[]
```

**Detection Methods:**

1. **Sequential Characters:**
   - Check character codes for sequential increments/decrements
   - Examples: abc, xyz, 123, 789

2. **Repeated Characters:**
   - Regex: `/(.)\1{2,}/` for 3+ same chars
   - Check for repeated substrings (ab-ab-ab)

3. **Keyboard Patterns:**
   - Dictionary of common patterns
   - Examples: qwerty, asdfgh, 12345

4. **Dictionary Words:**
   - List of 30+ common weak passwords
   - Case-insensitive matching

5. **Substitutions:**
   - Reverse common replacements (@ → a, 0 → o, 3 → e)
   - Check if de-substituted text is dictionary word

---

### 4. entropyCalculator.js
**Purpose:** Calculate password entropy and crack time

**Key Functions:**
```javascript
calculateEntropy(password, poolSize) → bits
getPoolSize(options) → number
estimateCrackTime(entropy) → string
```

**Entropy Formula:**
```
H = log₂(poolSize^length)

where:
  poolSize = number of possible characters
  length   = password length
```

**Crack Time Calculation:**
```
combinations = 2^entropy
time = combinations / (2 * guessesPerSecond)

Assumptions:
- 1 billion guesses/second
- Average case (divide by 2)
```

**Time Formatting:**
```
< 1s        → "Instant"
< 60s       → "X seconds"
< 1h        → "X minutes"
< 1d        → "X hours"
< 1y        → "X days"
< 100 years → "X years"
> 100 years → "X centuries"
Very high   → "Effectively unbreakable"
```

---

### 5. cryptoEngine.js
**Purpose:** AES-GCM encryption/decryption using Web Crypto API

**Key Functions:**
```javascript
encryptPassword(password, passphrase) → base64String
decryptPassword(encryptedData, passphrase) → password
isValidEncryptedData(encryptedData) → boolean
```

**Encryption Algorithm:**

**Parameters:**
- Algorithm: AES-GCM
- Key Size: 256-bit
- KDF: PBKDF2
- Hash: SHA-256
- Iterations: 100,000
- Salt Length: 16 bytes (128-bit)
- IV Length: 12 bytes (96-bit)

**Encryption Process:**
```
1. Generate random salt (16 bytes)
2. Generate random IV (12 bytes)
3. Derive key from passphrase using PBKDF2:
   - Input: passphrase
   - Salt: random salt
   - Iterations: 100,000
   - Hash: SHA-256
   - Output: 256-bit key
4. Encrypt password using AES-GCM:
   - Key: derived key
   - IV: random IV
   - Plaintext: password
   - Output: ciphertext
5. Combine: salt + IV + ciphertext
6. Encode as Base64
7. Return encoded string
```

**Decryption Process:**
```
1. Decode Base64 string
2. Extract salt (first 16 bytes)
3. Extract IV (next 12 bytes)
4. Extract ciphertext (remaining bytes)
5. Derive key using same PBKDF2 parameters
6. Decrypt using AES-GCM
7. Return original password
```

**Security Properties:**

- **Confidentiality:** AES-256 provides strong encryption
- **Integrity:** GCM mode includes authentication tag
- **Randomness:** New salt/IV per encryption (no determinism)
- **Key Derivation:** PBKDF2 slows brute-force attacks
- **No Storage:** All operations in-memory only

**Error Handling:**
```javascript
try {
  // Encryption/Decryption
} catch (error) {
  if (error.name === 'OperationError') {
    throw new Error('Incorrect passphrase')
  }
  throw new Error('Operation failed')
}
```

---

## 🎨 Styling Architecture

### Design System (CSS Variables)
```css
:root {
  /* Colors */
  --color-bg-primary: #0a0e1a
  --color-accent-primary: #3b82f6
  --color-text-primary: #f9fafb
  
  /* Typography */
  --font-display: 'Syne'
  --font-mono: 'JetBrains Mono'
  
  /* Spacing */
  --spacing-md: 1rem
  --spacing-lg: 1.5rem
  
  /* Shadows */
  --shadow-glow: 0 0 30px rgba(59, 130, 246, 0.3)
}
```

### Component Styling Pattern
```css
.component-name {
  /* Layout */
  display: flex;
  gap: var(--spacing-md);
  
  /* Appearance */
  background: var(--color-bg-secondary);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  
  /* Behavior */
  transition: all var(--transition-base);
}

.component-name:hover {
  border-color: var(--color-accent-primary);
  box-shadow: var(--shadow-glow);
  transform: translateY(-2px);
}
```

### Animation Strategy
- Page load: Staggered fade-in (0s, 0.2s, 0.4s)
- Strength meter: Smooth width transition (400ms)
- Buttons: Fast hover/active (150ms)
- Logo: Subtle pulse animation (2s infinite)

---

## 🔐 Security Architecture

### Threat Model

**Protected Against:**
- Weak password generation (CSPRNG)
- Pattern-based attacks (detection)
- Brute-force decryption (PBKDF2 iterations)
- Passive network sniffing (no transmission)
- Browser storage leaks (no persistence)

**Not Protected Against:**
- Keyloggers (client-side limitation)
- Screen capture (client-side limitation)
- Malicious browser extensions (user responsibility)
- Memory dumps (OS-level attack)

### Security Layers

1. **Generation Layer:**
   - Cryptographic randomness
   - Uniform distribution
   - No predictable patterns

2. **Analysis Layer:**
   - Pattern detection
   - Entropy calculation
   - User feedback

3. **Encryption Layer:**
   - AES-256-GCM encryption
   - PBKDF2 key derivation
   - Random salt/IV per operation
   - Authentication via GCM mode

4. **Privacy Layer:**
   - No network requests
   - No browser storage
   - No logging
   - Memory clearing

---

## 🚀 Performance Optimization

### Rendering Performance
- React memoization for expensive components
- Debounced input handlers
- Minimal re-renders via state structure

### Cryptographic Performance
- Web Crypto API (hardware-accelerated)
- PBKDF2 iterations balanced (100k)
- Async operations (non-blocking UI)

### Bundle Size
- No external crypto libraries
- Tree-shaking enabled
- Minimal dependencies
- Compressed fonts

---

## 🧪 Testing Strategy

### Unit Tests (Recommended)
```javascript
// passwordGenerator.test.js
test('generates correct length', () => {
  const password = generatePassword({ length: 16 })
  expect(password).toHaveLength(16)
})

// strengthAnalyzer.test.js
test('detects sequential patterns', () => {
  const analysis = analyzeStrength('abc123', {})
  expect(analysis.patterns.sequential).toBe(true)
})

// cryptoEngine.test.js
test('encrypt/decrypt round-trip', async () => {
  const original = 'test password'
  const encrypted = await encryptPassword(original, 'passphrase')
  const decrypted = await decryptPassword(encrypted, 'passphrase')
  expect(decrypted).toBe(original)
})
```

### Integration Tests
- Full user workflows
- Component interactions
- State management
- Error handling

---

## 📊 Data Flow Example

**Complete Password Generation Flow:**

```
User Action: Click "Generate Password"
       ↓
App.handleGenerate()
       ↓
passwordGenerator.generatePassword(options)
       ├─ buildCharacterPool(options)
       ├─ ensureCharacterTypes()
       ├─ getSecureRandomInt() × length
       └─ shuffleArray()
       ↓
password = "xK9$mP3nQ7wL2fR8"
       ↓
setPassword(password)
       ↓
strengthAnalyzer.analyzeStrength(password, options)
       ├─ Length score
       ├─ Diversity score
       ├─ Entropy calculation
       └─ Pattern detection
       ↓
analysis = { score: 87, level: "Very Strong", ... }
       ↓
setAnalysis(analysis)
       ↓
Components Re-render
       ├─ PasswordDisplay shows password
       └─ StrengthMeter shows analysis
```

---

## 🔄 State Management Philosophy

### React State Structure
```javascript
// Simple, flat state - no Redux needed
const [options, setOptions] = useState(defaultOptions)
const [password, setPassword] = useState('')
const [analysis, setAnalysis] = useState(null)
const [isEncrypted, setIsEncrypted] = useState(false)
```

### Why No State Library?
- Small application scope
- Limited component tree depth
- No complex async flows (Web Crypto is promise-based)
- State changes are localized
- Props drilling is minimal

---

## 🌐 Browser Compatibility

### Web Crypto API Requirements
```javascript
// Check availability
if (!window.crypto || !window.crypto.subtle) {
  throw new Error('Web Crypto API not supported')
}
```

### Polyfills (Not Included)
- Not needed for modern browsers
- Web Crypto API is native since 2017

### Graceful Degradation
- Feature detection before use
- Clear error messages
- Fallback suggestions

---

## 📈 Future Enhancements (Ideas)

1. **Password History:**
   - Session-only storage
   - Export/import functionality

2. **QR Code Export:**
   - Generate QR from encrypted password
   - Scan to decrypt on mobile

3. **Multiple Algorithms:**
   - Support AES-CBC, ChaCha20
   - Algorithm comparison

4. **Passphrase Generator:**
   - Diceware-style passphrases
   - Memorable word combinations

5. **Offline PWA:**
   - Service worker
   - Install as app

---

## 📝 Code Quality Guidelines

### Naming Conventions
```javascript
// Components: PascalCase
PasswordDisplay.js

// Functions: camelCase
generatePassword()

// Constants: UPPER_SNAKE_CASE
const PBKDF2_ITERATIONS = 100000

// CSS: kebab-case
.password-display
```

### File Organization
```
Group by feature, not type
✓ components/PasswordDisplay/
  - PasswordDisplay.js
  - PasswordDisplay.css
  - PasswordDisplay.test.js

✗ components/
  utils/
  tests/
```

### Comment Strategy
```javascript
/**
 * High-level function documentation
 */

// Implementation detail comments

/* Complex algorithm explanations */
```

---

**Architecture designed for security, performance, and maintainability.** 🏗️🔒
