# 源码对应方式

## 固定快照

- 原仓库放 `sources/<repo>/`，固定一个 commit，并保留 LICENSE。README、来源页和速查图谱里写明 commit；外链一律用 `github.com/<org>/<repo>/blob/<commit>/<path>` 形式，不链 main。
- 用 Vite raw import 打包原文，离线可读：
  ```js
  const files = import.meta.glob('../sources/<repo>/skills/*/SKILL.md', { query: '?raw', import: 'default', eager: true });
  ```
- 原文只读、逐字保留。测试里断言"章末完整展开后 DOM 文本与原文件逐行一致、行号一致"。

## 右侧原文面板

参考 https://pi-from-scratch.vercel.app/#chapter2 的"读到哪、代码补到哪"。

**单文件版（《感知之书》`SkillEditor.jsx` + `skillSource.js`）**
- 把原文按标题切成语义块（跳过代码围栏里的 `#`），每个正文小节映射到若干块。
- 随正文滚动逐步补全对应块，保留原始行号和顺序；没讲到的块折叠成占位；回看时已展开的保留；当前主题高亮，并只在编辑器内部滚动定位。
- 可"暂停跟随"；不做逐字打字动画。章末完整展开（并说明"完整展示原文 ≠ 课程讲完了全部内容"）。
- 窄屏（< ~1100px）改为"查看 SKILL.md"按钮 + 原生 `<dialog>`，打开时定位当前主题。

**多文件版（《后厨之艺》`SourceDrawer.jsx`）**
- 一章涉及多个文件时，用顶部 Tab 切换（如 `SKILL.md` / `worker.md` / `bug-fix.md`），每节 `anchor` 字符串在原文里查找并高亮到下一个标题为止。
- 从速查图谱跳到指定文件（`forcedPath`）时，必须关闭滚动跟随，否则挂载时的滚动同步会把 Tab 改回去（真实 bug）。

## 归因与来源徽章

- 每个小节标一个轻量来源徽章，例如 `[仓库规范]` `[作者访谈]` `[教学推演]`。用徽章表达来源，不要在正文里反复写免责句。
- 首次提出作者的个人经验规则时保留归因（"按 Emil 的标准……"），之后同一章不必每段复述。
- 没有原文依据的建议必须写成本书建议，不能写得像作者结论。
- 原文中有时间性的说法（"最新""尚未发布"）、绝对化的性能说法（"一定走 GPU"），正文要补上版本或环境条件，不照抄成事实。
- 浏览器里模拟不了的东西（原生线程、真机触感、Swift 编译）明确标为"概念模型"，并把真实验证留作读者任务。

## 覆盖对照表

每章维护一张"原文主题 → 本书小节 → 练习与边界"的表（写进 `docs/content-review-*.md` / `content-expansion-*.md`）。附属文件（RECIPES、STANDARDS、TEMPLATE、CATALOG 等）也要列出，不用外链替代核心讲解。
