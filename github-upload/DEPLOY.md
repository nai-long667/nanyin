# 南音平台部署指南

## 项目概述

南音平台是一个完整的文化遗产数字化平台，包含：
- **前端**: React + TypeScript + Vite
- **后端**: Node.js + Express + MongoDB
- **功能**: 用户管理、曲库管理、工乂谱管理、知识图谱、AI助手等

## 部署方式

### 方式一：Docker Compose部署（推荐）

#### 1. 环境要求
- Docker 20.10+
- Docker Compose 2.0+
- 4GB+ 内存
- 20GB+ 磁盘空间

#### 2. 部署步骤

```bash
# 1. 进入项目目录
cd nanyin-platform

# 2. 修改环境变量（重要！）
cp backend/.env.example backend/.env
# 编辑 backend/.env 文件，修改以下配置：
# - JWT_SECRET: 改为随机长字符串
# - MONGODB_URI: 如果使用外部MongoDB，修改连接地址

# 3. 构建并启动服务
docker-compose up -d --build

# 4. 查看服务状态
docker-compose ps

# 5. 查看日志
docker-compose logs -f
```

#### 3. 访问服务
- 前端: http://localhost
- 后端API: http://localhost:5000/api
- MongoDB: localhost:27017

#### 4. 常用命令

```bash
# 停止服务
docker-compose down

# 停止并删除数据卷（谨慎使用！）
docker-compose down -v

# 重启服务
docker-compose restart

# 查看后端日志
docker-compose logs -f backend

# 进入MongoDB容器
docker exec -it nanyin-mongodb mongosh

# 备份数据库
docker exec nanyin-mongodb mongodump --out /data/backup

# 恢复数据库
docker exec nanyin-mongodb mongorestore /data/backup
```

### 方式二：手动部署

#### 1. 安装MongoDB

**Ubuntu/Debian:**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

**CentOS/RHEL:**
```bash
sudo tee /etc/yum.repos.d/mongodb-org-7.0.repo << EOF
[mongodb-org-7.0]
name=MongoDB Repository
baseurl=https://repo.mongodb.org/yum/redhat/8/mongodb-org/7.0/x86_64/
gpgcheck=1
enabled=1
gpgkey=https://www.mongodb.org/static/pgp/server-7.0.asc
EOF
sudo yum install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

**Windows:**
下载安装包: https://www.mongodb.com/try/download/community

#### 2. 部署后端

```bash
# 1. 进入后端目录
cd backend

# 2. 安装依赖
npm install

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env 文件

# 4. 启动服务
# 开发模式
npm run dev

# 生产模式
npm start
```

#### 3. 部署前端

```bash
# 1. 回到项目根目录
cd ..

# 2. 安装依赖
npm install

# 3. 修改API地址
# 编辑 src/services/api.ts
# 将 API_BASE_URL 改为你的后端地址

# 4. 构建
npm run build

