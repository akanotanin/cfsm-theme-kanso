<div align="center">
  <img src="preview-cover.png" alt="KENSO — CF-Server-Monitor 主题封面" width="920" />
  <h1>KENSO</h1>
  <p><strong>CF-Server-Monitor 主题</strong> — 读数、流量与价格一眼看全的简约监控前端</p>
  <p>
    <code>React 19</code> · <code>Vite</code> · <code>Tailwind CSS 4</code> · <code>WebSocket 实时</code> · <code>MIT</code>
  </p>
</div>

纯静态前端，只读 CF-Server-Monitor 的公开接口；无第三方脚本与外部字体请求。

**目录**：[特性](#特性) · [预览](#预览) · [安装](#安装) · [构建与验收](#构建与验收) · [目录结构](#目录结构) · [数据口径与限制](#数据口径与限制) · [许可](#许可)

## 特性

**列表与卡片**

- **一台一张卡**：旗帜与节点名、系统与运行时间、CPU / 内存 / 硬盘、上下行速率、流量周期与用量、价格与剩余天数。
- **不同状态各有画法**：离线挂「离线 N 小时」胶囊、下一行改说最后上报时刻；在线但还没上报挂「等待首次上报 / 等待上报」、不印假零；从未接入写一句引导。没读数的格子写弱化的「—」+ 虚点基轨；剩余 ≤7 天琥珀、已过期珊瑚红。
- **卡片恒 336 宽**：桌面按容器宽度摆列，窗口变窄只少摆一列，不会把卡片拉胖；手机一列铺满。

**节点详情**

- **悬浮层**：详情盖在列表上（桌面居中圆角面板、手机贴底抽屉），地址仍是 `#/server/<uuid>`；底下列表锁住不滚，右上角可翻上一台 / 下一台；面板内隐藏滚动条，用滚轮或按住内容上下拖来滚；关闭后回到原来的列表位置。
- **九格信息**：系统、架构、负载、CPU、内存 / 交换分区、硬盘、TCP / UDP 连接、本月流量、在线时间。
- **七张走势图**：「资源」六张（速率、连接数、进程、CPU、内存、硬盘），「网络延迟」一张多线路；悬停看逐点读数，延迟图滚轮缩纵轴、左键上下拖平移、双击或「重置」回自动量程。

**实时与外观**

- **实时与状态**：WebSocket `/api/ws` 增量样本合并（每秒最多渲染一次），不做 REST 轮询；断线 1s → 30s 指数退避重连（最多 10 次），重连后重新订阅；超过站点设定的 `frontend_ws_timeout_minutes` 后主动断开并询问是否继续。
- **明暗**：默认跟随站点外观（`preferred_theme`），访客点顶栏的太阳 / 月亮可自行覆盖，只记在他自己的浏览器里。
- **响应式**：桌面三列 → 平板两列 → 手机单列，窄屏无横向溢出。

## 预览

<p align="center">
  <img src="preview.png?v=2" alt="KENSO 首页（桌面）" width="920" />
  <br />
  <sub>首页（桌面）</sub>
</p>

<p align="center">
  <img src="preview-detail.png?v=2" alt="节点详情悬浮层（桌面）" width="920" />
  <br />
  <sub>节点详情悬浮层（桌面）</sub>
</p>

<p align="center">
  <img src="preview-mobile.png?v=2" alt="手机首页（390px）" width="330" />
  &nbsp;&nbsp;
  <img src="preview-detail-mobile.png" alt="节点详情贴底抽屉（手机 390px）" width="330" />
  <br />
  <sub>手机首页（390px） · 节点详情贴底抽屉（390px）</sub>
</p>

## 安装

### 方式一：官方主题商店

1. 进入后台 → **主题商店**，找到 **KENSO**（主题 id `kanso`）。
2. 点「预览」确认效果，再点「应用」。

主题商店会跟进仓库 `build` 分支的更新（按 commit 锁定版本）；想固定版本可在方式二里填 `build` 上的具体 commit。

### 方式二：自定义主题 URL

进入后台 → **主题商店** → 底部展开「**自定义主题 URL**」，填入：

```text
https://github.com/akanotanin/cfsm-theme-kanso/tree/build
```

点「预览」确认效果，没问题再点「应用自定义主题」。

- 填 `build` 分支会自动跟进最新构建（分支缓存约 1 小时）；填 `build` 上的具体 commit（40 位）可固定版本（缓存 24 小时）。
- 需要支持 `preferred_theme`、`/api/servers`、`/api/history/all` 等字段的较新版本 CF-Server-Monitor。

### 方式三：纯静态托管

```bash
API_BASE=https://your-worker.example.com npm run build
```

构建时注入 `<meta name="apiBase" content="...">`（多个地址用逗号分隔，本主题取第一个）；同时需要在 Worker 的 `CORS_ALLOWED_ORIGINS` 里加入主题所在域名。纯静态部署时站点图标只能用包内自带的两枚，国旗仍需 Worker 的 `/flags/` 可访问。

## 构建与验收

```bash
npm ci
npm run build      # 产物 dist/：index.html + assets/（只这两个）
npm test           # Node 直接跑 .ts 单测
npm run lint
npm run check      # 发布产物注释门禁
npm run verify     # 端到端验收：本地 CFSM 桩 + 无头 Chrome（需要本机装了 Chrome）
```

`npm run verify` 自带一个最小 CF-Server-Monitor 桩（HTTP + WebSocket），逐项验证：

<details>
<summary>验收覆盖（点击展开）</summary>

- **接口与实时**：只请求白名单接口，无 `/api/me`、无 `/api/nodes/*`、无外部接口、无 REST 轮询；WebSocket `subscribe` 语义（列表 `all` + 全部服务器 id / 详情单台）、`batchUpdate` 合并、断线自动重连并重发订阅。
- **路由与详情**：深链直开详情不拉列表，`/api/history/all` 只在详情页请求，`?tab=latency` 写回地址；详情信息格为「本月流量」、延迟图刻度正常、只在真正超时点断线。
- **悬浮层**：`role=dialog`、底下列表 / 页头 `inert`、桌面居中且宽 ≤ 960、滚动区隐藏滚动条、滚轮可滚、关闭键回到 `#/` 且不多留历史记录。
- **状态与外观**：私有站未登录跳 `/admin#/admin`，登录后可用 7 天历史；跟随站点外观；Turnstile 验证前零数据请求 → 验证 → 凭证落 `localStorage` → 刷新免验证。
- **移动端**：390px 视口无横向溢出；详情为贴底抽屉（整宽、贴底、只圆上边、最高 92svh），滚动区同样隐藏滚动条。

</details>

## 目录结构

```text
src/
├─ cfsm/        CF-Server-Monitor 适配层（API / WS / 路由 / Turnstile）
├─ platform/    平台开关（__CFSM__ 宏）与跨平台接口
├─ components/  共享 UI（卡片 / 详情 / 图表 / 基础组件）
└─ lib/         纯函数与单测（格式化、时间范围、备注、旗帜…）
tools/
└─ verify_cfsm.mjs  端到端验收（自带 CFSM 桩 + CDP）
```

## 数据口径与限制

| 项目 | 口径 |
| --- | --- |
| 调用接口 | 只调用 CF-Server-Monitor 的公开接口：`/api/config`、`/api/servers`、`/api/server?id=`、`/api/history/all?id=&hours=`、`/api/ws`。 |
| 本月流量 | CF-Server-Monitor 不提供「今日流量」，详情页展示「本月流量」（`net_rx_monthly / net_tx_monthly`，按站点的流量计算口径）。 |
| 在线判定 | 距上次上报 5 分钟内为在线（与 CF-Server-Monitor 口径一致）。 |
| 历史范围 | 未登录只能查 ≤24 小时，登录后可查更长的窗口（历史接口返回 401 会清掉本地 token 并跳转 `/admin#/admin`）。 |
| 站点级设置 | 本主题不提供主题设置项；外观跟随站点 `preferred_theme`，访客可自行覆盖明暗。 |

## 许可

MIT（见 [LICENSE](LICENSE)）。随包的 Inter 字体按 OFL 1.1 授权，见 [`public/fonts/INTER-LICENSE.txt`](public/fonts/INTER-LICENSE.txt)。
