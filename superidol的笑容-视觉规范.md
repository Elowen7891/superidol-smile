---
title: superidol的笑容 视觉规范
created: 2026-12-14
type: 项目
category: 视觉规范
tags:
  - 视觉设计
  - UI规范
  - mobile
project: superidol的笑容（饮水打卡）
scope: 移动端优先单页全站（首页 / 日历 / 提醒 三个 Tab）

# ── DESIGN.md 设计 token（机器可读，供开发直接引用）──
source: 全新提炼（本 skill 主动推荐，无外部原图来源）
designer: Claudian（视觉设计 skill 提炼）
version: alpha
description: 清新水滴风——水蓝主色 + 大圆角 + 圆润卡片，轻松活泼、亲切友好，契合「喝水」语义与「superidol的笑容」年轻化调性。
project: superidol的笑容
scope: 移动端优先 Web 单页全站

colors:
  primary: "#2E9BFF"
  secondary: "#7AC4FF"
  negative: "#FF6B6B"
  canvas: "#F2F9FF"
  surface: "#FFFFFF"
  ink: "#1B2733"
  muted: "#7A8CA0"
  accent: "#FFC53D"
  border: "#E4EFF8"
  track: "#E8F1FA"

typography:
  family: "PingFang SC / Microsoft YaHei / system-ui 无衬线"
  display: { size: "32px", weight: 700, note: "进度环大数字 / 已喝量" }
  heading: { size: "20px", weight: 600, note: "页面标题 / 卡片标题" }
  body: { size: "15px", weight: 400, note: "正文 / 按钮" }
  label: { size: "12px", weight: 500, note: "标签 / 辅助说明 / 日期" }

rounded: { xs: "8px", sm: "14px", md: "20px", lg: "28px", pill: "9999px" }
spacing: { xs: "4px", sm: "8px", md: "12px", lg: "16px", xl: "24px", xxl: "32px" }
---

# superidol的笑容 视觉规范

> **本项目差异化调整**：全新提炼风格，无库内继承。水蓝 `{colors.primary}` 取自「水」的语义联想，暖黄 `{colors.accent}` 取自「笑容」的温暖感，两者是本项目区别于库内三个 dashboard 风格的核心辨识点。所有色值均标注为 `推断`（按设计描述推导，未逐像素对照原图）。

## 1. Overview 整体气质

**清新、圆润、亲和、活泼、轻量**。整体是「水蓝主色 + 极浅蓝白画布 + 大圆角白卡」的单页应用——大量留白、胶囊化元素、数字大而醒目，传达「轻松记录、温柔陪伴」的产品气质，像一瓶清透的水，不给人负担。

**一眼识别特征（Key Characteristics）**
- 水蓝 `{colors.primary}` 只用于**进度环 + 主按钮 + 激活态**，是全局唯一主色，语义清晰不混用。
- 大圆角 `{rounded.md}`–`{rounded.lg}`（20–28px）+ 胶囊按钮，几乎没有直角，营造圆润亲和感。
- 暖黄 `{colors.accent}` 只用于**达标庆祝 / 连续打卡荣誉**，与水蓝互补，是「笑容」的温暖点缀。

## 2. Colors 色彩

### 语义色

| 色值 | 角色 | 来源 |
|------|------|------|
| `{colors.primary}` `#2E9BFF` | 主色（进度环 / 主按钮 / 激活 Tab） | 推断 |
| `{colors.secondary}` `#7AC4FF` | 次级（浅水蓝，hover / 渐变浅端 / 次级图标） | 推断 |
| `{colors.negative}` `#FF6B6B` | 负向（撤销 / 删除 / 警示） | 推断 |
| `{colors.canvas}` `#F2F9FF` | 画布底色（极浅蓝白） | 推断 |
| `{colors.surface}` `#FFFFFF` | 卡片 / 浮层底色 | 推断 |
| `{colors.ink}` `#1B2733` | 正文文字（深蓝灰） | 推断 |
| `{colors.muted}` `#7A8CA0` | 次要文字 / 中性灰蓝 | 推断 |
| `{colors.accent}` `#FFC53D` | 点缀（达标庆祝 / streak 火焰 / 荣誉徽章） | 推断 |
| `{colors.border}` `#E4EFF8` | 边框（卡片描边 / 分割线） | 推断 |
| `{colors.track}` `#E8F1FA` | 进度环轨道（未填充部分） | 推断 |

