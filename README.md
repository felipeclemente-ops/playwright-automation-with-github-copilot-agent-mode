# Login Reliability Monitor

**A Playwright-based test automation project for monitoring login reliability on Sauce Demo** using the RPI (Request-Process-Iterate) workflow.

## 🎯 Purpose

This project demonstrates **Senior QA Automation Engineering** best practices for:
- ✅ Handling flaky login scenarios with explicit timeouts
- ✅ Capturing execution evidence (screenshots, traces)
- ✅ Diagnosing whether test failures are infrastructure flakes or real bugs
- ✅ Using AI agents (Reliability Agent) to automate failure diagnosis

## 🚀 Quick Start

```bash
# Install dependencies (already done - Playwright v1.58.2 ready)
npm install

# Run login reliability tests
npm test

# View results
npm run test:report
```

**Expected Result:** ✅ 2 tests pass (handle flaky network, validate credentials)

---

## 📋 Project Structure

### Core Files

| File | Purpose | Key Content |
|------|---------|------------|
| [tests/login_reliability.spec.js](tests/login_reliability.spec.js) | Main test file | Login flow with 5s timeout for flaky overlays |
| [playwright.config.js](playwright.config.js) | Test configuration | Retry strategy, trace/screenshot capture on first retry |
| [.github/copilot-instructions.md](.github/copilot-instructions.md) | Coding standards | Modern Playwright ESM, selector validation, flaky handling |
| [.github/prompts/monitor.prompt.md](.github/prompts/monitor.prompt.md) | `/monitor` slash-command | Reusable boilerplate for generating login tests |
| [.agent.md](.agent.md) | Reliability Agent persona | Diagnose failures: real bug vs network flake |

### Documentation

| File | Purpose |
|------|---------|
| [RPI_WORKFLOW.md](RPI_WORKFLOW.md) | **Full RPI phase breakdown**: Request → Process → Iterate |
| [QUICKSTART.md](QUICKSTART.md) | **Getting started guide** with common commands |
| [README.md](README.md) | **This file** – project overview |

---

## 🔄 RPI Workflow

### Phase 1: REQUEST
User asks Copilot using `/monitor` command with context:
```
/monitor
- URL: https://www.saucedemo.com/
- Username: standard_user
- Password: secret_sauce
- Expected flakes: Slow overlays
- Timeout: 5000ms
```

### Phase 2: PROCESS
Test executes with evidence capture:
```bash
npm test
```
- ✅ Tests pass and run to completion
- Or ⏸️ First attempt times out, automatically retries
- 📸 Screenshots captured on failure
- 📊 Traces saved for detailed analysis

### Phase 3: ITERATE
Ask Reliability Agent to diagnose:
```
"The login test failed. Is this a network flake 
or a real bug? Should I increase the timeout?"
```

Agent provides:
- **Diagnosis**: Flake (HIGH confidence 95%) vs Real Bug
- **Evidence**: Points to specific trace artifacts
- **Recommendation**: Timeout adjustment, selector fix, or escalation

---

## 🧪 Test Details

### Test 1: Handle Network Flakes
```javascript
// Navigate → Fill credentials → Click login → Wait for dashboard
// 5000ms timeout handles: slow CSS, containerized env, overlay delays
// Success: ✅ Inventory page visible
```

**Why This Matters:**
- Local development: CSS loads in 200ms
- CI containerized environment: CSS loads in 3.2s (network shared)
- This test ensures both scenarios pass

### Test 2: Credential Validation
```javascript
// Navigate → Invalid credentials → Verify rejection
// Ensures login endpoint properly validates user data
// Success: ✅ Error message displayed
```

---

## 🛠️ Configuration

### Playwright Config Highlights

```javascript
// playwright.config.js
retries: 1,              // Retry failed tests once (detect flakes)
workers: 1,              // Sequential execution (reliability focus)
trace: 'on-first-retry', // Capture trace only on retry (forensics)
screenshot: 'only-on-failure',
```

**Why These Settings:**
- **Retries**: Distinguishes flaky failures from real issues
- **Sequential**: Ensures no race conditions between login attempts
- **Trace on retry**: Only capture expensive trace on failures (saves storage)

---

## 📊 Understanding Results

### Success Output
```
✓ Login Reliability Monitor - Handle Network Flakes (1.2s)
✓ Login Reliability Monitor - Credential Validation (800ms)

2 passed (2s)
```

### Flaky Test Output (Retry Scenario)
```
✓ Login Reliability Monitor - Handle Network Flakes (3.1s)
  → Retried 1 time
```
**Interpretation**: First attempt timed out, second attempt passed
- Likely cause: Network delay or slow frontend asset loading
- Action: Timeout is sufficient, monitor next runs

### Failure Output
```
✗ Login Reliability Monitor - Handle Network Flakes (5.1s)

Error: Timeout 5000ms exceeded waiting for locator '[data-testid="inventory-container"]'
```
**Interpretation**: Test failed even with retry
- Likely cause: Real bug or environment issue
- Action: Ask Reliability Agent to analyze screenshot/trace

---

## 🔍 Reliability Agent Integration

### How It Works

1. **Capture Evidence**
   - Playwright auto-captures screenshot on failure
   - Trace file generated on first retry

2. **Ask the Agent**
   ```
   > Test failed on the login button click.
   > Here's the screenshot. Is this a UI overlay issue?
   ```

3. **Get Diagnosis**
   ```
   Status: FLAKE (High Confidence 92%)
   Evidence: Screenshot shows footer overlay at 0ms, 
            invisible at 3.2s (CSS loaded)
   Recommendation: No change needed. Timeout sufficient.
   ```

