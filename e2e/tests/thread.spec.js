import { test, expect } from '@playwright/test';
import { login, MEMBER } from './helpers';

test.describe('Create posts (UC-5)', () => {

    // TC-13 Normal: create a thread
    test('TC-13 a logged-in user creates a thread', async ({ page }) => {
        await login(page, MEMBER.username, MEMBER.password);
        await page.goto('/');
        await page.getByRole('link', { name: /FPS/ }).click();
        await page.getByRole('link', { name: 'New thread' }).click();
        await expect(page.getByRole('heading', { name: 'New thread' })).toBeVisible();

        const title = `Test thread ${Date.now()}`;
        await page.getByLabel('Title').fill(title);
        await page.getByLabel('Body').fill('Automated test thread body.');
        await page.getByRole('button', { name: 'Post thread' }).click();

        await expect(page).toHaveURL(/\/threads\/\d+$/);
        await expect(page.getByRole('heading', { name: title })).toBeVisible();
    });

    // TC-14 Alternate: post a reply
    test('TC-14 a logged-in user replies to a thread', async ({ page }) => {
        await login(page, MEMBER.username, MEMBER.password);
        await page.goto('/');
        await page.getByRole('link', { name: /FPS/ }).click();
        await page.getByRole('link', { name: /Best crosshair settings/ }).click();

        const reply = `Automated test reply ${Date.now()}`;
        await page.getByLabel('Your reply').fill(reply);
        await page.getByRole('button', { name: 'Post reply' }).click();

        await expect(page.getByText(reply)).toBeVisible();
    });

    // TC-15 Exceptional: logged-out user cannot post
    test('TC-15 a logged-out user cannot post a reply', async ({ page }) => {
        await page.goto('/');
        await page.getByRole('link', { name: /FPS/ }).click();
        await page.getByRole('link', { name: /Best crosshair settings/ }).click();

        await expect(page.getByText(/to reply/)).toBeVisible();
        await expect(page.getByLabel('Your reply')).toHaveCount(0);
    });

});