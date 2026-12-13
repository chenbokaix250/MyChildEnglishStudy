'use strict';

const gamePanel = document.getElementById('reward-games');
const gameBoard = document.getElementById('game-board');
const drawing = gameBoard.getContext('2d');
const gameChoices = document.getElementById('game-choices');
const gamePlay = document.getElementById('game-play');
const gameTime = document.getElementById('game-time');
const gameStatus = document.getElementById('game-status');
const gameButtons = document.getElementById('game-controls');
const startButton = document.getElementById('game-start');
const rewardButton = document.getElementById('reward-button');
const gameDuration = 60_000;
const games = { snake: makeSnake, blocks: makeBlocks, bricks: makeBricks };
let pendingGame;
let activeGame;
let deadline;
let frame;
let previousFrame;
let launching = false;

function renderReward() {
  const { run, ticket } = rewards.read();
  rewardButton.classList.toggle('reward-ready', ticket);
  rewardButton.textContent = ticket ? '🎮 领取游戏' : '🎮 游戏奖励 ' + run + ' / 5 次';
}

rewardButton.onclick = () => {
  const { run, ticket } = rewards.read();
  gameChoices.hidden = !ticket;
  gamePlay.hidden = true;
  gameStatus.textContent = ticket ? '选一个游戏。开始后最多玩 60 秒。' :
    '连续 5 次跟读，每次新录音至少 ' + rewards.minimumScore + ' 分并回放。同一句重录也计入。当前 ' + run + ' / 5 次。';
  gamePanel.showModal();
};

document.getElementById('game-close').onclick = () => gamePanel.close();
function finishGame(message) {
  cancelAnimationFrame(frame);
  pendingGame = undefined;
  activeGame = undefined;
  gamePlay.hidden = true;
  gameStatus.textContent = message;
}
gamePanel.addEventListener('close', () => {
  finishGame('');
  renderReward();
});

function prepareGame(name) {
  if (launching || pendingGame || activeGame || !Object.hasOwn(games, name)) return;
  pendingGame = games[name]();
  gameChoices.hidden = true;
  gamePlay.hidden = false;
  gameButtons.hidden = true;
  startButton.hidden = false;
  startButton.disabled = false;
  gameTime.textContent = '未开始';
  gameStatus.textContent = '准备好后再开始。';
  document.getElementById('game-hint').textContent = pendingGame.hint;
  pendingGame.draw();
  startButton.focus();
}

startButton.onclick = async () => {
  if (launching || !pendingGame || !gamePanel.open) return;
  const selected = pendingGame;
  launching = true;
  startButton.disabled = true;
  let allowed;
  try {
    allowed = await rewards.redeem();
  } catch {
    if (gamePanel.open && pendingGame === selected) {
      startButton.disabled = false;
      gameStatus.textContent = '暂时无法开始，请再试一次。';
    }
    return;
  } finally {
    launching = false;
  }
  renderReward();
  if (!gamePanel.open || pendingGame !== selected) return;
  if (!allowed) {
    finishGame('这次奖励已使用，继续跟读就能再解锁。');
    return;
  }
  pendingGame = undefined;
  activeGame = selected;
  deadline = Date.now() + gameDuration;
  previousFrame = performance.now();
  startButton.hidden = true;
  gameButtons.hidden = false;
  for (const button of gameButtons.children) button.hidden = !activeGame.keys.includes(button.dataset.key);
  gameStatus.textContent = '';
  gameTime.textContent = '60 秒';
  gameButtons.querySelector('button:not([hidden])')?.focus();
  frame = requestAnimationFrame(step);
};

function step(now) {
  const remaining = deadline - Date.now();
  if (remaining <= 0) {
    finishGame('时间到！这次游戏结束了。');
    return;
  }
  gameTime.textContent = Math.ceil(remaining / 1000) + ' 秒';
  const result = activeGame.tick(Math.min(50, now - previousFrame));
  previousFrame = now;
  activeGame.draw();
  if (result) {
    finishGame(result + ' 继续学习可解锁下一次游戏。');
    return;
  }
  frame = requestAnimationFrame(step);
}

gameChoices.addEventListener('click', event => {
  if (event.target.dataset.game) prepareGame(event.target.dataset.game);
});
gameButtons.addEventListener('click', event => {
  if (activeGame && Date.now() < deadline && event.target.dataset.key) activeGame.input(event.target.dataset.key);
});
gameBoard.addEventListener('pointerdown', event => {
  if (!activeGame?.point || Date.now() >= deadline) return;
  const rect = gameBoard.getBoundingClientRect();
  activeGame.point((event.clientX - rect.left) * gameBoard.width / rect.width);
});
document.addEventListener('keydown', event => {
  if (!activeGame || Date.now() >= deadline) return;
  const key = { ArrowUp:'up', ArrowDown:'down', ArrowLeft:'left', ArrowRight:'right', ' ':'drop' }[event.key];
  if (!activeGame.keys.includes(key)) return;
  event.preventDefault();
  activeGame.input(key);
});
window.addEventListener('storage', renderReward);
renderReward();

function paint(x, y, width, height, color) {
  drawing.fillStyle = color;
  drawing.fillRect(x, y, width, height);
}

