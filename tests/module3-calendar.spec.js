// @ts-check
const { test, expect } = require('@playwright/test');
const path = require('path');

const APP_URL = 'file://' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/');

async function gotoFresh(page) {
  await page.goto(APP_URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
}

test.describe('模块3：历史日历 + 连续天数', () => {
  test('主流程：切换到日历 Tab 渲染月历', async ({ page }) => {
    await gotoFresh(page);
    await page.locator('.tabbar button[data-tab="calendar"]').click();
    await expect(page.locator('#pane-calendar')).toBeVisible();
    await expect(page.locator('#monthLabel')).toHaveText(new RegExp('\\d{4}年\\d{1,2}月'));
    // 有日期格子
    await expect(page.locator('.day:not(.blank):not(.future)').first()).toBeVisible();
  });

  test('热力图：达标日显示 primary、部分日显示 secondary', async ({ page }) => {
    await gotoFresh(page);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    // 造数据：昨天达标（2000）、前天部分（500）
    await page.evaluate(({ t1, t2 }) => {
      const state = {
        dailyGoal: 2000,
        records: [
          { id: 'm', amount: 2000, timestamp: t1, type: 'quick' },
          { id: 'n', amount: 500, timestamp: t2, type: 'quick' },
        ],
        reminderEnabled: false,
        reminderTimes: [],
      };
      App.setStateForTest(state);
    }, {
      t1: today.getTime() - 86400e3,
      t2: today.getTime() - 2 * 86400e3,
    });
    await page.locator('.tabbar button[data-tab="calendar"]').click();
    await expect(page.locator('.day.met').first()).toBeVisible();
    await expect(page.locator('.day.partial').first()).toBeVisible();
  });

  test('切月：点上月/下月后月份标签变化', async ({ page }) => {
    await gotoFresh(page);
    await page.locator('.tabbar button[data-tab="calendar"]').click();
    const before = await page.locator('#monthLabel').textContent();
    await page.locator('#prevMonth').click();
    const after = await page.locator('#monthLabel').textContent();
    expect(after).not.toBe(before);
  });

  test('streak：连续达标天数正确', async ({ page }) => {
    await gotoFresh(page);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    // 今天达标 + 过去 3 天达标 → streak = 4
    await page.evaluate(({ todayTs }) => {
      const recs = [];
      for (let d = 0; d < 4; d++) {
        recs.push({ id: 's' + d, amount: 2000, timestamp: todayTs - d * 86400e3, type: 'quick' });
      }
      App.setStateForTest({ dailyGoal: 2000, records: recs, reminderEnabled: false, reminderTimes: [] });
    }, { todayTs: today.getTime() });
    await expect(page.locator('#streakPill')).toHaveText('🔥 连续打卡 4 天');
  });

  test('空状态：无记录月份显示累计达标 0 天', async ({ page }) => {
    await gotoFresh(page);
    await page.locator('.tabbar button[data-tab="calendar"]').click();
    await expect(page.locator('#monthMet')).toHaveText('本月累计达标 0 天');
    await expect(page.locator('#streakDays')).toHaveText('连续打卡 0 天');
  });
});
