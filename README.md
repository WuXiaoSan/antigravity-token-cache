<div align="center">

<img src="assets/logo.svg" width="56" height="56" alt="Antigravity Token & Cache Logo" />

# Antigravity Token & Cache

**An unofficial, local read-only MCP App plugin for Google Antigravity — monitor real backend model IDs, prompt cache hit rates, generation speed (`tok/s`), TTFT, thinking/response splits, and estimated public API costs natively inside the side panel.**

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A522.5%20(24%2B%20recommended)-339933.svg)](https://nodejs.org/)
[![MCP App](https://img.shields.io/badge/Protocol-MCP%20App-60a5fa.svg)](https://modelcontextprotocol.io/)
[![Offline & Read-Only](https://img.shields.io/badge/Network-Zero%20Requests-4ade80.svg)](#privacy--read-only-design)

[English](#features) · [简体中文说明](#简体中文说明)

</div>

---

## Features

- **Native Antigravity Side Panel (`aux_pane` & `global`)**: Built with `@modelcontextprotocol/ext-apps` to inherit Antigravity's exact dark/light themes, host CSS variables, tabular numerals, and quiet card aesthetic.
- **Actual Backend Model & Canary Route Identification**: Reads local SQLite conversation telemetry (`gen_metadata` protobuf) in strict read-only mode to display **UI Tier → Actual Backend ID** side by side (e.g., `Gemini 4 Neon (XHigh) → gemini-4-neon-s` or `gemini-4-neon-xhigh`), reveals internal model enums (`MODEL_PLACEHOLDER_M535`) on hover (with an optional inline display toggle), and flags silent **Route Switches** whenever the backend model ID or internal enum changes (toggleable in Settings, enabled by default).
- **Prompt Cache Hit & Context Breakdown**:
  - Live context window usage bar split into **Cache Read**, **Uncached Input**, and **Free** with compaction warnings (`≥80%` amber, `≥93%` red).
  - One-click scope switch between **Turn** and **Full Session** with cumulative cache savings in USD.
  - Automatic detection of cache warmup, model switches, post-compaction resets, and cache misses.
- **Thinking vs. Response Token Split**: Breaks down `Output` tokens into **Thinking** and **Response** tokens per step, per turn, and per session.
- **Speed & Latency Telemetry**: Tracks **Average Speed (`tok/s`)**, **Peak Speed** (noise-filtered), **Latest Speed**, **TTFT (Time to First Token)**, **Model Time**, and **Tool Time** (merging overlapping parallel tool intervals).
- **Dual-Curve Throughput & Cache Trend Chart**:
  - Smooth monotone SVG dual curves (**Speed `tok/s`** + **Cache Hit `%`**) with average-speed reference line and instant toggle to classic clickable bar chart.
  - Width-aware (`ResizeObserver`) narrow-pane layout that always prioritizes the **rightmost newest steps** so the latest calls stay clickable.
- **Smart Auto-Follow & Session Lock**:
  - `⚡ Auto-Follow` watches local Antigravity annotation timestamps (`last_user_view_time`) so switching conversation tabs immediately follows your active chat — even while another project runs in the background.
  - `🔒 Locked` mode or `/token-monitor` locks the side panel strictly to one conversation.
- **Hot-Switch EN / 中文 & Built-in Settings**:
  - One-click **`EN / 中`** hot-switch in the toolbar (auto-detects system locale on first launch).
  - Built-in **Settings** panel (`⚙`) with **4 offline-bundled SIL OFL 1.1 open-source fonts** (*Inter*, *Plus Jakarta Sans*, *IBM Plex Sans*, *JetBrains Mono* + Antigravity Native), **11–18px font scaling**, **Compact / Default / Comfy** density, live refresh interval, default chart view, and editable public API reference rates (`$ Rates`).

---

## Privacy & Read-Only Design

This plugin is engineered to stay **strictly local, read-only, and offline**:

- **Zero external network requests**: Runs inside Antigravity's strict default MCP App sandbox (`default-src 'none'`); all UI assets and open-source fonts are bundled inline inside `dist/app.html`.
- **Zero client modification**: Does not patch, hook, proxy, or alter Antigravity binaries, configuration, or runtime behavior.
- **Zero credential access**: Never reads OAuth tokens, cookies, API keys, or account credentials.
- **Strictly read-only local data**: Reads only local files already written by Antigravity on your machine:
  - `~/.gemini/antigravity/brain/<id>/.system_generated/logs/transcript.jsonl`
  - `~/.gemini/antigravity/annotations/<id>.pbtxt`
  - `~/.gemini/antigravity/conversations/<id>.db` (opened with `{ readOnly: true }`)
- User preferences (`settings.json`) and custom reference rates (`pricing.json`) are stored locally in Antigravity's plugin data directory (`~/.gemini/config/plugin-data/token-monitor/`).

---

## Requirements

- **Google Antigravity** (App or CLI with MCP App plugin support)
- **Node.js ≥ 22.5.0** (**Node.js 24+ recommended**) for built-in `node:sqlite` (`DatabaseSync`). On older Node versions without `node:sqlite`, the plugin gracefully falls back to `transcript.jsonl`-only mode.

---

## Installation

### Quick Install (Local Plugin Directory)

1. Clone this repository directly into Antigravity's plugins folder:

   **Windows (PowerShell):**
   ```powershell
   git clone https://github.com/WuXiaoSan/antigravity-token-cache.git "$env:USERPROFILE\.gemini\config\plugins\token-monitor"
   cd "$env:USERPROFILE\.gemini\config\plugins\token-monitor"
   npm install --omit=dev
   ```

   **macOS / Linux:**
   ```bash
   git clone https://github.com/WuXiaoSan/antigravity-token-cache.git "$HOME/.gemini/config/plugins/token-monitor"
   cd "$HOME/.gemini/config/plugins/token-monitor"
   npm install --omit=dev
   ```

   > `dist/app.html` is pre-built and included in the repository, so `--omit=dev` is all you need to run it immediately. To rebuild from source after editing `src/`, run `npm install && npm run build`.

2. Enable **Antigravity Token & Cache** in Antigravity's Plugins Manager (or reload MCP servers).
3. Open the panel:
   - **Side Panel (recommended)**: Click `+` in the right-hand side panel → choose **Token & Cache**.
   - **Global View**: Open **Plugins → Token & Cache** in the left sidebar.
   - **Slash Command**: Type `/token-monitor` in any conversation to open a panel locked directly to that conversation.

---

## Project Structure

```text
.
├── plugin.json                  # Antigravity plugin manifest
├── mcp_config.json              # Local stdio MCP server launch config
├── package.json                 # Dependencies & build script
├── assets/logo.svg              # Plugin icon
├── skills/token-monitor/
│   └── SKILL.md                 # /token-monitor slash skill
├── src/
│   ├── server.mjs               # Read-only transcript + SQLite protobuf MCP server
│   ├── app.mjs                  # MCP App frontend (i18n, charts, settings, pricing)
│   ├── styles.css               # Native Antigravity dark/light styles & typography
│   └── build.mjs                # Single-file HTML bundler (inlines JS, CSS & OFL fonts)
└── dist/
    └── app.html                 # Pre-built self-contained MCP App UI
```

---

## Bundled Open-Source Fonts & Licenses

All optional UI fonts bundled offline in `dist/app.html` are licensed under the **SIL Open Font License 1.1 (OFL-1.1)** via Fontsource:

- [Inter](https://github.com/rsms/inter) — SIL OFL 1.1
- [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans) — SIL OFL 1.1
- [IBM Plex Sans](https://github.com/IBM/plex) — SIL OFL 1.1
- [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) — SIL OFL 1.1

---

## Disclaimer

- This is an **unofficial community plugin** and is not affiliated with, endorsed by, or maintained by Google.
- USD figures are **local estimates** based on editable public API reference rates (`$ / 1M tokens`) and do not reflect Antigravity subscription billing or official quotas.
- Local SQLite/protobuf schema fields are read opportunistically and may evolve across Antigravity versions; when unavailable, the monitor automatically falls back to `transcript.jsonl`.

---

<a id="简体中文说明"></a>

<details open>
<summary><h2>简体中文说明（点击展开 / 折叠）</h2></summary>

### 项目简介

**Antigravity Token & Cache** 是一款**非官方社区开源、严格本地只读、零外部网络请求**的 Antigravity 原生 MCP App 插件。它直接融入 Antigravity 右侧边栏，用于实时查看当前对话的**真实后端模型编号、Prompt Cache 缓存命中率、生成速度（`tok/s`）、首 Token 延迟（TTFT）、思考/回复 Token 拆分以及公开 API 参考费用估算**。

### 核心功能

- **原生侧边栏融入**：基于官方 `@modelcontextprotocol/ext-apps` 构建，自动同步 Antigravity 暗色/亮色主题、等宽数字排版与卡片风格。
- **真实后端模型与灰度路由识别**：通过 Node 内置 `node:sqlite` 以严格只读模式解析本地对话数据库 `gen_metadata`，并列直出 **「界面显示档位 → 实际后端代号」**（如 `Gemini 4 Neon (XHigh) → gemini-4-neon-s` / `gemini-4-neon-xhigh`），内部枚举（如 `MODEL_PLACEHOLDER_M535`）默认鼠标悬停查看并支持在设置中开启直出；实际代号或内部枚举任一变化即自动标出 **路由切换** 并分行统计（默认开启，可在设置中开关）。
- **上下文与缓存命中分析**：
  - 直观展示 `Cache Read`、`Uncached Input` 与 `Free` 占比，接近压缩阈值自动橙/红预警。
  - 一键切换 **「本轮」** 与 **「本对话全程」** 统计口径，自动计算缓存节省的参考美元金额。
  - 自动标记首次建立缓存、切换模型、上下文压缩后重建、缓存未命中等事件。
- **思考 / 回复拆分与速度耗时**：
  - 将 `Output` 拆分为 **思考 (Thinking)** 与 **回复 (Response)** Token。
  - 统计 **平均速度、峰值速度、最近速度（`tok/s`）**、**首 Token 延迟（TTFT）**、**模型用时**与**工具用时**（自动合并并行工具重叠耗时）。
- **近期吞吐与缓存双曲线图**：
  - 支持平滑双曲线图（蓝线 `tok/s` 速度 + 绿线缓存命中率 `%`）与经典可点击柱图一键切换。
  - 窄侧边栏自适应优先展示**右侧最新步骤**，支持点击任意点位或用 `‹` / `›` 逐格查看详情。
- **智能自动跟随 & 单对话锁定**：
  - `⚡ 自动跟随` 实时监听 Antigravity 本地视图标注文件，切换对话标签即自动跟随，即便有其他对话在后台运行也不会跳错。
  - 支持手动下拉锁定某个历史对话，或在任意对话中输入 `/token-monitor` 精确锁定当前会话。
- **中英文一键热切换 & 外观设置**：
  - 顶部一键 **`EN / 中`** 热切换（首次打开自动跟随系统语言）。
  - 内置 **`⚙` 设置面板**：支持 **4 款 SIL OFL 1.1 开源无风险离线字体**（*Inter*、*Plus Jakarta Sans*、*IBM Plex Sans*、*JetBrains Mono* + 跟随宿主默认）、**11–18px 字号缩放**、**紧凑/标准/宽松**布局密度、实时刷新频率、默认图表模式与自定义公开 API 参考单价（`$ 单价`），全部设置本地持久化。

### 快速安装

需要 **Node.js ≥ 22.5.0**（推荐 **Node.js 24+**）。

**Windows (PowerShell)：**
```powershell
git clone https://github.com/WuXiaoSan/antigravity-token-cache.git "$env:USERPROFILE\.gemini\config\plugins\token-monitor"
cd "$env:USERPROFILE\.gemini\config\plugins\token-monitor"
npm install --omit=dev
```

**macOS / Linux：**
```bash
git clone https://github.com/WuXiaoSan/antigravity-token-cache.git "$HOME/.gemini/config/plugins/token-monitor"
cd "$HOME/.gemini/config/plugins/token-monitor"
npm install --omit=dev
```

安装完成后在 Antigravity 插件管理页启用 **Antigravity Token & Cache**，即可在右侧边栏 `+` 菜单选择 **Token & Cache** 打开（或在对话中输入 `/token-monitor` 唤起）。

> 仓库已附带编译好的 `dist/app.html`，直接运行 `npm install --omit=dev` 即可使用。如果修改了 `src/` 源码，运行 `npm install && npm run build` 重新打包即可。

### 隐私与只读设计说明

- **纯本地只读**：仅以只读方式读取 Antigravity 本机已生成的日志与 SQLite 文件，不修改客户端任何程序或运行时。
- **零网络外传**：默认运行在 `default-src 'none'` 严格沙箱中，所有前端代码与开源字体均已离线内联打包，不产生任何外部请求，不触碰任何账号或凭据。
- **免责说明**：本项目为社区独立开源工具，与 Google 官方无隶属或背书关系；美元费用仅按可自定义的公开 API 参考单价在本地估算；本地 SQLite/Protobuf 字段可能随客户端版本变化，不可用时将自动回退至 `transcript.jsonl`。

</details>

---

## License

[MIT](LICENSE) © 2026 WuXiaoSan
