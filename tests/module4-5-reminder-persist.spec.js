// @ts-check
const { test, expect } = require('@playwright/test');
const path = require('path');

const APP_URL = 'file://' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/');

async function gotoFresh(page) {
  await page.goto(APP_URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
}

test.describe('模块4：喝水提醒', () => {
  test('主流程：切换到提醒 Tab，默认关闭', async ({ page }) => {
    await gotoFresh(page);
    await page.locator('.tabbar button[data-tab="reminder"]').click();
    await expect(page.locator('#pane-reminder')).toBeVisible();
    await expect(page.locator('#remSwitch')).not.toHaveClass(/on/);
    await expect(page.locator('#remSub')).toHaveText('提醒已关闭');
  });

  test('主流程：开启提醒后开关变 on、文案更新', async ({ page }) => {
    await gotoFresh(page);
    await page.locator('.tabbar button[data-tab="reminder"]').click();
    await page.locator('#remSwitch').click();
    await expect(page.locator('#remSwitch')).toHaveClass(/on/);
    await expect(page.locator('#remSub')).toHaveText('到点我会提醒你喝水哦～');
  });

  test('主流程：添加/删除提醒时间', async ({ page }) => {
    await gotoFresh(page);
    await page.locator('.tabbar button[data-tab="reminder"]').click();
    // 空状态引导
    await expect(page.locator('.rem-empty')).toHaveText('还没有提醒时间，点 ＋ 添加');
    await page.locator('#addTime').click();
    await expect(page.locator('.time-row')).toHaveCount(1);
    await page.locator('.time-row button').first().click();
    await expect(page.locator('.rem-empty')).toHaveText('还没有提醒时间，点 ＋ 添加');
  });

  test('边界：提醒时间最多 10 个', async ({ page }) => {
    await gotoFresh(page);
    await page.evaluate(() => {
      const times = ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00'];
      App.setStateForTest({ dailyGoal: 2000, records: [], reminderEnabled: true, reminderTimes: times });
    });
    await page.locator('.tabbar button[data-tab="reminder"]').click();
    await expect(page.locator('.time-row')).toHaveCount(10);
    await page.locator('#addTime').click();
    await expect(page.locator('.time-row')).toHaveCount(10); // 未新增
    await expect(page.locator('#toast')).toContainText('最多 10 个');
  });
});

test.describe('模块5：数据持久化 + 清除', () => {
  test('持久化：记录后刷新仍在', async ({ page }) => {
    await gotoFresh(page);
    await page.locator('.quick-btn[data-ml="250"]').click();
    await expect(page.locator('#ringNum')).toHaveText('250');
    await page.reload();
    await expect(page.locator('#ringNum')).toHaveText('250');
  });

  test('清除数据：二次确认后清空', async ({ page }) => {
    await gotoFresh(page);
    await page.locator('.quick-btn[data-ml="250"]').click();
    await page.locator('#gearBtn').click();
    // 拦截 confirm 返回 true
    page.on('dialog', (d) => d.accept());
    await page.locator('#clearDataBtn').click();
    await expect(page.locator('#ringNum')).toHaveText('0');
  });
});
