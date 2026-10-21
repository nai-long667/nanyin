const mongoose = require('mongoose');

const songFileSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  originalname: { type: String, required: true },
  path: { type: String, required: true },
  mimetype: { type: String, required: true },
  size: { type: Number, required: true },
  type: { type: String, enum: ['audio', 'score'], required: true }
}, { _id: true });

const songSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  artist: { type: String, default: '' },
  instrument: { type: String, default: '' },
  duration: { type: String, default: '' },
  description: { type: String, default: '' },
  cover: { type: String, default: '' },
  files: [songFileSchema],
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  uploaderName: { type: String, required: true },
  playCount: { type: Number, default: 0 },
  isPublic: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Song', songSchema);
