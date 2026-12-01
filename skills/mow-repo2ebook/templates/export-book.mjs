/**
 * export-book.mjs — 将 Vite 构建产物与 public/ 静态资源打包为单文件离线 HTML
 *
 * 用法：
 *   npm run build && node scripts/export-book.mjs [书名]
 *   或配置 package.json: "export": "npm run build && node scripts/export-book.mjs 书名"
 *
 * 要求：
 *   - vite.config.js 设置 base: './'
 *   - 页面与代码引用 public/ 下的静态资源统一使用 './...' 或 '/...' 路径
 */

import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const MIME = {
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
};

async function walkFiles(dir, base = dir) {
  const results = [];
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return results;
  }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      results.push(...(await walkFiles(full, base)));
    } else if (e.isFile()) {
      const ext = path.extname(e.name).toLowerCase();
      if (MIME[ext]) {
        results.push({
          full,
          rel: path.relative(base, full).split(path.sep).join('/'),
          mime: MIME[ext],
        });
      }
    }
  }
  return results;
}

const bookTitle = process.argv[2] || process.env.BOOK_TITLE || 'ebook';
let html = await readFile('dist/index.html', 'utf8');

const scriptMatch = html.match(/<script[^>]+src="([^"]+)"[^>]*><\/script>/);
const styleMatch = html.match(/<link[^>]+href="([^"]+\.css)"[^>]*>/);
if (!scriptMatch || !styleMatch) {
  throw new Error('Could not locate built JS/CSS assets in dist/index.html');
}

const scriptRel = scriptMatch[1].replace(/^\.?\//, '');
const styleRel = styleMatch[1].replace(/^\.?\//, '');
let js = await readFile(path.join('dist', scriptRel), 'utf8');
let css = await readFile(path.join('dist', styleRel), 'utf8');

// Collect assets from public/ and dist/assets/ (for Vite-hashed non-JS/CSS assets)
const publicAssets = await walkFiles('public');
const distAssets = (await walkFiles('dist/assets', 'dist')).filter(
  (a) => a.rel !== scriptRel && a.rel !== styleRel
);

const seenRel = new Set();
const allAssets = [];
for (const asset of [...publicAssets, ...distAssets]) {
  if (seenRel.has(asset.rel)) continue;
  seenRel.add(asset.rel);
  allAssets.push(asset);
}

let inlinedCount = 0;
for (const asset of allAssets) {
  const needles = [`./${asset.rel}`, `/${asset.rel}`];
  const usedInHtml = needles.some((n) => html.includes(n));
  const usedInCss = needles.some((n) => css.includes(n));
  const usedInJs = needles.some((n) => js.includes(n));
  if (!usedInHtml && !usedInCss && !usedInJs) continue;

  const b64 = (await readFile(asset.full)).toString('base64');
  const dataUri = `data:${asset.mime};base64,${b64}`;
  for (const needle of needles) {
    if (usedInHtml) html = html.split(needle).join(dataUri);
    if (usedInCss) css = css.split(needle).join(dataUri);
    if (usedInJs) js = js.split(needle).join(dataUri);
  }
  inlinedCount++;
}

const outHtml = html
  .replace(
    /<script[^>]+src="[^"]+"[^>]*><\/script>/,
    () => `<script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>`
  )
  .replace(/<link[^>]+href="[^"]+\.css"[^>]*>/, () => `<style>${css}</style>`);

await mkdir('output', { recursive: true });
const outPath = path.join('output', `${bookTitle}.html`);
await writeFile(outPath, outHtml);
console.log(
  `Exported ${outPath} (${Math.round(Buffer.byteLength(outHtml) / 1024)} KiB), inlined ${inlinedCount} assets.`
);
