---
name: mow-repo2ebook
description: 把源码仓库（skill 库、插件、框架等）做成可交互的中文电子书：固定版本的原文对照、按教学设计组织的章节、每章交互实验、风格统一的插图、离线单文件与 GitHub Pages 发布，并在交付前做一轮去 AI 味审校。分阶段推进，关键决策处停下来由人拍板。Use when 用户想把某个 GitHub repo / skill 仓库"做成电子书""做成交互读本""详细解读源码"，或要延续、更新这类交互式源码电子书。
---

# Repo → 交互电子书

把源码仓库讲透，给人读，不是给 AI 读。成品范例：
- 《感知之书》https://github.com/Kiokku/ui-motion-book → https://kiokku.github.io/ui-motion-book/
- 《后厨之艺》https://github.com/Kiokku/pstackbook → https://kiokku.github.io/pstackbook/

动手前可先看这两个示例仓库里的 `docs/`，它们是本 skill 的活样本。

## 铁律

1. **不能一次做完。** 按下面的阶段推进，遇到 🛑 就停下来，用选择题把决策交给用户，拿到答复再继续。用户说"一起改""可以"之前，不进入下一批。
2. **原文与教学分开。** 原仓库固定到某个 commit，原文逐字保留；中文正文是教学改写，不是翻译。作者主张、本书补充、教学简化三者必须能区分。用户问"原文有这句吗"，先查快照再回答，查不到就承认是本书补充。
3. **先样章，后全量。** 视觉、文风、实验手感、审查标准，都先在 1–3 章上定下来。
4. **去 AI 味是交付前的必经阶段**，先列清单不改，用户确认后分批改。见 [DESLOP.md](references/DESLOP.md)。
5. **测试通过不等于做好。** 每轮都要实际截图看（桌面 1440 / 手机 390 / 320），改完导入或清理代码后必须在浏览器里打开一次（《感知之书》曾因误删一个图标 import 黑屏）。

## 阶段与人工关卡

| # | 阶段 | 产出 | 🛑 必须问用户的 |
|---|---|---|---|
| 0 | 立项 | 目标读者、阅读目的 | 读者是谁？目的是"系统学会背后的知识"还是"快速搞懂 repo 怎么用"？除仓库外还要收集哪些资料（作者访谈、X、个人知识库/收藏工具）？ |
| 1 | 仓库分析 + 资料收集 | `docs/repo-analysis.md`、`docs/research-sources.md`、`sources/<repo>/` 快照 | — |
| 2 | 全书规划 | `docs/book-plan.md` | 书名（给 3 个候选）、章节粒度（一 skill 一章 or 按主题重组）、哪些外围内容保留、分几期 |
| 3 | 视觉方向 | 2–3 条路线的**概念图** | 选哪条路线（必须先看图再选，别只用文字描述） |
| 4 | 骨架 + 序章 + 样章 | 可运行的书、离线 HTML | 样章的深度、文风、实验手感是否 OK |
| 5 | 插图 | `STYLE-BIBLE.md` + 1 张锚定样图 | 画风与样图是否通过；通过后才批量生成 |
| 6 | 全量补齐 | 全部章节 + 覆盖对照表 | 有无章节要合并、删减 |
| 7 | 去 AI 味 | 问题清单（不改文件） | 改哪几批 |
| 8 | 发布 | GitHub public repo + Pages | 仓库名、是否公开 |
| 9 | 上游同步（后续） | 版本差异 → 章节映射 | 新增 skill 放哪一章 |

每个阶段的具体做法和检查项见 [WORKFLOW.md](references/WORKFLOW.md)。

## 参考文档

- [WORKFLOW.md](references/WORKFLOW.md)：逐阶段步骤、产出文件、提问模板
- [BOOK-STRUCTURE.md](references/BOOK-STRUCTURE.md)：全书与单章的组织方式、首屏、速查、导航
- [SOURCE-MAPPING.md](references/SOURCE-MAPPING.md)：固定快照、右侧原文面板随阅读补全、来源徽章、上游同步
- [PEDAGOGY.md](references/PEDAGOGY.md)：教学设计、七条章节审查标准、交互实验原则
- [ILLUSTRATION.md](references/ILLUSTRATION.md)：插图风格圣经、参考图锚定、Banner 规范
- [DESLOP.md](references/DESLOP.md)：中文技术书稿去 AI 味方法（含真实改写对照）
- [ENGINEERING.md](references/ENGINEERING.md)：技术栈、离线导出、测试、Pages 部署、已踩的坑

## 工具

- `scripts/deslop-scan.mjs <src目录或文件...>`：扫描中文正文的 AI 味嫌疑（翻译腔词、模板句、分号密集段、破折号、编辑痕迹、归因公式开头），输出 file:line 清单和统计。只负责找，改不改由人定。
- `templates/`：`export-book.mjs`（自动内联 public/ 与 dist/assets 的离线单文件导出）、`playwright.config.js`、`book.spec.template.js`、`deploy-pages.yml`、`chapter.schema.md`、`STYLE-BIBLE.template.md`。

## 完成定义

- 每章都能对照固定版本原文，并有：目标、讲解、实验、案例/对照表、3 道解释性回忆题、带回自己项目的任务。
- `npm run export && npm test` 全过（axe 0 违规、390px 无横向溢出、离线 HTML 零网络请求）。
- 去 AI 味阶段做完，并按用户确认的批次改完。
- 已部署且线上 URL 返回 200；README 写明来源版本与许可。
