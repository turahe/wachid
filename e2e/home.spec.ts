import { expect, test } from '@playwright/test';

test.describe('homepage', () => {
  test('loads the scroll world and links to the blog', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/#\/world/);
    await expect(page.getByRole('link', { name: 'Nur Wachid' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Blog' })).toBeVisible();
    await page.getByRole('link', { name: 'Blog' }).click();
    await expect(page).toHaveURL(/\/blog$/);
    await expect(page.getByRole('heading', { name: 'Notes from the stack' })).toBeVisible();
  });
});
