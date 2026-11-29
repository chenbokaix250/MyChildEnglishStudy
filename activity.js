'use strict';

const activity = (() => {
  const key = 'bear-english-activity-queue';
  const button = document.getElementById('checkin');
  const message = document.getElementById('checkin-status');
  let queue = [];
  let syncing = false;
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '[]');
    if (Array.isArray(saved)) queue = saved;
  } catch {}

  function save() {
    try { localStorage.setItem(key, JSON.stringify(queue)); } catch {}
  }

  async function sync() {
    if (syncing) return;
    syncing = true;
    try {
      while (queue.length) {
        const event = queue[0];
        const response = await fetch('/api/activity', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(event),
        });
        if (!response.ok && response.status !== 400) break;
        queue.shift();
        save();
      }
    } catch {} finally { syncing = false; }
    if (button) await refreshCheckin();
  }

  function track(kind, details = {}) {
    queue.push({ id: crypto.randomUUID(), time: Date.now(), kind, ...details });
    save();
    if (button && kind === 'checkin') {
      button.disabled = true;
      message.textContent = '正在同步打卡…';
    }
    void sync();
  }

  async function refreshCheckin() {
    try {
      const response = await fetch('/api/checkin', { cache: 'no-store' });
      if (!response.ok) throw new Error();
      const { checked } = await response.json();
      button.disabled = checked;
      button.textContent = checked ? '✓ 今日已打卡' : '📅 今日打卡';
      message.textContent = '';
    } catch {
      button.disabled = queue.some(event => event.kind === 'checkin');
      message.textContent = button.disabled ? '打卡等待同步' : '';
    }
  }

  if (button) {
    button.onclick = () => track('checkin');
    if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
      document.getElementById('report-link').hidden = false;
    }
  }
  window.addEventListener('online', sync);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) void sync(); });
  setInterval(sync, 30_000);
  track('open');
  return { track };
})();
