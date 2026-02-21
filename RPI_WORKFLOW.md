# Login Reliability Monitor - RPI Execution Workflow

## Overview
This project implements a **Request-Process-Iterate (RPI)** workflow for monitoring login reliability on Sauce Demo. It's designed to handle flaky scenarios, capture evidence, and diagnose whether failures are real bugs or infrastructure flakes.

## Architecture

### Components

```
├── .github/
│   ├── copilot-instructions.md    ← Global Playwright/selector rules
│   └── prompts/
│       └── monitor.prompt.md      ← Reusable /monitor slash-command
├── .agent.md                       ← Reliability Agent persona
├── tests/
│   └── login_reliability.spec.js  ← Login test with flake handling
├── playwright.config.js            ← Evidence capture config
└── test-results/                   ← Auto-generated artifacts (on failure)
    ├── screenshots/
    └── traces/
```

---

## RPI Workflow

### Phase 1: REQUEST
**User provides context** and attaches test configuration.

**Example Initial Request:**
```
/monitor
- URL: https://www.saucedemo.com/
- Username: standard_user
- Password: secret_sauce
- Expected flakes: Slow footer overlays, CSS bundle delays
- Timeout threshold: 5000ms needed
```

**What happens:**
- Copilot uses `.github/copilot-instructions.md` for coding standards
- References `.github/prompts/monitor.prompt.md` to generate boilerplate
- Creates `tests/login_reliability.spec.js` with hardcoded credentials

---

### Phase 2: PROCESS
**Execute the test** and collect evidence.

#### Command
```bash
npm test
```

#### What the test does:
1. Navigates to Sauce Demo login page
2. Fills username/password fields (hardcoded: `standard_user` / `secret_sauce`)
3. Clicks login button
4. **Waits up to 5000ms** for inventory container to become visible
5. Verifies successful login with dashboard visible

#### Flaky-case Handling:
```javascript
// This timeout handles:
// - Slow network: CSS/JS bundles loading
// - Overlay delays: Footer/popup rendering before button interactive
// - Browser delays: Containerized/resource-constrained environments
await expect(page.locator('[data-testid="inventory-container"]')).toBeVisible({
  timeout: 5000
});
```

#### Evidence Captured:
- **On Retry** (first failure): Full trace artifact (`trace.zip`) saved to `test-results/`
- **Screenshots**: Only captured on failure with timestamp
- **Console Logs**: Meaningful breadcrumbs in output (✓✅🔐⏳📍)

**Sample Output:**
```
✓ Login Reliability Monitor - Handle Network Flakes (1.2s)
✓ Login Reliability Monitor - Credential Validation (800ms)

2 passed (2s)
```

---

### Phase 3: ITERATE
**Analyze failures using the Reliability Agent** and refine the test.

#### Scenario A: Test Flakes (Network Issue)
```
User: "Test failed intermittently. First retry passed."
Agent: "Analyzing evidence..."

DIAGNOSIS: Network Flake (High Confidence 95%)
- Trace shows: CSS bundle loaded 4.2s after page request
- Screenshot 1: Inventory still hidden (0ms)
- Screenshot 2 (retry): Inventory visible (4.8s)

RECOMMENDATION: Timeout is sufficient (5000ms).
Action: No code change needed. Re-run to validate.
```

#### Scenario B: Intercepted Button (UI Overlay)
```
User: "Login button click did not register—overlay appeared."
Agent: "Checking hover state..."

DIAGNOSIS: Real Bug or Flake (Medium Confidence 70%)
- Screenshot shows: Footer modal overlapping button area
- Selector: [data-testid="login-button"] is technically visible
- Issue: Element is interactable but blocked by overlay

RECOMMENDATION: Use waitForSelector with "stable" state check
Current: await page.click('[data-testid="login-button"]');
Suggested: 
  await page.locator('[data-testid="login-button"]').click({ force: true });
  // OR add: await page.waitForLoadState('networkidle');
```

#### Scenario C: Credentials Not Working (Real Bug)
```
User: "Login always fails with 'Epic sadface' message."
Agent: "Checking authentication flow..."

DIAGNOSIS: Real Bug (High Confidence 98%)
- Error persists across 3 retries: No intermittency pattern
- Backend trace: Login endpoint returns 401 Unauthorized
- Root cause: User account locked or credentials invalid

RECOMMENDATION: Escalate to dev team
- File ticket with trace artifact
- Include: Cookie policy changes? Auth service downtime?
```

---

