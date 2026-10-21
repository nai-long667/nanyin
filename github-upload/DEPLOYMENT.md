# 部署指南

## 环境要求

- Node.js 20+
- pnpm 8+
- Docker & Docker Compose（可选）
- Supabase 账号

## 环境变量配置

复制 `.env.example` 为 `.env` 并填写以下配置：

```bash
# Supabase 配置
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# API 代理地址（生产环境）
VITE_API_PROXY_URL=/api/proxy
```

## 本地开发

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm run dev
```

## 构建生产版本

```bash
# 构建
pnpm run build

# 预览生产版本
pnpm run preview
```

## Docker 部署

### 使用 Docker Compose

```bash
# 启动生产环境
docker-compose up -d

# 停止
docker-compose down

# 重新构建
docker-compose up -d --build
```

### 开发环境

```bash
# 使用开发配置
docker-compose -f docker-compose.dev.yml up -d
```

## CI/CD 部署

### GitHub Actions

项目已配置 GitHub Actions 工作流：

1. **CI 工作流** (`.github/workflows/ci.yml`)
   - 在 PR 和推送时运行
   - 执行代码检查和构建

2. **部署工作流** (`.github/workflows/deploy.yml`)
   - 推送到 main 分支时触发
   - 支持部署到 Vercel 或 GitHub Pages

3. **Docker 构建** (`.github/workflows/docker-build.yml`)
   - 构建并推送 Docker 镜像到 GitHub Container Registry

### 配置 Secrets

在 GitHub 仓库设置中添加以下 Secrets：

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_API_PROXY_URL`
- `DEEPSEEK_API_KEY`（用于 API 代理）
- `VERCEL_TOKEN`（可选，用于 Vercel 部署）
- `VERCEL_ORG_ID`（可选）
- `VERCEL_PROJECT_ID`（可选）

## Vercel 部署

### 一键部署

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

### 手动部署

```bash
# 安装 Vercel CLI
npm i -g vercel

# 登录
vercel login

# 部署
vercel --prod
```

## 手动服务器部署

### 使用 Nginx

1. 构建项目
```bash
pnpm run build
```

2. 复制构建产物到服务器
```bash
scp -r dist/* user@server:/var/www/nanyin-platform/
```

3. 配置 Nginx
复制 `nginx.conf` 到 `/etc/nginx/conf.d/nanyin-platform.conf`

4. 重启 Nginx
```bash
sudo nginx -t
sudo systemctl restart nginx
```

## 数据库设置

### Supabase 表结构

根据 `BACKEND_ARCHITECTURE.md` 中的定义创建以下表：

1. `users` - 用户基础信息
2. `user_profiles` - 用户配置文件
3. `user_activities` - 用户活动记录
4. `user_achievements` - 用户成就
5. `user_learning_plans` - 学习计划
6. `user_collections` - 用户收藏
7. `nanyin_songs` - 南音曲目
8. `nanyin_scores` - 南音乐谱
9. `knowledge_nodes` - 知识节点
10. `knowledge_edges` - 知识关系

### Row Level Security (RLS)

确保为所有表启用 RLS 并配置适当的访问策略。

## 监控与维护

### 日志查看

```bash
# Docker 日志
docker-compose logs -f

# Nginx 日志
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### 性能优化

1. 启用 Gzip 压缩（已配置）
2. 配置 CDN 加速静态资源
3. 使用浏览器缓存（已配置）
4. 图片懒加载

### 备份策略

1. 定期备份 Supabase 数据库
2. 备份用户上传的文件
3. 版本控制和回滚计划

## 故障排查

### 常见问题

1. **构建失败**
   - 检查 Node.js 版本
   - 删除 node_modules 重新安装

2. **API 请求失败**
   - 检查环境变量配置
   - 确认 API 代理服务运行正常

3. **静态资源 404**
   - 检查 Nginx 配置
   - 确认构建产物路径正确

### 联系支持

如有问题，请提交 Issue 或联系技术支持。
