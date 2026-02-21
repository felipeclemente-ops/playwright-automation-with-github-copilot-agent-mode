# Quick Start Guide - Login Reliability Monitor

## Installation & Setup

### Prerequisites
- Node.js 16+
- Playwright already installed (v1.58.2)

### Verify Installation
```bash
npx playwright --version
# Output: Version 1.58.2
```

---

## Run Your First Test

### 1. Execute Tests
```bash
npm test
```

### Expected Output (Success)
```
✓ Login Reliability Monitor - Handle Network Flakes (1.2s)
✓ Login Reliability Monitor - Credential Validation (800ms)

2 passed (2s)
```

### Expected Output (First Failure with Retry)
```
✓ Login Reliability Monitor - Handle Network Flakes (3.1s)
  → Retried 1 time

2 passed (3s)

HTML Report: file:///home/taiara/Test%20AI%20Training/test-results/index.html
```

---

## View Evidence

### HTML Report (Most User-Friendly)
```bash
npm run test:report
```
Opens browser showing:
- ✅ Passed/failed tests
- 📸 Screenshots
- 📊 Test duration
- 📜 Full logs

### View Trace (Advanced Debugging)
If test failed and retried:
```
test-results/
└── traces/
    └── trace.zip  ← Full browser timeline
```
Open in [playwright.dev/trace-viewer](https://trace.viewer.playwright.dev/)

### View Screenshots
```
test-results/
└── chromium/
    └── test-name-1.png
```

---

## Test Behavior Explained

### Test 1: "Handle Network Flakes"
```javascript
// What it tests:
// 1. Navigate to Sauce Demo login
// 2. Enter: standard_user / secret_sauce
// 3. Click login button
// 4. Wait up to 5 seconds for dashboard
// 5. Verify successful login

// Why 5000ms timeout?
// Handles: Slow network, containerized environments, 
//          slow-loading CSS/JS, overlays rendering
```

### Test 2: "Credential Validation"
```javascript
// What it tests:
// 1. Navigate to Sauce Demo login
// 2. Enter invalid credentials
// 3. Verify error message appears
// 4. Confirm login rejection works

// Purpose: Ensure login flow properly validates credentials
```

---

## Interpret Results

| Result | Meaning | Next Step |
|--------|---------|-----------|
| ✅ Tests pass | Login works reliably | Keep monitoring |
| ✅ Pass on retry | Network flake detected | No code change needed |
| ❌ Consistent fail | Real issue | Ask Reliability Agent |

---

## If Test Fails: Diagnosis Workflow

### Step 1: Collect Evidence
```bash
npm test
```
This creates:
- `test-results/chromium/test-name-1.png` (screenshot)
- `test-results/traces/trace.zip` (full timeline)

### Step 2: Ask Reliability Agent
```
// Context to provide:
- The screenshot file path
- The trace file path
- The error message from test output

// Question to ask:
"The login test failed with this screenshot. Is this a 
network flake or a real bug? Should I modify the timeout?"
```

### Step 3: Implement Recommendation
Agent will suggest one of:

**Option A: Increase Timeout (If Network Flake)**
```javascript
// In login_reliability.spec.js:
await expect(page.locator('[data-testid="inventory-container"]')).toBeVisible({
  timeout: 8000  // Increased from 5000
});
```

**Option B: Fix Selector (If Element Not Found)**
```javascript
// Check element is present:
await page.locator('[data-testid="inventory-container"]').screenshot();
// Adjust selector if needed
```

**Option C: Force Click (If Overlay Blocking)**
```javascript
// In login_reliability.spec.js:
await page.locator('[data-testid="login-button"]').click({ force: true });
```

### Step 4: Retry
```bash
npm test
```

---

## Debug Mode (Stop on Failures)

### Interactive Debugging
```bash
npm run test:debug
```

Starts Playwright Inspector:
- 🔴 Test pauses at each line
- Click "Step" to progress
- Inspect element on page
- Edit locators in real-time

### Use Cases:
- Verify selectors are correct
- Check if tooltip/overlay hidden
- Trace exact failure point

---

## Adapt for Different Login Pages

### Copy Template
[See RPI_WORKFLOW.md → "Adapting to Different Login Flows"](./RPI_WORKFLOW.md#adapting-to-different-login-flows)

### Summary
1. Update `LOGIN_URL`, `USERNAME`, `PASSWORD`
2. Update selectors (prefer `getByRole()`, `getByPlaceholder()`)
3. Update success indicator selector
4. Run `npm test`

---

## Project Structure Reference

```
.
├── .github/
│   ├── copilot-instructions.md     ← Coding standards (ESM, selectors, flaky handling)
│   └── prompts/
│       └── monitor.prompt.md       ← /monitor slash-command template
├── .agent.md                        ← Reliability Agent persona guide
├── tests/
│   └── login_reliability.spec.js   ← Main test file (your credentials hardcoded here)
├── playwright.config.js             ← Test configuration (retries, traces, screenshots)
├── RPI_WORKFLOW.md                 ← Full RPI phase documentation
├── QUICKSTART.md                   ← This file
├── package.json                    ← NPM scripts
└── test-results/                   ← Auto-generated on test failure
    ├── index.html                  ← HTML report
    ├── chromium/
    │   └── *.png                   ← Screenshots
    └── traces/
        └── trace.zip               ← Full browser timeline
```

---

## Common Commands Reference

```bash
# Run all tests
npm test

# Debug-mode (interactive)
npm run test:debug

# UI mode (visual test runner)
npm run test:ui

# View HTML report
npm run test:report

# Run specific test file
npx playwright test tests/login_reliability.spec.js

# Run tests matching pattern
npx playwright test --grep "Credential Validation"

# Run with more worker threads (faster but less stable for flaky detection)
npx playwright test --workers=4

# Show browser while running
npx playwright test --headed
```

---

## Tips & Tricks

### 1. See Actual Browser
```bash
npx playwright test --headed
```
Browser window opens, showing test execution in real-time.

### 2. Slow Down Test (to see what's happening)
```bash
npx playwright test --debug
# Then press → repeatedly in inspector
```

### 3. Add Breakpoint in Test
```javascript
// In login_reliability.spec.js:
await page.pause();  // Test pauses here, opens inspector
```

### 4. Check Specific Selector Matches
```javascript
// Add to test temporarily:
console.log(await page.locator('[data-testid="login-button"]').count());
// If output is 0, selector doesn't match anything
```

---

## Need Help?

1. **Test keeps failing** → Ask Reliability Agent
2. **Don't understand selector** → Use `page.pause()` to inspect live
3. **Want to test different URL** → Follow "Adapt for Different Login Pages"
4. **Timeout too short/long** → Adjust in `playwright.config.js` or individual test

---

## Next: Full Workflow Details

See **[RPI_WORKFLOW.md](./RPI_WORKFLOW.md)** for:
- Complete RPI phase breakdown
- Reliability Agent integration
- Advanced troubleshooting
- Architecture diagrams