function makeSnake() {
  const width = 20, height = 14, cell = 16;
  const body = [[7, 7], [6, 7], [5, 7]];
  const directions = { up:[0,-1], down:[0,1], left:[-1,0], right:[1,0] };
  let direction = 'right', next = direction, elapsed = 0, eaten = 0;
  let food = [11, 7];
  return {
    keys: Object.keys(directions),
    hint: '用方向键移动，吃到 5 颗小果子就完成。',
    input(key) {
      if (!directions[key]) return;
      const [dx, dy] = directions[direction];
      const [nx, ny] = directions[key];
      if (dx !== -nx || dy !== -ny) next = key;
    },
    tick(delta) {
      elapsed += delta;
      if (elapsed < 230) return;
      elapsed -= 230;
      direction = next;
      const [dx, dy] = directions[direction];
      const [x, y] = [body[0][0] + dx, body[0][1] + dy];
      const grow = x === food[0] && y === food[1];
      if (x < 0 || x >= width || y < 0 || y >= height ||
          body.slice(0, grow ? body.length : -1).some(([a,b]) => x === a && y === b)) return '小蛇停下来了。';
      body.unshift([x,y]);
      if (!grow) { body.pop(); return; }
      if (++eaten === 5) return '收集齐 5 颗小果子了！';
      do {
        food = [Math.floor(Math.random() * width), Math.floor(Math.random() * height)];
      } while (body.some(([a,b]) => a === food[0] && b === food[1]));
    },
    draw() {
      paint(0,0,320,224,'#eff8ee');
      paint(food[0]*cell+3,food[1]*cell+3,10,10,'#ee6484');
      for (const [x,y] of body) paint(x*cell+1,y*cell+1,14,14,'#31906f');
    },
  };
}

function makeBlocks() {
  const columns = 10, rows = 14, cell = 16, offset = 80;
  const board = Array.from({length: rows}, () => Array(columns).fill(''));
  const shapes = [
    [[0,0],[1,0],[0,1],[1,1]], [[0,0],[1,0],[2,0],[3,0]],
    [[0,0],[1,0],[2,0],[1,1]], [[0,0],[0,1],[1,1],[2,1]], [[1,0],[2,0],[0,1],[1,1]],
  ];
  const colors = ['#8758d9','#37a786','#f5a149','#e86c9a','#548bd9'];
  let x, y, shape, color, elapsed = 0, cleared = 0, outcome;
  function spawn() {
    const type = Math.floor(Math.random() * shapes.length);
    shape = shapes[type];
    color = colors[type];
    x = 3;
    y = 0;
  }
  function fits(dx, dy, cells = shape) {
    return cells.every(([a,b]) => x+a+dx >= 0 && x+a+dx < columns && y+b+dy < rows && !board[y+b+dy][x+a+dx]);
  }
  function descend() {
    if (fits(0,1)) { y++; return; }
    for (const [a,b] of shape) board[y+b][x+a] = color;
    for (let row = rows-1; row >= 0; row--) {
      if (!board[row].every(Boolean)) continue;
      board.splice(row,1);
      board.unshift(Array(columns).fill(''));
      row++;
      cleared++;
    }
    if (cleared >= 2) outcome = '消掉两行，挑战完成！';
    spawn();
    if (!outcome && !fits(0,0)) outcome = '方块堆到顶了。';
  }
  spawn();
  return {
    keys:['left','right','up','down','drop'],
    hint:'左右移动，点「旋转」转动方块，点「落下」快速放好。消满两行就完成。',
    input(key) {
      if (outcome) return;
      if (key === 'left' && fits(-1,0)) x--;
      if (key === 'right' && fits(1,0)) x++;
      if (key === 'down') descend();
      if (key === 'drop') { while (fits(0,1)) y++; descend(); }
      if (key === 'up') {
        const edge = Math.max(...shape.map(([,b]) => b));
        const rotated = shape.map(([a,b]) => [edge-b,a]);
        if (fits(0,0,rotated)) shape = rotated;
      }
    },
    tick(delta) {
      elapsed += delta;
      if (!outcome && elapsed >= 550) { elapsed -= 550; descend(); }
      return outcome;
    },
    draw() {
      paint(0,0,320,224,'#f5edff');
      paint(offset,0,columns*cell,224,'#e5d6fa');
      const block = (a,b,c) => paint(offset+a*cell+1,b*cell+1,14,14,c);
      board.forEach((row,b) => row.forEach((value,a) => { if (value) block(a,b,value); }));
      if (!outcome) for (const [a,b] of shape) block(x+a,y+b,color);
    },
  };
}

function makeBricks() {
  const bricks = Array.from({length: 12}, (_, i) => ({x:19+i%6*48, y:26+Math.floor(i/6)*22}));
  let paddle = 124, x = 160, y = 166, vx = 0.12, vy = -0.16;
  const move = value => { paddle = Math.max(0,Math.min(248,value)); };
  return {
    keys:['left','right'],
    hint:'轻点球场移动挡板，也可以用左右键。打完砖块或漏球就结束。',
    input(key) { move(paddle + (key === 'left' ? -24 : 24)); },
    point(position) { move(position-36); },
    tick(delta) {
      x += vx*delta;
      y += vy*delta;
      if (x < 6 || x > 314) { x = Math.max(6,Math.min(314,x)); vx *= -1; }
      if (y < 6) { y = 6; vy = Math.abs(vy); }
      if (vy > 0 && y >= 197 && y <= 210 && x >= paddle-5 && x <= paddle+77) {
        y = 197; vy = -Math.abs(vy); vx = (x-paddle-36)*0.0045;
      }
      const hit = bricks.findIndex(b => x+5>b.x && x-5<b.x+42 && y+5>b.y && y-5<b.y+16);
      if (hit >= 0) { bricks.splice(hit,1); vy *= -1; }
      if (!bricks.length) return '砖块全部清掉了！';
      if (y > 230) return '球掉下去了。';
    },
    draw() {
      paint(0,0,320,224,'#eaf5ff');
      bricks.forEach(b => paint(b.x,b.y,42,16,b.y<40?'#db689d':'#7e69d9'));
      paint(paddle,203,72,10,'#287f99');
      drawing.fillStyle = '#523296';
      drawing.beginPath();
      drawing.arc(x,y,5,0,Math.PI*2);
      drawing.fill();
    },
  };
}
