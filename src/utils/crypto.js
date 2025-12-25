const crypto = require('crypto');
const bcrypt = require('bcryptjs');

// Hash password with bcrypt
const hashPassword = async (password, rounds = 12) => {
  const salt = await bcrypt.genSalt(rounds);
  return await bcrypt.hash(password, salt);
};

// Compare password with hash
const comparePassword = async (password, hash) => {
  return await bcrypt.compare(password, hash);
};

// Generate SHA-256 hash for file integrity
const generateFileHash = (buffer) => {
  return crypto.createHash('sha256').update(buffer).digest('hex');
};

// Generate random token (for password reset, etc.)
const generateRandomToken = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

// Encrypt sensitive data (AES-256-GCM)
const encrypt = (text, key = process.env.ENCRYPTION_KEY) => {
  if (!key) {
    throw new Error('Encryption key is required');
  }
  
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-gcm', Buffer.from(key, 'hex'), iv);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag();
  
  return {
    encrypted,
    iv: iv.toString('hex'),
    authTag: authTag.toString('hex')
  };
};

// Decrypt sensitive data
const decrypt = (encryptedData, key = process.env.ENCRYPTION_KEY) => {
  if (!key) {
    throw new Error('Encryption key is required');
  }
  
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    Buffer.from(key, 'hex'),
    Buffer.from(encryptedData.iv, 'hex')
  );
  
  decipher.setAuthTag(Buffer.from(encryptedData.authTag, 'hex'));
  
  let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
};

module.exports = {
  hashPassword,
  comparePassword,
  generateFileHash,
  generateRandomToken,
  encrypt,
  decrypt
};
