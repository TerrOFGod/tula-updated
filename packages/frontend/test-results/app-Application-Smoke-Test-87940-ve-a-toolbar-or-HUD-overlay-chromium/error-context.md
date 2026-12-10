# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.ts >> Application Smoke Tests >> should have a toolbar or HUD overlay
- Location: e2e\app.spec.ts:20:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('[data-testid="canvas-hud"], .canvas-hud, [class*="hud"], [class*="toolbar"]').first()
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 15000ms
  - waiting for locator('[data-testid="canvas-hud"], .canvas-hud, [class*="hud"], [class*="toolbar"]').first()

```

```yaml
- region "Notifications alt+T"
- dialog "Authentication":
  - heading "Authentication" [level=2]
  - heading "Sign In" [level=2]
  - text: Email Address
  - textbox "Email Address":
    - /placeholder: john@example.com
  - text: Password
  - textbox "Password":
    - /placeholder: ••••••••
  - button "Sign In"
  - heading "Create Account" [level=2]
  - text: Full Name (optional)
  - textbox "Full Name (optional)":
    - /placeholder: John Doe
  - text: Email Address
  - textbox "Email Address":
    - /placeholder: john@example.com
  - text: Create Password
  - textbox "Create Password":
    - /placeholder: ••••••••
  - button "Create Account"
  - heading "Hello, Friend!" [level=2]
  - paragraph: Enter your personal details and start your simulation journey with us
  - button "Sign Up"
  - heading "Welcome Back!" [level=2]
  - paragraph: To keep connected with us please login with your personal info
  - button "Sign In"
  - button "Close":
    - img
    - text: Close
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
> 25 |     await expect(toolbar.first()).toBeVisible({ timeout: 15000 });
     |                                   ^ Error: expect(locator).toBeVisible() failed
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
  37 |     await canvas.click({ button: 'right', position: { x: 300, y: 300 } });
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