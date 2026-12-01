#!/usr/bin/env node
/**
 * deslop-scan.mjs — 中文电子书正文去 AI 味嫌疑扫描器
 *
 * 用法：
 *   node scripts/deslop-scan.mjs <dir-or-file...> [--max 15] [--json]
 *
 * 只负责找线索与统计，不自动改写。改不改按 references/DESLOP.md 由人确认。
 */

import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const EXTENSIONS = new Set(['.js', '.jsx', '.ts', '.tsx', '.md', '.mdx']);
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', 'sources', 'output', 'test-results', 'playwright-report']);
const CJK_RE = /[\u4e00-\u9fff]/;

const RULES = [
  {
    id: 'meta-edit',
    label: '维护过程 / 上一稿残留 (§25)',
    priority: '高',
    test: (line) =>
      line.match(
        /更新后的原文|新版原文|上一稿|原快照自述|不把修改文字当成|不代表.*已经审查通过|本书运行时仍使用/
      ),
  },
  {
    id: 'defensive-disclaimer',
    label: '重复免责尾句',
    priority: '高',
    test: (line) =>
      line.match(
        /不是经本书验证|并不在电子书里运行|不表示阅读或学习它会自动|不把.*当成.*保证|不是给生产业务/
      ),
  },
  {
    id: 'jargon',
    label: '黑话与泛用大词',
    priority: '高',
    test: (line) =>
      line.match(
        /关联资产|收录资产|练习足迹|线性图标语汇|赋能|抓手|沉淀|锻造|焊死|铸进|心智资产|方法论闭环/
      ),
  },
  {
    id: 'translationese',
    label: '英译中翻译腔',
    priority: '高',
    test: (line) =>
      line.match(
        /活体应用|活体进程|耐久教训|调试表面|语言卫生|可判真伪|退出谓词|高信噪比|读完这一章，你将能够|解释性回忆检验|适用现场|每个孩子都|在有意义的轴上|进行[\u4e00-\u9fff]{2,4}(?:处理|操作|优化|分析)/
      ),
  },
  {
    id: 'hyperbole',
    label: '夸张修饰 / 空洞拔高',
    priority: '中',
    test: (line) =>
      line.match(
        /极其利落|极其鲜明|颇具挑衅|跃升一个量级|原形毕露|致命天敌|真正的引擎|颠覆性|降维打击|毫无疑问/
      ),
  },
  {
    id: 'template-syntax',
    label: 'AI 模板句式（不是…而是… / 首先…其次…）',
    priority: '中',
    test: (line) =>
      line.match(/不是[^，。；\n]{2,26}，而是|并不是[^，。；\n]{2,26}，而是|首先[^。\n]{2,40}其次/),
  },
  {
    id: 'semicolon-dense',
    label: '分号压缩清单体（单行 ≥2 个中文分号）',
    priority: '中',
    test: (line) => {
      const count = (line.match(/；/g) || []).length;
      if (count >= 2) return [`分号×${count}`];
      return null;
    },
  },
  {
    id: 'em-dash',
    label: '破折号高频（单行 ≥2 个 ——）',
    priority: '低',
    test: (line) => {
      const count = (line.match(/——/g) || []).length;
      if (count >= 2) return [`——×${count}`];
      return null;
    },
  },
  {
    id: 'formulaic-attribution',
    label: '公式化归因开头（原文… / 原 Skill…）',
    priority: '低',
    test: (line) => {
      const trimmed = line.replace(/^[\s'"`,([{:\->*#]+/, '');
      return trimmed.match(/^(?:原文|原\s*Skill|原作者|该\s*Skill)(?=[\u4e00-\u9fff])/);
    },
  },
];

async function collectFiles(targets) {
  const out = [];
  async function walk(p) {
    let info;
    try {
      info = await stat(p);
    } catch {
      console.error(`Warning: path not found: ${p}`);
      return;
    }
    if (info.isFile()) {
      if (EXTENSIONS.has(path.extname(p))) out.push(p);
      return;
    }
    if (info.isDirectory()) {
      const entries = await readdir(p, { withFileTypes: true });
      for (const e of entries) {
        if (SKIP_DIRS.has(e.name)) continue;
        await walk(path.join(p, e.name));
      }
    }
  }
  for (const t of targets) await walk(t);
  return out.sort();
}

function makeSnippet(line, matchText) {
  const clean = line.trim().replace(/\s+/g, ' ');
  if (clean.length <= 110) return clean;
  const idx = matchText ? clean.indexOf(matchText) : -1;
  if (idx === -1) return `${clean.slice(0, 108)}…`;
  const start = Math.max(0, idx - 32);
  const end = Math.min(clean.length, idx + matchText.length + 60);
  return `${start > 0 ? '…' : ''}${clean.slice(start, end)}${end < clean.length ? '…' : ''}`;
}

function parseArgs(argv) {
  const targets = [];
  let maxPerRule = 15;
  let asJson = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') asJson = true;
    else if (a === '--max' && argv[i + 1]) maxPerRule = Number(argv[++i]) || 15;
    else if (a === '-h' || a === '--help') {
      console.log('Usage: node scripts/deslop-scan.mjs <dir-or-file...> [--max 15] [--json]');
      process.exit(0);
    } else targets.push(a);
  }
  return { targets, maxPerRule, asJson };
}

const { targets, maxPerRule, asJson } = parseArgs(process.argv.slice(2));
if (targets.length === 0) {
  console.error('Error: provide at least one file or directory to scan.');
  process.exit(1);
}

const files = await collectFiles(targets);
const findings = Object.fromEntries(RULES.map((r) => [r.id, []]));
let totalEmDash = 0;
let totalSemicolon3Plus = 0;
let cjkLines = 0;

for (const file of files) {
  const content = await readFile(file, 'utf8');
  const lines = content.split('\n');
  let inCodeFence = false;
  const isMd = file.endsWith('.md') || file.endsWith('.mdx');

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (isMd && /^\s*```/.test(line)) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) continue;
    if (!CJK_RE.test(line)) continue;
    // Skip single-line JS comments that are developer notes
    if (/^\s*\/\//.test(line)) continue;

    cjkLines++;
    totalEmDash += (line.match(/——/g) || []).length;
    if ((line.match(/；/g) || []).length >= 3) totalSemicolon3Plus++;

    const rel = path.relative(process.cwd(), file) || file;
    for (const rule of RULES) {
      const m = rule.test(line);
      if (m) {
        findings[rule.id].push({
          file: rel,
          line: i + 1,
          match: m[0],
          snippet: makeSnippet(line, m[0].startsWith('分号×') || m[0].startsWith('——×') ? '' : m[0]),
        });
      }
    }
  }
}

if (asJson) {
  console.log(
    JSON.stringify(
      {
        filesScanned: files.length,
        cjkLines,
        totalEmDash,
        totalSemicolon3Plus,
        summary: RULES.map((r) => ({
          id: r.id,
          label: r.label,
          priority: r.priority,
          count: findings[r.id].length,
        })),
        findings,
      },
      null,
      2
    )
  );
  process.exit(0);
}

console.log(`扫描文件：${files.length} 个（含中文行 ${cjkLines} 行）`);
console.log(`全书破折号「——」总计：${totalEmDash} 处；单行 ≥3 分号超高密度行：${totalSemicolon3Plus} 处\n`);
console.log('| 优先级 | 类别 | 命中数 |');
console.log('| --- | --- | ---: |');
for (const r of RULES) {
  console.log(`| ${r.priority} | ${r.label} | ${findings[r.id].length} |`);
}

for (const r of RULES) {
  const list = findings[r.id];
  if (!list.length) continue;
  console.log(`\n### [${r.priority}] ${r.label}（共 ${list.length} 处）`);
  for (const item of list.slice(0, maxPerRule)) {
    console.log(`- ${item.file}:${item.line}  [${item.match}]  ${item.snippet}`);
  }
  if (list.length > maxPerRule) {
    console.log(`  … 其余 ${list.length - maxPerRule} 处已省略（可加 --max 999 查看全部）`);
  }
}
