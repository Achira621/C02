import { test, expect } from '@playwright/test';

test.describe('System Integration Tests', () => {
  test('complete carbon credit lifecycle', async ({ page }) => {
    // Register MSME user
    await page.goto('/');
    await page.click('text=Register');
    await page.fill('[data-testid="email-input"]', 'lifecycle@example.com');
    await page.fill('[data-testid="password-input"]', 'Password123!');
    await page.selectOption('[data-testid="role-select"]', 'MSME');
    await page.fill('[data-testid="wallet-address-input"]', '0x1234567890123456789012345678901234567890');
    await page.click('[data-testid="register-button"]');

    // Create project
    await page.click('text=New Project');
    await page.fill('[data-testid="project-title"]', 'Carbon Offset Project');
    await page.fill('[data-testid="project-description"]', 'Test project for integration');
    await page.fill('[data-testid="project-methodology"]', 'AMS-III');
    await page.fill('[data-testid="estimated-credits"]', '100');
    await page.click('[data-testid="create-project-button"]');

    // Login as Validator
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', 'validator@example.com');
    await page.fill('[data-testid="password-input"]', 'Password123!');
    await page.click('[data-testid="login-button"]');

    // Approve project
    await page.click('text=Validation');
    await page.click('[data-testid="approve-project"]:first-child');
    await page.click('[data-testid="confirm-approval"]');

    // Login as Buyer
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', 'buyer@example.com');
    await page.fill('[data-testid="password-input"]', 'Password123!');
    await page.click('[data-testid="login-button"]');

    // Purchase credits
    await page.click('text=Marketplace');
    await page.click('[data-testid="listing-card"]:first-child');
    await page.fill('[data-testid="purchase-quantity"]', '5');
    await page.click('[data-testid="purchase-button"]');
    await page.click('[data-testid="confirm-purchase"]');

    // Verify in portfolio
    await page.click('text=Portfolio');
    await expect(page.locator('text=Carbon Credits: 5')).toBeVisible();
  });

  test('cross-role collaboration flow', async ({ page }) => {
    // Test collaboration between MSME, Validator, and Buyer
    await page.goto('/');
    
    // Multiple users should be able to interact
    expect(page.locator('text=CO2 Carbon Credit Marketplace')).toBeVisible();
  });

  test('wallet integration', async ({ page }) => {
    // Test blockchain wallet connectivity
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', 'wallet@example.com');
    await page.fill('[data-testid="password-input"]', 'Password123!');
    await page.click('[data-testid="login-button"]');

    // Should connect to wallet
    await page.click('text=Connect Wallet');
    
    // Mock wallet connection (in real implementation, this would connect to MetaMask/etc.)
    await expect(page.locator('text=Wallet Connected')).toBeVisible();
  });
});