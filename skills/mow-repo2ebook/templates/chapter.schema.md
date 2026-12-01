# 章节数据 Schema（`src/chapters.js`）

内容与 UI 分离：所有章节正文、来源锚点、案例表、回忆题和行动卡集中放在数据文件里，便于统一做覆盖对照与去 AI 味扫描。

## 分篇（`PARTS`）

```js
export const PARTS = [
  { id: 'part-1', num: '一', title: '建立心智模型', subtitle: '为什么这套方法有效' },
];
```

## 单章对象（`CHAPTERS[]`）

```js
{
  id: 'ch01-slug',              // hash 路由与 localStorage 键，发布后不要改名
  num: '01',                    // 两位章节号
  partId: 'part-1',
  status: 'full',               // 'full' | 'outline'（一期骨架阶段允许其余章先用 outline）
  title: '中文主标题',
  en: 'English Subtitle',
  skillsTag: '/skill-a · /skill-b', // 侧栏与目录直接显示，便于工程师按名检索
  level: '入门',                // 真实门槛，不硬编码全书“零基础可读”
  minutes: 20,                  // 预计首轮阅读 + 实验时长（不含真实项目实践）
  lead: '一句话点明本章要解决的问题。',
  goal: '读完本章能做出什么判断（而非泛泛的“了解概念”）。',
  labId: 'lab-slug',            // 交给 ChapterLab 分发到对应实验组件

  // 放在章节最开头 <header> 内，与标题组成首屏 Banner；不要显示 kicker 与可见放大按钮
  illustration: {
    src: './illustrations/01-slug.jpg',
    alt: '对画面内容与核心信息的无障碍描述',
    caption: '一行说明图意的图注。',
  },

  // 30 秒速览模式 & 任务现场
  execCard: {
    when: '什么时候该用这一章的方法。',
    rules: [
      '核心判断 1',
      '核心判断 2',
      '核心判断 3',
    ],
    prompt: '可直接复制给 AI 用的真实示例提示词。',
    skills: ['/skill-a', '/skill-b'],
  },

  // 右侧原文抽屉关联文件（支持单文件或多文件 Tab）
  sources: [
    {
      label: 'SKILL.md',
      path: 'skills/example/SKILL.md', // 相对 sources/<repo>/ 的路径
      anchors: ['heading or keyword'],
    },
  ],

  // 正文小节（每节带轻量来源徽章与原文定位锚点）
  sections: [
    {
      id: 'sec-0',
      title: '小节标题',
      badge: '仓库规范',         // 推荐枚举：仓库规范 | 作者访谈 | 教学推演 | 工程边界
      sourcePath: 'skills/example/SKILL.md', // 多文件抽屉可选指定对应 Tab
      anchor: 'exact phrase in source file', // 供右侧抽屉自动高亮定位
      paragraphs: [
        '第一段中文讲解……',
        '第二段中文讲解……',
      ],
    },
  ],

  // 结构化对照表 / 案例表
  table: {
    caption: '表标题（注明来源或教学假设）',
    headers: ['维度', '做法 A', '做法 B'],
    rows: [
      ['场景 1', '…', '…'],
    ],
  },

  // 3 道解释性回忆题（先答再展开，问“为什么”或“怎么判断”）
  recalls: [
    {
      q: '问题？',
      hint: '给思考方向，不剧透答案。',
      answer: '清晰因果解释。',
    },
  ],

  // 真实项目迁移任务
  transfer: '打开你手头正在开发的仓库，对照本章标准检查……并记录……',
}
```

## 去 AI 味受保护字段

跑润色时只改 `lead`、`goal`、`execCard.when/rules`、`sections[].paragraphs`、`recalls[].hint/answer`、`transfer`、`illustration.caption` 中的散文语句；以下字段默认不动，改完必须脚本对照：
- `id`、`num`、`partId`、`labId`
- `sources[].path`、`sections[].anchor`
- 代码片段、命令名（`/xxx`）、数值参数、对照表核心事实
