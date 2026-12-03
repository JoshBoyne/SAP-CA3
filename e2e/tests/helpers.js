import { expect } from '@playwright/test';

export async function login(page, username, password) {
    await page.goto('/login');
    await page.getByLabel('Username').fill(username);
    await page.getByLabel('Password').fill(password);
    await page.getByRole('button', { name: 'Log in' }).click();
    // login navigates to home on success - this waits for the new session,
    // even if another user was already logged in
    await page.waitForURL(/localhost:5173\/$/);
}

export const MEMBER = { username: 'member1', password: 'Member123!' };
export const MOD = { username: 'mod1', password: 'Moderator123!' };