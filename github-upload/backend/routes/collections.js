const express = require('express');
const router = express.Router();
const Collection = require('../models/Collection');
const Song = require('../models/Song');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

// 获取我的收藏
router.get('/', auth, async (req, res) => {
  try {
    const collections = await Collection.find({ userId: req.user._id })
      .populate('songId')
      .sort({ collectedAt: -1 });
    
    res.json({ 
      collections: collections.map(c => ({
        id: c.songId._id,
        title: c.songId.title,
        artist: c.songId.artist,
        instrument: c.songId.instrument,
        duration: c.songId.duration,
        collectedAt: c.collectedAt
      }))
    });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 添加收藏
router.post('/:songId', auth, async (req, res) => {
  try {
    const song = await Song.findById(req.params.songId);
    if (!song) return res.status(404).json({ message: '曲目不存在' });

    const existing = await Collection.findOne({
      userId: req.user._id,
      songId: req.params.songId
    });

    if (existing) {
      return res.status(400).json({ message: '已经收藏过这首曲目' });
    }

    const collection = new Collection({
      userId: req.user._id,
      songId: req.params.songId
    });
    await collection.save();

    // 更新用户收藏数量
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { 'profile.collectedSongs': 1 }
    });

    res.status(201).json({ message: '收藏成功', collection });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 取消收藏
router.delete('/:songId', auth, async (req, res) => {
  try {
    const result = await Collection.findOneAndDelete({
      userId: req.user._id,
      songId: req.params.songId
    });

    if (!result) {
      return res.status(404).json({ message: '收藏不存在' });
    }

    // 更新用户收藏数量
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { 'profile.collectedSongs': -1 }
    });

    res.json({ message: '取消收藏成功' });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 检查是否已收藏
router.get('/:songId/check', auth, async (req, res) => {
  try {
    const collection = await Collection.findOne({
      userId: req.user._id,
      songId: req.params.songId
    });
    res.json({ isCollected: !!collection });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

module.exports = router;
