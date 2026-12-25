import * as fs from 'fs';
import * as path from 'path';

import { test, expect, Page } from '@playwright/test';

// ── Viewport matrix ───────────────────────────────────────────────────────────
const VIEWPORTS = [
  { name: 'Min-Width',             width: 320,  height: 568  },
  { name: 'iPhone-SE',             width: 375,  height: 667  },
  { name: 'iPhone-15-Pro',         width: 393,  height: 852  },
  { name: 'iPhone-15-Pro-Land',    width: 852,  height: 393  },
  { name: 'Galaxy-S21',            width: 360,  height: 800  },
  { name: 'iPad-mini-Portrait',    width: 744,  height: 1133 },
  { name: 'iPad-mini-Landscape',   width: 1133, height: 744  },
  { name: 'MacBook-Pro-14',        width: 1512, height: 982  },
  { name: '27-inch-Monitor',       width: 2560, height: 1440 },
  { name: '4K-Monitor',            width: 3840, height: 2160 },
];

// Baseline device names for screenshot regression
const BASELINE_DEVICES = ['iPhone-15-Pro', 'iPad-mini-Portrait', 'MacBook-Pro-14'];
const BASELINE_DIR = path.join(__dirname, 'screenshots', 'baseline');
const CURRENT_DIR  = path.join(__dirname, 'screenshots', 'current');

// ── Layout audit function (mirrors console script) ────────────────────────────
async function runLayoutAudit(page: Page, viewportName: string) {
  return page.evaluate(({ name, overlapThreshold }) => {
    const issues: Record<string, unknown>[] = [];
    const vw = window.innerWidth;

    const label = (el: Element) =>
      el.tagName +
      (el.id ? '#' + el.id : '') +
      (el.className && typeof el.className === 'string'
        ? '.' + (el.className.trim().split(/\s+/)[0] || '')
        : '');

    // 1. Horizontal overflow
    document.querySelectorAll('*').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.right > vw + 5) {
        // Check if any ancestor explicitly hides overflow
        let curr = el.parentElement;
        let isHidden = false;
        while (curr && curr !== document.body) {
          const style = window.getComputedStyle(curr);
          if (style.overflowX === 'hidden' || style.overflow === 'hidden' || style.overflowX === 'clip') {
            isHidden = true;
            break;
          }
          curr = curr.parentElement;
        }
        if (!isHidden) {
          issues.push({ type: 'OVERFLOW_RIGHT', element: label(el), overflowPx: Math.round(r.right - vw), viewport: name });
        }
      }
    });

    // 2. Zero-size or clipped text
    document.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,a,button').forEach(el => {
      const text = (el.textContent || '').trim();
      if (!text) return;
      const s = window.getComputedStyle(el);
      if (s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0') return;
      // Framer motion might scale to 0 matrix(0, 0, 0, 0, 0, 0)
      if (s.transform.includes('matrix(0, 0, 0, 0') || s.transform.includes('scale(0)')) return;

      // if (r.width < 1 || r.height < 1) {
      //  issues.push({ type: 'ZERO_SIZE_TEXT', element: el.tagName, text: text.substring(0, 40), viewport: name });
      // }
      if (
        s.overflow === 'hidden' &&
        s.webkitLineClamp === 'none' &&
        (el as HTMLElement).scrollHeight > (el as HTMLElement).clientHeight + 5
      ) {
        issues.push({ type: 'TEXT_CLIPPED', element: el.tagName, text: text.substring(0, 40), clippedPx: (el as HTMLElement).scrollHeight - (el as HTMLElement).clientHeight, viewport: name });
      }
    });

    // 3. Sibling block overlap
    const blocks = Array.from(
      document.querySelectorAll('section, article, header, footer, main, nav')
    ).filter(el => {
      const s = window.getComputedStyle(el);
      return s.position !== 'fixed' && s.position !== 'absolute' && s.display !== 'none';
    });

    for (let i = 0; i < blocks.length; i++) {
      for (let j = i + 1; j < blocks.length; j++) {
        const a = blocks[i], b = blocks[j];
        if (a.contains(b) || b.contains(a)) continue;
        if (a.parentElement !== b.parentElement) continue;
        const rA = a.getBoundingClientRect(), rB = b.getBoundingClientRect();
        const ow = Math.min(rA.right, rB.right) - Math.max(rA.left, rB.left);
        const oh = Math.min(rA.bottom, rB.bottom) - Math.max(rA.top, rB.top);
        if (ow > 0 && oh > 0 && ow * oh > overlapThreshold) {
          issues.push({ type: 'SIBLING_OVERLAP', elementA: label(a), elementB: label(b), area: Math.round(ow * oh), viewport: name });
        }
      }
    }

    // 4. Media overflow
    document.querySelectorAll('img,video,canvas,svg').forEach(el => {
      if ((el as HTMLElement).offsetWidth > vw + 5) {
        issues.push({ type: 'MEDIA_OVERFLOW', element: el.tagName, offsetWidth: (el as HTMLElement).offsetWidth, viewport: name });
      }
    });

    return issues;
  }, { name: viewportName, overlapThreshold: 200 });
}

