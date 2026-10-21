const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const Score = require('../models/Score');
const { auth, checkRole } = require('../middleware/auth');

// 配置文件上传
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, process.env.UPLOAD_PATH || './uploads');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB限制
});

// 获取所有工乂谱（公开）
router.get('/', async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    
    let query = { isPublic: true };
    
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const scores = await Score.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-files.path'); // 不返回文件路径

    const count = await Score.countDocuments(query);

    res.json({
      scores,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    console.error('获取工乂谱列表错误:', error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取单个工乂谱详情
router.get('/:id', async (req, res) => {
  try {
    const score = await Score.findById(req.params.id);
    
    if (!score) {
      return res.status(404).json({ message: '工乂谱不存在' });
    }

    // 增加浏览次数
    score.viewCount += 1;
    await score.save();

    res.json({ score });
  } catch (error) {
    console.error('获取工乂谱详情错误:', error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 上传工乂谱（需要研究员或管理员权限）
router.post('/', auth, checkRole(['researcher', 'admin', 'superadmin']), upload.array('files', 10), async (req, res) => {
  try {
    const { name, cover, description } = req.body;
    
    if (!name) {
      return res.status(400).json({ message: '请输入工乂谱名称' });
    }

    const files = req.files.map(file => ({
      filename: file.filename,
      originalname: file.originalname,
      path: file.path,
      mimetype: file.mimetype,
      size: file.size
    }));

    const score = new Score({
      name,
      cover: cover || name.charAt(0),
      description: description || '',
      files,
      uploadedBy: req.user._id,
      uploaderName: req.user.username,
      isPublic: true
    });

    await score.save();

    res.status(201).json({
      message: '工乂谱上传成功',
      score
    });
  } catch (error) {
    console.error('上传工乂谱错误:', error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 更新工乂谱（需要研究员或管理员权限）
router.put('/:id', auth, checkRole(['researcher', 'admin', 'superadmin']), async (req, res) => {
  try {
    const { name, cover, description, isPublic } = req.body;
    
    const score = await Score.findById(req.params.id);
    
    if (!score) {
      return res.status(404).json({ message: '工乂谱不存在' });
    }

    // 检查权限（只有上传者或管理员可以修改）
    if (score.uploadedBy.toString() !== req.user._id.toString() && 
        !['admin', 'superadmin'].includes(req.user.role)) {
      return res.status(403).json({ message: '权限不足' });
    }

    if (name) score.name = name;
    if (cover) score.cover = cover;
    if (description !== undefined) score.description = description;
    if (isPublic !== undefined) score.isPublic = isPublic;

    await score.save();

    res.json({
      message: '工乂谱更新成功',
      score
    });
  } catch (error) {
    console.error('更新工乂谱错误:', error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 删除工乂谱（需要研究员或管理员权限）
router.delete('/:id', auth, checkRole(['researcher', 'admin', 'superadmin']), async (req, res) => {
  try {
    const score = await Score.findById(req.params.id);
    
    if (!score) {
      return res.status(404).json({ message: '工乂谱不存在' });
    }

    // 检查权限（只有上传者或管理员可以删除）
    if (score.uploadedBy.toString() !== req.user._id.toString() && 
        !['admin', 'superadmin'].includes(req.user.role)) {
      return res.status(403).json({ message: '权限不足' });
    }

    await Score.findByIdAndDelete(req.params.id);

    res.json({ message: '工乂谱删除成功' });
  } catch (error) {
    console.error('删除工乂谱错误:', error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 下载工乂谱文件
router.get('/:id/file/:fileId', auth, async (req, res) => {
  try {
    const score = await Score.findById(req.params.id);
    
    if (!score) {
      return res.status(404).json({ message: '工乂谱不存在' });
    }

    const file = score.files.id(req.params.fileId);
    
    if (!file) {
      return res.status(404).json({ message: '文件不存在' });
    }

    // 增加下载次数
    score.downloadCount += 1;
    await score.save();

    res.download(file.path, file.originalname);
  } catch (error) {
    console.error('下载文件错误:', error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取我上传的工乂谱
router.get('/my/uploads', auth, checkRole(['researcher', 'admin', 'superadmin']), async (req, res) => {
  try {
    const scores = await Score.find({ uploadedBy: req.user._id })
      .sort({ createdAt: -1 });

    res.json({ scores });
  } catch (error) {
    console.error('获取我的工乂谱错误:', error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

module.exports = router;
