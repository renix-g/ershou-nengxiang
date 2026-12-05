# 耳熟，能详？

> 听着都耳熟，但你真的能说出歌名吗？

一个听歌识曲小游戏：播放 30 秒试听片段，从打乱的歌名中选出正确的那一首。

**20 关 · 每关 30 首 · 共 600 首**

技术栈：**React + Vite + TypeScript**（严格模式），Vitest 测试，GitHub Actions 自动部署到 GitHub Pages。

## 在线玩

GitHub Pages 部署后可直接通过链接游玩（仓库 Settings → Pages 选择 GitHub Actions 部署来源；每次推送 `main` 会自动构建发布）。

## 本地开发

需要 Node.js 20+。

```bash
npm install     # 安装依赖
npm run dev     # 启动开发服务器（Vite，默认 http://localhost:5173）
npm test        # 跑测试（数据完整性 + 游戏逻辑 + 存档兼容）
npm run lint    # ESLint + TypeScript 类型检查
npm run build   # 类型检查 + 构建到 dist/（base 为 './'，相对路径）
npm run preview # 预览构建产物
```

## 玩法

1. 在关卡列表选择一关（共 20 关，全部开放，主题从「全民金曲」「青春校园」到「终章 · 压轴金曲」）
2. 点击底部一首歌的唱片按钮，播放 30 秒试听
3. 在上方歌名格中点击你认为正确的歌名
4. 一次猜对记为绿色，重试后配对记为金色；猜错不扣分、不锁题
5. 每首歌可使用一次「歌手提示」（不影响一次猜对判定）
6. 配对完本关 30 首即过关

进度保存在浏览器 `localStorage`（key：`ershou-nengxiang-progress-v1`，与早期单文件版存档兼容，老存档可直接续玩），刷新不会丢失；列表页底部可清空重开。

## 技术说明

- **状态驱动**：游戏逻辑（洗牌、关卡切片、配对/过关判定、存档读写）在 `src/game/` 里是与 UI 解耦的纯模块，可独立测试；组件只负责渲染。
- **双缓冲预加载**：正在播放时用隐藏的第二个 `<audio>` 预加载下一首未配对歌曲，配对后自动切歌直接出声。
- **样式**：`src/styles/game.css` 沿用原单文件版的全部 class 与视觉设计（深色唱片店），未做改动。
- **构建**：Vite `base: './'`，产物为纯静态文件，可部署到任何静态托管。

## 数据与版权说明（重要）

- 本仓库**不托管任何音频或封面文件**。
- 每首歌的 30 秒试听（`preview`）、专辑封面（`art`）和 Apple Music 链接（`link`）均直接指向 Apple iTunes / Apple Music 的公开地址，页面底部亦标注 “Previews and artwork provided courtesy of iTunes”。
- 歌曲的词曲、录音等权利归各自权利方所有。本项目仅将试听链接用于非商业的学习与娱乐用途；如权利方认为不妥，请通过 Issue 联系，将及时处理。
- 歌名、歌手、专辑、年份等为事实性元数据。

## 项目结构

```
.
├── index.html                  # Vite 入口（标题/字体）
├── src/
│   ├── main.tsx                # 入口
│   ├── App.tsx
│   ├── components/             # StartScreen / GameScreen / TitleGrid / PlayDock / StatusBar / LevelOverlay
│   ├── game/                   # logic.ts（纯逻辑）/ storage.ts（存档）/ useGame.ts（状态机）/ types.ts
│   ├── data/                   # tracks/（600 首曲库，按关拆分 20 个 JSON）/ levels.ts（关卡名与主题色）
│   └── styles/game.css         # 全部样式
├── tools/
│   └── check_tracks_equivalence.py  # 与原单文件版曲库逐条比对的校验脚本
├── .github/workflows/deploy.yml     # CI：lint + test + build → GitHub Pages
├── LICENSE
└── README.md
```

## 贡献

见 [CONTRIBUTING.md](CONTRIBUTING.md)。补充曲库、修复试听失效链接、改进玩法或样式都欢迎。

提交新歌曲时请保持数据格式一致（`title` / `artist` / `album` / `year` / `genre` / `cat` / `preview` / `link` / `art`），且 `preview` / `art` 必须为 iTunes 官方地址，不要上传音频文件。曲库改动请同时通过 `npm test`（含数据完整性检查）。

## License

代码部分为 MIT 许可证，见 [LICENSE](LICENSE)。音乐试听与封面不属于本仓库的授权范围，见上方版权说明。
