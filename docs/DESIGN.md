---
title: superidol的笑容 DESIGN
created: 2026-12-14
type: 项目
category: 设计规范
project: superidol的笑容（饮水打卡）
scope: 移动端优先 Web 单页全站
---

# DESIGN.md —— superidol的笑容 设计规范

> 本文档继承自 [[superidol的笑容-视觉规范]]（token / 色板 / 组件），并**额外补充「错误 / 加载中 / 空数据 / 禁用」四态的视觉表现**。视觉规范管静态设计系统，交互态补全在本阶段完成。

## 1. 设计 token（机器可读）

```yaml
colors:
  primary:  "#2E9BFF"   # 水蓝主色：进度环/主按钮/激活 Tab
  secondary:"#7AC4FF"   # 浅水蓝：hover/渐变浅端/次级
  negative: "#FF6B6B"   # 珊瑚红：撤销/删除/警示
  canvas:   "#F2F9FF"   # 极浅蓝白画布
  surface:  "#FFFFFF"   # 卡片/浮层
  ink:      "#1B2733"   # 深蓝灰正文
  muted:    "#7A8CA0"   # 蓝灰次要文字
  accent:   "#FFC53D"   # 暖黄：达标庆祝/streak 荣誉
  border:   "#E4EFF8"   # 边框
  track:    "#E8F1FA"   # 进度环轨道

typography:
  family: "PingFang SC / Microsoft YaHei / system-ui"
  display: { size: "32px", weight: 700, note: "进度环大数字" }
  heading: { size: "20px", weight: 600, note: "标题" }
  body:    { size: "15px", weight: 400, note: "正文/按钮" }
  label:   { size: "12px", weight: 500, note: "标签/日期" }

rounded: { xs: "8px", sm: "14px", md: "20px", lg: "28px", pill: "9999px" }
spacing: { xs: "4px", sm: "8px", md: "12px", lg: "16px", xl: "24px", xxl: "32px" }
shadow:
  card: "0 4px 16px rgba(46,155,255,0.08)"
  tab:  "0 2px 8px rgba(27,39,51,0.10)"
```

## 2. 主色调与语义

- **主色水蓝 `#2E9BFF`**：只用于「喝水记录 / 进度 / 激活」正向语义。
- **暖黄 `#FFC53D`**：只用于「达标庆祝 / streak 荣誉」，与水蓝互补，是「笑容」的温暖点缀，**禁作大面积铺底**。
- **珊瑚红 `#FF6B6B`**：只用于「撤销 / 删除 / 警示」，禁表示达标。

## 3. 组件复用规范

| 组件 | 结构 | 底色/圆角/阴影 |
|------|------|--------------|
| 进度环 | 环 + 中心「已喝/目标」+ 剩余量 | 轨道 `track` 14px，填充 `primary`，达标转 `accent`；圆帽 linecap |
| 快捷杯量按钮 | `+250/+500/+750` 等宽并排 | 底 `primary` 白字，`rounded.sm`，按下转 `secondary` |
| 底部 Tab | 三枚胶囊 | 激活 `primary` 白字，未激活 `muted`；`rounded.lg` 悬浮 + `shadow.tab` |
| 日历热力图 | 7 列网格 | 达标 `primary`、部分 `secondary`、无记录 `track`、未来留白、今日描边 `ink` |
| streak 徽章 | 🔥 + 数字胶囊 | `accent` 15% 淡底 |
| 提醒时间 pill | `HH:mm` 行 | `surface` + `border` 描边 + `rounded.pill` |
| Toast | 顶部胶囊 | `ink` 底白字 `rounded.pill`，1.5s 消失 |

## 4. 关键交互动效

| 交互 | 动效 |
|------|------|
| 记录喝水 | 进度环 `stroke-dashoffset` 0.5s cubic-bezier 缓动推进；数字同步跳动 |
| 达标 | 环与数字变 `accent` + 彩带粒子（💧🎉✨💙）自顶落下 |
| 切 Tab | 主内容区 fade + 上移 6px（0.25s） |
| 按钮按下 | `scale(0.96)` 微缩 + 底转 `secondary` |
| 撤销 | 环回退（同缓动），toast「已撤销刚才的 +Nml」 |

## 5. 四态视觉表现（本阶段补全）

### 5.1 错误态（Error）

| 场景 | 视觉 |
|------|------|
| 存储写入失败 | 顶部红色横幅 `negative` 底白字「⚠️ 记录没存上，请检查浏览器是否开启隐私/无痕模式」，2.5s 自动消失 |
| 自定义水量非法 | toast 提示「请输入 1–5000 之间的数字」，输入框描边转 `negative` |

### 5.2 加载中态（Loading）

- 骨架屏：进度环位置显示 `circle` 骨架（180px 圆），下方两条 `line` 骨架；灰阶 `#eef3f8→#f7fafc` 左右 shimmer 1.2s 循环。
- 首次加载 1.4s 内骨架屏覆盖主内容，数据就绪后淡出。

### 5.3 空数据态（Empty）

- 进度环中心显示「今天还没喝哦～来一杯吧」，环为全空轨道 `track`。
- 日历无记录：整月 `track` 浅底 +「从今天开始记录吧」引导。
- 提醒未设时间：列表区显示「还没有提醒时间，点 ＋ 添加」引导。

### 5.4 禁用态（Disabled）

- 撤销按钮：无记录时 `opacity .35` + `cursor:not-allowed`。
- 提醒关闭：提醒时间列表整体 `opacity .5`，时间 pill 灰化。
- 加载中：所有按钮不可重复触发。

## 6. 响应式

- 移动端（默认）：单列纵向流，底部 Tab 悬浮。
- 桌面端：主容器居中锁 480px，两侧留白，保持手机壳节奏。

---

## 📎 附件

- 视觉稿 · 今天：![[视觉稿-今天.png]]
- 视觉稿 · 日历：![[视觉稿-日历.png]]
- 视觉稿 · 提醒：![[视觉稿-提醒.png]]
