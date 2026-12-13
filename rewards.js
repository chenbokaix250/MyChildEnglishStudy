'use strict';

const rewards = (() => {
  const key = 'bear-english-game-rewards-v2';
  const minimumScore = 63;
  const size = 5;
  function read() {
    try {
      const saved = localStorage.getItem(key);
      if (saved === null) {
        const previous = JSON.parse(localStorage.getItem('bear-english-game-rewards-v1') || '{}');
        return { run: 0, ticket: !!previous.ticket };
      }
      const state = JSON.parse(saved);
      return { run: state.run || 0, ticket: !!state.ticket };
    } catch {
      return { run: 0, ticket: false };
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

  function finish(score) {
    return update(state => {
      if (state.ticket) return false;
      const qualifies = Number.isInteger(score) && score >= minimumScore && score <= 80;
      state.run = qualifies ? state.run + 1 : 0;
      if (state.run !== size) return false;
      state.ticket = true;
      state.run = 0;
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

  return { read, finish, redeem, minimumScore };
})();
