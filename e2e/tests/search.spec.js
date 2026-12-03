import { test, expect } from '@playwright/test';

test.describe('Search (UC-4)', () => {

    // TC-10 Normal: search with matches
    test('TC-10 search returns matching threads', async ({ page }) => {
        await page.goto('/');
        await page.getByPlaceholder('Search threads...').fill('crosshair');
        await page.getByPlaceholder('Search threads...').press('Enter');
        await expect(page).toHaveURL(/\/search\?q=crosshair/);
        await expect(page.getByText(/Results for/)).toBeVisible();
        await expect(page.getByText('Best crosshair settings?')).toBeVisible();
    });

    // TC-11 Alternate: no matches
    test('TC-11 search with no matches shows a message', async ({ page }) => {
        await page.goto('/');
        await page.getByPlaceholder('Search threads...').fill('zzzznomatchxyz');
        await page.getByPlaceholder('Search threads...').press('Enter');
        await expect(page.getByText('No threads matched your search')).toBeVisible();
    });

    // TC-12 Exceptional: empty search
    test('TC-12 empty search prompts for a term', async ({ page }) => {
        await page.goto('/search');
        await expect(page.getByText('Enter a search term')).toBeVisible();
    });

});