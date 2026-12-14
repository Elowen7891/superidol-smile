/**
 * app.js —— 控制器
 * 事件绑定、四态调度、达标庆祝、提醒调度。调用 store 读写 + ui 渲染。
 */
(function (global) {
  'use strict';

  const $ = (s) => document.querySelector(s);

  /* ── 应用状态（内存态，写盘走 Store） ── */
  let state = null;
  let storageBroken = false;
  let viewMonth = new Date(); // 日历当前月
  let celebratedToday = false; // 今日是否已庆祝（达标只庆祝一次）
  let toastTimer = null;

  /* ── Toast ── */
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
  }

  /* ── 统一渲染 ── */
  function renderAll() {
    UI.renderToday(state, Store);
    UI.renderCalendar(state, Store, viewMonth);
    UI.renderReminder(state);
  }

  /* ── 初始化 ── */
  function init() {
    const loaded = Store.load();
    state = loaded.state;
    storageBroken = !loaded.ok;

    // 首次使用引导：默认目标 2000，已含在默认态中，无需额外动作
    renderAll();

    if (storageBroken) {
      UI.showError();
    }
  }

  /* ── 记录喝水 ── */
  function handleAdd(amount, type) {
    if (storageBroken) { UI.showError(); return; }
    const r = Store.addRecord(state, amount, type);
    if (!r.ok) {
      if (r.error === 'invalid-amount') toast('请输入 1–5000 之间的数字');
      else { storageBroken = true; UI.showError(); }
      return;
    }
    state = r.state;
    renderAll();
    toast('+' + Math.round(amount) + 'ml ✓');
    checkCelebrate();
  }

  function handleUndo() {
    if (storageBroken) { UI.showError(); return; }
    const r = Store.undoLast(state);
    if (!r.ok) { storageBroken = true; UI.showError(); return; }
    state = r.state;
    renderAll();
    if (r.undone) toast('已撤销刚才的 +' + r.undone.amount + 'ml');
    checkCelebrate();
  }

  /* ── 达标庆祝（同日只一次；撤回再达标可再触发） ── */
  function checkCelebrate() {
    const total = Store.dayTotal(state.records, Store.todayKey());
    if (total >= state.dailyGoal && !celebratedToday) {
      celebratedToday = true;
      UI.confetti();
    } else if (total < state.dailyGoal) {
      celebratedToday = false;
    }
  }

  /* ── 目标设置（设置弹层由 index.html 提供） ── */
  function handleSetGoal(v) {
    const n = parseInt(v, 10);
    const r = Store.setGoal(state, n);
    if (!r.ok) { toast('目标需在 500–10000 之间'); return; }
    state = r.state;
    renderAll();
    toast('每日目标已设为 ' + n + ' ml');
  }

  /* ── 提醒 ── */
  function handleReminderToggle() {
    const nextEnabled = !state.reminderEnabled;
    if (nextEnabled) {
      // 请求通知权限
      if (window.Notification && Notification.permission !== 'granted') {
        Notification.requestPermission().then(() => {});
      }
    }
    const r = Store.setReminder(state, nextEnabled, state.reminderTimes);
    if (!r.ok) { UI.showError(); return; }
    state = r.state;
    renderAll();
    toast(nextEnabled ? '提醒已开启 🔔' : '提醒已关闭');
  }

  function handleAddTime() {
    if (state.reminderTimes.length >= 10) { toast('最多 10 个提醒时间'); return; }
    const h = String(9 + state.reminderTimes.length).padStart(2, '0');
    const next = state.reminderTimes.concat([h + ':00']);
    const r = Store.setReminder(state, state.reminderEnabled, next);
    if (!r.ok) { UI.showError(); return; }
    state = r.state;
    renderAll();
    toast('已添加提醒 ' + h + ':00');
  }

  function handleDeleteTime(t) {
    const next = state.reminderTimes.filter((x) => x !== t);
    const r = Store.setReminder(state, state.reminderEnabled, next);
    if (!r.ok) { UI.showError(); return; }
    state = r.state;
    renderAll();
    toast('已删除提醒 ' + t);
  }

  /* ── 提醒轮询：每 30s 检查一次到点提醒 ── */
  function startReminderLoop() {
    setInterval(() => {
      if (!state.reminderEnabled) return;
      if (!window.Notification || Notification.permission !== 'granted') return;
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const cur = hh + ':' + mm;
      if (state.reminderTimes.includes(cur) && !window.__lastNotified === false) {
        if (window.__lastNotified !== cur) {
          window.__lastNotified = cur;
          new Notification('💧 该喝水啦', { body: 'superidol 提醒你喝水，保持好状态～' });
        }
      }
    }, 30000);
  }

  /* ── 清除数据入口 ── */
  function handleClearAll() {
    if (!confirm('确定清除全部数据？此操作不可恢复。')) return;
    const ok = Store.clearAll();
    if (!ok) { UI.showError(); return; }
    const loaded = Store.load();
    state = loaded.state;
    renderAll();
    toast('数据已清除');
  }

  /* ── 事件绑定 ── */
  function bindEvents() {
    document.querySelectorAll('.quick-btn').forEach((b) => {
      b.addEventListener('click', () => handleAdd(+b.dataset.ml, 'quick'));
    });
    $('#customToggle').addEventListener('click', () => {
      $('#customRow').classList.toggle('show');
    });
    $('#customOk').addEventListener('click', () => {
      const v = +$('#customInput').value;
      handleAdd(v, 'custom');
      $('#customInput').value = '';
    });
    $('#customInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const v = +$('#customInput').value;
        handleAdd(v, 'custom');
        $('#customInput').value = '';
      }
    });
    $('#undoBtn').addEventListener('click', handleUndo);

    $('#prevMonth').addEventListener('click', () => {
      viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1);
      UI.renderCalendar(state, Store, viewMonth);
    });
    $('#nextMonth').addEventListener('click', () => {
      viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1);
      UI.renderCalendar(state, Store, viewMonth);
    });
    $('#daysGrid').addEventListener('click', (e) => {
      const day = e.target.closest('.day');
      if (!day || day.classList.contains('future') || day.classList.contains('blank')) return;
      const d = day.dataset.day;
      const total = +day.dataset.total;
      const m = viewMonth.getMonth() + 1;
      toast(total > 0 ? '📅 ' + m + '月' + d + '日 共喝了 ' + total + ' ml' : '📅 ' + m + '月' + d + '日 还没有记录');
    });

    $('#remSwitch').addEventListener('click', handleReminderToggle);
    $('#addTime').addEventListener('click', handleAddTime);
    $('#timeList').addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (btn && btn.dataset.time) handleDeleteTime(btn.dataset.time);
    });

    document.querySelectorAll('.tabbar button').forEach((b) => {
      b.addEventListener('click', () => UI.switchTab(b.dataset.tab));
    });

    // 设置弹层
    $('#gearBtn').addEventListener('click', () => {
      $('#goalInput').value = state.dailyGoal;
      $('#settingsSheet').classList.add('show');
    });
    $('#settingsClose').addEventListener('click', () => {
      $('#settingsSheet').classList.remove('show');
    });
    $('#goalSave').addEventListener('click', () => {
      handleSetGoal($('#goalInput').value);
      $('#settingsSheet').classList.remove('show');
    });
    $('#clearDataBtn').addEventListener('click', handleClearAll);
  }

  /* ── 暴露给测试钩子（Playwright 可注入假数据/拦截） ── */
  global.App = {
    init,
    getState: () => state,
    setStateForTest: (s) => { state = s; renderAll(); },
    handleAdd,
    handleUndo,
    renderAll,
    toast,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { init(); bindEvents(); startReminderLoop(); });
  } else {
    init(); bindEvents(); startReminderLoop();
  }
})(window);
