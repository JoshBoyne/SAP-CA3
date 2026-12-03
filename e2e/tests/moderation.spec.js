import { test, expect } from '@playwright/test';
import { login, MEMBER, MOD } from './helpers';

// Register a new unique user and log in as them (login replaces the session).
async function registerAndLogin(page, prefix) {
    const username = `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;
    await page.goto('/register');
    await page.locator('input[name="username"]').fill(username);
    await page.locator('input[name="email"]').fill(`${username}@example.com`);
    await page.locator('input[name="password"]').fill('Password123!');
    await page.getByRole('button', { name: 'Register' }).click();
    await expect(page).toHaveURL(/\/login$/);
    await page.getByLabel('Username').fill(username);
    await page.getByLabel('Password').fill('Password123!');
    await page.getByRole('button', { name: 'Log in' }).click();
    await page.getByRole('button', { name: 'Log out' }).waitFor();
    return username;
}

// A throwaway author creates a thread + reply, then member1 reports that reply.
async function createReportedPost(page, reason) {
    await registerAndLogin(page, 'author');
    await page.goto('/');
    await page.getByRole('link', { name: /FPS/ }).click();
    await page.getByRole('link', { name: 'New thread' }).click();
    await page.getByLabel('Title').fill(`Mod test thread ${Date.now()}`);
    await page.getByLabel('Body').fill('thread body for moderation test');
    await page.getByRole('button', { name: 'Post thread' }).click();
    await expect(page).toHaveURL(/\/threads\/\d+$/);
    const threadUrl = page.url();
    const replyText = `reportable reply ${Date.now()}`;
    await page.getByLabel('Your reply').fill(replyText);
    await page.getByRole('button', { name: 'Post reply' }).click();
    await expect(page.getByText(replyText)).toBeVisible();

    // member1 reports the author's reply
    await login(page, MEMBER.username, MEMBER.password);
    await page.goto(threadUrl);
    await expect(page.getByText(replyText)).toBeVisible();   // confirm the reply is there for member1
    await page.getByRole('button', { name: 'Report' }).first().click();
    await page.getByPlaceholder('Reason for reporting').fill(reason);
    await page.getByRole('button', { name: 'Submit report' }).click();
    await expect(page.getByText('a moderator will review this post')).toBeVisible();
}

test.describe('Report posts (UC-7)', () => {

    // TC-19 Normal
    test('TC-19 a logged-in user reports a post', async ({ page }) => {
        await registerAndLogin(page, 'reporter');
        await page.goto('/');
        await page.getByRole('link', { name: /FPS/ }).click();
        await page.getByRole('link', { name: /Best crosshair settings/ }).click();
        await page.getByRole('button', { name: 'Report' }).first().click();
        await page.getByPlaceholder('Reason for reporting').fill('Spam');
        await page.getByRole('button', { name: 'Submit report' }).click();
        await expect(page.getByText('a moderator will review this post')).toBeVisible();
    });

    // TC-20 Alternate: no report button on your own post
    test('TC-20 no report button on your own post', async ({ page }) => {
        await login(page, MOD.username, MOD.password);
        await page.goto('/');
        await page.getByRole('link', { name: /FPS/ }).click();
        await page.getByRole('link', { name: /Best crosshair settings/ }).click();
        const ownPost = page.locator('.post', { hasText: 'Try a small static dot' });
        await expect(ownPost.getByRole('button', { name: 'Report' })).toHaveCount(0);
    });

    // TC-21 Exceptional: logged-out user has no report button
    test('TC-21 a logged-out user has no report button', async ({ page }) => {
        await page.goto('/');
        await page.getByRole('link', { name: /FPS/ }).click();
        await page.getByRole('link', { name: /Best crosshair settings/ }).click();
        await expect(page.getByRole('button', { name: 'Report' })).toHaveCount(0);
    });

});

test.describe('Moderate reports (UC-8)', () => {

    // TC-22 Normal: moderator dismisses a report
    test('TC-22 a moderator dismisses a report', async ({ page }) => {
        test.slow();
        const reason = `dismiss-case-${Date.now()}`;
        await createReportedPost(page, reason);

        await login(page, MOD.username, MOD.password);
        await page.goto('/mod');
        const card = page.locator('.report-card', { hasText: reason });
        await expect(card).toBeVisible();
        await card.getByRole('button', { name: 'Dismiss' }).click();
        await expect(page.getByText('Report dismissed')).toBeVisible();
    });

    // TC-23 Alternate: moderator bans the author of a reported post
    test('TC-23 a moderator bans a reported author', async ({ page }) => {
        test.slow();
        const reason = `ban-case-${Date.now()}`;
        await createReportedPost(page, reason);

        await login(page, MOD.username, MOD.password);
        await page.goto('/mod');
        const card = page.locator('.report-card', { hasText: reason });
        await expect(card).toBeVisible();
        await card.getByRole('button', { name: 'Ban author' }).click();
        await expect(page.getByText('has been banned')).toBeVisible();
    });

    // TC-24 Exceptional: a non-moderator is kept out of the panel
    test('TC-24 a non-moderator is redirected from the moderator panel', async ({ page }) => {
        await login(page, MEMBER.username, MEMBER.password);
        await page.goto('/mod');
        await expect(page).toHaveURL(/localhost:5173\/$/);
        await expect(page.getByRole('heading', { name: 'Moderator panel' })).toHaveCount(0);
    });

});

test.describe('Verify session (UC-9)', () => {

    // TC-25 Normal: logged-in user can open a protected page
    test('TC-25 a logged-in user can open a protected page', async ({ page }) => {
        await login(page, MEMBER.username, MEMBER.password);
        await page.goto('/profile/edit');
        await expect(page.getByRole('heading', { name: 'Edit profile' })).toBeVisible();
    });

    // TC-26 Alternate: session persists across a reload
    test('TC-26 the session persists across a page reload', async ({ page }) => {
        await login(page, MEMBER.username, MEMBER.password);
        await page.goto('/');
        await page.reload();
        await expect(page.getByRole('button', { name: 'Log out' })).toBeVisible();
        await expect(page.getByText('Logged in as member1')).toBeVisible();
    });

    // TC-27 Exceptional: a protected request without a session returns 401
    test('TC-27 a protected request without a session returns 401', async ({ page }) => {
        const response = await page.request.get('http://localhost:8080/api/users/me');
        expect(response.status()).toBe(401);
    });

});