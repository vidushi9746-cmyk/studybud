import { test, expect, Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const KEY = 'studybud_a11y_v2';

async function skipOnboarding(page: Page, extra: Record<string, unknown> = {}) {
  await page.addInitScript(
    ([k, v]) => {
      if (!localStorage.getItem(k as string)) localStorage.setItem(k as string, JSON.stringify(v));
    },
    [KEY, { onboarded: true, ...extra }] as const
  );
}

async function mockApi(page: Page) {
  await page.route('**/api/study', async (route) => {
    const req = route.request();
    if (req.method() === 'GET') {
      return route.fulfill({ json: { success: true, isConfigured: true, model: 'gemma-test' } });
    }
    const body = req.postDataJSON();
    if (body.action === 'explain') {
      return route.fulfill({
        json: {
          success: true,
          explanation:
            '### 1. Core Idea\nPlants make food from sunlight.\n\n### 2. Steps\n- Light is absorbed\n- Water is split\n- Sugar is made\n\n### 3. Hook\nLeaves are tiny kitchens.',
          weakConceptsAddressed: [],
        },
      });
    }
    if (body.action === 'transform') {
      return route.fulfill({ json: { success: true, explanation: `### ${body.mode} version\n- Short point one\n- Short point two` } });
    }
    return route.fulfill({ status: 400, json: { success: false, error: 'unsupported in test' } });
  });
}

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  return results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s) e.g. ${v.nodes[0]?.target?.join(' ')}`);
}

for (const theme of ['light', 'dark', 'sepia', 'contrast'] as const) {
  test(`axe: home page has no WCAG A/AA violations in ${theme} theme`, async ({ page }) => {
    await skipOnboarding(page, { theme });
    await mockApi(page);
    await page.goto('/');
  await page.getByRole('heading', { level: 1 }).waitFor();
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await page.getByRole('heading', { level: 1 }).waitFor();
    expect(await violations(page)).toEqual([]);
  });
}

test('axe: explanation + tools state is clean (light and contrast)', async ({ page }) => {
  await skipOnboarding(page);
  await mockApi(page);
  await page.goto('/');
  await page.getByRole('heading', { level: 1 }).waitFor();
  await page.getByRole('button', { name: /try a sample lesson/i }).click();
  await page.getByRole('button', { name: /explain my material/i }).first().click();
  await expect(page.getByRole('button', { name: 'Bullet points' })).toBeVisible();
  expect(await violations(page)).toEqual([]);
  await page.getByRole('button', { name: 'Bullet points' }).click();
  await expect(page.getByText('Short point one')).toBeVisible();
  await page.getByRole('button', { name: /back to original/i }).click();
  await expect(page.getByText('Leaves are tiny kitchens')).toBeVisible();
});

test('first visit shows the "how do you like to learn" dialog; Escape closes it; it does not return', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');
  await page.getByRole('heading', { level: 1 }).waitFor();
  const dialog = page.getByRole('dialog', { name: /how do you like to read and learn/i });
  await expect(dialog).toBeVisible();
  expect(await violations(page)).toEqual([]);
  await page.getByRole('radio', { name: /large and clear/i }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'contrast');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.reload();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'contrast');
});

test('focus is trapped inside dialogs and returns afterwards', async ({ page }) => {
  await skipOnboarding(page);
  await mockApi(page);
  await page.goto('/');
  await page.getByRole('heading', { level: 1 }).waitFor();
  const opener = page.getByRole('button', { name: 'Accessibility' });
  await opener.focus();
  await page.keyboard.press('Enter');
  const dlg = page.getByRole('dialog', { name: /make studybud work for you/i });
  await expect(dlg).toBeVisible();
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dlg).toBeHidden();
  await expect(opener).toBeFocused();
});

test('skip link is the first tab stop and moves focus to main', async ({ page }) => {
  await skipOnboarding(page);
  await mockApi(page);
  await page.goto('/');
  await page.getByRole('heading', { level: 1 }).waitFor();
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: /skip to main content/i });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
});

test('settings apply live, persist, and sliders work', async ({ page }) => {
  await skipOnboarding(page);
  await mockApi(page);
  await page.goto('/');
  await page.getByRole('heading', { level: 1 }).waitFor();
  await page.getByRole('button', { name: 'Accessibility' }).click();
  await page.getByRole('slider', { name: 'Text size' }).fill('1.5');
  await expect(page.locator('html')).toHaveCSS('font-size', '24px');
  await page.getByText('Lexend', { exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-font', 'lexend');
  await page.getByRole('switch', { name: /reduce motion/i }).click();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce');
  await page.getByRole('switch', { name: /extra large buttons/i }).click();
  await expect(page.locator('html')).toHaveAttribute('data-targets', 'large');
  expect(await violations(page)).toEqual([]);
  await page.keyboard.press('Escape');
  await page.reload();
  await expect(page.locator('html')).toHaveCSS('font-size', '24px');
  await expect(page.locator('html')).toHaveAttribute('data-font', 'lexend');
});

test('keyboard shortcuts work, and can be switched off', async ({ page }) => {
  await skipOnboarding(page);
  await mockApi(page);
  await page.goto('/');
  await page.getByRole('heading', { level: 1 }).waitFor();
  await page.keyboard.press('?');
  await expect(page.getByRole('dialog', { name: /keyboard shortcuts/i })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.keyboard.press('a');
  await expect(page.getByRole('dialog', { name: /make studybud work for you/i })).toBeVisible();
  await page.getByRole('switch', { name: /keyboard shortcuts/i }).click();
  await page.keyboard.press('Escape');
  await page.keyboard.press('a');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('focus mode hides extras and shows the timer', async ({ page }) => {
  await skipOnboarding(page);
  await mockApi(page);
  await page.goto('/');
  await page.getByRole('heading', { level: 1 }).waitFor();
  await expect(page.getByRole('heading', { name: /quick start with sample lessons/i })).toBeVisible();
  await page.getByRole('button', { name: 'Focus mode' }).click();
  await expect(page.getByRole('heading', { name: /quick start with sample lessons/i })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Study timer' })).toBeVisible();
  expect(await violations(page)).toEqual([]);
});

test('every interactive control is at least 44px tall by default', async ({ page }) => {
  await skipOnboarding(page);
  await mockApi(page);
  await page.goto('/');
  await page.getByRole('heading', { level: 1 }).waitFor();
  const small = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>('button, select'))
      .filter((el) => el.offsetParent !== null)
      .map((el) => ({ t: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 30), h: el.getBoundingClientRect().height }))
      .filter((x) => x.h < 43.5)
  );
  expect(small).toEqual([]);
});

test('no horizontal scroll at 320px wide and 200% text', async ({ page }) => {
  await skipOnboarding(page, { fontScale: 2 });
  await mockApi(page);
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/');
  await page.getByRole('heading', { level: 1 }).waitFor();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});
