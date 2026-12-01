# Kiokku Skills

面向 AI 编程助手（Codex、Claude Code、Cursor、Antigravity 等）的个人开源 Agent Skills 合集。

## 安装

使用 [skills](https://skills.sh/) CLI 一键安装：

```bash
# 安装整个合集（交互选择需要的 skill）
npx skills add Kiokku/skills

# 仅安装指定 skill
npx skills add Kiokku/skills --skill mow-repo2ebook
```

## 收录清单

| Skill | 简介 | 入口 |
| --- | --- | --- |
| `mow-repo2ebook` | 把任意源码仓库（skill 库、插件、框架等）做成可交互的中文电子书：固定版本原文对照、教学设计、交互实验、风格统一插图、离线单文件、GitHub Pages 发布与去 AI 味审校。分阶段推进，关键决策交由人拍板。 | [SKILL.md](skills/mow-repo2ebook/SKILL.md) |

## 用 `mow-repo2ebook` 制作的公开范例

- **《感知之书》**（解读 `emilkowalski/skills`）：[在线阅读](https://kiokku.github.io/ui-motion-book/) · [仓库](https://github.com/Kiokku/ui-motion-book)
- **《后厨之艺》**（解读 `cursor/plugins/pstack`）：[在线阅读](https://kiokku.github.io/pstackbook/) · [仓库](https://github.com/Kiokku/pstackbook)

## License

[MIT](LICENSE)
