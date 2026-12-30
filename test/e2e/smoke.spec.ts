import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Portfolio smoke suite', () => {
  test('desktop loads with zero console errors, no overflow, and working docs', async ({
    page,
    request,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('response', (res) => {
      if (res.status() >= 400) {
        const url = res.url();
        // Vercel Analytics script only exists on Vercel deployments, not vite preview.
        if (url.includes('/_vercel/')) return;
        errors.push(`HTTP ${res.status()} ${url}`);
      }
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (
          text.includes('ipify.org') ||
          text.includes('vercel-insights') ||
          text.includes('va.vercel-scripts') ||
          text.includes('/_vercel/') ||
          text.startsWith('Failed to load resource: the server responded with a status of 404')
        ) {
          return;
        }
        errors.push(text);
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: 'About' })).toBeVisible({
      timeout: 10_000,
    });

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);

    // Command menu opens, filters, and closes cleanly.
    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog', { name: 'Command menu' });
    await expect(dialog).toBeVisible();
    await dialog.getByLabel('Search commands').fill('Dinero');
    await expect(
      dialog.getByRole('button', { name: /Dinero case study/i }),
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    // All 5 TV project channels switch and render.
    const projects = page.locator('#projects');
    for (let ch = 1; ch <= 5; ch++) {
      await projects
        .getByRole('button', { name: new RegExp(`^Channel ${ch},`) })
        .click();
      await expect(projects.getByText(`CHANNEL ${ch} OF 5`)).toBeVisible();
    }
    // Channel 4 exposes cost drag & half-Kelly controls.
    await projects.getByRole('button', { name: /^Channel 4,/ }).click();
    await expect(projects.getByText('Cost / trade')).toBeVisible();
    await expect(projects.getByLabel(/half-Kelly/i)).toBeVisible();

    // Static documents, SPA notes routes, and kill-switch SW return HTTP 200.
    for (const path of [
      '/reports/vanta-nifty500.html',
      '/projects/dinero.html',
      '/notes',
      '/notes/',
      '/notes/intraday-momentum-costs',
      '/notes/dinero-local-first',
      '/notes/pixel-bengaluru-canvas',
      '/sw.js',
    ]) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(200);
    }

    // Legacy /writing/* URLs redirect permanently (308) to /notes/*.
    for (const [from, expectedLocation] of [
      ['/writing', '/notes'],
      ['/writing/', '/notes'],
      [
        '/writing/intraday-momentum-costs.html',
        '/notes/intraday-momentum-costs',
      ],
    ] as const) {
      const res = await request.get(from, { maxRedirects: 0 });
      expect(res.status(), from).toBe(308);
      expect(res.headers()['location'], from).toBe(expectedLocation);
    }

    expect(errors).toEqual([]);
  });

  test('mobile viewport (390x844) has zero horizontal overflow', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: 'About' })).toBeVisible({
      timeout: 10_000,
    });
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
  });

  for (const scheme of ['light', 'dark'] as const) {
    test(`axe color-contrast passes in ${scheme} mode`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      await expect(page.getByRole('heading', { name: 'About' })).toBeVisible({
        timeout: 10_000,
      });

      const results = await new AxeBuilder({ page })
        .withRules([
          'color-contrast',
          'label-content-name-mismatch',
          'scrollable-region-focusable',
        ])
        .analyze();
      expect(
        results.violations,
        JSON.stringify(
          results.violations.map((v) => ({
            id: v.id,
            nodes: v.nodes.map((n) => n.html),
          })),
          null,
          2,
        ),
      ).toEqual([]);
    });
  }

  test('legacy SW kill-switch clears old caches and unregisters itself', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    // Seed a legacy cache mimicking aditya-portfolio-v1.0.0.
    await page.evaluate(async () => {
      const cache = await caches.open('aditya-portfolio-v1.0.0');
      await cache.put('/stale.txt', new Response('old'));
    });

    await page.evaluate(async () => {
      await navigator.serviceWorker.register('/sw.js');
    });

    // Wait for activate + cache deletion + self-unregister without hanging on .ready.
    await expect
      .poll(async () =>
        page.evaluate(async () => ({
          hasLegacyCache: (await caches.keys()).includes(
            'aditya-portfolio-v1.0.0',
          ),
          regs: (await navigator.serviceWorker.getRegistrations()).length,
        })),
      )
      .toEqual({ hasLegacyCache: false, regs: 0 });
  });

  test('notes SPA index, articles, filtering, 404, and cross-route nav work cleanly', async ({
    page,
  }) => {
    const routes = [
      '/notes',
      '/notes/intraday-momentum-costs',
      '/notes/dinero-local-first',
      '/notes/pixel-bengaluru-canvas',
    ];
    for (const vp of [
      { width: 390, height: 844 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(vp);
      for (const route of routes) {
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible({
          timeout: 10_000,
        });
        if (route === '/notes') {
          await expect(page).toHaveTitle('Notes | Aditya Rawal');
        }
        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth >
            document.documentElement.clientWidth,
        );
        expect(overflow, `${route} @ ${vp.width}x${vp.height}`).toBe(false);
      }
    }

    // Filter chips update URL query string and survive reload.
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/notes', { waitUntil: 'domcontentloaded' });
    await page.getByRole('radio', { name: /Research/i }).click();
    await expect(page).toHaveURL(/\?topic=research$/);
    await expect(page.locator('.np-note-card[data-topic="research"]')).toBeVisible();
    await expect(page.locator('.np-note-card[data-topic="systems"]')).toHaveCount(0);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('radio', { name: /Research/i })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    await page.getByRole('radio', { name: /^All/i }).click();
    await expect(page.locator('.np-note-card[data-topic="systems"]')).toBeVisible();

    // Unknown note slug renders native 404 screen cleanly.
    await page.goto('/notes/no-such-note', { waitUntil: 'domcontentloaded' });
    await expect(
      page.getByRole('heading', { level: 1, name: /That note isn’t here/i }),
    ).toBeVisible();

    // Purple Line track stays vertically centered through all 4 station dots.
    await page.goto('/notes', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const maxTrackDelta = await page.evaluate(() => {
      const ul = document.querySelector('.np-metro-line');
      if (!ul) return 999;
      const ulRect = ul.getBoundingClientRect();
      const trackStyle = getComputedStyle(ul, '::before');
      const trackCenter =
        ulRect.top +
        parseFloat(trackStyle.top) +
        parseFloat(trackStyle.height) / 2;
      return Math.max(
        ...[...ul.querySelectorAll('a')].map((a) => {
          const r = a.getBoundingClientRect();
          const padTop = parseFloat(getComputedStyle(a).paddingTop);
          const dotH = parseFloat(getComputedStyle(a, '::before').height);
          return Math.abs(r.top + padTop + dotH / 2 - trackCenter);
        }),
      );
    });
    expect(maxTrackDelta, 'Purple Line vertical alignment delta (px)').toBeLessThanOrEqual(0.5);

    // Clicking Research / Dinero from /notes brings readers back to /notes.
    await page.locator('.np-metro-line a', { hasText: 'Research' }).click();
    await expect(page).toHaveURL(/\/reports\/vanta-nifty500\.html\?from=%2Fnotes$/);
    const vantaBack = page.locator('a[data-back-link]').first();
    await expect(vantaBack).toHaveText('← Back to notes');
    await vantaBack.click();
    await expect(page).toHaveURL(/\/notes$/);

    await page.locator('.np-metro-line a', { hasText: 'Dinero' }).click();
    await expect(page).toHaveURL(/\/projects\/dinero\.html\?from=%2Fnotes$/);
    const dineroBack = page.locator('a[data-back-link]').first();
    await expect(dineroBack).toHaveText('← Back to notes');
    await dineroBack.click();
    await expect(page).toHaveURL(/\/notes$/);

    // From a specific note article, report back link returns to that exact note.
    await page.goto('/notes/intraday-momentum-costs', {
      waitUntil: 'domcontentloaded',
    });
    await page
      .getByRole('link', { name: /Read VANTA NIFTY 500 report/i })
      .click();
    await expect(page).toHaveURL(
      /\/reports\/vanta-nifty500\.html\?from=%2Fnotes%2Fintraday-momentum-costs$/,
    );
    const articleBack = page.locator('a[data-back-link]').first();
    await expect(articleBack).toHaveText('← Back to note');
    await articleBack.click();
    await expect(page).toHaveURL(/\/notes\/intraday-momentum-costs$/);

    // Invalid external ?from= target is rejected (no open redirect).
    await page.goto('/reports/vanta-nifty500.html?from=https://evil.com', {
      waitUntil: 'domcontentloaded',
    });
    await expect(page.locator('a[data-back-link]').first()).toHaveAttribute(
      'href',
      '/#research',
    );

    // Navigating back to city root does not leak Notes styles or overflow.
    await page.goto('/notes/no-such-note', { waitUntil: 'domcontentloaded' });
    await page.getByRole('link', { name: /Back to city/i }).click();
    await expect(page.getByRole('heading', { name: 'About' })).toBeVisible({
      timeout: 10_000,
    });
    const cityOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );
    expect(cityOverflow, 'city overflow after /notes -> /').toBe(false);
  });

  for (const scheme of ['light', 'dark'] as const) {
    for (const route of ['/notes', '/notes/intraday-momentum-costs']) {
      test(`notes axe color-contrast passes on ${route} in ${scheme} mode`, async ({
        page,
      }) => {
        await page.emulateMedia({ colorScheme: scheme });
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible({
          timeout: 10_000,
        });

        const results = await new AxeBuilder({ page })
          .withRules(['color-contrast'])
          .analyze();
        expect(
          results.violations,
          JSON.stringify(
            results.violations.map((v) => ({
              id: v.id,
              nodes: v.nodes.map((n) => n.html),
            })),
            null,
            2,
          ),
        ).toEqual([]);
      });
    }
  }
});
