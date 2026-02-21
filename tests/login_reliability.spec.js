import { test, expect } from '@playwright/test';

// Hardcoded credentials for rapid testing
const LOGIN_URL = 'https://www.saucedemo.com/';
const USERNAME = 'standard_user';
const PASSWORD = 'secret_sauce';

test('Login Reliability Monitor - Handle Network Flakes', async ({ page }) => {
  // Navigate to login page
  console.log(`📍 Navigating to ${LOGIN_URL}`);
  await page.goto(LOGIN_URL);
  await page.waitForLoadState('networkidle'); // Wait for network to be idle

  // Verify login form is visible before interacting
  await expect(page.locator('#login-button')).toBeVisible({ timeout: 5000 });

  // Input credentials with explicit logging
  console.log(`📝 Entering credentials for user: ${USERNAME}`);
  await page.locator('#user-name').fill(USERNAME);
  await page.locator('#password').fill(PASSWORD);

  // Click login button
  console.log('🔐 Clicking login button');
  await page.click('#login-button');

  // CRITICAL: Wait for inventory container with extended timeout
  // This handles slow-loading overlays and network delays
  console.log('⏳ Waiting for inventory dashboard (5000ms timeout for flaky scenarios)');
  await expect(page.locator('.inventory_container')).toBeVisible({
    timeout: 5000
  });

  // Verify successful login by checking page title/heading
  await expect(page.locator('text=Swag Labs')).toBeVisible();

  console.log('✅ Login successful - Dashboard visible, no flakes detected');
});

test('Login Reliability Monitor - Credential Validation', async ({ page }) => {
  // Navigate to login page
  await page.goto(LOGIN_URL);
  await page.waitForLoadState('networkidle'); // Wait for network to be idle

  // Attempt login with invalid credentials
  console.log('🧪 Testing invalid credential handling');
  await page.locator('#user-name').fill('invalid_user');
  await page.locator('#password').fill('wrong_password');
  await page.click('#login-button');

  // Expect error message with timeout for UI rendering
  await expect(page.locator('[data-test="error"]')).toBeVisible({
    timeout: 3000
  });

  console.log('✅ Invalid credentials rejected correctly');
});
