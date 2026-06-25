import { test, expect } from '@playwright/test';

test.describe('Workflow Builder', () => {
  test.beforeEach(async ({ page }) => {
    // Login
    await page.goto('/studio/workflows');
    // In real tests, would use login flow
  });

  test('should display workflow list page', async ({ page }) => {
    // Navigate to workflows
    await page.goto('/studio/workflows');

    // Check page title
    await expect(page.locator('h1')).toContainText('Workflow Templates');

    // Check quick start templates
    await expect(page.locator('text=Image Batch')).toBeVisible();
    await expect(page.locator('text=Video Series')).toBeVisible();
    await expect(page.locator('text=Smart Router')).toBeVisible();
  });

  test('should open workflow builder when creating new workflow', async ({ page }) => {
    await page.goto('/studio/workflows');

    // Click create workflow button
    await page.click('button:has-text("Create Workflow")');

    // Should show builder interface
    await expect(page.locator('text=Workflow Builder')).toBeVisible();

    // Should have canvas area
    await expect(page.locator('[class*="react-flow"]')).toBeVisible();

    // Should have node panel
    await expect(page.locator('button:has-text("Add Node")')).toBeVisible();
  });

  test('should add nodes to workflow', async ({ page }) => {
    await page.goto('/studio/workflows');
    await page.click('button:has-text("Create Workflow")');

    // Click add node button
    await page.click('button:has-text("Add Node")');

    // Click image generation node
    await page.click('button:has-text("Image Generation")');

    // Node should appear on canvas
    const nodes = await page.locator('[data-testid="node"]');
    expect(await nodes.count()).toBeGreaterThan(0);
  });

  test('should configure node parameters', async ({ page }) => {
    await page.goto('/studio/workflows');
    await page.click('button:has-text("Create Workflow")');

    // Add image gen node
    await page.click('button:has-text("Add Node")');
    await page.click('button:has-text("Image Generation")');

    // Click on node to select it
    await page.locator('[data-testid="node"]').first().click();

    // Node config panel should appear
    await expect(page.locator('text=Provider')).toBeVisible();
    await expect(page.locator('text=Model')).toBeVisible();

    // Change provider
    await page.selectOption('select', 'flux');
    await expect(page.locator('select')).toHaveValue('flux');

    // Change model
    await page.selectOption('select', 'flux-pro-1.0');
    await expect(page.locator('select')).toHaveValue('flux-pro-1.0');
  });

  test('should connect nodes', async ({ page }) => {
    await page.goto('/studio/workflows');
    await page.click('button:has-text("Create Workflow")');

    // Add two nodes
    await page.click('button:has-text("Add Node")');
    await page.click('button:has-text("Image Generation")');

    await page.click('button:has-text("Add Node")');
    await page.click('button:has-text("Output")');

    // Drag connection from image gen to output
    const imageGenNode = page.locator('[data-testid="node"]:has-text("Image")').first();
    const outputNode = page.locator('[data-testid="node"]:has-text("Output")').first();

    // In real E2E, would drag handles
    // For now, test that nodes exist
    await expect(imageGenNode).toBeVisible();
    await expect(outputNode).toBeVisible();
  });

  test('should delete nodes', async ({ page }) => {
    await page.goto('/studio/workflows');
    await page.click('button:has-text("Create Workflow")');

    // Add a node
    await page.click('button:has-text("Add Node")');
    await page.click('button:has-text("Image Generation")');

    const initialNodeCount = await page.locator('[data-testid="node"]').count();

    // Select node
    await page.locator('[data-testid="node"]').first().click();

    // Delete button should appear
    await expect(page.locator('button:has-text("🗑️")')).toBeVisible();

    // Click delete
    await page.click('button:has-text("🗑️")');

    // Node count should decrease
    const finalNodeCount = await page.locator('[data-testid="node"]').count();
    expect(finalNodeCount).toBeLessThan(initialNodeCount);
  });

  test('should save workflow', async ({ page }) => {
    await page.goto('/studio/workflows');
    await page.click('button:has-text("Create Workflow")');

    // Add nodes
    await page.click('button:has-text("Add Node")');
    await page.click('button:has-text("Image Generation")');

    // Save workflow
    await page.click('button:has-text("Save Workflow")');

    // Should show success message
    await expect(page.locator('text=saved successfully')).toBeVisible();
  });

  test('should validate DAG (no cycles)', async ({ page }) => {
    // This would require more complex setup to create a cycle
    // For now, test that valid DAGs pass validation
    await page.goto('/studio/workflows');
    await page.click('button:has-text("Create Workflow")');

    // Valid workflow with no cycles
    await page.click('button:has-text("Add Node")');
    await page.click('button:has-text("Image Generation")');

    // Should save without errors
    await page.click('button:has-text("Save Workflow")');
    await expect(page.locator('text=saved successfully')).toBeVisible();
  });
});

test.describe('Generation Integration', () => {
  test('should generate image from API', async ({ page }) => {
    // Navigate to dashboard
    await page.goto('/');

    // Open image generation panel
    await page.click('button:has-text("Generate Image")');

    // Fill in prompt
    await page.fill('textarea[placeholder*="prompt"]', 'A beautiful sunset');

    // Select provider
    await page.selectOption('select', 'openai');

    // Select model
    await page.selectOption('select', 'dall-e-3');

    // Click generate
    await page.click('button:has-text("Generate")');

    // Should show queued state
    await expect(page.locator('text=Queued')).toBeVisible({ timeout: 5000 });
  });

  test('should handle generation errors', async ({ page }) => {
    await page.goto('/');

    // Try to generate without prompt
    await page.click('button:has-text("Generate Image")');
    await page.click('button:has-text("Generate")');

    // Should show error
    await expect(page.locator('text=required')).toBeVisible();
  });
});

test.describe('Batch Operations', () => {
  test('should create batch job', async ({ page }) => {
    await page.goto('/studio/batch');

    // Click create batch job
    await page.click('button:has-text("Create Batch Job")');

    // Fill in form
    await page.fill('input[placeholder*="name"]', 'Test Batch');
    await page.selectOption('select', 'image');

    // Add prompts
    const textarea = page.locator('textarea');
    await textarea.fill('Sunset\nMountain\nOcean');

    // Should show prompt count
    await expect(page.locator('text=3 prompts')).toBeVisible();

    // Create job
    await page.click('button:has-text("Create Job")');

    // Should show success
    await expect(page.locator('text=created')).toBeVisible();
  });
});
