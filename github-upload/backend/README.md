# 南音平台后端 API

## 技术栈
- Node.js + Express
- MongoDB + Mongoose
- JWT 认证
- Multer 文件上传

## 安装步骤

### 1. 安装依赖
```bash
cd backend
npm install
```

### 2. 安装 MongoDB
- Windows: 下载安装 [MongoDB Community Server](https://www.mongodb.com/try/download/community)
- 或者使用 Docker: `docker run -d -p 27017:27017 --name mongodb mongo:latest`

### 3. 配置环境变量
编辑 `.env` 文件：
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/nanyin_platform
JWT_SECRET=your_jwt_secret_key_here_change_this_in_production
JWT_EXPIRE=7d
UPLOAD_PATH=./uploads
```

### 4. 启动服务器
```bash
# 开发模式（自动重启）
npm run dev

# 生产模式
npm start
```

服务器将在 http://localhost:5000 运行

## API 接口文档

### 认证接口

#### POST /api/auth/register
注册用户
```json
{
  "username": "用户名",
  "email": "邮箱@example.com",
  "password": "密码"
}
```

#### POST /api/auth/login
用户登录
```json
{
  "username": "用户名或邮箱",
  "password": "密码"
}
```

#### GET /api/auth/me
获取当前用户信息（需要认证）

#### POST /api/auth/change-password
修改密码（需要认证）
```json
{
  "currentPassword": "当前密码",
  "newPassword": "新密码"
}
```

#### PUT /api/auth/profile
更新用户信息（需要认证）
```json
{
  "username": "新用户名",
  "email": "新邮箱",
  "notificationSettings": { ... },
  "privacySettings": { ... }
}
```

### 申请接口

#### POST /api/applications/researcher
提交研究员申请（需要认证，支持文件上传）
- FormData: message, file(可选)

#### POST /api/applications/admin
提交管理员申请（需要认证，支持文件上传）
- FormData: message, file(可选)

#### GET /api/applications
获取申请列表（需要管理员权限）
- Query参数: type, status

#### GET /api/applications/my
获取我的申请（需要认证）

#### POST /api/applications/:id/review
审核申请（需要管理员权限）
```json
{
  "status": "approved" | "rejected",
  "reviewMessage": "审核意见"
}
```

#### GET /api/applications/:id/file
下载申请文件（需要认证）

## 用户角色
- `user` - 普通用户
- `researcher` - 研究员
- `admin` - 管理员
- `superadmin` - 超级管理员

## 文件上传
支持格式：
- 文档：PDF、Word、Excel、PPT、TXT
- 图片：JPG、JPEG、PNG、GIF
- 音视频：MP4、MP3、WAV、AVI、MOV、MKV
- 压缩包：ZIP、RAR

文件大小限制：50MB
