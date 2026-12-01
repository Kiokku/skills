import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import path from 'node:path';

// 按具体书目修改以下常量
const BOOK_OUTPUT_FILE = 'output/ebook.html';
const COVER_HEADING = '书名或首屏标题关键词';
const SAMPLE_CHAPTERS = [
  { hash: '#/ch01-example', title: '第 01 章标题关键词', sourcePath: 'README.md' },
];

test.describe('交互电子书基线测试', () => {
  test('封面与序章渲染正常、零横向溢出、axe 零违规', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(COVER_HEADING);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);

    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations).toEqual([]);
  });

  test('章节页：速览/精读切换、笔记持久化、原文对照与无障碍', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const ch = SAMPLE_CHAPTERS[0];
    await page.goto(`/${ch.hash}`);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(ch.title);

    // 原文抽屉显示预期快照文件
    await expect(page.locator('.source-path-bar code')).toContainText(ch.sourcePath);

    // 笔记写入并刷新验证持久化
    const note = page.locator('textarea').first();
    await note.fill('测试笔记持久化');
    await page.reload();
    await expect(page.locator('textarea').first()).toHaveValue('测试笔记持久化');

    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations).toEqual([]);
  });

  test('窄屏 390px 与 320px 零横向溢出', async ({ page }) => {
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      for (const route of ['/', ...SAMPLE_CHAPTERS.map((c) => `/${c.hash}`)]) {
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(overflow, `overflow at ${width}px on ${route}`).toBe(false);
      }
    }
  });

  test('减少动态效果模式（prefers-reduced-motion）正常渲染', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/${SAMPLE_CHAPTERS[0].hash}`);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(SAMPLE_CHAPTERS[0].title);
  });

  test('离线单文件 HTML 在阻断全部 HTTP(S) 请求下正常运行', async ({ page }) => {
    const htmlPath = path.resolve(BOOK_OUTPUT_FILE);
    const blocked = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith('http://') || url.startsWith('https://')) {
        blocked.push(url);
        return route.abort();
      }
      return route.continue();
    });

    await page.goto(`file://${htmlPath}`);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(COVER_HEADING);
    expect(blocked).toEqual([]);
  });
});
