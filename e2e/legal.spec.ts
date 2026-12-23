import { expect, test } from '@playwright/test';

test.describe('legal pages', () => {
  test('opens privacy from the blog and crosses to policy', async ({ page }) => {
    await page.goto('/blog');
    await page.getByRole('navigation', { name: 'Blog' }).getByRole('link', { name: 'Privacy' }).click();
    await expect(page).toHaveURL(/\/privacy$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Privacy' })).toBeVisible();
    await expect(page).toHaveTitle(/Privacy/);
    await page.getByRole('link', { name: 'site policy' }).click();
    await expect(page).toHaveURL(/\/policy$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Policy' })).toBeVisible();
  });

  test('opens policy directly and returns to the blog', async ({ page }) => {
    await page.goto('/policy');
    await expect(page.getByRole('heading', { level: 1, name: 'Policy' })).toBeVisible();
    await page.getByRole('link', { name: 'Blog' }).click();
    await expect(page).toHaveURL(/\/blog$/);
    await expect(page.getByRole('heading', { name: 'Notes from the stack' })).toBeVisible();
  });
});
