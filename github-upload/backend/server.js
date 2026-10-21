const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

// 加载环境变量
dotenv.config();

// 创建Express应用
const app = express();

// 中间件
const securityMiddleware = require('./middleware/security');

// 应用安全中间件
app.use(securityMiddleware.helmet);
app.use(securityMiddleware.mongoSanitize);
app.use(securityMiddleware.xss);
app.use(securityMiddleware.hpp);
app.use(securityMiddleware.limiter);

// CORS配置
app.use(require('cors')(securityMiddleware.cors));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 确保上传目录存在
const uploadPath = process.env.UPLOAD_PATH || './uploads';
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// 静态文件服务
app.use('/uploads', express.static(uploadPath));

// 数据库连接
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/nanyin_platform')
  .then(() => {
    console.log('MongoDB连接成功');
  })
  .catch((error) => {
    console.error('MongoDB连接失败:', error);
    process.exit(1);
  });

// 路由
app.use('/api/auth', require('./routes/auth'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/learning-time', require('./routes/learningTime'));
app.use('/api/scores', require('./routes/scores'));
app.use('/api/songs', require('./routes/songs'));
app.use('/api/collections', require('./routes/collections'));
app.use('/api/activities', require('./routes/activities'));
app.use('/api/knowledge-graph', require('./routes/knowledgeGraph'));
app.use('/api/notifications', require('./routes/notifications').router);
app.use('/api/verification', require('./routes/verification'));
app.use('/api', require('./routes/sitemap'));

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: '服务器运行正常' });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('错误:', err);
  
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: '文件大小超过限制（最大50MB）' });
    }
    return res.status(400).json({ message: '文件上传错误', error: err.message });
  }
  
  res.status(500).json({ 
    message: '服务器内部错误', 
    error: process.env.NODE_ENV === 'development' ? err.message : '未知错误'
  });
});

// 处理404
app.use((req, res) => {
  res.status(404).json({ message: '接口不存在' });
});

// 启动服务器
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
  console.log(`API地址: http://localhost:${PORT}/api`);
});

module.exports = app;
