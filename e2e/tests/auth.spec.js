import { test, expect } from '@playwright/test';
import { login, MEMBER } from './helpers';

test.describe('Authentication (UC-1 Register, UC-2 Log In)', () => {

    // TC-01 Register - Normal
    test('TC-01 register with valid details creates an account', async ({ page }) => {
        const username = `user${Date.now()}`;
        await page.goto('/register');
        await page.locator('input[name="username"]').fill(username);
        await page.locator('input[name="email"]').fill(`${username}@example.com`);
        await page.locator('input[name="password"]').fill('Password123!');
        await page.getByRole('button', { name: 'Register' }).click();

        await expect(page).toHaveURL(/\/login$/);
        await expect(page.getByText('Account created')).toBeVisible();
    });

    // TC-02 Register - Alternate (optional gamertag)
    test('TC-02 register with an optional gamertag', async ({ page }) => {
        const username = `user${Date.now()}`;
        await page.goto('/register');
        await page.locator('input[name="username"]').fill(username);
        await page.locator('input[name="email"]').fill(`${username}@example.com`);
        await page.locator('input[name="password"]').fill('Password123!');
        await page.locator('input[name="gamertag"]').fill('TestTag');
        await page.getByRole('button', { name: 'Register' }).click();

        await expect(page).toHaveURL(/\/login$/);
        await expect(page.getByText('Account created')).toBeVisible();
    });

    // TC-03 Register - Exceptional (duplicate username)
    test('TC-03 register with an existing username is rejected', async ({ page }) => {
        await page.goto('/register');
        await page.locator('input[name="username"]').fill('member1');
        await page.locator('input[name="email"]').fill(`dup${Date.now()}@example.com`);
        await page.locator('input[name="password"]').fill('Password123!');
        await page.getByRole('button', { name: 'Register' }).click();

        await expect(page.locator('.error')).toContainText('Username is already taken');
        await expect(page).toHaveURL(/\/register$/);
    });

    // TC-04 Log In - Normal
    test('TC-04 login with correct credentials', async ({ page }) => {
        await login(page, MEMBER.username, MEMBER.password);
        await expect(page).toHaveURL(/localhost:5173\/$/);
        await expect(page.getByRole('button', { name: 'Log out' })).toBeVisible();
    });

    // TC-05 Log In - Alternate (wrong then right)
    test('TC-05 wrong password then correct password logs in', async ({ page }) => {
        await page.goto('/login');
        await page.getByLabel('Username').fill(MEMBER.username);
        await page.getByLabel('Password').fill('wrongpassword');
        await page.getByRole('button', { name: 'Log in' }).click();
        await expect(page.locator('.error')).toContainText('Invalid username or password');

        await page.getByLabel('Password').fill(MEMBER.password);
        await page.getByRole('button', { name: 'Log in' }).click();
        await expect(page).toHaveURL(/localhost:5173\/$/);
        await expect(page.getByRole('button', { name: 'Log out' })).toBeVisible();
    });

    // TC-06a Log In - Exceptional (invalid credentials)
    test('TC-06a invalid password shows a generic error', async ({ page }) => {
        await page.goto('/login');
        await page.getByLabel('Username').fill(MEMBER.username);
        await page.getByLabel('Password').fill('definitelywrong');
        await page.getByRole('button', { name: 'Log in' }).click();
        await expect(page.locator('.error')).toContainText('Invalid username or password');
    });

    // TC-06b Log In - Exceptional lockout (SECURE branch only)
    // Uses a throwaway account so member1 is never locked.
    test('TC-06b five failed attempts lock the account', async ({ page }) => {
        const username = `lock${Date.now()}`;
        await page.goto('/register');
        await page.locator('input[name="username"]').fill(username);
        await page.locator('input[name="email"]').fill(`${username}@example.com`);
        await page.locator('input[name="password"]').fill('Password123!');
        await page.getByRole('button', { name: 'Register' }).click();
        await expect(page).toHaveURL(/\/login$/);

        for (let i = 0; i < 5; i++) {
            await page.getByLabel('Username').fill(username);
            await page.getByLabel('Password').fill('wrongpassword');
            await page.getByRole('button', { name: 'Log in' }).click();
            await expect(page.locator('.error')).toBeVisible();
        }
        await expect(page.locator('.error')).toContainText('locked');
    });
});