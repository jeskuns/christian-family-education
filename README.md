# 林前基督教家庭教育 · 资源图书馆

一个以圣经视角为本的**家庭教育资料库**静态网站，汇集本目录下的书籍、课程与讲座资源，支持分类筛选与关键词搜索，并直接链接到本地文件。

线上地址：**https://christian-family-education.pages.dev**

## 资源概览
- **书籍（books/）**：41 本，按四类整理 —— 儿童教育 🌱、青少年教育 🔥、父母角色 🤝、信仰与恩典 ✝️
- **课程（courses/）**：3 套（亲子教育·儿童篇 / 青少年篇 / 青春的契机），含带领者手册
- **讲座（lectures/）**：1 场（AI时代下的家庭教育.mp4）

> ⚠️ **线上版与本地版的差异**：Cloudflare Pages 单文件上限 20MB，因此 `AI时代下的家庭教育.mp4`（154MB）及 13 个超 20MB 的大 PDF **未部署到线上**（本地仍完整）。线上可正常浏览其余书籍、课程与页面。

## 目录结构
```
Christian-Family-Education/
├─ index.html              网站首页（导航 / Hero / 书库 / 课程 / 讲座）
├─ assets/
│  ├─ css/style.css        样式
│  └─ js/
│     ├─ data.js           资源数据（书籍/课程/讲座清单）
│     └─ app.js            渲染、分类筛选与搜索逻辑
├─ books/                  书籍 PDF / EPUB / MOBI（按编号 001…042）
├─ courses/                课程讲义 PDF / DOCX
└─ lectures/               讲座视频 MP4
```

## 使用方法
- **直接打开**：双击 `index.html` 即可在浏览器查看（书籍/课程为相对链接，可正常打开本地文件）。
- **本地服务器（推荐，视频更稳）**：
  ```bash
  cd Christian-Family-Education
  python -m http.server 8000
  # 浏览器访问 http://localhost:8000
  ```

## 如何增删资源
编辑 `assets/js/data.js`：
- 新增书籍：在 `BOOKS` 数组追加一项（`file` 填相对于网站根的真实文件名，中文/空格无需手动编码，`app.js` 会自动 `encodeURI`）。
- 调整分类：修改 `CATEGORIES` 与每本书的 `category` 字段。
- 课程/讲座：分别在 `COURSES` / `LECTURES` 中维护。

> 所有资源版权归原作者与出版方所有，本网站仅作本地整理与索引之用。

## 部署

托管于 **Cloudflare Pages**，推送 `main` 即自动部署（GitHub Actions → wrangler）。

- 线上地址：<https://christian-family-education.pages.dev>
- Pages 项目名：`christian-family-education`，部署目录：仓库根目录（原名 `family-education` / `jeskuns-family-education` 已弃用）
- 仓库 Secrets：`CLOUDFLARE_EMAIL` / `CLOUDFLARE_API_KEY` / `CLOUDFLARE_ACCOUNT_ID`
