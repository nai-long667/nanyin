# 南音平台部署指南

## 项目检查结果

✅ **后端功能完整**
- 所有后端文件已创建
- 所有路由已正确注册
- 所有依赖已配置
- 验证码功能已实现

## 部署步骤

### 步骤1：准备服务器

#### 推荐服务器配置
- **云平台**: 阿里云、腾讯云、AWS、GCP
- **配置**: 2核4G CPU，5Mbps带宽，40GB磁盘
- **系统**: Ubuntu 22.04 LTS

#### 安全组配置
开放以下端口：
- 22 (SSH)
- 80 (HTTP)
- 443 (HTTPS)
- 5000 (API)

### 步骤2：安装Docker和Docker Compose

```bash
# 连接到服务器
ssh root@your-server-ip

# 更新系统
apt update && apt upgrade -y

# 安装Docker
curl -fsSL https://get.docker.com | sh

# 启动Docker服务
systemctl start docker
systemctl enable docker

# 安装Docker Compose
curl -L "https://github.com/docker/compose/releases/download/v2.23.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# 验证安装
docker --version
docker-compose --version
```

### 步骤3：上传项目代码

```bash
# 方法1：使用SCP上传（推荐）
scp -r nanyin-platform root@your-server-ip:/opt/

# 方法2：使用Git克隆（如果代码在Git仓库）
cd /opt
git clone https://your-git-repo/nanyin-platform.git
```

### 步骤4：配置环境变量

```bash
# 进入项目目录
cd /opt/nanyin-platform/backend

# 复制环境变量文件
cp .env.example .env

# 编辑环境变量
nano .env

# 修改以下配置：
# JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
# MONGODB_URI=mongodb://admin:password123@mongodb:27017/nanyin_platform?authSource=admin
# 其他配置保持默认
```

### 步骤5：启动服务

```bash
# 回到项目根目录
cd /opt/nanyin-platform

# 构建并启动服务
docker-compose up -d --build

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f

# 等待30秒，确保服务启动完成
```

### 步骤6：测试服务

#### 测试后端API
```bash
# 测试健康检查
curl http://localhost:5000/api/health

# 测试验证码发送（替换为真实手机号）
curl -X POST http://localhost:5000/api/verification/send \
  -H "Content-Type: application/json" \
  -d '{"phone": "13800138000", "type": "register"}'

# 查看后端日志，应该能看到验证码
```

#### 测试前端
打开浏览器访问：
- **前端**: http://your-server-ip
- **后端API**: http://your-server-ip:5000/api

### 步骤7：配置域名和HTTPS

#### 1. 配置域名
在DNS服务商添加A记录，指向服务器IP。

#### 2. 配置HTTPS
```bash
# 安装Certbot
apt install certbot python3-certbot-nginx -y

# 获取证书
certbot --nginx -d your-domain.com

# 自动续期
certbot renew --dry-run
```

#### 3. 修改Nginx配置
编辑 `/etc/nginx/sites-available/your-domain.com`：

```nginx
server {
    listen 443 ssl;
    server_name your-domain.com;
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers off;

    location / {
        proxy_pass http://localhost:80;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}

server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$host$request_uri;
}
```

### 步骤8：生产环境优化

#### 1. 配置MongoDB
```bash
# 进入MongoDB容器
docker exec -it nanyin-mongodb mongosh

# 创建管理员用户
use admin
db.createUser({
  user: "admin",
  pwd: "your-secure-password",
  roles: [{ role: "root", db: "admin" }]
});

# 退出
quit()
```

#### 2. 配置防火墙
```bash
# 安装UFW
apt install ufw -y

# 配置规则
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 5000/tcp

# 启用防火墙
ufw enable

# 查看状态
ufw status
```

#### 3. 配置监控
```bash
# 安装htop
apt install htop -y

# 查看资源使用
htop

# 查看容器资源使用
docker stats
```

## 验证码功能使用说明

### 开发环境
- 验证码会在后端控制台打印
- 可以直接在控制台查看验证码
- 示例：`验证码: 123456`

### 生产环境
需要集成真实的短信服务：

1. **阿里云短信**
   - 注册阿里云账号
   - 申请短信签名和模板
   - 修改 `backend/routes/verification.js` 第53-60行

2. **腾讯云短信**
   - 注册腾讯云账号
   - 申请短信签名和模板
   - 修改 `backend/routes/verification.js` 第53-60行

3. **其他短信服务**
   - Twilio（国际）
   - 其他国内短信服务

## 常见问题排查

### 1. 服务启动失败
```bash
# 查看日志
docker-compose logs -f backend

# 检查端口占用
netstat -tulpn | grep :5000

# 检查MongoDB连接
docker logs nanyin-mongodb
```

### 2. 验证码发送失败
- 检查手机号格式
- 检查后端日志
- 检查网络连接
- 检查短信服务配置

### 3. 前端无法访问API
- 检查CORS配置
- 检查Nginx代理配置
- 检查防火墙设置
- 检查API地址是否正确

### 4. 文件上传失败
- 检查磁盘空间
- 检查文件大小限制
- 检查上传目录权限
- 检查文件类型是否支持

## 备份与恢复

### 自动备份
```bash
# 创建备份脚本
cat > /opt/nanyin-platform/backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/backup/nanyin-platform"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR
# 备份MongoDB
docker exec nanyin-mongodb mongodump --out /data/backup/$DATE
# 备份上传文件
tar -czf $BACKUP_DIR/uploads_$DATE.tar.gz /opt/nanyin-platform/backend/uploads
# 删除7天前的备份
find $BACKUP_DIR -type f -mtime +7 -delete
echo "备份完成: $DATE"
EOF

# 使脚本可执行
chmod +x /opt/nanyin-platform/backup.sh

# 设置定时任务
crontab -e
# 添加以下行（每天凌晨2点备份）
# 0 2 * * * /opt/nanyin-platform/backup.sh >> /var/log/nanyin-backup.log 2>&1
```

### 恢复数据
```bash
# 停止服务
docker-compose down

# 恢复数据库
docker exec nanyin-mongodb mongorestore /data/backup/20260326_000000

# 恢复上传文件
tar -xzf /backup/nanyin-platform/uploads_20260326_000000.tar.gz -C /opt/nanyin-platform/backend/

# 启动服务
docker-compose up -d
```

## 技术支持

### 联系方式
- **Email**: support@nanyin.com
- **后端日志**: `docker-compose logs -f backend`
- **MongoDB日志**: `docker-compose logs -f mongodb`
- **Nginx日志**: `/var/log/nginx/access.log`

### 常见错误代码
- **400**: 请求参数错误
- **401**: 未授权
- **403**: 权限不足
- **404**: 接口不存在
- **500**: 服务器内部错误
- **502**: 网关错误
- **503**: 服务不可用

## 部署完成

🎉 部署成功！您的南音平台现在可以访问了：
- **前端**: https://your-domain.com
- **后端API**: https://your-domain.com/api
- **管理员账号**: admin@nanyin.com (密码: 123456)
- **演示账号**: demo@nanyin.com (密码: 123456)

## 后续维护

1. **定期更新**
   - 系统安全更新
   - Docker镜像更新
   - Node.js依赖更新

2. **监控系统**
   - 服务器资源使用
   - API响应时间
   - 数据库性能

3. **备份策略**
   - 定期备份数据库
   - 定期备份上传文件
   - 定期测试恢复流程

4. **安全加固**
   - 定期更换JWT密钥
   - 定期更新密码
   - 监控异常访问

---

**南音平台部署指南 - 完成**
