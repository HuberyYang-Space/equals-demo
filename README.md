<h4 align='center'>
🌟A two-dimensional chart demo to describe equality comparisons of common data types in JavaScript | js常见数据类型相等比较可视化demo
</h4>

<h5 align='center'>
<a href="https://github.com/dorey/JavaScript-Equality-Table">Learn from</a> | <a href="https://github.com/dorey/JavaScript-Equality-Table">参考自</a>
</h5>

<h5 align='center'>
<a href="https://jsequals.huberyyang.site">Live Demo</a> | <a href="https://jsequals.huberyyang.site">在线演示</a>
</h5>

## 开发与验证

使用 Node.js 26 和 pnpm 11.22.0。在仓库根目录执行 `pnpm install --frozen-lockfile`。运行 `pnpm dev` 会自动打开浏览器，仅启动本地服务可用 `pnpm exec vite`。

- `pnpm verify` 依次运行 ESLint、Vue 类型检查、Vitest 单元及组件测试、生产构建与安装资源校验。也可分别运行 `pnpm lint`、`pnpm typecheck`、`pnpm test` 和 `pnpm build`。
- `pnpm test:e2e` 用 Playwright 启动并检查最近构建的 `dist/`，需先运行 `pnpm verify` 或 `pnpm build`。测试使用独立无头浏览器和本地端口 4178，结束后自动关闭服务。macOS 本地优先使用已安装的 Chrome，其他环境先执行 `pnpm exec playwright install chromium`。
- `dev` 推送和拉取请求触发验证。部署工作流在打包前执行同一套检查。无头浏览器覆盖断网重开，系统安装与真机表现另行验收。

## 功能与离线使用

在同一个站点内打开 [判等矩阵](src/pages/matrix/MatrixPage.vue)、[判等实验](src/pages/experiment/LabPage.vue)和[经典案例](src/pages/cases/CasesPage.vue)，对照 `==`、`===`、`Object.is` 和 SameValueZero。内置 27 个样本，默认选择 16 个。矩阵横纵轴共用样本实例，实验可另外创建独立引用。

- 在 `/#/` 选格，键盘方向键移动，Esc 退出全屏或取消锁定。手机支持滑动选格、单步调整和放大。
- 在 `/#/lab` 输入 JSON 基本值、单层数组或对象，也支持 `undefined`、`NaN`、正负无穷和 BigInt。每侧最多 1,024 个 UTF-16 码元。仅解析受支持的值，不执行用户代码。确认前可以取消编辑。
- 从 `/#/cases` 预览案例，点击「带入实验」后才替换已确认的比较。复制链接会包含这次比较的值，避免分享敏感内容。
- 主题、应用后的矩阵样本和模式保存在本机。实验保留在当前页面会话内，刷新会重置。使用 `pnpm build`、`pnpm preview` 在 localhost 验证生产缓存，首次联网完成缓存后可断网重开。更新可推迟，编辑期间不会自动刷新。

浏览器使用 [金眼猫 SVG](public/logo.svg)，安装图标来自 [brand/](brand/)。[生成脚本](scripts/pwa.mjs)维护唯一清单和 20 组横竖屏 iOS 启动图，Vite PWA 负责离线缓存。项目阶段证据和待验项见[进度记录](.docs/progress.md)。
