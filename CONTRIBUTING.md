# 贡献指南

- 本地开发：`npm install` 后 `npm run dev`；提交前请确保 `npm run lint`、`npm test`、`npm run build` 全部通过（CI 也会跑这三项）。
- 代码风格：TypeScript 严格模式，提交前跑 `npm run format`（Prettier）。`src/styles/game.css` 与 `src/data/tracks/` 下的曲库 JSON 在 .prettierignore 中，前者为原版样式逐字保留、后者为数据文件，不要格式化它们。
- 提 Issue 前先搜一下是否已有相同问题。
- 修失效试听链接：请在 Issue / PR 中注明关卡、歌名和新的 iTunes 试听地址。
- 新增歌曲：只接受 iTunes 官方 30 秒试听地址，不要提交音频文件、封面图片文件或其它来源的直链；曲库按关卡顺序排列，每 30 首一关，改动顺序前请先看 `src/game/logic.ts` 的分组规则，并跑数据完整性测试。
- 改玩法逻辑：优先改 `src/game/` 的纯模块并补测试，组件层只做渲染与事件转发。
