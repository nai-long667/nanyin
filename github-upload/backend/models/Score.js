const mongoose = require('mongoose');

const scoreFileSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true
  },
  originalname: {
    type: String,
    required: true
  },
  path: {
    type: String,
    required: true
  },
  mimetype: {
    type: String,
    required: true
  },
  size: {
    type: Number,
    required: true
  }
}, { _id: true });

const scoreSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  cover: {
    type: String, // 封面文字或图片URL
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  files: [scoreFileSchema],
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  uploaderName: {
    type: String,
    required: true
  },
  viewCount: {
    type: Number,
    default: 0
  },
  downloadCount: {
    type: Number,
    default: 0
  },
  isPublic: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Score', scoreSchema);
