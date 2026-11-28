import { test, expect, Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const KEY = 'studybud_a11y_v2';
const QUIZ = [1, 2, 3, 4, 5].map((n) => ({
  id: n,
  question: `Question ${n}: which part makes food in a plant?`,
  options: ['Roots absorb', 'Chloroplast', 'Stem bends', 'Petal smells'],
  correctAnswerIndex: 1,
  concept: 'Chloroplast',
  explanation: 'Chloroplasts hold chlorophyll.',
  hint: 'Think of the green part of the cell.',
}));

async function setup(page: Page) {
  await page.addInitScript(([k]) => {
    if (!localStorage.getItem(k as string)) localStorage.setItem(k as string, JSON.stringify({ onboarded: true }));
  }, [KEY]);
  await page.route('**/api/study', async (route) => {
    const req = route.request();
    if (req.method() === 'GET') return route.fulfill({ json: { success: true, isConfigured: true, model: 'gemma-test' } });
    const body = req.postDataJSON();
    if (body.action === 'quiz') return route.fulfill({ json: { success: true, action: 'quiz', model: 'm', quiz: QUIZ } });
    if (body.action === 'explain') return route.fulfill({ json: { success: true, explanation: '### 1. Core Idea\nPlants make food from light.', weakConceptsAddressed: [] } });
    return route.fulfill({ status: 400, json: { success: false } });
  });
}
async function openQuiz(page: Page) {
  await page.goto('/');
  await page.getByRole('textbox', { name: /study material/i }).first().fill('Plants make food from sunlight in chloroplasts.');
  await page.getByRole('button', { name: /generate quiz/i }).click();
  await page.getByText('Question 1: which part').waitFor();
}

test('quiz hints are gentle and rule out a wrong answer', async ({ page }) => {
  await setup(page);
  await openQuiz(page);
  await page.getByRole('button', { name: /give me a hint/i }).first().click();
  await expect(page.getByTestId('quiz-hint').first()).toContainText('green part');
  await page.getByRole('button', { name: /rule one out/i }).first().click();
  await expect(page.getByText('ruled out by hint').first()).toBeAttached();
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
});

test('keys 1 to 4 choose an answer in a question', async ({ page }) => {
  await setup(page);
  await openQuiz(page);
  const first = page.getByRole('radio').first();
  await first.focus();
  await page.keyboard.press('2');
  await expect(page.getByRole('radio').nth(1)).toBeChecked();
});

for (const [said, index] of [['option c', 2], ['the second one', 1], ['chloroplast', 1], ['answer D', 3]] as const) {
  test(`voice answer "${said}" selects the right option`, async ({ page }) => {
    // Plain-string script: avoids bundler helpers that do not exist inside the page
    await page.addInitScript(`
      class FakeSR {
        start() { setTimeout(() => { this.onstart && this.onstart(); this.onresult && this.onresult({ results: [[{ transcript: ${JSON.stringify(said)} }]] }); this.onend && this.onend(); }, 20); }
        abort() {}
      }
      window.SpeechRecognition = FakeSR;
      window.webkitSpeechRecognition = FakeSR;
    `);
    await setup(page);
    await openQuiz(page);
    await page.getByRole('button', { name: /answer by voice/i }).first().click();
    await expect(page.getByRole('radio').nth(index)).toBeChecked();
  });
}

test('image gets an editable short description and a long one', async ({ page }) => {
  await setup(page);
  await page.route('**/api/extract', (route) =>
    route.fulfill({ json: { success: true, sourceType: 'image', sourceName: 'cell.png', text: '1. Diagram: a plant cell with a nucleus.\n2. Labels: Nucleus, Chloroplast.', altText: 'Diagram of a plant cell with labelled parts' } })
  );
  await page.goto('/');
  await page.getByRole('tab', { name: /image/i }).click();
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  await page.setInputFiles('#image-file-upload', { name: 'cell.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByRole('heading', { name: /what is in this image/i })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Diagram of a plant cell with labelled parts' })).toBeVisible();
  await page.getByLabel(/short description/i).fill('My own words for this picture');
  await expect(page.getByRole('img', { name: 'My own words for this picture' })).toBeVisible();
  await expect(page.locator('details').getByText(/Labels: Nucleus, Chloroplast/)).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
});

test('offline: banner shows, new lessons are paused, saved lesson reopens and quiz still works', async ({ page, context }) => {
  await setup(page);
  await openQuiz(page);
  // let the autosave happen, then reload so we start from the "Continue" card
  await page.waitForTimeout(300);
  await page.reload();
  await expect(page.getByRole('heading', { name: /continue where you left off/i })).toBeVisible();
  await context.setOffline(true);
  await expect(page.getByTestId('offline-banner')).toBeVisible();
  await page.getByRole('button', { name: /open saved lesson/i }).click();
  await page.getByText('Question 1: which part').waitFor();
  await page.getByRole('radio').nth(1).check();
  await expect(page.getByRole('radio').nth(1)).toBeChecked();
  await expect(page.getByRole('button', { name: /explain material/i })).toBeDisabled();
  await context.setOffline(false);
  await expect(page.getByTestId('offline-banner')).toBeHidden();
});

test('service worker is registered and serves the app shell offline', async ({ page, context }) => {
  await setup(page);
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); // now controlled by the worker
  await page.waitForTimeout(500);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
