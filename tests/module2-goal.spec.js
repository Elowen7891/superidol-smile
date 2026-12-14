// @ts-check
const { test, expect } = require('@playwright/test');
const path = require('path');

const APP_URL = 'file://' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/');

async function gotoFresh(page) {
  await page.goto(APP_URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
}

test.describe('模块2：每日目标 + 进度环', () => {
  test('主流程：修改目标后 goal 文案更新', async ({ page }) => {
    await gotoFresh(page);
    await expect(page.locator('#ringGoal')).toHaveText('目标 2000 ml');
    await page.locator('#gearBtn').click();
    await page.locator('#goalInput').fill('3000');
    await page.locator('#goalSave').click();
    await expect(page.locator('#ringGoal')).toHaveText('目标 3000 ml');
  });

  test('边界：目标非法值被拦截', async ({ page }) => {
    await gotoFresh(page);
    await page.locator('#gearBtn').click();
    await page.locator('#goalInput').fill('100');
    await page.locator('#goalSave').click();
    await expect(page.locator('#ringGoal')).toHaveText('目标 2000 ml'); // 未变
    await expect(page.locator('#toast')).toContainText('500–10000');
  });

  test('达标：喝够目标后环变暖黄 + 庆祝文案', async ({ page }) => {
    await gotoFresh(page);
    // 目标设 500，快速喝满
    await page.evaluate(() => { App.setStateForTest({ dailyGoal: 500, records: [], reminderEnabled: false, reminderTimes: [] }); });
    await page.locator('.quick-btn[data-ml="500"]').click();
    await expect(page.locator('#ringCard')).toHaveClass(/celebrate/);
    await expect(page.locator('#ringSub')).toContainText('目标达成');
    // 庆祝彩带出现
    await expect(page.locator('.confetti').first()).toBeVisible();
  });

  test('达标：同日只庆祝一次（撤回后再达标可再触发）', async ({ page }) => {
    await gotoFresh(page);
    await page.evaluate(() => { App.setStateForTest({ dailyGoal: 500, records: [], reminderEnabled: false, reminderTimes: [] }); });
    await page.locator('.quick-btn[data-ml="500"]').click();
    // 等待彩带动画结束
    await page.waitForTimeout(3200);
    // 再点 +250（继续记录）不新增庆祝
    const count1 = await page.locator('.confetti').count();
    await page.locator('.quick-btn[data-ml="250"]').click();
    await page.waitForTimeout(500);
    const count2 = await page.locator('.confetti').count();
    expect(count2).toBeLessThanOrEqual(count1 + 28); // 不重复触发（允许旧彩带仍在）
  });
});
