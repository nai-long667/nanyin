const express = require('express');
const router = express.Router();
const Activity = require('../models/Activity');
const { auth } = require('../middleware/auth');

// 记录活动
router.post('/', auth, async (req, res) => {
  try {
    const { action, target, targetType, targetId, metadata } = req.body;
    
    const activity = new Activity({
      userId: req.user._id,
      action,
      target: target || '',
      targetType: targetType || 'system',
      targetId: targetId || null,
      metadata: metadata || {}
    });
    
    await activity.save();
    res.status(201).json({ message: '活动已记录', activity });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取我的活动历史
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, type } = req.query;
    
    let query = { userId: req.user._id };
    if (type) query.targetType = type;
    
    const activities = await Activity.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const count = await Activity.countDocuments(query);
    
    res.json({
      activities: activities.map(a => ({
        id: a._id,
        action: a.action,
        target: a.target,
        targetType: a.targetType,
        time: a.createdAt,
        metadata: a.metadata
      })),
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取最近活动（最近10条）
router.get('/recent', auth, async (req, res) => {
  try {
    const activities = await Activity.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10);
    
    res.json({
      activities: activities.map(a => ({
        id: a._id,
        action: a.action,
        target: a.target,
        time: a.createdAt
      }))
    });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

module.exports = router;
