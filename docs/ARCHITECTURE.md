# ARCHITECTURE.md —— superidol的笑容 技术架构

> 本文档约束开发：技术栈、目录结构、数据模型、开发约束、禁止破坏的逻辑、验收标准。变更走阶段④逃生通道，换架构/换选型须用户拍板。

## 1. 技术栈

| 层 | 选型 | 理由 |
|----|------|------|
| 前端 | **原生 HTML + CSS + JS（无框架）** | 单页本地工具，无路由/状态复杂度，最轻、零构建、双击即开 |
| 样式 | 原生 CSS + CSS 变量（`--primary` 等对应 DESIGN token） | 无预处理器，变量即 token，组件内不硬编码色值 |
| 数据 | `localStorage` 单键聚合 `superidol-smile:data` | 纯本地，无账号/无后端 |
| 测试 | **Playwright**（e2e，四态用例） | UI 项目标准测试工具 |
| 构建/部署 | 静态托管（Vercel / Netlify / Cloudflare Pages） | 纯静态，无需服务器 |

> **明确不引入**：React/Vue 框架、Node 后端、数据库、账号体系、构建工具链（webpack/vite）。理由：单页 + 本地存储 + 个人自用，引入框架只会增复杂度。

## 2. 目录结构

```
饮水打卡/
├── index.html          # 单页应用入口（HTML 结构 + 三 Tab）
├── css/
│   └── style.css       # 全部样式（CSS 变量 + 组件）
├── js/
│   ├── store.js        # 数据层：localStorage 读写、records/目标/提醒的增删查
│   ├── ui.js           # 渲染层：三个 Tab 的 DOM 渲染
│   └── app.js          # 控制器：事件绑定、四态调度
├── tests/              # Playwright e2e 用例
│   └── app.spec.js
├── docs/               # PRD / DESIGN / ARCHITECTURE
├── README.md           # 阶段⑤产出
└── .gitignore
```

> 相比 Demo（单文件），正式开发按「数据层 / 渲染层 / 控制器」拆三份 JS，便于测试与维护。**不背 Demo 技术债**，照本规范重写。

## 3. 数据模型

`localStorage` 单键 `superidol-smile:data`，值是一个 JSON：

```json
{
  "dailyGoal": 2000,
  "records": [
    { "id": "1702…", "amount": 500, "timestamp": 1702000000000, "type": "quick" }
  ],
  "reminderEnabled": false,
  "reminderTimes": ["08:30", "14:00"]
}
```

| 字段 | 类型 | 约束 | 默认 |
|------|------|------|------|
| dailyGoal | number | 500–10000 | 2000 |
| records[].id | string | 唯一（`Date.now()` + 后缀） | — |
| records[].amount | number | 1–5000 整数 | — |
| records[].timestamp | number | ms 时间戳 | — |
| records[].type | enum | `quick` / `custom` | `custom` |
| reminderEnabled | bool | — | false |
| reminderTimes | string[] | 0–10 个，`HH:mm` | [] |

**派生计算（不存储）**：
- `dayTotal(key)` = 某日 records.amount 之和
- `dayMet(key)` = `dayTotal >= dailyGoal`
- `streak` = 今天达标含今天、未达标从昨天往前数连续达标天数、中断归零

## 4. 服务层约定（数据访问 API）

`js/store.js` 暴露统一接口，其余层不直接碰 localStorage：

| 方法 | 行为 |
|------|------|
| `load()` | 读 `superidol-smile:data`，无则返回默认值；解析失败降级默认值 |
| `save(state)` | 序列化写回；`try/catch` 包裹，失败返回 `false` 并触发错误态 |
| `addRecord(amount, type)` | 校验 1–5000 整数 → 追加 → save |
| `undoLast()` | 移除今天最近一笔 → save |
| `setGoal(n)` | 校验 500–10000 → save |
| `setReminder(enabled, times)` | 校验 times ≤ 10 → save |

**存储失败约定**：`save()` 返回 `false` 时，UI 进入错误态（顶部红横幅），数据保留内存态不丢，提示用户检查隐私/无痕模式。

## 5. 模块划分与依赖

```
app.js (控制器)
 ├── 监听：快捷按钮 / 自定义输入 / 撤销 / Tab 切换 / 提醒开关
 └── 调用 → store.js 读写，ui.js 重渲染

ui.js (渲染层)
 ├── renderToday()  → 进度环 + streak
 ├── renderCalendar() → 月历热力图
 ├── renderReminder() → 提醒开关 + 时间列表
 └── renderFourState(mode) → 四态切换（error/loading/empty/normal）

store.js (数据层，唯一访问 localStorage 处)
```

## 6. 开发约束

1. **色值/圆角/字号一律引用 CSS 变量**，组件内不硬编码（对应 DESIGN token）。
2. **localStorage 只在 store.js 访问**，UI/控制器不直读直写。
3. **数据校验在 store 层**（水量 1–5000、目标 500–10000、提醒 ≤10 个）。
4. **四态必须齐**：每个模块都覆盖 加载中 / 空数据 / 报错 / 正常 的视觉与文案。
5. **中文文案用 DESIGN/PRD 定稿文案**，不临时发挥。

## 7. 禁止破坏的逻辑（验收红线）

- ❌ 不破坏已存 records 历史（升级/重写不得清空用户数据）
- ❌ 不在「今天」视图展示跨天累计（进度环只看今天）
- ❌ streak 计算规则不可改（今天达标含今天、中断归零）
- ❌ 达标庆祝不重复触发（同一天达标只庆祝一次，撤回再达标可再触发）
- ❌ 提醒关闭页面后不承诺后台提醒（如实告知，这是 Web 技术边界）

## 8. 环境变量

**无。** 纯本地静态应用，无第三方 API、无密钥。因此**不需要 `.env.example`**。

## 9. 验收标准（与 PRD 对齐）

- 记录喝水：点 +250/500/750 或自定义 1–5000，进度环实时更新，可撤销最近一笔
- 进度环：显示已喝/目标、剩余量；达标变暖黄 + 庆祝动效
- 日历：月历热力图按达标程度分色、今日描边、可切月、streak 正确
- 提醒：开关 + 时间 pill 增删（≤10）、开关请求通知权限
- 四态：加载骨架屏 / 空状态引导 / 存储报错横幅 / 撤销禁用态 全通过 Playwright 用例
- 数据：刷新页面后记录保留（localStorage 持久化）

## 10. 部署（阶段⑤）

- **本地使用**：双击 `index.html`，或 `npm run serve`（需先 `npm i -D http-server`）后访问 http://localhost:8080
- **线上部署**：纯静态，无构建步骤，托管平台直接以项目根目录为发布目录：
  - Vercel：Import Git Repo → 无需 build 命令、输出目录留空（默认根目录）
  - Netlify：Import Git Repo → Build command 留空、Publish directory 填 `.`
- **无需环境变量**（无第三方 API、无密钥）
- **测试**：`npm test`（Playwright，23 个用例，覆盖四态）

