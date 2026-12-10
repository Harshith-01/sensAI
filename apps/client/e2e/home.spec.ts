import { expect, test } from '@playwright/test';

test('renders the approved Phase 0 roadmap shell', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: /focused path/i })).toBeVisible();
  await expect(page.getByText('Core learning', { exact: true })).toBeVisible();
});
