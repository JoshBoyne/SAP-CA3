import { test, expect } from '@playwright/test';
import { login, MEMBER } from './helpers';

test.describe('Manage profile (UC-6)', () => {

    // TC-16 Normal: view and edit own profile
    test('TC-16 a user edits their own profile', async ({ page }) => {
        await login(page, MEMBER.username, MEMBER.password);
        await page.getByRole('link', { name: 'My profile' }).click();
        await expect(page).toHaveURL(/\/users\/member1/);

        await page.getByRole('link', { name: 'Edit profile' }).click();
        await expect(page.getByRole('heading', { name: 'Edit profile' })).toBeVisible();

        const bio = `Updated bio ${Date.now()}`;
        await page.getByLabel('Bio').fill(bio);
        await page.getByRole('button', { name: 'Save changes' }).click();

        await expect(page).toHaveURL(/\/users\/member1/);
        await expect(page.getByText(bio)).toBeVisible();
    });

    // TC-17 Alternate: view another user's public profile
    test('TC-17 view another user public profile', async ({ page }) => {
        await login(page, MEMBER.username, MEMBER.password);
        await page.goto('/users/mod1');
        await expect(page.getByRole('heading', { name: 'mod1' })).toBeVisible();
        await expect(page.getByText('MODERATOR', { exact: true })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Edit profile' })).toHaveCount(0);
    });

    // TC-18 Exceptional: editing while logged out is blocked
    test('TC-18 editing a profile while logged out redirects to login', async ({ page }) => {
        await page.goto('/profile/edit');
        await expect(page).toHaveURL(/\/login/);
    });

});