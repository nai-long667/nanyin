# 前端构建阶段
FROM node:18-alpine AS frontend-builder

WORKDIR /app/frontend

# 复制前端依赖文件
COPY package*.json ./
RUN npm ci

# 复制前端源代码
COPY . .

# 构建前端
RUN npm run build

# 后端阶段
FROM node:18-alpine AS backend

WORKDIR /app/backend

# 安装必要的系统依赖
RUN apk add --no-cache ffmpeg

# 复制后端依赖文件
COPY backend/package*.json ./
RUN npm ci --only=production

# 复制后端源代码
COPY backend/ .

# 创建上传目录
RUN mkdir -p uploads

# 暴露端口
EXPOSE 5000

# 启动后端服务
CMD ["node", "server.js"]

# 生产环境完整部署（使用Nginx）
FROM nginx:alpine AS production

# 安装Node.js用于后端
RUN apk add --no-cache nodejs npm ffmpeg

# 配置Nginx
COPY nginx.conf /etc/nginx/nginx.conf

# 复制前端构建文件
COPY --from=frontend-builder /app/dist /usr/share/nginx/html

# 设置后端工作目录
WORKDIR /app/backend

# 复制后端
COPY --from=backend /app/backend .

# 安装PM2
RUN npm install -g pm2

# 暴露端口
EXPOSE 80 5000

# 启动脚本
COPY start.sh /start.sh
RUN chmod +x /start.sh

CMD ["/start.sh"]
