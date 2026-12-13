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
        const used = (previous.used || []).flatMap(lesson => [lesson * 2 - 1, lesson * 2]);
        return { run: 0, last: 0, ticket: !!previous.ticket, used };
      }
      const state = JSON.parse(saved);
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

  function finish(sentenceNumber, score) {
    return update(state => {
      if (state.ticket || state.used.includes(sentenceNumber)) return false;
      const qualifies = Number.isInteger(score) && score >= minimumScore && score <= 80;
      if (qualifies && sentenceNumber === state.last) return false;
      state.run = qualifies ? (sentenceNumber === state.last + 1 ? state.run + 1 : 1) : 0;
      state.last = qualifies ? sentenceNumber : 0;
      if (state.run !== size) return false;
      state.used.push(...Array.from({ length: size }, (_, i) => sentenceNumber - size + 1 + i));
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

  return { read, finish, redeem, minimumScore };
})();