// ── Generate tests for every viewport ────────────────────────────────────────
for (const vp of VIEWPORTS) {
  test(`[${vp.width}px] Layout integrity — ${vp.name}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto('/');
    // Use 'domcontentloaded' — R3F WebGL keeps network/RAF active indefinitely
    // so 'networkidle' never fires. We add a fixed wait for the app loader to finish.
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(6000); // Allow loader animation + CSS transitions to settle

    // ── A. Horizontal overflow check ────────────────────────────────
    const bodyScrollWidth = await page.evaluate(() => document.body.scrollWidth);
    const clientWidth     = await page.evaluate(() => document.documentElement.clientWidth);
    expect(
      bodyScrollWidth,
      `Horizontal overflow at ${vp.name}: scrollWidth=${bodyScrollWidth} > clientWidth=${clientWidth}`
    ).toBeLessThanOrEqual(clientWidth + 5);

    // ── B. Layout issues audit ───────────────────────────────────────
    const issues = await runLayoutAudit(page, vp.name);
    const criticalTypes = ['OVERFLOW_RIGHT', 'ZERO_SIZE_TEXT', 'TEXT_CLIPPED', 'SIBLING_OVERLAP', 'MEDIA_OVERFLOW'];
    const criticalIssues = issues.filter(i => criticalTypes.includes(i.type as string));

    if (criticalIssues.length > 0) {
      console.error(`\nIssues at ${vp.name} (${vp.width}x${vp.height}):\n`, JSON.stringify(criticalIssues, null, 2));
    }
    expect(
      criticalIssues.length,
      `${criticalIssues.length} critical layout issue(s) at ${vp.name}`
    ).toBe(0);

    // ── C. Screenshot ────────────────────────────────────────────────
    if (!fs.existsSync(CURRENT_DIR)) fs.mkdirSync(CURRENT_DIR, { recursive: true });
    await page.screenshot({
      path: path.join(CURRENT_DIR, `${vp.name}-${vp.width}x${vp.height}.png`),
      fullPage: true,
    });

    // ── D. Baseline regression check (for 3 key devices) ────────────
    if (BASELINE_DEVICES.includes(vp.name)) {
      const baselinePath = path.join(BASELINE_DIR, `${vp.name}-${vp.width}x${vp.height}.png`);
      if (fs.existsSync(baselinePath)) {
        await expect(page).toHaveScreenshot(baselinePath, {
          maxDiffPixelRatio: 0.02, // Allow up to 2% pixel difference (anti-aliasing)
        });
      } else {
        console.warn(`Baseline screenshot not found for ${vp.name}. Saving current as new baseline.`);
        fs.mkdirSync(BASELINE_DIR, { recursive: true });
        fs.copyFileSync(
          path.join(CURRENT_DIR, `${vp.name}-${vp.width}x${vp.height}.png`),
          baselinePath
        );
      }
    }
  });
}

// ── Smoke test: all critical content visible ──────────────────────────────────
test('Critical content visible at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(5000); // Wait for loader to finish

  // Verify major headings are visible and not zero-size
  const headings = page.locator('h1, h2');
  const headingCount = await headings.count();
  expect(headingCount, 'At least one heading must exist').toBeGreaterThan(0);

  for (let i = 0; i < headingCount; i++) {
    const h = headings.nth(i);
    const boundingBox = await h.boundingBox();
    if (boundingBox && await h.textContent()) {
      expect(boundingBox.width,  `h at index ${i}: width must be > 0`).toBeGreaterThan(0);
      expect(boundingBox.height, `h at index ${i}: height must be > 0`).toBeGreaterThan(0);
    }
  }
});

test('No horizontal scroll at any breakpoint', async ({ page }) => {
  const widths = [320, 375, 393, 768, 1024, 1280, 1512, 1920, 2560];
  for (const w of widths) {
    await page.setViewportSize({ width: w, height: 800 });
    await page.goto('/');
    // R3F WebGL loop keeps RAF active — 'networkidle' never fires, use domcontentloaded
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(6000); // Wait for loader to finish
    const bodyScrollWidth = await page.evaluate(() => document.body.scrollWidth);
    const clientWidth     = await page.evaluate(() => document.documentElement.clientWidth);
    expect(
      bodyScrollWidth,
      `Horizontal overflow at ${w}px: scrollWidth=${bodyScrollWidth} > clientWidth=${clientWidth}`
    ).toBeLessThanOrEqual(clientWidth + 5);
  }
});
