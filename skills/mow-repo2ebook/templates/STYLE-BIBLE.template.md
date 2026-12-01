# 《书名》插图与信息图风格圣经（STYLE-BIBLE）

> 基于作者/项目参考图拆解，采用「参考图锚定 + 分文件 Prompt」保证整本书画风统一。
> 先只出 1 张锚定样图，用户确认后锁定为 `style-anchor.jpg`，再批量生成其余章节插图。

## 1. 全局配置

```yaml
project: 书名 · 副标题
language: zh-CN
aspect_ratio: 16:9
output_dir: public/illustrations/
prompt_dir: docs/illustrations/prompts/
references:
  - ref_01: docs/illustrations/references/<author-ref-1.jpg>
  - ref_02: docs/illustrations/references/<author-ref-2.jpg>
  - style_anchor: docs/illustrations/references/style-anchor.jpg # 01号样图验收后锁定
```

## 2. 五个视觉锚点（从参考图提炼）

1. **主角 / 核心形象**：<外貌、服饰、神态、常见视角>
2. **配角 / 抽象概念符号**：<例如用统一造型的小角色代表 Agent/模块，靠迷你道具区分分工>
3. **标志道具与世界观元素**：<与作者或项目强相关的彩蛋与道具>
4. **媒介、笔触与纸面配色**（与本书 `DESIGN.md` 对齐）：
   - 媒介：<如钢笔细线稿 + 透明水彩/哑光水粉，或精密制图线稿>
   - 画布底色：<与网页阅读区融为一体的浅纸色，如 `#FBF7EE`>
   - 主色 / 辅色 / 强调色：<填写色值，仅作渲染指导，禁止印成文字>
5. **中文排版与留白**：
   - 标题手绘或清晰衬线/黑体；正文标签每处 **2–8 字**，绝不堆段落。
   - 画面保留 **≥25% 留白**，缩小到 ~800px 宽时汉字仍一眼可读。

## 3. 通用 System Prompt（英文更稳，每张图共用）

```markdown
Create a cohesive 16:9 editorial infographic illustration strictly matching the visual universe of the attached reference images.

ART STYLE & CHARACTER CONSISTENCY:
- Medium: <describe linework, shading, paper texture>.
- Main character / subject: <exact recurring visual details>.
- Recurring helper / metaphor symbols: <exact recurring details and prop differentiation>.
- Signature motifs: <2-4 recurring props>.

COLOR HARMONY (rendering guidance ONLY — NEVER print color names, hex codes, or palette legends as text in the image):
- Background: <warm/cool paper tone matching DESIGN.md> with generous clean whitespace around margins so it integrates seamlessly onto a light book page.
- Primary / accent colors: <list colors and their roles>.

CHINESE TYPOGRAPHY & INFOGRAPHIC CLARITY:
- Clear visual storytelling divided into legible zones with obvious reading flow (left-to-right or structured sections).
- All visible text MUST be clean, crisp, easily readable Simplified Chinese (plus exact short English code commands where specified).
- Render ONLY the exact text labels listed in the prompt. Do not add random extra captions, gibberish pseudo-characters, watermarks, or UI overlay badges.

NEGATIVE CONSTRAINTS:
- NO dark cyberpunk scenes, NO neon glows, NO photorealism, NO glossy 3D CGI, NO cluttered dense paragraphs, NO misspelled or garbled Chinese characters, NO hex codes written on canvas, NO social-media UI tags or watermarks.
```

## 4. 单张图 Prompt 文件模板（`docs/illustrations/prompts/NN-slug.md`）

```markdown
# NN · 章节名 — 图名

- Target: `public/illustrations/NN-slug.jpg`
- References: `ref-01.jpg` + `style-anchor.jpg`
- Layout: <四阶段阶梯 / 左右对比 / 分层剖面 / 路由调度台 / 循环闭环>

## Exact Text Labels (ONLY these may appear in the image)
- Main Title: `<4–10 字主标题>`
- Zone 1: `<2–8 字>`
- Zone 2: `<2–8 字>`
- Footer Takeaway: `<8–16 字一句话结论>`

## Scene Prompt
<Combine System Prompt + concrete visual composition for each zone>
```
