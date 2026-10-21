# GitHub 上传说明

此文件夹是从项目源码整理出的 GitHub 发布副本。它不包含 `node_modules`、`dist`、用户上传内容或真实环境变量，因此可以安全地作为一个新的仓库根目录上传。

## 上传前检查

1. 在 GitHub 创建一个空仓库；创建时不要勾选 README、`.gitignore` 或许可证，以免首次推送产生冲突。
2. 复制 `.env.example` 为 `.env`，并按需填写前端配置；复制 `backend/.env.example` 为 `backend/.env`，填写后端配置。不要提交这两个 `.env` 文件。
3. 如 `.env.production` 中包含真实值，请在上传前替换为占位符或从仓库中移除它。

## 网页上传

打开新仓库的 **Add file → Upload files**，将本文件夹内的所有内容拖入上传区域，确认不包含本地 `.env` 文件后提交。

## Git 命令上传

在本文件夹中执行以下命令，并将 `YOUR_GITHUB_NAME` 和 `YOUR_REPOSITORY` 替换为实际值：

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_NAME/YOUR_REPOSITORY.git
git push -u origin main
```

## 本地运行

```bash
npm install
npm run dev
```

后端如需单独运行：

```bash
cd backend
npm install
npm run dev
```
