const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    lowercase: true,
    minlength: [3, 'Username must be at least 3 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  passwordHash: {
    type: String,
    required: [true, 'Password is required'],
    select: false // Don't return password in queries by default
  },
  role: {
    type: String,
    enum: ['registration_officer', 'jpn_officer', 'jpn_admin'],
    required: [true, 'Role is required']
  },
  assignedVillage: {
    type: String, // KIG code(s) for Registration Officers
    required: function() {
      return this.role === 'registration_officer';
    }
  },
  assignedDistrict: {
    type: String, // State/district for JPN Officers
    required: function() {
      return this.role === 'jpn_officer' || this.role === 'jpn_admin';
    }
  },
  preferredLanguage: {
    type: String,
    enum: ['en', 'ms', 'semai', 'temiar', 'jakun', 'temuan', 'batek', 'jahai', 'lanoh', 'semelai', 'temoq'],
    default: 'ms'
  },
  preferredDialect: {
    type: String,
    enum: ['semai', 'temiar', 'jakun', 'temuan', 'batek', 'jahai', 'lanoh', 'semelai', 'temoq', 'ms', 'en'],
    default: 'ms'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date
  },
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockoutUntil: {
    type: Date
  },
  passwordChangedAt: {
    type: Date
  }
}, {
  timestamps: true // Adds createdAt and updatedAt automatically
});

// Indexes for performance
userSchema.index({ username: 1 });
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });

// Virtual for checking if account is locked
userSchema.virtual('isLocked').get(function() {
  return !!(this.lockoutUntil && this.lockoutUntil > Date.now());
});

// Hash password before saving (Mongoose 6+ - no next callback)
userSchema.pre('save', async function() {
  // Only hash if password is modified
  if (!this.isModified('passwordHash')) return;
  
  const salt = await bcrypt.genSalt(12); // Cost factor 12 as per spec
  this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
});

// Method to compare passwords
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.passwordHash);
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

// Method to increment login attempts
userSchema.methods.incrementLoginAttempts = function() {
  // Reset attempts if lock has expired
  if (this.lockoutUntil && this.lockoutUntil < Date.now()) {
    return this.updateOne({
      $set: { loginAttempts: 1 },
      $unset: { lockoutUntil: 1 }
    });
  }
  
  // Increment attempts
  const updates = { $inc: { loginAttempts: 1 } };
  
  // Lock account after 5 failed attempts (15 min lockout)
  if (this.loginAttempts + 1 >= 5 && !this.isLocked) {
    updates.$set = { lockoutUntil: Date.now() + 15 * 60 * 1000 }; // 15 minutes
  }
  
  return this.updateOne(updates);
};

// Method to reset login attempts on successful login
userSchema.methods.resetLoginAttempts = function() {
  return this.updateOne({
    $set: { loginAttempts: 0, lastLogin: Date.now() },
    $unset: { lockoutUntil: 1 }
  });
};

const User = mongoose.model('User', userSchema);

module.exports = User;
