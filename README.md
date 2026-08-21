# MockAI - AI 智能面试备战助手

<div align="center">

![MockAI](https://img.shields.io/badge/MockAI-面试备战-FF99CC?style=for-the-badge&labelColor=f8f9ff)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)

**🚀 AI 驱动的面试备战助手 | 深度解析岗位要求 | 精准补足 | 定制化模拟面试**

[在线访问](https://traes7131vdn.vercel.app/) · [快速开始](#快速开始) · [功能特点](#功能特点) · [部署指南](#部署到-vercel)

</div>

---

## 📖 简介

MockAI 是一款基于 AI 的智能面试备战工具。它能够深度分析你的简历与目标岗位的匹配度，提供针对性的面试问题和 STAR 回答策略，帮助你更有信心地面对面试挑战。

## ✨ 功能特点

### 🔍 智能分析
- **公司背景调研**：深度解析目标公司的业务、现状、发展前景和企业文化
- **简历匹配评估**：基于岗位要求评估你的简历匹配度，量化匹配分数
- **差距分析**：精准识别简历与岗位要求的差距，提供具体提升建议

### 📝 面试准备
- **定制化面试题**：根据简历和岗位生成 10 道针对性面试问题
- **STAR 回答模板**：为每个问题提供详细的 STAR 格式回答建议
- **自我介绍稿**：基于简历和岗位要求生成三段式自我介绍

### 💾 历史记录
- **本地存储**：所有分析记录保存在浏览器本地
- **快速回溯**：随时查看和复用历史分析结果
- **一键新建**：轻松开启新的分析任务

## 🛠️ 技术栈

| 技术 | 用途 |
|------|------|
| **React 19** | UI 框架 |
| **TypeScript** | 类型安全 |
| **Tailwind CSS 4** | 样式设计 |
| **Vite 6** | 构建工具 |
| **Motion** | 动画效果 |
| **Gotoken / MiniMax** | 智能分析引擎 |
| **Vercel** | 部署平台 |

## 🚀 快速开始

### 环境要求

- Node.js 18+
- npm 或 yarn

### 安装依赖

```bash
cd MockAI
npm install
```

### 配置环境变量

创建 `.env` 文件，参考 `.env.example`：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入你的配置：

```env
GOTOKEN_API_KEY=sk-your-api-key
GOTOKEN_BASE_URL=https://api.gotoken.top
GOTOKEN_MODEL=MiniMax-M2.7-highspeed
```

API Key 只由服务端读取，不会打包进浏览器。

### 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000)

### 构建生产版本

```bash
npm run build
npm run preview
```

## 📦 项目结构

```
MockAI/
├── src/
│   ├── App.tsx              # 主应用组件
│   ├── main.tsx            # React 入口
│   ├── index.css            # 全局样式 (Tailwind)
│   ├── components/
│   │   ├── ResumeUpload.tsx     # 简历上传组件
│   │   └── ResultsDisplay.tsx   # 分析结果展示
│   └── services/
│       └── geminiService.ts     # 前端 API 客户端
├── api/
│   └── analyze.ts               # Vercel 服务端分析接口
├── lib/
│   └── interview-analysis.ts    # Prompt、校验与 Gotoken 调用
├── public/
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
├── vercel.json              # Vercel 部署配置
└── README.md
```

## 🔧 部署到 Vercel

### 方式一：Vercel CLI

```bash
# 安装 Vercel CLI
npm i -g vercel

# 登录
vercel login

# 部署
vercel

# 生产环境部署
vercel --prod
```

### 方式二：GitHub 集成

1. 将项目推送到 GitHub 仓库
2. 访问 [vercel.com](https://vercel.com)
3. 点击 "New Project"
4. 导入你的 GitHub 仓库
5. 配置环境变量：
   - `GOTOKEN_API_KEY`: 你的 Gotoken API Key
   - `GOTOKEN_BASE_URL`: `https://api.gotoken.top`
   - `GOTOKEN_MODEL`: `MiniMax-M2.7-highspeed`
6. 点击 "Deploy"

### 方式三：直接上传

1. 运行 `npm run build`
2. 将 `dist` 文件夹拖拽到 Vercel 部署页面

## 🔐 环境变量说明

| 变量名 | 必填 | 说明 |
|--------|------|------|
| `GOTOKEN_API_KEY` | ✅ | Gotoken API 密钥（仅服务端） |
| `GOTOKEN_BASE_URL` | ❌ | 默认 `https://api.gotoken.top` |
| `GOTOKEN_MODEL` | ❌ | 默认 `MiniMax-M2.7-highspeed` |

## 🎨 界面预览

### 输入页面
- 输入公司名称和岗位名称
- 粘贴岗位描述和要求
- 上传或粘贴简历内容
- 一键发起智能分析

### 分析结果页
- **公司分析**：业务介绍、行业地位、发展前景、企业文化
- **匹配评估**：匹配分数、匹配点、待提升项及知识点建议
- **面试题库**：10 道定制化面试问题 + STAR 回答建议
- **自我介绍**：三段式自我介绍稿

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 📄 许可证

本项目基于 MIT 许可证开源。

## 🙏 致谢

- Gotoken / MiniMax - 面试分析模型服务
- [Tailwind CSS](https://tailwindcss.com/) - 美观的样式
- [Lucide](https://lucide.dev/) - 精致的图标
- [Motion](https://motion.dev/) - 流畅的动画

---

<div align="center">

Made with ❤️

</div>
