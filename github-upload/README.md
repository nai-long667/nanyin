# 泉州南音智能化传承平台

致力于南音文化的保护、传承与传播，包含南音曲库、工乂谱展示、知识图谱、AI 南音导师等功能。

## 功能特色

- **南音曲库**：收录南音经典曲目，支持播放、收藏、学习
- **工乂谱展示**：传统工乂谱的数字化展示，支持乐谱编辑和查看
- **知识图谱**：三维知识图谱展示南音文化知识体系
- **AI 南音导师**：基于大语言模型的智能问答系统，提供南音学习指导
- **研究员认证**：研究员申请与审核流程，支持角色权限管理
- **个人中心**：用户信息管理、学习进度统计

## 技术栈

- **前端框架**：React 19 + TypeScript
- **构建工具**：Vite 8
- **状态管理**：Zustand
- **样式方案**：Tailwind CSS 4
- **3D 渲染**：Three.js + react-force-graph-3d
- **动画效果**：Framer Motion
- **图标库**：Lucide React
- **音频处理**：Howler.js

## 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9

### 安装依赖

```bash
npm install
```

### 配置环境变量

复制 `.env.example` 为 `.env` 并填写相关配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_DEEPSEEK_API_KEY=your-deepseek-api-key
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173 查看应用。

### 构建生产版本

```bash
npm run build
```

构建产物在 `dist` 目录中。

### 预览生产版本

```bash
npm run preview
```

## 项目结构

```
├── src/
│   ├── components/     # React 组件
│   ├── pages/          # 页面组件
│   ├── stores/         # Zustand 状态管理
│   ├── lib/            # 工具函数和服务
│   ├── services/       # API 服务
│   ├── data/           # 模拟数据
│   ├── types/          # TypeScript 类型定义
│   ├── hooks/          # 自定义 Hooks
│   └── styles/         # 样式文件
├── public/             # 静态资源
├── backend/            # 后端服务（可选）
├── supabase/           # Supabase 迁移文件
└── .github/            # GitHub Actions 配置
```

## 部署

### 腾讯云 COS 部署

1. 构建生产版本：`npm run build`
2. 将 `dist` 目录内容上传到 COS 存储桶
3. 配置静态网站托管：
   - 默认首页：`index.html`
   - 默认 404 页面：`index.html`

### Vercel 部署

直接连接 GitHub 仓库，Vercel 会自动构建部署。

## 权限说明

- **游客**：可浏览公开内容，不能管理曲库和工乂谱
- **研究员**：可管理南音曲库和工乂谱展示（无删除权限）
- **管理员**：可管理所有内容，包括删除和审核研究员申请

## 默认账号

管理员账号（密码均为 `123456`）：
- admin@nanyin.com
- admin1@nanyin.com
- admin2@nanyin.com

## 许可证

MIT License