4. **Implement & Iterate**
   - If flake: No code change, re-run
   - If bug: Update selector/timeout and retry
   - If real issue: Escalate to dev team

---

## 📚 Key Design Principles

### 1. Short Simple Code
✅ All tests <50 lines, single responsibility
- Easy to debug
- Clear failure points
- Maintainable

### 2. Hardcoded Credentials
✅ `standard_user` / `secret_sauce` in test file
- Rapid iteration without test data service
- Works offline
- Clear intent for anyone reading

### 3. Stable Selectors
✅ Prefer `[data-testid]` over brittle CSS/XPath
```javascript
// ✅ Stable across UI redesigns
await page.locator('[data-testid="login-button"]').click();

// ❌ Breaks when class names change
await page.locator('.btn-primary.login-2024-design').click();
```

### 4. Explicit Flake Handling
✅ Document timeout rationale with comments
```javascript
// 5000ms handles slow CSS loading in CI environment
await expect(...).toBeVisible({ timeout: 5000 });
```

---

## 🚦 Execution Workflow

### Standard Execution
```bash
npm test
```

### Debug Mode (Inspect at Each Step)
```bash
npm run test:debug
```
Opens Playwright Inspector—step through, inspect elements, edit selectors.

### UI Mode (Visual Test Runner)
```bash
npm run test:ui
```
Interactive interface—run tests, rerun on changes, add breakpoints.

### View Report
```bash
npm run test:report
```
Opens HTML report with:
- Test status (passed/failed)
- Duration
- Screenshots/traces
- Console output

---

## 🔧 Troubleshooting

### Tests Pass Locally, Fail in CI
**Cause**: Network speed difference
**Fix**: Increase timeout
```javascript
timeout: 8000  // Instead of 5000
```

### Button Click Not Registering
**Check**:
1. Is button visible? `await expect(...).toBeVisible()`
2. Is overlay blocking? `.click({ force: true })`
3. Is page still loading? `await page.waitForLoadState('networkidle')`

### "Epic Sadface" Error Persists
**Root Cause**: Invalid credentials, auth service issue
**Action**: Ask Reliability Agent with trace file

---

## 📖 Documentation Map

- **New to project?** → Start with [QUICKSTART.md](QUICKSTART.md)
- **Want full workflow details?** → Read [RPI_WORKFLOW.md](RPI_WORKFLOW.md)
- **Need coding standards?** → Check [.github/copilot-instructions.md](.github/copilot-instructions.md)
- **Use Reliability Agent?** → See [.agent.md](.agent.md)

---

## 🧠 Example: RPI Cycle in Action

```
Day 1 - REQUEST:
User: "/monitor – test Sauce Demo login with 5s timeout"
Copilot: Creates login_reliability.spec.js

Day 1 - PROCESS:
$ npm test
✓ Tests pass (1.2s, 0.8s)

Day 2 - PROCESS (CI Environment):
$ npm test
⏸️ First attempt times out at 3.5s → Retries
✅ Second attempt passes at 4.2s (CSS loaded)

Day 2 - ITERATE:
User: "Why did it timeout once? Flake or real issue?"
Agent: "FLAKE (95% confidence). CSS bundle loaded slowly 
        in second run. Timeout 5000ms is appropriate."
User: "Recommend any changes?"
Agent: "No. Test is working as designed."
```

---

## 📈 Monitoring & Continuous Improvement

### Recommended CI Setup
```yaml
# .github/workflows/login-reliability.yml
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm install
      - run: npm test
      - uses: actions/upload-artifact@v3
        if: failure()
        with:
          name: test-results
          path: test-results/
```

This captures:
- Screenshots of failures
- Traces for detailed analysis
- Available for download in CI

---

## 🎓 Skills Demonstrated

This project showcases:
- ✅ Modern Playwright (v1.40+, ESM modules)
- ✅ Flaky test handling (timeouts, retry strategies)
- ✅ Selector best practices (data-testid, getByRole())
- ✅ Evidence-based debugging (traces, screenshots)
- ✅ AI-assisted QA (Reliability Agent integration)
- ✅ RPI workflow (Request-Process-Iterate methodology)

---

## 📝 License

MIT

---

## 🤝 Contributing

To extend this project:

1. **Add another login flow**: Copy test template, update selectors/credentials
2. **Increase timeout**: Modify `playwright.config.js` → `use.timeout`
3. **New assertions**: Add `await expect(...).toBeVisible()` checks
4. **CI integration**: Reference `.github/workflows/` setup above

---

## ❓ FAQ

**Q: Why hardcoded credentials?**
A: Fast iteration without external test data service. Safe for demo site.

**Q: When should I use retry logic?**
A: Already built into config (retries: 1). Add logic only if needed per-test.

**Q: How do I know if a failure is real?**
A: Ask Reliability Agent. Provide screenshot + trace. Agent diagnoses.

**Q: Can I test other login pages?**
A: Yes. Update URL, selectors, and success indicator. See [RPI_WORKFLOW.md](RPI_WORKFLOW.md#adapting-to-different-login-flows).

**Q: What's the difference between flake and bug?**
A: **Flake**: Intermittent, passes on retry, network-related
**Bug**: Consistent, fails every attempt, logic error

---

## 🚀 Get Started Now

```bash
# 1. Run tests
npm test

# 2. View report
npm run test:report

# 3. If failure: Ask Reliability Agent with screenshot
# Example: ".agent.md explains failure diagnosis"
```

**Status**: ✅ Ready to monitor login reliability!

