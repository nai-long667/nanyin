const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');

// 速率限制配置
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100, // 每个IP最多100个请求
  message: {
    message: '请求过于频繁，请稍后再试'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// 严格速率限制（用于敏感操作）
const strictLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1小时
  max: 10, // 每个IP最多10个请求
  message: {
    message: '操作过于频繁，请稍后再试'
  }
});

// 安全中间件配置
const securityMiddleware = {
  // Helmet安全头
  helmet: helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "http:", "https:"],
        connectSrc: ["'self'", "http://localhost:*", "https://localhost:*"]
      }
    },
    crossOriginEmbedderPolicy: false
  }),

  // MongoDB注入防护
  mongoSanitize: mongoSanitize(),

  // XSS防护
  xss: xss(),

  // HTTP参数污染防护
  hpp: hpp(),

  // 速率限制
  limiter,
  strictLimiter,

  // 文件上传验证
  validateFileUpload: (req, res, next) => {
    if (!req.file && !req.files) {
      return next();
    }

    const files = req.files ? (Array.isArray(req.files) ? req.files : Object.values(req.files).flat()) : [req.file];
    
    const allowedMimeTypes = [
      // 文档
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/plain',
      // 图片
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      // 音视频
      'video/mp4',
      'video/avi',
      'video/quicktime',
      'video/x-matroska',
      'audio/mpeg',
      'audio/wav',
      'audio/mp3',
      // 压缩包
      'application/zip',
      'application/x-rar-compressed'
    ];

    const maxFileSize = 100 * 1024 * 1024; // 100MB

    for (const file of files) {
      // 检查文件类型
      if (!allowedMimeTypes.includes(file.mimetype)) {
        return res.status(400).json({
          message: `不支持的文件类型: ${file.mimetype}`
        });
      }

      // 检查文件大小
      if (file.size > maxFileSize) {
        return res.status(400).json({
          message: `文件大小超过限制: ${file.originalname}`
        });
      }

      // 检查文件名（防止路径遍历攻击）
      const sanitizedFilename = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
      if (sanitizedFilename !== file.originalname) {
        file.originalname = sanitizedFilename;
      }
    }

    next();
  },

  // CORS配置
  cors: {
    origin: process.env.NODE_ENV === 'production' 
      ? [process.env.FRONTEND_URL] 
      : ['http://localhost:5173', 'http://localhost:5177', 'http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }
};

module.exports = securityMiddleware;
