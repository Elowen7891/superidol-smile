# superidol的笑容 💧

一个**纯本地、无账号、无后端**的饮水打卡 Web 单页应用。把「记录喝水」做到 1 秒完成，用「目标进度环 + 连续打卡天数」给持续喝水正反馈。

> 产品名源自一句话定位：像 superidol 的笑容一样，温柔地提醒你照顾好自己。

## 功能

- 🔴 **记录喝水**：+250/+500/+750 快捷杯量 + 自定义水量（1–5000ml）+ 撤销最近一笔
- 🔴 **每日目标 + 进度环**：可设目标（500–10000ml），环形进度可视化，达标暖黄庆祝动效
- 🔴 **历史日历 + 连续天数**：月历热力图（达标/部分/无记录/未来分色）+ streak 连续打卡
- 🔴 **喝水提醒**：开关 + 多时间点（≤10），到点浏览器通知

## 技术栈

原生 HTML + CSS + JS（无框架），数据存 `localStorage`，测试用 Playwright。**无构建步骤、无后端、无环境变量**。

```
index.html          单页入口（三 Tab）
css/style.css       CSS 变量即设计 token
js/store.js         数据层（唯一访问 localStorage）
js/ui.js           渲染层（三 Tab + 四态）
js/app.js          控制器（事件 + 达标庆祝 + 提醒轮询）
tests/              Playwright e2e（23 用例，覆盖四态）
docs/               PRD / DESIGN / ARCHITECTURE
```

## 怎么跑

**本地使用**（推荐，最简单）：

双击 `index.html` 用浏览器打开即可。

或本地起静态服务器：

```bash
npm i -D http-server
npm run serve          # 访问 http://localhost:8080
```

**跑测试**：

```bash
npm install
npm test               # Playwright 23 个用例
```

## 怎么部署（线上）

纯静态，无构建命令，直接托管：

| 平台 | 配置 |
|------|------|
| **Vercel** | Import Git Repo → Build command 留空 → Output 留空（默认根目录） |
| **Netlify** | Import Git Repo → Build command 留空 → Publish directory 填 `.` |

> 无环境变量需要配置。

## 数据与隐私

- 数据仅存本地 `localStorage`（键 `superidol-smile:data`），**不上传任何服务器**
- 换浏览器/清缓存会丢数据（未来可加「数据导出」）
- 设置里可「清除全部数据」

## 目录结构

```
饮水打卡/
├── index.html
├── css/style.css
├── js/{store,ui,app}.js
├── tests/*.spec.js
├── docs/{PRD,DESIGN,ARCHITECTURE}.md
├── playwright.config.js
├── package.json
├── TODO.md
└── STATE.md
```
