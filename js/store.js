/**
 * store.js —— 数据层
 * 唯一访问 localStorage 的模块。其余层不直读直写。
 * localStorage 单键：superidol-smile:data
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'superidol-smile:data';

  const DEFAULT_STATE = {
    dailyGoal: 2000,
    records: [],
    reminderEnabled: false,
    reminderTimes: [],
  };

  function defaultState() {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  /**
   * 读取数据。解析失败降级默认值。
   * @returns {{state: object, ok: boolean}}
   */
  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) return { state: defaultState(), ok: true };
      const parsed = JSON.parse(raw);
      // 容错：字段缺失时补默认
      const state = Object.assign(defaultState(), parsed);
      return { state, ok: true };
    } catch (e) {
      return { state: defaultState(), ok: false };
    }
  }

  /**
   * 写回。失败返回 false（触发错误态）。
   * @param {object} state
   * @returns {boolean}
   */
  function save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * 清空全部数据（供「清除数据」入口）。
   * @returns {boolean}
   */
  function clearAll() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ── 校验 ── */
  function isValidAmount(n) {
    return Number.isFinite(n) && Number.isInteger(n) && n >= 1 && n <= 5000;
  }
  function isValidGoal(n) {
    return Number.isFinite(n) && Number.isInteger(n) && n >= 500 && n <= 10000;
  }
  function isValidTime(t) {
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
  }

  /* ── 派生计算（不存储） ── */
  function dateKey(ts) {
    const d = new Date(ts);
    return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
  }
  function todayKey() {
    return dateKey(Date.now());
  }
  function dayTotal(records, key) {
    return records
      .filter((r) => dateKey(r.timestamp) === key)
      .reduce((s, r) => s + r.amount, 0);
  }
  function dayMet(records, key, goal) {
    return dayTotal(records, key) >= goal;
  }
  /**
   * streak：今天达标含今天；今天未达标从昨天往前数；中断归零。
   */
  function calcStreak(records, goal) {
    let d = new Date();
    let streak = 0;
    if (!dayMet(records, dateKey(d.getTime()), goal)) {
      d = new Date(d.getTime() - 86400e3);
    }
    while (dayMet(records, dateKey(d.getTime()), goal)) {
      streak++;
      d = new Date(d.getTime() - 86400e3);
    }
    return streak;
  }

  /**
   * 新增一条记录。校验通过后追加并写回。
   * @returns {{ok: boolean, state?: object, error?: string}}
   */
  function addRecord(state, amount, type) {
    if (!isValidAmount(amount)) {
      return { ok: false, error: 'invalid-amount' };
    }
    const record = {
      id: 'r' + Date.now() + '-' + Math.floor(amount),
      amount: Math.round(amount),
      timestamp: Date.now(),
      type: type === 'quick' ? 'quick' : 'custom',
    };
    const next = Object.assign({}, state, {
      records: state.records.concat([record]),
    });
    const saved = save(next);
    return { ok: saved, state: saved ? next : state };
  }

  /**
   * 撤销今天最近一笔。
   */
  function undoLast(state) {
    const tk = todayKey();
    const todayRecs = state.records.filter((r) => dateKey(r.timestamp) === tk);
    if (todayRecs.length === 0) return { ok: true, state };
    const last = todayRecs[todayRecs.length - 1];
    const next = Object.assign({}, state, {
      records: state.records.filter((r) => r.id !== last.id),
    });
    const saved = save(next);
    return { ok: saved, state: saved ? next : state, undone: last };
  }

  /**
   * 设置每日目标。
   */
  function setGoal(state, goal) {
    if (!isValidGoal(goal)) return { ok: false, error: 'invalid-goal' };
    const next = Object.assign({}, state, { dailyGoal: goal });
    const saved = save(next);
    return { ok: saved, state: saved ? next : state };
  }

  /**
   * 设置提醒。
   */
  function setReminder(state, enabled, times) {
    if (!Array.isArray(times) || times.length > 10) {
      return { ok: false, error: 'too-many-times' };
    }
    if (!times.every(isValidTime)) {
      return { ok: false, error: 'invalid-time' };
    }
    const next = Object.assign({}, state, {
      reminderEnabled: !!enabled,
      reminderTimes: times.slice(),
    });
    const saved = save(next);
    return { ok: saved, state: saved ? next : state };
  }

  global.Store = {
    STORAGE_KEY,
    load,
    save,
    clearAll,
    isValidAmount,
    isValidGoal,
    isValidTime,
    dateKey,
    todayKey,
    dayTotal,
    dayMet,
    calcStreak,
    addRecord,
    undoLast,
    setGoal,
    setReminder,
  };
})(window);
