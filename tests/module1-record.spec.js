// @ts-check
const { test, expect } = require('@playwright/test');
const path = require('path');

const APP_URL = 'file://' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/');

// 每个用例前清空 localStorage，保证干净
async function gotoFresh(page) {
  await page.goto(APP_URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
}

test.describe('模块1：记录喝水量', () => {
  test('主流程：点 +250 后进度数字变为 250', async ({ page }) => {
    await gotoFresh(page);
    await expect(page.locator('#ringNum')).toHaveText('0');
    await page.locator('.quick-btn[data-ml="250"]').click();
    await expect(page.locator('#ringNum')).toHaveText('250');
    await page.locator('.quick-btn[data-ml="500"]').click();
    await expect(page.locator('#ringNum')).toHaveText('750');
  });

  test('主流程：进度环 dashoffset 随记录变化', async ({ page }) => {
    await gotoFresh(page);
    const before = await page.evaluate(() =>
      parseFloat(document.getElementById('ringFg').style.strokeDashoffset)
    );
    await page.locator('.quick-btn[data-ml="500"]').click();
    await page.waitForTimeout(600); // 等待动画
    const after = await page.evaluate(() =>
      parseFloat(document.getElementById('ringFg').style.strokeDashoffset)
    );
    expect(after).toBeLessThan(before);
  });

  test('空状态：0 记录时显示引导文案', async ({ page }) => {
    await gotoFresh(page);
    await expect(page.locator('#ringNum')).toHaveText('0');
    await expect(page.locator('#ringSub')).toHaveText('今天还没喝哦～来一杯吧');
  });

  test('报错态：localStorage 写失败触发红色横幅', async ({ page }) => {
    await gotoFresh(page);
    // 拦截 localStorage.setItem 抛异常
    await page.evaluate(() => {
      const orig = Storage.prototype.setItem;
      Storage.prototype.setItem = function () { throw new Error('QuotaExceeded'); };
      window.__origSetItem = orig;
    });
    await page.locator('.quick-btn[data-ml="250"]').click();
    await expect(page.locator('#errorBanner')).toBeVisible();
  });

  test('边界：自定义输入非法值被拦截', async ({ page }) => {
    await gotoFresh(page);
    await page.locator('#customToggle').click();
    await page.locator('#customInput').fill('6000');
    await page.locator('#customOk').click();
    await expect(page.locator('#ringNum')).toHaveText('0'); // 未记录
    await expect(page.locator('#toast')).toContainText('1–5000');
  });

  test('主流程：自定义输入 300 记录成功', async ({ page }) => {
    await gotoFresh(page);
    await page.locator('#customToggle').click();
    await page.locator('#customInput').fill('300');
    await page.locator('#customOk').click();
    await expect(page.locator('#ringNum')).toHaveText('300');
  });

  test('撤销：撤销最近一笔后数字回退；无记录时撤销禁用', async ({ page }) => {
    await gotoFresh(page);
    await expect(page.locator('#undoBtn')).toBeDisabled();
    await page.locator('.quick-btn[data-ml="250"]').click();
    await page.locator('.quick-btn[data-ml="500"]').click();
    await expect(page.locator('#ringNum')).toHaveText('750');
    await page.locator('#undoBtn').click();
    await expect(page.locator('#ringNum')).toHaveText('250');
  });
});
