import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('caregiver summary: choose what is shared, preview, and open the private link', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const now = Date.now();
  await page.addInitScript(`
    localStorage.setItem('studybud_a11y_v2', JSON.stringify({ onboarded: true }));
    localStorage.setItem('studybud_quiz_history_v1', JSON.stringify([{ id: 'q1', timestamp: ${now}, materialTitle: 'Photosynthesis', score: 4, total: 5, percentage: 80, weakConcepts: ['Calvin cycle'] }]));
    localStorage.setItem('studybud_weak_concepts_v1', JSON.stringify([{ concept: 'Calvin cycle', count: 2, lastMissedAt: ${now} }]));
    localStorage.setItem('studybud_study_history_v1', JSON.stringify([{ id: 's1', timestamp: ${now}, materialSnippet: 'Secret diary text about my day', language: 'English', simpleLanguage: false, explanationSnippet: 'x' }]));
  `);
  await page.route('**/api/study', (r) => r.fulfill({ json: { success: true, isConfigured: true, model: 'm' } }));
  await page.goto('/');
  await page.getByRole('button', { name: /learning progress/i }).click();
  await expect(page.getByRole('heading', { name: /share your progress/i })).toBeVisible();
  const preview = page.getByLabel('Preview of the summary you will share');
  await expect(preview).toContainText('Photosynthesis: 4 out of 5');
  await expect(preview).toContainText('Calvin cycle');
  // topics are off by default: private text must not leak
  await expect(preview).not.toContainText('Secret diary');
  await page.getByLabel(/name on the summary/i).fill('Asha');
  await expect(preview).toContainText("Asha's StudyBud progress");
  await page.getByLabel('Days I studied this week').uncheck();
  await expect(preview).not.toContainText('Study days');
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);

  const [popup] = await Promise.all([context.waitForEvent('page'), page.getByRole('link', { name: /open printable page/i }).click()]);
  await expect(popup.getByRole('heading', { name: /asha's studybud progress/i })).toBeVisible();
  await expect(popup.getByText('Photosynthesis: 4 out of 5')).toBeVisible();
  const axe2 = await new AxeBuilder({ page: popup }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
  expect(axe2.violations.map((v) => v.id)).toEqual([]);
});

test('a broken shared link shows a friendly message', async ({ page }) => {
  await page.goto('/shared#not-a-real-report');
  await expect(page.getByRole('heading', { name: /no report found/i })).toBeVisible();
});

test('a tampered link cannot inject markup', async ({ page }) => {
  const evil = Buffer.from(JSON.stringify({ n: '<img src=x onerror=window.__pwn=1>', at: Date.now(), concepts: ['<script>window.__pwn=1</script>'] })).toString('base64url');
  await page.goto('/shared#' + evil);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('<img');
  expect(await page.evaluate(() => (window as any).__pwn)).toBeUndefined();
});
