# JS 判等 · 项目进度

[接续索引](codex-context/README.md) · [方案目录](plans/README.md) · [在线演示](https://jsequals.huberyyang.site/)

## 当前状态

2026-12-25 在 `dev` 初始化协作目录，代码基线为 `e87efcc`。下一步是与项目负责人确定首轮优化目标和验收条件。尚无已排期的优化任务。

## 已有版本与待验项

- 2026-12-24 的[站点记录](../README.md)记载，金眼猫站标和桌面安装资源已接入，当时的 `pnpm lint`、`pnpm build` 和 Chrome 159 桌面交互检查通过。
- 浏览器使用 [logo.svg](../public/logo.svg)，安装图标取自 [brand/](../brand/)。清单身份、起始路径和作用域均为 `/`，构建生成 20 组横竖屏启动图。当前没有 Service Worker 或网页启动层。
- 待真机验证已安装用户的图标缓存、桌面入口、独立窗口及 iOS 横竖屏冷启动。构建校验无法覆盖这些体验。
- 历史外部 `vue-tsc` 检查在 [ValueTable.vue](../src/components/ValueTable.vue) 的 `main`、`hLine`、`vLine` 上报告过 `TS6133`。仓库未定义独立类型检查命令，复查时需注明工具版本与配置。

## 协作记录

### 2026-12-25　协作初始化

- 用 `git status --short --branch` 和 `git log -1 --oneline` 核对开工状态。分支为 `dev`，工作区干净。
- 用 `cmp` 逐一比对浏览器 SVG 和 5 张安装 PNG，6 份文件均与 JS 判等品牌定稿一致。未更改站点代码或素材。
- `git diff --check` 通过。用 Node.js 检查三份协作文档的行尾空白和 22 个本地链接，均通过。`git check-ignore -v` 确认本机规则和工单仍由 Git 忽略。
- 按确认稿追加四条本机协作规则。用 `codex exec --ephemeral --sandbox read-only --json` 启动新会话，提示中未提供规则内容。会话未调用工具，返回的标题和四条正文与确认稿逐字一致。验证范围为本机当前工作区。
- 本机 pnpm 11.22.0 执行 `pnpm lint` 通过。本轮仅调整协作文档和规则，未重跑应用构建或浏览器测试。
