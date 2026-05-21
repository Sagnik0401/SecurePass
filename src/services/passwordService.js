import { supabase } from '../config/supabase';

// Generate unique code for encrypted passwords
const generateUniqueCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

// Hash passphrase for verification (without storing actual passphrase)
const hashPassphrase = async (passphrase) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(passphrase);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

export const passwordService = {
  // Check if purpose name already exists for user
  async checkPurposeExists(purpose) {
    const { data, error } = await supabase
      .from('saved_passwords')
      .select('purpose')
      .ilike('purpose', purpose)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Get next available purpose name (for duplicates)
  async getNextPurposeName(basePurpose) {
    const existing = await this.checkPurposeExists(`${basePurpose}%`);
    
    if (existing.length === 0) {
      return basePurpose;
    }

    // Check if exact match exists
    const exactMatch = existing.find(p => p.purpose.toLowerCase() === basePurpose.toLowerCase());
    if (!exactMatch) {
      return basePurpose;
    }

    // Find highest number
    const numbers = existing
      .map(p => {
        const match = p.purpose.match(/\((\d+)\)$/);
        return match ? parseInt(match[1]) : 0;
      })
      .filter(n => n > 0);

    const nextNum = numbers.length > 0 ? Math.max(...numbers) + 1 : 1;
    return `${basePurpose} (${nextNum})`;
  },

  // Save plain generated password
  async savePlainPassword(purpose, password) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('saved_passwords')
      .insert({
        user_id: user.id,
        purpose,
        password
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Update existing plain password
  async updatePlainPassword(id, password) {
    const { data, error } = await supabase
      .from('saved_passwords')
      .update({ password })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Get all saved plain passwords for user
  async getSavedPasswords() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('saved_passwords')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Delete saved plain password
  async deletePlainPassword(id) {
    const { error } = await supabase
      .from('saved_passwords')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Save encrypted password (auto-saved)
  async saveEncryptedPassword(encryptedData, passphrase) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const uniqueCode = generateUniqueCode();
    const passphraseHash = await hashPassphrase(passphrase);

    const { data, error } = await supabase
      .from('encrypted_passwords')
      .insert({
        user_id: user.id,
        encrypted_data: encryptedData,
        passphrase_hash: passphraseHash,
        unique_code: uniqueCode
      })
      .select()
      .single();

    if (error) {
      // If unique code collision (very rare), try again
      if (error.code === '23505') {
        return this.saveEncryptedPassword(encryptedData, passphrase);
      }
      throw error;
    }

    return data;
  },

  // Get all encrypted passwords for user
  async getEncryptedPasswords() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('encrypted_passwords')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Verify passphrase and unique code for encrypted password
  async verifyAndGetEncrypted(uniqueCode, passphrase) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const passphraseHash = await hashPassphrase(passphrase);

    const { data, error } = await supabase
      .from('encrypted_passwords')
      .select('*')
      .eq('user_id', user.id)
      .eq('unique_code', uniqueCode)
      .eq('passphrase_hash', passphraseHash)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        throw new Error('Invalid unique code or passphrase');
      }
      throw error;
    }

    // Update access tracking
    await supabase
      .from('encrypted_passwords')
      .update({
        last_accessed_at: new Date().toISOString(),
        access_count: (data.access_count || 0) + 1
      })
      .eq('id', data.id);

    return data;
  },

  // Delete encrypted password
  async deleteEncryptedPassword(id) {
    const { error } = await supabase
      .from('encrypted_passwords')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
};