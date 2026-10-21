const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const Song = require('../models/Song');
const { auth, checkRole } = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, process.env.UPLOAD_PATH || './uploads');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ storage, limits: { fileSize: 200 * 1024 * 1024 } }); // 200MB

// 获取曲库列表
router.get('/', async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    let query = { isPublic: true };
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { artist: { $regex: search, $options: 'i' } },
        { instrument: { $regex: search, $options: 'i' } }
      ];
    }
    const songs = await Song.find(query).sort({ createdAt: -1 }).limit(limit * 1).skip((page - 1) * limit);
    const count = await Song.countDocuments(query);
    res.json({ songs, totalPages: Math.ceil(count / limit), currentPage: page, total: count });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 获取单个曲目
router.get('/:id', async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) return res.status(404).json({ message: '曲目不存在' });
    res.json({ song });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 上传曲目（需要管理员或研究员权限）
router.post('/', auth, checkRole(['admin', 'superadmin', 'researcher']), upload.fields([
  { name: 'audio', maxCount: 1 },
  { name: 'score', maxCount: 5 }
]), async (req, res) => {
  try {
    const { title, artist, instrument, duration, description } = req.body;
    if (!title) return res.status(400).json({ message: '请输入曲目名称' });

    const files = [];
    if (req.files.audio) {
      req.files.audio.forEach(file => {
        files.push({
          filename: file.filename, originalname: file.originalname,
          path: file.path, mimetype: file.mimetype, size: file.size, type: 'audio'
        });
      });
    }
    if (req.files.score) {
      req.files.score.forEach(file => {
        files.push({
          filename: file.filename, originalname: file.originalname,
          path: file.path, mimetype: file.mimetype, size: file.size, type: 'score'
        });
      });
    }

    const song = new Song({
      title, artist: artist || '', instrument: instrument || '',
      duration: duration || '', description: description || '',
      files, uploadedBy: req.user._id, uploaderName: req.user.username
    });
    await song.save();
    res.status(201).json({ message: '曲目上传成功', song });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 删除曲目
router.delete('/:id', auth, checkRole(['admin', 'superadmin', 'researcher']), async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) return res.status(404).json({ message: '曲目不存在' });
    if (song.uploadedBy.toString() !== req.user._id.toString() && !['admin', 'superadmin'].includes(req.user.role)) {
      return res.status(403).json({ message: '权限不足' });
    }
    await Song.findByIdAndDelete(req.params.id);
    res.json({ message: '曲目删除成功' });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

// 播放音频（增加播放次数）
router.post('/:id/play', auth, async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) return res.status(404).json({ message: '曲目不存在' });
    song.playCount += 1;
    await song.save();
    res.json({ message: '播放次数已更新', playCount: song.playCount });
  } catch (error) {
    res.status(500).json({ message: '服务器错误', error: error.message });
  }
});

module.exports = router;
