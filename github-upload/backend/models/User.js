const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 2,
    maxlength: 50
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['user', 'researcher', 'admin', 'superadmin'],
    default: 'user'
  },
  profile: {
    level: {
      type: String,
      default: '初级学者'
    },
    joinDate: {
      type: Date,
      default: Date.now
    },
    learningTime: {
      type: Number,
      default: 0
    },
    collectedSongs: {
      type: Number,
      default: 0
    }
  },
  notificationSettings: {
    email: { type: Boolean, default: true },
    push: { type: Boolean, default: true },
    system: { type: Boolean, default: true },
    activity: { type: Boolean, default: true }
  },
  privacySettings: {
    publicProfile: { type: Boolean, default: true },
    shareActivity: { type: Boolean, default: true },
    allowMessages: { type: Boolean, default: true }
  }
}, {
  timestamps: true
});

// 密码加密
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// 验证密码
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// 转换为JSON时删除密码
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  return user;
};

module.exports = mongoose.model('User', userSchema);
