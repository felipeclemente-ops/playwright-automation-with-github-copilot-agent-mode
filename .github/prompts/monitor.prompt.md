# /monitor Command Prompt

## Description
Generates a login reliability test for Sauce Demo using RPI (Request-Process-Iterate) workflow.

## Slash Command: `/monitor`

### Request
User provides context including:
- Target URL
- Test credentials
- Expected flaky scenarios
- Desired timeout thresholds

### Process
1. Analyze the provided URL structure
2. Identify login flow elements (username field, password field, submit button)
3. Generate test case with hardcoded credentials
4. Add delay-tolerant visibility checks with custom timeouts
5. Implement evidence capture configuration

### Boilerplate Template
```javascript
import { test, expect } from '@playwright/test';

test('Login Reliability Monitor - Handle Network Flakes', async ({ page }) => {
  // Navigate to login page
  await page.goto('{URL}');
  
  // Input credentials with explicit waits
  await page.fill('[data-testid="username"]', '{USERNAME}');
  await page.fill('[data-testid="password"]', '{PASSWORD}');
  await page.click('[data-testid="login-button"]');
  
  // Wait for inventory container with extended timeout (handles slow overlays)
  await expect(page.locator('[data-testid="inventory-container"]')).toBeVisible({
    timeout: 5000
  });
  
  console.log('✓ Login successful - Dashboard visible');
});
```

### Output Includes
- Test file path: `tests/login_reliability.spec.js`
- Configuration snippet for screenshot/trace capture
- Instructions for running the test

### Iteration (RPI)
If test fails:
1. **Request**: Ask the Reliability Agent "The login button appears intercepted by overlay"
2. **Process**: Agent suggests selector refinement or timeout adjustment
3. **Iterate**: Apply suggestion and re-run test

## Example Usage
```
/monitor
- URL: https://www.saucedemo.com/
- Username: standard_user
- Password: secret_sauce
- Expected flakes: Slow footer overlays
- Timeout threshold: 5000ms
```
