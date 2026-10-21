const mongoose = require('mongoose');

const learningTimeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  duration: {
    type: Number, // 分钟
    default: 0
  },
  lastActiveAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// 复合索引：每个用户每天一条记录
learningTimeSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('LearningTime', learningTimeSchema);
