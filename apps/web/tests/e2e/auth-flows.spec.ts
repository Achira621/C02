import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Clear cookies and localStorage before each test
    await page.context().clearCookies();
    await page.goto('/');
  });

  test('user can register successfully', async ({ page }) => {
    await page.click('text=Register');
    
    // Fill registration form
    await page.fill('[data-testid="email-input"]', 'test@example.com');
    await page.fill('[data-testid="password-input"]', 'Password123!');
    await page.selectOption('[data-testid="role-select"]', 'MSME');
    await page.fill('[data-testid="wallet-address-input"]', '0x1234567890123456789012345678901234567890');
    
    // Submit form
    await page.click('[data-testid="register-button"]');
    
    // Should redirect to dashboard
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('text=Welcome to CO2 Marketplace')).toBeVisible();
  });

  test('user can login successfully', async ({ page }) => {
    await page.click('text=Login');
    
    // Fill login form
    await page.fill('[data-testid="email-input"]', 'test@example.com');
    await page.fill('[data-testid="password-input"]', 'Password123!');
    
    // Submit form
    await page.click('[data-testid="login-button"]');
    
    // Should redirect to dashboard
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('text=Dashboard')).toBeVisible();
  });

  test('invalid login shows error', async ({ page }) => {
    await page.click('text=Login');
    
    // Fill with invalid credentials
    await page.fill('[data-testid="email-input"]', 'test@example.com');
    await page.fill('[data-testid="password-input"]', 'wrongpassword');
    
    // Submit form
    await page.click('[data-testid="login-button"]');
    
    // Should show error message
    await expect(page.locator('text=Invalid credentials')).toBeVisible();
  });
});

test.describe('Project Management', () => {
  test.beforeEach(async ({ page }) => {
    // Login as MSME user
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', 'msme@example.com');
    await page.fill('[data-testid="password-input"]', 'Password123!');
    await page.click('[data-testid="login-button"]');
    await page.waitForURL('/dashboard');
  });

  test('user can create new project', async ({ page }) => {
    await page.click('text=New Project');
    
    // Fill project form
    await page.fill('[data-testid="project-title"]', 'Solar Panel Installation');
    await page.fill('[data-testid="project-description"]', 'Installation of 100 solar panels for community center');
    await page.fill('[data-testid="project-methodology"]', 'AMS-II methodology for renewable energy');
    await page.fill('[data-testid="estimated-credits"]', '500');
    
    // Submit project
    await page.click('[data-testid="create-project-button"]');
    
    // Should show success message
    await expect(page.locator('text=Project created successfully')).toBeVisible();
  });

  test('user can view project list', async ({ page }) => {
    await page.click('text=Projects');
    
    // Should show project list
    await expect(page.locator('[data-testid="project-list"]')).toBeVisible();
    await expect(page.locator('text=Solar Panel Installation')).toBeVisible();
  });
});

test.describe('Marketplace Operations', () => {
  test.beforeEach(async ({ page }) => {
    // Login as Buyer
    await page.goto('/login');
    await page.fill('[data-testid="email-input"]', 'buyer@example.com');
    await page.fill('[data-testid="password-input"]', 'Password123!');
    await page.click('[data-testid="login-button"]');
    await page.waitForURL('/dashboard');
  });

  test('buyer can browse marketplace', async ({ page }) => {
    await page.click('text=Marketplace');
    
    // Should show marketplace listings
    await expect(page.locator('[data-testid="marketplace-listings"]')).toBeVisible();
    await expect(page.locator('text=Carbon Credits Available')).toBeVisible();
  });

  test('buyer can purchase credits', async ({ page }) => {
    await page.click('text=Marketplace');
    
    // Click on first listing
    await page.click('[data-testid="listing-card"]:first-child');
    
    // Purchase credits
    await page.fill('[data-testid="purchase-quantity"]', '10');
    await page.click('[data-testid="purchase-button"]');
    
    // Confirm purchase
    await page.click('[data-testid="confirm-purchase"]');
    
    // Should show success message
    await expect(page.locator('text=Purchase successful')).toBeVisible();
  });
});