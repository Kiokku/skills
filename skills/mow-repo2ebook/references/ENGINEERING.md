# 工程实现

## 技术栈（两本书一致）

- React 19 + Vite 7 + 纯 CSS（OKLCH 语义色、容器查询、`prefers-reduced-motion`、打印样式），`lucide-react` 图标，需要动效时用 `motion`。
- 本地打包字体（如 `public/fonts/Manrope-Variable.ttf`），`@font-face` 写在 `index.html`，用 `./fonts/...` 相对路径。
- Hash 路由（`#/ch01-...`），同时兼容 `vite dev`、Pages 子路径、`file://`。
- 内容与 UI 分离：`src/chapters.js`（或 `content.js` / `lessons.js`）只放数据；实验放 `Labs*.jsx`，按 `labId` 分发。
- localStorage 用一个带版本号的 key（如 `feel-book-v1`），改版时不要清空用户笔记与进度。
- 对话框一律用原生 `<dialog>` + `showModal()`，`closedby="any"` 并为不支持的浏览器补点击外部关闭；`display:flex` 只写在 `dialog[open]` 上。
- 若已安装现代 Web 规范类 skill（如 `modern-web-guidance`），编写 HTML/CSS 前先查阅。

## package.json 脚本

```json
"dev": "vite --host 0.0.0.0",
"build": "vite build",
"preview": "vite preview --host 0.0.0.0",
"test": "playwright test",
"export": "npm run build && node scripts/export-book.mjs"
```

## 离线单文件

`templates/export-book.mjs`：把 dist 的 JS/CSS 内联进 HTML，并把 `public/` 与 `dist/assets/` 下被引用的字体、图片、favicon 转成 data URI。用法：`node scripts/export-book.mjs <书名>` → `output/<书名>.html`。测试里必须验证拦截全部 http(s) 后能打开、翻章、跑实验。

## 测试基线（`templates/book.spec.template.js`）

- 每个章节路由：1440 / 390 / 320px 无横向溢出、axe 0 违规。
- 每个实验至少一次真实操作 + 断言读数变化。
- 原文面板：章末展开后与原文件逐行一致；Tab 切换；从速查跳转后停在指定文件。
- 笔记与进度刷新后保留；减少动态效果模式。
- 离线 HTML 零网络请求。
- 选择器要限定范围（如 `.lab-card .prompt-preview-head`），避免 strict mode 匹配到多个元素。

## 部署

- `vite.config.js`：`base: './'`。
- `templates/deploy-pages.yml` 放到 `.github/workflows/`；`gh repo create <name> --public --source . --push`；在仓库设置里启用 Pages（Source: GitHub Actions）；`gh repo edit --homepage <pages-url>`。
- `gh api` 创建时偶发连接中断：重试前先查仓库是否已存在，避免重复创建。
- 部署后 curl 检查首页与关键资源 200，再用浏览器抽查新章节交互。

## 已踩过的坑

| 现象 | 原因 / 修法 |
|---|---|
| 封面黑屏 | 清理 import 时误删仍在使用的图标。清理后必须在浏览器打开一次。 |
| 长英文术语 / 代码在 320px 撑出页面 | 正文 `overflow-wrap:anywhere`，代码块局部换行。 |
| axe `link-in-text-block` | 正文内链接加 `text-decoration: underline`。 |
| 速查跳转后原文 Tab 被改回 | 有 `forcedPath` 时关闭滚动跟随。 |
| 窄屏规则被后面的 grid 基线覆盖 | 注意媒体查询的书写顺序/优先级。 |
| 手机原文弹窗定位不准 | 在 `showModal()` 之后再测量和滚动。 |
| 前端设计审查工具（如 impeccable）报教学反例 | 若是有意的教学反例或功能标记，按工具规范记录最窄范围的规则例外并说明理由。 |