### 色板（本项目定稿）

| 色值 | 角色 |
|------|------|
| `#2E9BFF` | primary 水蓝主色 |
| `#7AC4FF` | secondary 浅水蓝 |
| `#FF6B6B` | negative 珊瑚红 |
| `#F2F9FF` | canvas 浅蓝白底 |
| `#FFFFFF` | surface 卡片白 |
| `#1B2733` | ink 深蓝灰文字 |
| `#7A8CA0` | muted 蓝灰次要文字 |
| `#FFC53D` | accent 暖黄点缀 |
| `#E4EFF8` | border 边框 |
| `#E8F1FA` | track 进度环轨道 |

> 落地时色值一律引用 token（`{colors.primary}` 等），组件内不硬编码。

## 3. Typography 字体

### 字体家族

无衬线 **PingFang SC / Microsoft YaHei / system-ui**（随系统回退），保证中文显示圆润清晰。数字（已喝量）用同族加粗，不单独引入等宽字体。

### 层级表

| Token | 字号 | 字重 | 行高 | 用途 | 来源 |
|-------|------|------|------|------|------|
| `{typography.display}` | 32px | 700 | 1.2 | 进度环大数字（已喝量/目标） | 推断 |
| `{typography.heading}` | 20px | 600 | 1.3 | 页面标题 / 卡片标题 | 推断 |
| `{typography.body}` | 15px | 400 | 1.5 | 正文 / 按钮 | 推断 |
| `{typography.label}` | 12px | 500 | 1.4 | 标签 / 辅助 / 日期 | 推断 |

### 字体原则

- 进度环里的**大数字是第一视觉锚点**，加粗放大（`{typography.display}`），让用户一眼读到「已喝 / 目标」。
- 按钮文字用 `{typography.body}`（15px），比正文稍大、更易点击。
- 辅助说明（剩余量、连续天数、日期）用 `{typography.label}`，弱化但不消失。

## 4. Layout 布局

### 间距系统

- 基准：`8px`（推断），token：`{spacing.xs}` → `{spacing.xxl}`
- 页面左右安全边距：`{spacing.xl}`（24px）
- 卡片内边距：`{spacing.lg}`–`{spacing.xl}`（16–24px）

### 栅格与结构

- **单列纵向流**（移动端优先）：顶栏 → 进度环卡片 → 快捷按钮区 → 底部 Tab，自上而下。
- 桌面端：内容整体居中，最大宽 `480px`，保持移动端单列节奏（像手机壳），避免大屏拉伸。
- 三个 Tab（今天 / 日历 / 提醒）共用一个主容器，切换时只换主内容区，顶栏与底部 Tab 常驻。

## 5. Elevation & Depth 层次与投影

| 层级 | 处理 | 用途 |
|------|------|------|
| 0 | 无阴影 | 画布 / 默认表面 |
| 1 | 轻阴影 `0 4px 16px rgba(46,155,255,0.08)`（推断） | 进度环主卡片 |
| 2 | 轻阴影 `0 2px 8px rgba(27,39,51,0.10)`（推断） | 底部 Tab 悬浮 / 浮层 |

> 水滴风原则：**少阴影、软阴影**。阴影带一点点主色蓝（`rgba(46,155,255,…)`）更「水润」，但强度克制，不喧宾夺主。

## 6. Shapes 形状

| Token | 圆角 | 用途 | 来源 |
|-------|------|------|------|
| `{rounded.xs}` | 8px | 输入框 / 小控件 | 推断 |
| `{rounded.sm}` | 14px | 快捷杯量按钮 / 次级按钮 | 推断 |
| `{rounded.md}` | 20px | 进度环卡片 / 日历卡片 | 推断 |
| `{rounded.lg}` | 28px | 大容器 / 弹窗 | 推断 |
| `{rounded.pill}` | 9999px | 胶囊（streak 徽章 / 提醒时间 pill / 底部 Tab 激活项） | 推断 |