# 5. 部署到Nginx
# 将 dist 目录复制到Nginx的html目录
sudo cp -r dist/* /var/www/html/

# 或使用serve直接运行
npx serve dist
```

#### 4. Nginx配置

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        root /var/www/html;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://localhost:5000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    location /uploads/ {
        proxy_pass http://localhost:5000/uploads/;
    }
}
```

### 方式三：云服务器部署

#### 1. 阿里云/腾讯云/UCloud

```bash
# 1. 购买云服务器（推荐配置）
# - CPU: 2核+
# - 内存: 4GB+
# - 带宽: 5Mbps+
# - 系统: Ubuntu 22.04 LTS

# 2. 安全组配置
# 开放端口: 22(SSH), 80(HTTP), 443(HTTPS), 5000(API)

# 3. 连接到服务器
ssh root@your-server-ip

# 4. 安装Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# 5. 安装Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.23.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 6. 上传项目代码
# 使用scp或git
scp -r nanyin-platform root@your-server-ip:/opt/

# 7. 部署
cd /opt/nanyin-platform
docker-compose up -d

# 8. 配置域名（可选）
# 在DNS服务商添加A记录指向服务器IP
```

#### 2. 配置HTTPS（Let's Encrypt）

```bash
# 1. 安装Certbot
sudo apt-get install certbot python3-certbot-nginx

# 2. 获取证书
sudo certbot --nginx -d your-domain.com

# 3. 自动续期
sudo certbot renew --dry-run
```

## 环境变量配置

### 后端环境变量 (.env)

```env
# 服务器配置
PORT=5000
NODE_ENV=production

# 数据库配置
MONGODB_URI=mongodb://localhost:27017/nanyin_platform
# 如果使用Docker Compose:
# MONGODB_URI=mongodb://admin:password123@mongodb:27017/nanyin_platform?authSource=admin

# JWT配置（重要：生产环境必须修改！）
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# 文件上传配置
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=104857600

# 前端地址（用于CORS）
FRONTEND_URL=https://your-domain.com

# 邮件配置（可选）
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-email@example.com
SMTP_PASS=your-password
```

### 前端环境变量 (.env)

```env
# API地址
VITE_API_URL=https://your-domain.com/api

# 其他配置
VITE_APP_NAME=南音平台
VITE_MAX_UPLOAD_SIZE=104857600
```

## 数据备份与恢复

### 自动备份脚本

```bash
#!/bin/bash
# backup.sh

BACKUP_DIR="/backup/nanyin-platform"
DATE=$(date +%Y%m%d_%H%M%S)

# 创建备份目录
mkdir -p $BACKUP_DIR

# 备份MongoDB
docker exec nanyin-mongodb mongodump --out /data/backup/$DATE

# 备份上传文件
tar -czf $BACKUP_DIR/uploads_$DATE.tar.gz /opt/nanyin-platform/backend/uploads

# 删除7天前的备份
find $BACKUP_DIR -type f -mtime +7 -delete

echo "备份完成: $DATE"
```

### 设置定时任务

```bash
# 编辑crontab
crontab -e

# 每天凌晨2点备份
0 2 * * * /opt/nanyin-platform/backup.sh >> /var/log/nanyin-backup.log 2>&1
```

## 监控与日志

### 查看日志

```bash
# Docker方式
docker-compose logs -f backend
docker-compose logs -f mongodb

# 手动方式
pm2 logs nanyin-backend
tail -f /var/log/nginx/access.log
```

### 性能监控

```bash
# 查看容器资源使用
docker stats

# 查看MongoDB性能
docker exec nanyin-mongodb mongostat
```

## 故障排查

### 常见问题

1. **端口被占用**
   ```bash
   # 查看端口占用
   netstat -tulpn | grep :5000
   # 或
   lsof -i :5000
   
   # 停止占用进程
   kill -9 <PID>
   ```

2. **MongoDB连接失败**
   ```bash
   # 检查MongoDB状态
   docker ps | grep mongodb
   
   # 查看MongoDB日志
   docker logs nanyin-mongodb
   
   # 重启MongoDB
   docker restart nanyin-mongodb
   ```

3. **前端无法访问API**
   - 检查CORS配置
   - 检查Nginx代理配置
   - 检查防火墙设置

4. **文件上传失败**
   - 检查磁盘空间
   - 检查文件大小限制
   - 检查上传目录权限

## 更新部署

```bash
# 1. 拉取最新代码
git pull origin main

# 2. 重新构建
docker-compose down
docker-compose up -d --build

# 3. 清理旧镜像
docker image prune -f
```

## 安全建议

1. **修改默认密码**
   - MongoDB管理员密码
   - JWT密钥

2. **配置防火墙**
   ```bash
   sudo ufw allow 22/tcp
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw enable
   ```

3. **定期更新**
   - 系统安全更新
   - Docker镜像更新
   - Node.js依赖更新

4. **启用HTTPS**
   - 使用Let's Encrypt免费证书
   - 配置HSTS
   - 启用HTTP/2

## 技术支持

如有问题，请查看：
- 后端日志: `docker-compose logs backend`
- MongoDB日志: `docker-compose logs mongodb`
- 系统日志: `/var/log/syslog`

## 许可证

MIT License
