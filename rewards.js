'use strict';

const rewards = (() => {
  const key = 'bear-english-game-rewards-v1';
  const target = 70;
  const size = 5;
  function read() {
    try {
      const state = JSON.parse(localStorage.getItem(key) || '{}');
      return { run: state.run || 0, last: state.last || 0, ticket: !!state.ticket, used: state.used || [] };
    } catch {
      return { run: 0, last: 0, ticket: false, used: [] };
    }
  }

  function save(state) {
    localStorage.setItem(key, JSON.stringify(state));
  }

  function update(change) {
    const apply = () => {
      try {
        const state = read();
        const result = change(state);
        save(state);
        return result;
      } catch {
        return false;
      }
    };
    return navigator.locks ? navigator.locks.request(key, apply) : Promise.resolve(apply());
  }

  function finish(lesson, scores) {
    return update(state => {
      if (state.ticket || state.used.includes(lesson)) return false;
      const qualifies = scores.length === 2 &&
        scores.every(score => Number.isInteger(score) && score >= 50 && score <= 80) &&
        (scores[0] + scores[1]) / 2 >= target;
      if (qualifies && lesson === state.last) return false;
      state.run = qualifies ? (lesson === state.last + 1 ? state.run + 1 : 1) : 0;
      state.last = qualifies ? lesson : 0;
      if (state.run !== size) return false;
      state.used.push(...Array.from({ length: size }, (_, i) => lesson - size + 1 + i));
      state.ticket = true;
      state.run = 0;
      state.last = 0;
      return true;
    });
  }

  function redeem() {
    return update(state => {
      if (!state.ticket) return false;
      state.ticket = false;
      return true;
    });
  }

  return { read, finish, redeem };
})();
