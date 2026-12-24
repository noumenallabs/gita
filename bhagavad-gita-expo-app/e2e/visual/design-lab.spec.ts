import { expect, test } from '@playwright/test';

async function openDesignLab(page: import('@playwright/test').Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/__design-lab', { waitUntil: 'networkidle' });
  await page.getByTestId('design-lab-root').waitFor({ state: 'visible', timeout: 20_000 });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

test.describe('Gita Design Lab visual regression', () => {
  test('renders Dark theme surface & contrast matrix, typography specimens, and motion/component matrix', async ({
    page,
  }) => {
    await openDesignLab(page);

    await expect(page.getByText('Gita Design Lab')).toBeVisible();
    await expect(page.getByText('DEV ONLY')).toBeVisible();
    await expect(page.getByTestId('theme-column-dark')).toBeVisible();
    await expect(page.getByTestId('theme-column-sepia')).toBeVisible();
    await expect(page.getByTestId('theme-column-light')).toBeVisible();

    await expect(page).toHaveScreenshot('design-lab-dark.png');

    await page.getByTestId('section-typography').evaluate(el => {
      el.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    await expect(page.getByTestId('section-typography')).toBeVisible();
    await expect(page).toHaveScreenshot('design-lab-typography.png');

    await page.getByTestId('section-motion-states').evaluate(el => {
      el.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    await expect(page.getByTestId('spring-motion-sandbox')).toBeVisible();
    await expect(page.getByTestId('component-state-matrix')).toBeVisible();
    await expect(page).toHaveScreenshot('design-lab-motion-matrix.png');
  });

  test('switches cleanly between Sepia and Light themes', async ({ page }) => {
    await openDesignLab(page);

    await page.getByTestId('theme-switch-sepia').click();
    await expect(page.getByTestId('theme-switch-sepia')).toHaveAttribute('aria-checked', 'true');
    await expect(page).toHaveScreenshot('design-lab-sepia.png');

    await page.getByTestId('theme-switch-light').click();
    await expect(page.getByTestId('theme-switch-light')).toHaveAttribute('aria-checked', 'true');
    await expect(page).toHaveScreenshot('design-lab-light.png');
  });

  test('triggers spring motion replay without runtime errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', err => errors.push(err.message));

    await openDesignLab(page);
    await page.getByTestId('replay-spring-btn').scrollIntoViewIfNeeded();
    await page.getByTestId('replay-spring-btn').click();
    await expect(page.getByText('BG 2.47 · REPLAY #1')).toBeVisible();
    expect(errors).toEqual([]);
  });
});