## Execution Examples

### 1. Run All Tests
```bash
npm test
```

### 2. Debug Mode (Stop on Breakpoints)
```bash
npm run test:debug
```

### 3. Interactive UI Mode
```bash
npm run test:ui
```
(Opens Playwright Test Runner—manually inspect, rerun, add breakpoints)

### 4. View HTML Report
```bash
npm run test:report
```

---

## Adapting to Different Login Flows

### Template: Customizing for Another URL

If testing a different login page, modify `tests/login_reliability.spec.js`:

```javascript
// Step 1: Update credentials
const LOGIN_URL = 'https://your-app.com/login';
const USERNAME = 'your_user';
const PASSWORD = 'your_pass';

// Step 2: Update selectors (use getByRole/getByTestId preferred)
// ❌ Avoid: page.locator('xpath=//button[@class="primary"]')
// ✅ Prefer: page.getByRole('button', { name: 'Sign In' })

await page.getByPlaceholder('Email').fill(USERNAME);
await page.getByPlaceholder('Password').fill(PASSWORD);
await page.getByRole('button', { name: 'Sign In' }).click();

// Step 3: Update success indicator
await expect(page.locator('[data-testid="dashboard"]')).toBeVisible({
  timeout: 5000
});
```

---

## Key Design Principles

### 1. Hardcoded Test Data
✅ **Why**: Rapid iteration without external dependencies (no test data service calls)
```javascript
const USERNAME = 'standard_user';
const PASSWORD = 'secret_sauce';
```

### 2. Short Test Cases (<50 lines)
✅ **Why**: Easy to debug, clear failure points
```javascript
// Each test: Single clear intention
// ✓ Login Reliability Monitor - Handle Network Flakes
// ✓ Login Reliability Monitor - Credential Validation
```

### 3. Stable Selectors (data-testid Priority)
✅ **Why**: Resist UI design changes
```javascript
// ✓ Stable across updates
await page.locator('[data-testid="login-button"]').click();

// ✗ Breaks when CSS class renamed
await page.locator('.btn-primary.login-action').click();
```

### 4. Explicit Timeouts with Comments
✅ **Why**: Document flaky-scenario handling
```javascript
// 5000ms timeout handles slow-loading overlays in containerized envs
await expect(page.locator('[data-testid="inventory-container"]')).toBeVisible({
  timeout: 5000
});
```

---

## Reliability Agent Integration

### Ask the Agent to Diagnose

When a test fails, provide:
1. **Screenshot** (captured automatically on failure)
2. **Trace file** (auto-generated `trace.zip`)
3. **Error message** (Playwright output)

**Then ask:**
```
> The login test failed. Here's the screenshot and trace.
> Is this a network flake or a real bug?
> Should I increase the timeout or escalate to QA?
```

**Agent responds with:**
- Confidence level (HIGH/MEDIUM/LOW)
- Root cause analysis
- Actionable recommendation (code change vs. escalation)

---

## Troubleshooting

### Test Passes Locally, Fails in CI
**Common Cause**: Network speed difference
- Local: Fast corporate network
- CI: Shared runner, competing resources

**Fix**: Increase timeout in `playwright.config.js`
```javascript
use: {
  timeout: 10000, // Increase from default 30s
}
```

### Button Click Not Registering
**Check**:
1. Is button visible in DOM? → `await expect(...).toBeVisible()`
2. Is overlay blocking? → Use `.click({ force: true })`
3. Is JavaScript still loading? → Add `await page.waitForLoadState('networkidle');`

### "Epic Sadface" Error After Login
**Root Cause**: Invalid credentials or backend issue
**Fix**: 
- Verify credentials are correct in test
- Check if login endpoint is responding
- Ask Reliability Agent to analyze trace

---

## Next Steps

1. ✅ Run tests: `npm test`
2. 📊 Review HTML report: `npm run test:report`
3. 🔧 If failure: Attach screenshot/trace to Reliability Agent question
4. 📝 Document findings in project README with recommendations

---

## Reference: RPI Cycle Example

```
REQUEST                PROCESS              ITERATE
  ↓                       ↓                    ↓
/monitor            npm test              "Why failed?"
Attach              Test runs             Agent analyzes
credentials         Evidence saved        Recommends:
"Login flakes       Screenshot/Trace      - Increase timeout
intermittently"     captured             - Escalate to dev
                                          - Refine selector
                                             ↑
                                         Implement fix
                                            ↓
                                         npm test (retry)
```

