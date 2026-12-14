/**
 * ui.js —— 渲染层
 * 负责三个 Tab 的 DOM 渲染 + 四态切换。不直接访问 localStorage。
 */
(function (global) {
  'use strict';

  const $ = (s) => document.querySelector(s);

  /* 环周长（r=92） */
  const CIRCUMFERENCE = 2 * Math.PI * 92;

  /* ── 今日 Tab ── */
  function renderToday(state, Streak) {
    const total = Streak.dayTotal(state.records, Streak.todayKey());
    const goal = state.dailyGoal;
    const pct = Math.min(1, total / goal);

    const fg = $('#ringFg');
    fg.style.strokeDashoffset = CIRCUMFERENCE * (1 - pct);
    $('#ringNum').textContent = total;
    $('#ringGoal').textContent = '目标 ' + goal + ' ml';

    const sub = $('#ringSub');
    const card = $('#ringCard');
    if (total === 0) {
      sub.className = 'ring-sub';
      sub.textContent = '今天还没喝哦～来一杯吧';
      card.classList.remove('celebrate');
    } else if (total < goal) {
      sub.className = 'ring-sub';
      sub.textContent = '还差 ' + (goal - total) + 'ml 达标';
      card.classList.remove('celebrate');
    } else {
      sub.className = 'ring-sub met';
      sub.textContent = '🎉 今日目标达成！superidol 为你点赞';
      card.classList.add('celebrate');
    }

    $('#streakPill').textContent = '🔥 连续打卡 ' + Streak.calcStreak(state.records, goal) + ' 天';
    const todayRecs = state.records.filter((r) => Streak.dateKey(r.timestamp) === Streak.todayKey());
    $('#undoBtn').disabled = todayRecs.length === 0;
  }

  /* ── 日历 Tab ── */
  function renderCalendar(state, Streak, viewMonth) {
    const y = viewMonth.getFullYear();
    const m = viewMonth.getMonth();
    $('#monthLabel').textContent = y + '年' + (m + 1) + '月';

    const first = new Date(y, m, 1).getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const goal = state.dailyGoal;

    const grid = $('#daysGrid');
    grid.innerHTML = '';
    const today = new Date();
    const tk = Streak.dateKey(today.getTime());

    for (let i = 0; i < first; i++) {
      const b = document.createElement('div');
      b.className = 'day blank';
      grid.appendChild(b);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const day = document.createElement('div');
      const dt = new Date(y, m, d);
      const k = Streak.dateKey(dt.getTime());
      const total = Streak.dayTotal(state.records, k);
      day.textContent = d;
      if (dt > today) {
        day.className = 'day future';
      } else if (total >= goal) {
        day.className = 'day met';
      } else if (total > 0) {
        day.className = 'day partial';
      } else {
        day.className = 'day';
      }
      if (k === tk) day.classList.add('today');
      day.setAttribute('data-day', d);
      day.setAttribute('data-total', total);
      grid.appendChild(day);
    }

    let metCount = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      if (Streak.dayMet(state.records, Streak.dateKey(new Date(y, m, d).getTime()), goal)) metCount++;
    }
    $('#streakDays').textContent = '连续打卡 ' + Streak.calcStreak(state.records, goal) + ' 天';
    $('#monthMet').textContent = '本月累计达标 ' + metCount + ' 天';
  }

  /* ── 提醒 Tab ── */
  function renderReminder(state) {
    const sw = $('#remSwitch');
    sw.classList.toggle('on', state.reminderEnabled);
    $('#remSub').textContent = state.reminderEnabled ? '到点我会提醒你喝水哦～' : '提醒已关闭';
    $('#remNote').classList.toggle('disabled', !state.reminderEnabled);

    const list = $('#timeList');
    list.innerHTML = '';
    if (state.reminderTimes.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'rem-empty';
      empty.textContent = '还没有提醒时间，点 ＋ 添加';
      list.appendChild(empty);
      return;
    }
    state.reminderTimes.forEach((t) => {
      const row = document.createElement('div');
      row.className = 'time-row';
      const span = document.createElement('span');
      span.className = 't';
      span.textContent = t;
      const btn = document.createElement('button');
      btn.textContent = '✕';
      btn.setAttribute('data-time', t);
      row.appendChild(span);
      row.appendChild(btn);
      list.appendChild(row);
    });
  }

  /* ── 四态调度 ── */
  function showLoading() {
    $('#skeleton').style.display = 'flex';
  }
  function hideLoading() {
    $('#skeleton').style.display = 'none';
  }
  function showError() {
    const b = $('#errorBanner');
    b.classList.add('show');
    setTimeout(() => b.classList.remove('show'), 2500);
  }

  /* ── Tab 切换 ── */
  function switchTab(tab) {
    document.querySelectorAll('.tabbar button').forEach((x) => {
      x.classList.toggle('active', x.dataset.tab === tab);
    });
    document.querySelectorAll('.tab-pane').forEach((p) => p.classList.remove('show'));
    $('#pane-' + tab).classList.add('show');
  }

  /* ── 庆祝动效 ── */
  function confetti() {
    const emojis = ['💧', '🎉', '✨', '💙'];
    for (let i = 0; i < 28; i++) {
      const s = document.createElement('span');
      s.className = 'confetti';
      s.textContent = emojis[i % emojis.length];
      s.style.left = Math.random() * 100 + 'vw';
      s.style.animationDuration = 1.2 + Math.random() * 1.5 + 's';
      s.style.fontSize = 16 + Math.random() * 18 + 'px';
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 3000);
    }
  }

  global.UI = {
    renderToday,
    renderCalendar,
    renderReminder,
    showLoading,
    hideLoading,
    showError,
    switchTab,
    confetti,
  };
})(window);
