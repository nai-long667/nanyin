const express = require('express');
const router = express.Router();
const LearningTime = require('../models/LearningTime');
const { auth } = require('../middleware/auth');

// 记录在线时长（心跳接口，每5分钟调用一次）
router.post('/heartbeat', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let record = await LearningTime.findOne({
      userId: req.user._id,
      date: today
    });

    if (!record) {
      // 创建今天的记录
      record = new LearningTime({
        userId: req.user._id,
        date: today,
        duration: 5, // 首次5分钟
        lastActiveAt: new Date()
      });
    } else {
      // 更新时长和最后活跃时间
      const now = new Date();
      const lastActive = new Date(record.lastActiveAt);
      const diffMinutes = Math.floor((now - lastActive) / (1000 * 60));
      
      // 如果距离上次活跃不超过10分钟，累加时长
      if (diffMinutes <= 10) {
        record.duration += 5;
      }
      record.lastActiveAt = now;
    }

    await record.save();

    // 更新用户总学习时长
    const totalDuration = await LearningTime.aggregate([
      { $match: { userId: req.user._id } },
      { $group: { _id: null, total: { $sum: '$duration' } } }
    ]);

    res.json({
      message: '在线时长已记录',
      todayDuration: record.duration,
      totalDuration: totalDuration[0]?.total || 0
    });
  } catch (error) {
    console.error('记录在线时长错误:', error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取我的学习时长统计
router.get('/stats', auth, async (req, res) => {
  try {
    const { period = 'week' } = req.query;
    
    let startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    
    switch (period) {
      case 'week':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(startDate.getDate() - 7);
    }

    const records = await LearningTime.find({
      userId: req.user._id,
      date: { $gte: startDate }
    }).sort({ date: 1 });

    const totalDuration = records.reduce((sum, record) => sum + record.duration, 0);

    res.json({
      period,
      totalDuration,
      records: records.map(r => ({
        date: r.date,
        duration: r.duration
      }))
    });
  } catch (error) {
    console.error('获取学习时长统计错误:', error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取今日学习时长
router.get('/today', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const record = await LearningTime.findOne({
      userId: req.user._id,
      date: today
    });

    res.json({
      todayDuration: record?.duration || 0
    });
  } catch (error) {
    console.error('获取今日学习时长错误:', error);
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

module.exports = router;
