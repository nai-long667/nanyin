const mongoose = require('mongoose');

const nodeSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  type: { type: String, required: true },
  description: { type: String, default: '' },
  color: { type: String, default: '#B71C1C' },
  val: { type: Number, default: 1 }
}, { _id: false });

const linkSchema = new mongoose.Schema({
  source: { type: String, required: true },
  target: { type: String, required: true },
  type: { type: String, default: '关联' },
  description: { type: String, default: '' }
}, { _id: false });

const knowledgeGraphSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    default: '南音知识图谱'
  },
  description: {
    type: String,
    default: ''
  },
  nodes: [nodeSchema],
  links: [linkSchema],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isPublic: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('KnowledgeGraph', knowledgeGraphSchema);
