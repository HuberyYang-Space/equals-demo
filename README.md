<h4 align='center'>
🌟A two-dimensional chart demo to describe equality comparisons of common data types in JavaScript | js常见数据类型相等比较可视化demo
</h4>

<h5 align='center'>
<a href="https://github.com/dorey/JavaScript-Equality-Table">Learn from</a> | <a href="https://github.com/dorey/JavaScript-Equality-Table">参考自</a>
</h5>

<h5 align='center'>
<a href="https://jsequals.huberyyang.site">Live Demo</a> | <a href="https://jsequals.huberyyang.site">在线演示</a>
</h5>

## 2026-12-24 桌面安装与启动图

浏览器使用 `public/logo.svg`，安装图标使用 `brand/` 的纸感贴纸原图。`pnpm build` 生成带内容指纹的清单和 20 组横竖屏 iOS 启动图，并执行 `scripts/check-pwa.mjs`。不注册 Service Worker，不新增网页启动层。

本地 `pnpm lint` 和 `pnpm build` 通过。Chrome 159 可解析清单，普通打开未请求启动图。Chrome 桌面端判等表格交互通过。额外使用外部 vue-tsc 发现 ValueTable.vue 原有 3 个模板引用的 TS6133 提示，与改动前一致。iOS 主屏冷启动待真机验证。
