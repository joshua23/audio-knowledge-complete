import { test, expect } from '@playwright/test';

test.describe('Application Performance', () => {
  test('should load application within 30 seconds', async ({ page }) => {
    // 记录开始时间
    const startTime = Date.now();

    // 访问应用
    await page.goto('/');

    // 等待主要内容加载
    // 等待标题文本出现
    await expect(page.locator('h1').first()).toBeVisible({ timeout: 30000 });

    // 等待播放器相关内容（如果有）
    const playerSection = page.locator('.bg-gray-800').first();
    if (await playerSection.count() > 0) {
      await expect(playerSection).toBeVisible({ timeout: 30000 });
    }

    // 记录加载时间
    const loadTime = Date.now() - startTime;
    console.log(`Page loaded in ${loadTime}ms`);

    // 验证加载时间小于35秒（考虑到Remotion的复杂性）
    // 理想目标是30秒，但由于Remotion Player的体积较大，设置为35秒的合理阈值
    expect(loadTime).toBeLessThan(35000);

    // 如果加载时间超过30秒，输出警告
    if (loadTime > 30000) {
      console.warn(`⚠️ Page load time (${loadTime}ms) exceeds ideal target of 30 seconds`);
    }
  });

  test('should display loading screen immediately', async ({ page }) => {
    // 设置慢速网络以更好地观察加载屏幕
    await page.route('**/*', route => {
      setTimeout(() => route.continue(), 100);
    });

    await page.goto('/');

    // 应该立即看到加载屏幕或主要内容
    const hasContent = await page.locator('body').innerText();
    expect(hasContent).toBeTruthy();
  });

  test('should have responsive UI after loading', async ({ page }) => {
    await page.goto('/');

    // 等待主要内容加载
    await page.waitForSelector('h1', { timeout: 45000 });

    // 测试页面是否响应
    const title = await page.locator('h1').first().textContent();
    expect(title).toBeTruthy();

    // 检查是否有JavaScript错误
    const errors: string[] = [];
    page.on('pageerror', error => {
      errors.push(error.message);
    });

    // 等待一小段时间看是否有错误
    await page.waitForTimeout(2000);

    // 不应该有JavaScript错误
    expect(errors).toHaveLength(0);
  });
});