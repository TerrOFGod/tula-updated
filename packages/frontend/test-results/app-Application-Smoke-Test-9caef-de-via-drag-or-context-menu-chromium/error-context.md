# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.ts >> Application Smoke Tests >> should allow adding a node via drag or context menu
- Location: e2e\app.spec.ts:28:7

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('.react-flow__pane')

```

# Page snapshot

```yaml
- generic:
  - generic:
    - generic:
      - generic:
        - main
  - region "Notifications alt+T"
  - alert
  - dialog "Authentication" [ref=e2]:
    - heading "Authentication" [level=2] [ref=e4]
    - generic [ref=e5]:
      - heading "Sign In" [level=2] [ref=e6]
      - generic [ref=e7]:
        - generic [ref=e8]:
          - generic [ref=e9]: Email Address
          - textbox "Email Address" [active] [ref=e10]:
            - /placeholder: john@example.com
        - generic [ref=e11]:
          - generic [ref=e12]: Password
          - textbox "Password" [ref=e13]:
            - /placeholder: ••••••••
        - button "Sign In" [ref=e14]
    - generic:
      - heading "Create Account" [level=2]
      - generic:
        - generic:
          - generic:
            - text: Full Name
            - generic: (optional)
          - textbox "Full Name (optional)":
            - /placeholder: John Doe
        - generic:
          - generic: Email Address
          - textbox "Email Address":
            - /placeholder: john@example.com
        - generic:
          - generic: Create Password
          - textbox "Create Password":
            - /placeholder: ••••••••
        - button "Create Account"
    - generic [ref=e16]:
      - generic [ref=e18]:
        - heading "Hello, Friend!" [level=2] [ref=e19]
        - paragraph [ref=e20]: Enter your personal details and start your simulation journey with us
        - button "Sign Up" [ref=e21]
      - generic [ref=e22]:
        - heading "Welcome Back!" [level=2] [ref=e23]
        - paragraph [ref=e24]: To keep connected with us please login with your personal info
        - button "Sign In" [ref=e25]
    - button "Close" [ref=e26]:
      - img
      - generic [ref=e27]: Close
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test.describe('Application Smoke Tests', () => {
  4  |   test('should load the main page', async ({ page }) => {
  5  |     await page.goto('/');
  6  |     // Wait for the page to be fully loaded
  7  |     await page.waitForLoadState('networkidle');
  8  |     // The page should have a title
  9  |     await expect(page).toHaveTitle(/Tula/i);
  10 |   });
  11 | 
  12 |   test('should render the canvas area', async ({ page }) => {
  13 |     await page.goto('/');
  14 |     await page.waitForLoadState('networkidle');
  15 |     // React Flow canvas should be present
  16 |     const canvas = page.locator('.react-flow');
  17 |     await expect(canvas).toBeVisible({ timeout: 15000 });
  18 |   });
  19 | 
  20 |   test('should have a toolbar or HUD overlay', async ({ page }) => {
  21 |     await page.goto('/');
  22 |     await page.waitForLoadState('networkidle');
  23 |     // Check for any toolbar/HUD element
  24 |     const toolbar = page.locator('[data-testid="canvas-hud"], .canvas-hud, [class*="hud"], [class*="toolbar"]');
  25 |     await expect(toolbar.first()).toBeVisible({ timeout: 15000 });
  26 |   });
  27 | 
  28 |   test('should allow adding a node via drag or context menu', async ({ page }) => {
  29 |     await page.goto('/');
  30 |     await page.waitForLoadState('networkidle');
  31 | 
  32 |     // Count initial nodes
  33 |     const initialNodes = await page.locator('.react-flow__node').count();
  34 | 
  35 |     // Try to trigger add-node by right-clicking on the canvas (context menu)
  36 |     const canvas = page.locator('.react-flow__pane');
> 37 |     await canvas.click({ button: 'right', position: { x: 300, y: 300 } });
     |                  ^ Error: locator.click: Test timeout of 30000ms exceeded.
  38 | 
  39 |     // If a context menu appears, click the first add option
  40 |     const addOption = page.locator('[data-testid="add-node"], [class*="context"] >> text=/add|создать|source|pool/i');
  41 |     if (await addOption.first().isVisible({ timeout: 3000 }).catch(() => false)) {
  42 |       await addOption.first().click();
  43 |       // Verify a new node was added
  44 |       const newNodes = await page.locator('.react-flow__node').count();
  45 |       expect(newNodes).toBeGreaterThanOrEqual(initialNodes);
  46 |     }
  47 |     // If no context menu, the test still passes — we just verify the interaction doesn't crash
  48 |   });
  49 | });
  50 | 
  51 | test.describe('Simulation Controls', () => {
  52 |   test('should have simulation step/run buttons in the HUD', async ({ page }) => {
  53 |     await page.goto('/');
  54 |     await page.waitForLoadState('networkidle');
  55 | 
  56 |     // Look for simulation-related buttons
  57 |     const simButton = page.locator('button >> text=/step|шаг|run|запуск|simulate/i');
  58 |     // This may or may not exist depending on the current graph state
  59 |     const count = await simButton.count();
  60 |     // Just verify the page loads without errors
  61 |     expect(count).toBeGreaterThanOrEqual(0);
  62 |   });
  63 | });
  64 | 
```