## 7. Components 组件

### 进度环（核心视觉锚点）

- 结构：环形进度条 + 中心「已喝 / 目标 ml」+ 下方剩余量提示。
- 环：轨道 `{colors.track}` 宽 14px，填充 `{colors.primary}`，达标后填充 `{colors.accent}`（暖黄，庆祝感）。
- 中心数字用 `{typography.display}`，达标时数字与环同时变 `{colors.accent}`。
- 圆角环帽（round linecap），收尾圆润。

### 快捷杯量按钮

- 结构：`+250ml / +500ml / +750ml` 三枚等宽胶囊并排。
- 底 `{colors.primary}`、白字 `{typography.body}`、圆角 `{rounded.sm}`；按下时填充转 `{colors.secondary}`（浅水蓝）作反馈。
- 自定义输入：白底 `{colors.surface}` + `{colors.border}` 描边 + 圆角 `{rounded.sm}`，占位文案用 `{colors.muted}`。

### 底部 Tab 导航

- 结构：`[今天] [日历] [提醒]` 三枚胶囊。
- 激活项：`{colors.primary}` 底 + 白字；未激活：`{colors.muted}` 文字 + 透明底。
- 悬浮于底部，带软阴影（层级 2）。

### 日历热力图

- 月历网格，日期用 `{typography.label}`。
- 达标日：`{colors.primary}` 填充（按达标程度可做 3 档透明度）；未达标日：`{colors.track}` 浅底；今日：描边强调。
- 连续打卡天数（streak）：胶囊徽章 `{rounded.pill}` + 🔥 emoji + 数字，用 `{colors.accent}` 点缀。

### 提醒时间 pill

- 结构：`HH:mm` 胶囊标签，可增删。
- 底 `{colors.surface}` + `{colors.border}` 描边 + 圆角 `{rounded.pill}`；开启提醒的 pill 用 `{colors.primary}` 淡底（`rgba(46,155,255,0.10)`）+ 主色文字。

### Toast（操作反馈）

- 顶部滑入的胶囊提示，底 `{colors.ink}`、白字、圆角 `{rounded.pill}`，1.5s 自动消失。
- 撤销提示额外带「撤销」文字按钮（`{colors.accent}`）。

## 8. Do's and Don'ts 该做 / 不该做

### Do

- 主色水蓝 `{colors.primary}` 只给「喝水记录 / 进度 / 激活」；达标庆祝与荣誉才用暖黄 `{colors.accent}`，语义清晰。
- 大圆角 + 胶囊，保持圆润亲和，避免直角生硬。
- 大数字加粗突出（`{typography.display}`），让「已喝 / 目标」一眼可读。
- 软阴影带一点蓝，营造「水润」质感。

### Don't

- 不要用暖黄 `{colors.accent}` 大面积铺底（只作点缀，否则失去庆祝的惊喜感）。
- 不要用 `{colors.negative}` 表示「达标」（负向色只给撤销/删除/警示）。
- 不要在移动端塞多列布局（保持单列纵向流，桌面居中锁 480px）。
- 不要直角；按钮/卡片一律走 `{rounded.sm}` 及以上的圆角。

## 9. Responsive 响应式

- 移动端（默认）：单列纵向流，底部 Tab 悬浮。
- 桌面端：主容器居中，最大宽 `480px`，两侧留白（`{colors.canvas}`），保持手机壳节奏（推断）。
- 断点建议：`<480px` 全宽单列；`≥480px` 居中锁宽（推断）。

## 10. Iteration Guide 迭代使用指南

1. 一次只打磨一个组件（先进度环，再按钮，再 Tab）。
2. 色值一律引用 token（`{colors.primary}`、`{rounded.md}`、`{typography.display}`），组件内不硬编码。
3. 新增变体作为独立条目（如「达标态进度环」），不覆盖原条目。

---

## 📎 附件

- 风格预览：![[风格预览-清新水滴风.png]]
- 视觉稿 · 今天：![[视觉稿-今天.png]]
- 视觉稿 · 日历：![[视觉稿-日历.png]]
- 视觉稿 · 提醒：![[视觉稿-提醒.png]]
