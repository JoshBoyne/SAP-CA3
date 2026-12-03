import { test, expect } from '@playwright/test';

test.describe('Browse threads (UC-3)', () => {

    // TC-07 Normal: home -> category -> thread
    test('TC-07 browse from home to a category to a thread', async ({ page }) => {
        await page.goto('/');
        await expect(page.getByRole('heading', { name: 'Categories' })).toBeVisible();

        await page.getByRole('link', { name: /FPS/ }).click();
        await expect(page.getByRole('heading', { name: 'FPS' })).toBeVisible();

        await page.getByRole('link', { name: /Best crosshair settings/ }).click();
        await expect(page).toHaveURL(/\/threads\/\d+$/);
        await expect(page.getByRole('heading', { name: 'Best crosshair settings?' })).toBeVisible();
        await expect(page.getByRole('heading', { name: /Replies/ })).toBeVisible();
    });

    // TC-08 Alternate: empty category
    test('TC-08 an empty category shows the no-threads message', async ({ page }) => {
        await page.goto('/');
        await page.getByRole('link', { name: /General/ }).click();
        await expect(page.getByRole('heading', { name: 'General' })).toBeVisible();
        await expect(page.getByText('No threads yet')).toBeVisible();
    });

    // TC-09 Exceptional: non-existent thread
    test('TC-09 a non-existent thread shows an error', async ({ page }) => {
        await page.goto('/threads/999999');
        await expect(page.locator('.error')).toBeVisible();
    });

});