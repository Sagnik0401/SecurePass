# SecurePass - Quick Setup Guide

## 🚀 Get Started in 3 Steps

### Step 1: Install Dependencies
```bash
cd securepass
npm install
```

### Step 2: Start Development Server
```bash
npm start
```

### Step 3: Open Browser
Navigate to: **http://localhost:3000**

---

## 📦 Production Build

To create an optimized production build:

```bash
npm run build
```

The build folder will contain the production-ready files.

---

## 🧪 Quick Test

1. **Generate a Password:**
   - Click "Generate Password"
   - Verify a random password appears

2. **Test Strength Meter:**
   - Try different lengths and character types
   - Observe strength score changes

3. **Test Encryption:**
   - Generate a password
   - Enter a passphrase (at least 8 characters)
   - Click "Encrypt Password"
   - Copy the encrypted output
   - Switch to "Decrypt" mode
   - Paste encrypted data
   - Enter the same passphrase
   - Click "Decrypt Password"
   - Verify original password appears

---

## 🔧 Troubleshooting

### Application won't start
- Ensure Node.js 14+ is installed: `node --version`
- Delete `node_modules` and run `npm install` again
- Clear npm cache: `npm cache clean --force`

### Encryption/Decryption fails
- Check browser console for errors
- Ensure you're using a modern browser (Chrome 60+, Firefox 57+, Safari 11+)
- Verify Web Crypto API support: Open DevTools → Console → Type `window.crypto.subtle`

### Styles not loading
- Hard refresh: `Ctrl+Shift+R` (Windows/Linux) or `Cmd+Shift+R` (Mac)
- Clear browser cache
- Check that `src/styles.css` exists

---

## 📁 Project Structure Overview

```
securepass/
├── public/
│   └── index.html          # HTML template
├── src/
│   ├── components/         # React UI components
│   ├── utils/             # Core logic & crypto
│   ├── App.js             # Main app component
│   ├── index.js           # React entry point
│   └── styles.css         # All styling
├── package.json           # Dependencies
└── README.md             # Full documentation
```

---

## 🎯 Key Features to Explore

1. **Presets:** Try "Basic", "Balanced", and "Maximum Security"
2. **Pattern Detection:** Generate "password123" to see warnings
3. **Entropy Analysis:** Compare 8-char vs 24-char passwords
4. **Custom Characters:** Add your own special character set
5. **Encryption:** Encrypt and decrypt multiple times with different passphrases

---

## 💡 Pro Tips

- **Strong Passphrases:** Use a memorable phrase for encryption passphrases
- **Length Matters:** 16+ characters significantly increases security
- **Copy Encrypted:** Always copy encrypted passwords before clearing
- **No Recovery:** Store passphrases separately - no recovery mechanism exists
- **Browser Storage:** Nothing is saved - refresh clears everything

---

## 🌐 Browser Requirements

| Browser | Minimum Version |
|---------|----------------|
| Chrome  | 60+            |
| Firefox | 57+            |
| Safari  | 11+            |
| Edge    | 79+            |

All browsers must support **Web Crypto API**.

---

## ⚡ Performance

- First load: ~1-2 seconds
- Password generation: Instant (<10ms)
- Encryption: ~100-200ms (due to PBKDF2 iterations)
- Decryption: ~100-200ms

---

## 🔒 Security Notes

- ✅ Cryptographically secure randomness
- ✅ AES-GCM-256 encryption
- ✅ PBKDF2 key derivation (100k iterations)
- ✅ No external requests
- ✅ No data storage
- ✅ Client-side only

---

Need more details? See **README.md** for comprehensive documentation.
