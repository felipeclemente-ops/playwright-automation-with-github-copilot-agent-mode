# GitHub Copilot Global Instructions

## Context: Modern Playwright JS + Login Reliability Testing

### Core Rules

1. **Modern Playwright JavaScript (ESM)**
   - Use ECMAScript modules (`import` statements)
   - Leverage Playwright v1.40+ APIs
   - Follow async/await patterns for clean test readability

2. **Strict Selector Validation**
   - Always prefer stable selectors: `data-testid`, `aria-label`, then element type
   - Avoid brittle XPath or CSS with pseudo-selectors
   - Use `getByRole()`, `getByTestId()`, `getByPlaceholder()` helpers when available
   - Document selector rationale in comments

3. **Flaky Test Handling**
   - Add explicit timeouts (5000ms minimum) for containerization/overlay delays
   - Use `expect(...).toBeVisible()` for visibility assertions
   - Implement retry strategies in config (not inline)
   - Capture screenshots/traces on first retry for forensics

4. **Test Structure**
   - Keep tests under 50 lines per test case
   - Use descriptive test names that explain the flow
   - Hardcode test data for rapid iteration
   - Add meaningful console logs for manual debugging

### Project Standards

- **Login Credentials**: Hardcoded in tests for initial setup
- **Evidence**: Screenshots on retry, trace artifacts in `test-results/`
- **Config**: Centralized in `playwright.config.js`
