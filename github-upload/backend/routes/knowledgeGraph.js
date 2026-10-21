const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const KnowledgeGraph = require('../models/KnowledgeGraph');
const { auth, checkRole } = require('../middleware/auth');

// 获取知识图谱
router.get('/', async (req, res) => {
  try {
    const graph = await KnowledgeGraph.findOne({ isPublic: true }).sort({ createdAt: -1 });
    if (!graph) {
      // 返回默认数据
      return res.json({
        nodes: [
          { id: 'nanyin', name: '南音', type: 'root', color: '#B71C1C', val: 10 },
          { id: 'history', name: '历史渊源', type: 'category', color: '#FFD700', val: 5 },
          { id: 'instruments', name: '乐器', type: 'category', color: '#FFD700', val: 5 },
          { id: 'scores', name: '工乂谱', type: 'category', color: '#FFD700', val: 5 }
        ],
        links: [
          { source: 'nanyin', target: 'history', type: '包含' },
          { source: 'nanyin', target: 'instruments', type: '包含' },
          { source: 'nanyin', target: 'scores', type: '包含' }
        ]
      });
    }
    res.json({ nodes: graph.nodes, links: graph.links });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 添加节点（需要研究员或管理员权限）
router.post('/nodes', auth, checkRole(['researcher', 'admin', 'superadmin']), async (req, res) => {
  try {
    const { name, type, description, color, val } = req.body;
    
    let graph = await KnowledgeGraph.findOne({ isPublic: true });
    if (!graph) {
      graph = new KnowledgeGraph({
        name: '南音知识图谱',
        nodes: [],
        links: [],
        createdBy: req.user._id
      });
    }

    const newNode = {
      id: uuidv4(),
      name,
      type,
      description: description || '',
      color: color || '#B71C1C',
      val: val || 1
    };

    graph.nodes.push(newNode);
    await graph.save();

    res.status(201).json({ message: '节点添加成功', node: newNode });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 添加关系（需要研究员或管理员权限）
router.post('/links', auth, checkRole(['researcher', 'admin', 'superadmin']), async (req, res) => {
  try {
    const { source, target, type, description } = req.body;
    
    let graph = await KnowledgeGraph.findOne({ isPublic: true });
    if (!graph) {
      return res.status(404).json({ message: '知识图谱不存在' });
    }

    // 检查节点是否存在
    const sourceNode = graph.nodes.find(n => n.id === source);
    const targetNode = graph.nodes.find(n => n.id === target);
    
    if (!sourceNode || !targetNode) {
      return res.status(400).json({ message: '源节点或目标节点不存在' });
    }

    const newLink = {
      source,
      target,
      type: type || '关联',
      description: description || ''
    };

    graph.links.push(newLink);
    await graph.save();

    res.status(201).json({ message: '关系添加成功', link: newLink });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 删除节点（需要研究员或管理员权限）
router.delete('/nodes/:nodeId', auth, checkRole(['researcher', 'admin', 'superadmin']), async (req, res) => {
  try {
    const graph = await KnowledgeGraph.findOne({ isPublic: true });
    if (!graph) {
      return res.status(404).json({ message: '知识图谱不存在' });
    }

    // 删除节点
    graph.nodes = graph.nodes.filter(n => n.id !== req.params.nodeId);
    // 删除相关关系
    graph.links = graph.links.filter(l => l.source !== req.params.nodeId && l.target !== req.params.nodeId);
    
    await graph.save();
    res.json({ message: '节点删除成功' });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 删除关系（需要研究员或管理员权限）
router.delete('/links', auth, checkRole(['researcher', 'admin', 'superadmin']), async (req, res) => {
  try {
    const { source, target } = req.body;
    const graph = await KnowledgeGraph.findOne({ isPublic: true });
    if (!graph) {
      return res.status(404).json({ message: '知识图谱不存在' });
    }

    graph.links = graph.links.filter(l => !(l.source === source && l.target === target));
    await graph.save();
    
    res.json({ message: '关系删除成功' });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

module.exports = router;
