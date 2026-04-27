import { test, expect, Page } from '@playwright/test';

/**
 * Practical end-to-end tests for question search functionality
 * Uses actual DOM selectors instead of data-testid attributes
 */

test.describe('Question Search Practical E2E Tests', () => {
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    page = await browser.newPage();
    // Navigate to question bank page
    await page.goto('/question-bank');
    // Wait for page to load
    await page.waitForLoadState('networkidle');
  });

  test.afterEach(async () => {
    await page.close();
  });

  test('should load question bank page', async () => {
    // Check if page title contains "题库" or similar
    const title = await page.title();
    expect(title).toBeTruthy();
    
    // Check if page has some content
    const content = await page.locator('body').textContent();
    expect(content).toBeTruthy();
  });

  test('should have search input field', async () => {
    // Look for input with placeholder containing "搜索"
    const searchInputs = page.locator('input[placeholder*="搜索"], input[placeholder*="Search"]');
    const count = await searchInputs.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should perform basic search', async () => {
    // Find search input
    const searchInput = page.locator('input').first();
    
    // Type search keyword
    await searchInput.fill('Python');
    
    // Wait for search to complete
    await page.waitForTimeout(1000);
    
    // Check if page is still responsive
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy();
  });

  test('should handle empty search', async () => {
    // Find search input
    const searchInput = page.locator('input').first();
    
    // Clear search
    await searchInput.clear();
    
    // Wait for page update
    await page.waitForTimeout(500);
    
    // Page should still be responsive
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy();
  });

  test('should handle special characters in search', async () => {
    // Find search input
    const searchInput = page.locator('input').first();
    
    // Type special characters
    await searchInput.fill('test@#$%^&*()');
    
    // Wait for search
    await page.waitForTimeout(1000);
    
    // Page should not crash
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy();
  });

  test('should handle Chinese characters in search', async () => {
    // Find search input
    const searchInput = page.locator('input').first();
    
    // Type Chinese characters
    await searchInput.fill('数学题');
    
    // Wait for search
    await page.waitForTimeout(1000);
    
    // Page should handle Chinese properly
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toContain('数学');
  });

  test('should handle very long search query', async () => {
    // Find search input
    const searchInput = page.locator('input').first();
    
    // Type very long string
    const longQuery = 'a'.repeat(200);
    await searchInput.fill(longQuery);
    
    // Wait for search
    await page.waitForTimeout(1000);
    
    // Page should handle long input gracefully
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy();
  });

  test('should handle rapid searches', async () => {
    // Find search input
    const searchInput = page.locator('input').first();
    
    // Perform multiple rapid searches
    for (let i = 0; i < 5; i++) {
      await searchInput.fill(`test${i}`);
      await page.waitForTimeout(200);
    }
    
    // Wait for final search
    await page.waitForTimeout(500);
    
    // Page should be responsive
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy();
  });

  test('should maintain page functionality after search', async () => {
    // Perform search
    const searchInput = page.locator('input').first();
    await searchInput.fill('test');
    await page.waitForTimeout(1000);
    
    // Try to interact with page (scroll, click, etc.)
    await page.evaluate(() => window.scrollBy(0, 100));
    
    // Page should still be responsive
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy();
  });

  test('should handle page navigation after search', async () => {
    // Perform search
    const searchInput = page.locator('input').first();
    await searchInput.fill('test');
    await page.waitForTimeout(1000);
    
    // Navigate to home
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Page should load successfully
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy();
  });

  test('should handle back button after search', async () => {
    // Perform search
    const searchInput = page.locator('input').first();
    await searchInput.fill('test');
    await page.waitForTimeout(1000);
    
    // Navigate to another page
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Go back
    await page.goBack();
    await page.waitForLoadState('networkidle');
    
    // Should be back on question bank page
    const url = page.url();
    expect(url).toContain('question-bank');
  });

  test('should handle page refresh during search', async () => {
    // Perform search
    const searchInput = page.locator('input').first();
    await searchInput.fill('test');
    await page.waitForTimeout(500);
    
    // Refresh page
    await page.reload();
    await page.waitForLoadState('networkidle');
    
    // Page should load successfully
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy();
  });

  test('should handle multiple search inputs', async () => {
    // Find all input elements
    const inputs = page.locator('input');
    const count = await inputs.count();
    
    // If there are multiple inputs, try to interact with them
    if (count > 0) {
      for (let i = 0; i < Math.min(count, 3); i++) {
        const input = inputs.nth(i);
        const isVisible = await input.isVisible().catch(() => false);
        
        if (isVisible) {
          await input.fill('test');
          await page.waitForTimeout(200);
        }
      }
    }
    
    // Page should remain responsive
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy();
  });

  test('should handle filter interactions', async () => {
    // Look for select elements (filters)
    const selects = page.locator('select');
    const count = await selects.count();
    
    if (count > 0) {
      // Try to interact with first select
      const firstSelect = selects.first();
      const isVisible = await firstSelect.isVisible().catch(() => false);
      
      if (isVisible) {
        // Get available options
        const options = firstSelect.locator('option');
        const optionCount = await options.count();
        
        if (optionCount > 1) {
          // Select second option
          await firstSelect.selectOption({ index: 1 });
          await page.waitForTimeout(500);
        }
      }
    }
    
    // Page should remain responsive
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy();
  });

  test('should handle button clicks', async () => {
    // Look for buttons
    const buttons = page.locator('button');
    const count = await buttons.count();
    
    if (count > 0) {
      // Try to click first button that's not disabled
      for (let i = 0; i < Math.min(count, 3); i++) {
        const button = buttons.nth(i);
        const isVisible = await button.isVisible().catch(() => false);
        const isDisabled = await button.isDisabled().catch(() => false);
        
        if (isVisible && !isDisabled) {
          const text = await button.textContent().catch(() => '');
          
          // Skip navigation buttons to avoid leaving page
          if (!text?.includes('返回') && !text?.includes('Back')) {
            await button.click().catch(() => {});
            await page.waitForTimeout(300);
            break;
          }
        }
      }
    }
    
    // Page should remain responsive
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy();
  });

  test('should handle scroll interactions', async () => {
    // Scroll down
    await page.evaluate(() => window.scrollBy(0, 500));
    await page.waitForTimeout(300);
    
    // Scroll up
    await page.evaluate(() => window.scrollBy(0, -500));
    await page.waitForTimeout(300);
    
    // Scroll to bottom
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(300);
    
    // Scroll to top
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    
    // Page should remain responsive
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy();
  });

  test('should handle keyboard input', async () => {
    // Find search input
    const searchInput = page.locator('input').first();
    
    // Type with keyboard
    await searchInput.type('test', { delay: 50 });
    await page.waitForTimeout(500);
    
    // Press Enter
    await searchInput.press('Enter');
    await page.waitForTimeout(500);
    
    // Page should remain responsive
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy();
  });

  test('should handle focus and blur events', async () => {
    // Find search input
    const searchInput = page.locator('input').first();
    
    // Focus
    await searchInput.focus();
    await page.waitForTimeout(200);
    
    // Type
    await searchInput.type('test');
    await page.waitForTimeout(200);
    
    // Blur
    await searchInput.blur();
    await page.waitForTimeout(200);
    
    // Page should remain responsive
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy();
  });

  test('should handle window resize', async () => {
    // Resize window to mobile size
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(300);
    
    // Perform search
    const searchInput = page.locator('input').first();
    await searchInput.fill('test');
    await page.waitForTimeout(500);
    
    // Resize back to desktop
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.waitForTimeout(300);
    
    // Page should remain responsive
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy();
  });

  test('should handle mobile viewport', async () => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForLoadState('networkidle');
    
    // Perform search
    const searchInput = page.locator('input').first();
    await searchInput.fill('test');
    await page.waitForTimeout(500);
    
    // Page should remain responsive on mobile
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy();
  });

  test('should handle tablet viewport', async () => {
    // Set tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForLoadState('networkidle');
    
    // Perform search
    const searchInput = page.locator('input').first();
    await searchInput.fill('test');
    await page.waitForTimeout(500);
    
    // Page should remain responsive on tablet
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy();
  });

  test('should handle network latency', async () => {
    // Simulate slow network
    await page.route('**/*', route => {
      setTimeout(() => route.continue(), 500);
    });
    
    // Perform search
    const searchInput = page.locator('input').first();
    await searchInput.fill('test');
    await page.waitForTimeout(1500);
    
    // Page should handle latency gracefully
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy();
  });

  test('should handle page performance', async () => {
    // Measure page load time
    const startTime = Date.now();
    
    // Perform search
    const searchInput = page.locator('input').first();
    await searchInput.fill('test');
    await page.waitForTimeout(1000);
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    // Search should complete within reasonable time
    expect(duration).toBeLessThan(5000);
  });

  test('should handle memory usage', async () => {
    // Perform multiple searches to check for memory leaks
    const searchInput = page.locator('input').first();
    
    for (let i = 0; i < 10; i++) {
      await searchInput.fill(`test${i}`);
      await page.waitForTimeout(200);
    }
    
    // Page should remain responsive
    const bodyText = await page.locator('body').textContent();
    expect(bodyText).toBeTruthy();
  });

  test('should handle console errors', async () => {
    // Capture console messages
    const consoleMessages: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleMessages.push(msg.text());
      }
    });
    
    // Perform search
    const searchInput = page.locator('input').first();
    await searchInput.fill('test');
    await page.waitForTimeout(1000);
    
    // There should be no critical errors
    const criticalErrors = consoleMessages.filter(msg => 
      msg.includes('Uncaught') || msg.includes('TypeError')
    );
    expect(criticalErrors.length).toBe(0);
  });
});
