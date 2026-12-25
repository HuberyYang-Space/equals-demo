# equals-demo：Codex 接续入口

## 每次开工

1. 先读本机根目录的 `AGENTS.md` 和[当前进度](../progress.md)。改动子目录前，再检查目标路径上是否有额外规则。
2. 用 `git status --short --branch` 和 `git log -1 --oneline` 核实分支、改动和版本。默认开发分支为 `dev`。推送 `main` 会触发[部署流程](../../.github/workflows/deploy.yml)，该流程也支持手动触发。
3. 核对本次授权。历史授权不延续到新的浏览器操作、合并、推送或发布。

## 按任务查阅

- 制定或接续优化任务时查[方案目录](../plans/README.md)，区分已确认范围、候选想法和历史待验项。
- 调整判等表时，从[样本](../../src/constant/index.ts)、[判等与图例](../../src/utils/equality.ts)查到[表格](../../src/components/ValueTable.vue)与[页面](../../src/App.vue)。行列共用样本数组，分开构造对象会改变同一对象与自身的比较结果。
- 调整悬停或主题时，联查[辅助线](../../src/composables/useGuidesStyle.ts)、[主题切换](../../src/composables/useDark.ts)和[首屏主题](../../index.html)，避免遗漏移出状态或首次加载。
- 调整品牌素材或桌面安装时，先查[站点说明](../../README.md)、[资源生成](../../scripts/pwa.mjs)和[构建校验](../../scripts/check-pwa.mjs)。浏览器与启动图使用透明 SVG，桌面图标使用纸感贴纸 PNG。

## 工具与兼容性

- 根目录 `AGENTS.md`、`docs/agents/` 和 `.scratch/` 由本机维护，[忽略规则](../../.gitignore)使它们不会随克隆自动恢复。缺少接续信息时可查本机全局索引 `~/.codex/project-memories/README.md`。旧会话标识和工作区快照仅供定位。
- [项目脚本](../../package.json)使用 pnpm。`pnpm lint` 检查代码，`pnpm build` 构建后校验安装资源。`pnpm dev` 会自动打开浏览器，未获授权时不要启动该命令。
- 先检查本次实际可用的技能和 MCP；文档写过某技能不代表它已经迁入。Superpowers、dataviz、avue-design、blade-design、blade-commit 若不可用，明确缺项，不伪称执行。
- commit 的质量门禁尚未迁入时按该 skill 停止；不绕过现有项目的分支／发布约定。
