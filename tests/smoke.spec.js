// @ts-check
const { test, expect } = require('@playwright/test');
const path = require('path');

const APP_URL = 'file://' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/');

test.describe('superidol的笑容 - 冒烟测试', () => {
  test('Hello World：页面加载，三个 Tab 与进度环渲染', async ({ page }) => {
    await page.goto(APP_URL);

    // 标题
    await expect(page.locator('.topbar h1')).toHaveText('superidol的笑容');

    // 三个 Tab
    await expect(page.locator('.tabbar button')).toHaveCount(3);
    await expect(page.locator('.tabbar button').nth(0)).toHaveText('今天');
    await expect(page.locator('.tabbar button').nth(1)).toHaveText('日历');
    await expect(page.locator('.tabbar button').nth(2)).toHaveText('提醒');

    // 进度环（默认空状态：0）
    await expect(page.locator('#ringNum')).toHaveText('0');
    await expect(page.locator('#ringGoal')).toHaveText('目标 2000 ml');
  });
});
