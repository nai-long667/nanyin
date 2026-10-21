const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const Application = require('../models/Application');
const User = require('../models/User');
const { auth, checkRole } = require('../middleware/auth');
const { createNotification } = require('./notifications');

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
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB限制
  fileFilter: (req, file, cb) => {
    // 允许的文件类型
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/plain',
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'video/mp4',
      'video/avi',
      'video/mov',
      'video/mkv',
      'audio/mpeg',
      'audio/wav',
      'audio/mp3',
      'application/zip',
      'application/x-rar-compressed'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('不支持的文件类型'), false);
    }
  }
});

// 提交研究员申请
router.post('/researcher', auth, upload.single('file'), async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({ message: '请填写申请理由' });
    }

    // 检查用户是否已经是研究员或管理员
    if (req.user.role === 'researcher' || req.user.role === 'admin') {
      return res.status(400).json({ message: '您已经是研究员或管理员' });
    }

    // 检查是否已有待审核的申请
    const existingApplication = await Application.findOne({
      userId: req.user._id,
      type: 'researcher',
      status: 'pending'
    });

    if (existingApplication) {
      return res.status(400).json({ message: '您已有一个待审核的研究员申请' });
    }

    // 创建申请
    const application = new Application({
      userId: req.user._id,
      username: req.user.username,
      email: req.user.email,
      type: 'researcher',
      message,
      file: req.file ? {
        filename: req.file.filename,
        originalname: req.file.originalname,
        path: req.file.path,
        mimetype: req.file.mimetype,
        size: req.file.size
      } : null
    });

    await application.save();

    res.status(201).json({
      message: '研究员申请提交成功',
      application
    });
  } catch (error) {
    console.error('提交研究员申请错误:', error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 提交管理员申请
router.post('/admin', auth, upload.single('file'), async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({ message: '请填写申请理由' });
    }

    // 检查用户是否已经是管理员
    if (req.user.role === 'admin') {
      return res.status(400).json({ message: '您已经是管理员' });
    }

    // 检查是否已有待审核的申请
    const existingApplication = await Application.findOne({
      userId: req.user._id,
      type: 'admin',
      status: 'pending'
    });

    if (existingApplication) {
      return res.status(400).json({ message: '您已有一个待审核的管理员申请' });
    }

    // 创建申请
    const application = new Application({
      userId: req.user._id,
      username: req.user.username,
      email: req.user.email,
      type: 'admin',
      message,
      file: req.file ? {
        filename: req.file.filename,
        originalname: req.file.originalname,
        path: req.file.path,
        mimetype: req.file.mimetype,
        size: req.file.size
      } : null
    });

    await application.save();

    res.status(201).json({
      message: '管理员申请提交成功',
      application
    });
  } catch (error) {
    console.error('提交管理员申请错误:', error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取申请列表（管理员）
router.get('/', auth, checkRole(['admin', 'superadmin']), async (req, res) => {
  try {
    const { type, status } = req.query;
    
    let query = {};
    if (type) query.type = type;
    if (status) query.status = status;

    const applications = await Application.find(query)
      .sort({ createdAt: -1 })
      .populate('reviewedBy', 'username');

    res.json({ applications });
  } catch (error) {
    console.error('获取申请列表错误:', error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取我的申请
router.get('/my', auth, async (req, res) => {
  try {
    const applications = await Application.find({ userId: req.user._id })
      .sort({ createdAt: -1 });

    res.json({ applications });
  } catch (error) {
    console.error('获取我的申请错误:', error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 审核申请
router.post('/:id/review', auth, checkRole(['admin', 'superadmin']), async (req, res) => {
  try {
    const { status, reviewMessage } = req.body;
    
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: '无效的审核状态' });
    }

    const application = await Application.findById(req.params.id);
    
    if (!application) {
      return res.status(404).json({ message: '申请不存在' });
    }

    if (application.status !== 'pending') {
      return res.status(400).json({ message: '该申请已被审核' });
    }

    // 更新申请状态
    application.status = status;
    application.reviewedBy = req.user._id;
    application.reviewMessage = reviewMessage || '';
    application.reviewedAt = new Date();

    await application.save();

    // 如果批准，更新用户角色
    if (status === 'approved') {
      const user = await User.findById(application.userId);
      if (user) {
        user.role = application.type === 'admin' ? 'admin' : 'researcher';
        await user.save();
      }
    }

    // 发送通知给申请人
    const typeText = application.type === 'admin' ? '管理员' : '文化研究者';
    const statusText = status === 'approved' ? '通过' : '被拒绝';
    await createNotification(
      application.userId,
      'application_reviewed',
      `${typeText}申请${statusText}`,
      `您的${typeText}申请已被${statusText}${reviewMessage ? '，审核意见：' + reviewMessage : ''}`,
      { applicationId: application._id, status, reviewMessage }
    );

    res.json({
      message: status === 'approved' ? '申请已通过' : '申请已拒绝',
      application
    });
  } catch (error) {
    console.error('审核申请错误:', error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 下载申请文件
router.get('/:id/file', auth, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    
    if (!application) {
      return res.status(404).json({ message: '申请不存在' });
    }

    // 检查权限（只有申请人、管理员可以下载）
    if (application.userId.toString() !== req.user._id.toString() && 
        !['admin', 'superadmin'].includes(req.user.role)) {
      return res.status(403).json({ message: '权限不足' });
    }

    if (!application.file) {
      return res.status(404).json({ message: '没有上传文件' });
    }

    res.download(application.file.path, application.file.originalname);
  } catch (error) {
    console.error('下载文件错误:', error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

module.exports = router;
