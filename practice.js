'use strict';

const get = (id) => document.getElementById(id);
const audio = get('recording');
const demo = new Audio();
demo.preload = 'none';
let completed = new Set();
try {
  const saved = JSON.parse(localStorage.getItem('bear-english-completed') || '[]');
  if (Array.isArray(saved)) completed = new Set(saved.filter(n => Number.isInteger(n) && n >= 1 && n <= lessons.length));
} catch {}
let lesson = lessons.findIndex((_, index) => !completed.has(index + 1));
if (lesson < 0) lesson = 0;
let sentence = 0;
let mode = 'idle';
let recorder;
let discardPendingRecording;
let recordingUrl;
let previewing = false;
let scoreVersion = 0;
let sentenceVersion = 0;
let demoStarted = false;
let replayStarted = false;
const firstSentencePracticed = new Set();
const firstScores = new Map();
let recordingScore;
let finalVisitDone = false;
let rewardQueue = Promise.resolve();

function submitReward(lessonNumber, first, second) {
  rewardQueue = rewardQueue.then(async () => {
    const scores = await Promise.all([first, second]);
    await rewards.finish(lessonNumber, scores);
    renderReward();
  }).catch(() => {});
}

get('reward-button').addEventListener('click', () => {
  stopPlayback();
  updateButtons();
});

function canAdvance() {
  return mode === 'idle' && demoStarted && replayStarted &&
    !finalVisitDone;
}

function canSelectSecond() {
  return sentence === 1 || firstSentencePracticed.has(lesson) || canAdvance();
}

function demoUrl() {
  return 'demo/' + (lesson + 1) + '-' + (sentence + 1) + '.m4a?v=daniel-3';
}

function clearScore() {
  scoreVersion++;
  get('similarity').hidden = true;
  get('similarity-result').textContent = '';
}

async function showScore(blob) {
  const version = ++scoreVersion;
  const url = demoUrl();
  const attempt = { lesson: lesson + 1, sentence: sentence + 1 };
  const result = get('similarity-result');
  get('similarity').hidden = false;
  result.textContent = '正在比较…';
  try {
    const value = await pronunciation.score(blob, url);
    if (value !== null) activity.track('score', { ...attempt, score: value });
    if (version === scoreVersion) result.textContent = value === null ? '录音太轻、太短或太长，请再读一遍。' : value + ' 分';
    return value;
  } catch {
    if (version === scoreVersion) result.textContent = '这次无法评分，可以先回放录音。';
    return null;
  }
}

function announce(message = '') {
  get('status').textContent = message;
}

function updateButtons() {
  const idle = mode === 'idle';
  const canNavigate = idle || mode === 'saving';
  get('listen').disabled = !idle;
  get('reward-button').disabled = !idle;
  get('record').disabled = !demoStarted || mode === 'requesting' || mode === 'saving';
  get('record').textContent = mode === 'recording' ? '⏹ 停止录音' : '🎙 开始录音';
  get('play').disabled = !recordingUrl || !idle;
  get('play').textContent = previewing ? '⏹ 停止回放' : '▶ 播放我的录音';
  get('previous').disabled = !canNavigate || (!lesson && !sentence);
  get('next').disabled = !canAdvance();
  get('group').disabled = !canNavigate;
  document.querySelectorAll('#lessons button').forEach(button => { button.disabled = !canNavigate; });
  for (const [index, button] of Array.from(get('sentences').children).entries()) {
    button.disabled = !canNavigate || (index === 1 && !canSelectSecond());
  }
}

function stopPlayback() {
  demo.pause();
  audio.pause();
  previewing = false;
}

function clearRecording() {
  clearScore();
  stopPlayback();
  audio.removeAttribute('src');
  if (recordingUrl) URL.revokeObjectURL(recordingUrl);
  recordingUrl = undefined;
  recordingScore = undefined;
  replayStarted = false;
}

function renderCatalog() {
  const start = Number(get('group').value) * 10;
  const buttons = lessons.slice(start, start + 10).flatMap(([title], offset) => {
    const index = start + offset;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lesson';
    if (index === lesson) button.setAttribute('aria-current', 'step');
    const number = document.createElement('b');
    number.textContent = String(index + 1).padStart(2, '0');
    button.append(number, title);
    if (completed.has(index + 1)) {
      const check = document.createElement('span');
      check.className = 'check';
      check.setAttribute('aria-label', '已完成');
      check.textContent = '✓';
      button.append(check);
    }
    button.onclick = () => select(index, 0, true);
    const numberInBook = index + 1;
    if (numberInBook % 5 !== 0) return [button];
    const link = document.createElement('a');
    link.className = 'catalog-review';
    link.href = '/words?lesson=' + numberInBook;
    link.textContent = '第 ' + (numberInBook - 4) + '–' + numberInBook + ' 课 · 单词训练';
    return [button, link];
  });
  get('lessons').replaceChildren(...buttons);
  get('total').textContent = completed.size;
}

function render() {
  const [title, first, firstZh, second, secondZh] = lessons[lesson];
  const wordsLink = get('words-link');
  const lessonNumber = lesson + 1;
  wordsLink.hidden = lessonNumber % 5 !== 0 || !completed.has(lessonNumber);
  wordsLink.href = '/words?lesson=' + lessonNumber;
  wordsLink.textContent = '复习第 ' + (lessonNumber - 4) + '–' + lessonNumber + ' 课单词';
  get('lesson-number').textContent = 'LESSON ' + String(lesson + 1).padStart(2, '0');
  get('lesson-title').textContent = title;
  get('sentence-count').textContent = '第 ' + (sentence + 1) + ' / 2 句';
  get('english').textContent = sentence ? second : first;
  get('chinese').textContent = sentence ? secondZh : firstZh;
  get('sentences').replaceChildren(...[0, 1].map(index => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = '第 ' + (index + 1) + ' 句';
    button.setAttribute('aria-pressed', index === sentence);
    button.onclick = () => {
      if (index === 1 && !canSelectSecond()) return;
      if (index === 1 && sentence === 0 && canAdvance()) rememberFirst();
      select(lesson, index);
      get('sentences').children[index].focus();
    };
    return button;
  }));
  get('next').textContent = sentence ? (completed.has(lesson + 1) ? (lesson === lessons.length - 1 ? (finalVisitDone ? '已完成' : '完成练习') : '下一课') : '完成本课') : '下一句';
  renderCatalog();
  updateButtons();
}

function select(index, line, focusTitle = false) {
  if ((mode !== 'idle' && mode !== 'saving') || !lessons[index]) return;
  if (index !== lesson || line !== sentence) {
    discardPendingRecording?.();
    clearRecording();
    sentenceVersion++;
    finalVisitDone = false;
    demoStarted = false;
  }
  lesson = index;
  sentence = line;
  get('group').value = Math.floor(index / 10);
  announce(demoStarted ? '' : '先听示范，再录音并回放，即可继续。');
  render();
  if (focusTitle) {
    const title = get('lesson-title');
    title.focus({ preventScroll: true });
    title.scrollIntoView({ block: 'nearest' });
  }
}

get('group').onchange = () => {
  renderCatalog();
  updateButtons();
};
get('progress').onclick = () => {
  get('catalog').scrollIntoView({ block: 'nearest' });
  get('group').focus({ preventScroll: true });
};
get('previous').onclick = () => {
  if (sentence) select(lesson, 0);
  else select(lesson - 1, firstSentencePracticed.has(lesson - 1) || completed.has(lesson) ? 1 : 0, true);
};
function rememberFirst() {
  firstSentencePracticed.add(lesson);
  firstScores.set(lesson, recordingScore);
}

get('next').onclick = () => {
  if (!canAdvance()) return;
  if (!sentence) {
    rememberFirst();
    return select(lesson, 1);
  }
  const lastLesson = lesson === lessons.length - 1;
  if (firstScores.has(lesson)) {
    submitReward(lesson + 1, firstScores.get(lesson), recordingScore);
    firstScores.delete(lesson);
  } else if (!completed.has(lesson + 1)) {
    submitReward(lesson + 1, null, recordingScore);
  }
  if (lastLesson) finalVisitDone = true;
  if (completed.has(lesson + 1)) {
    if (!lastLesson) return select(lesson + 1, 0, true);
    stopPlayback();
    render();
    announce('完成本课练习。');
    return;
  }
  completed.add(lesson + 1);
  activity.track('complete', { lesson: lesson + 1 });
  let saved = true;
  try { localStorage.setItem('bear-english-completed', JSON.stringify([...completed])); }
  catch { saved = false; }
  const reviewDue = (lesson + 1) % 5 === 0;
  if (lesson < lessons.length - 1 && !reviewDue) select(lesson + 1, 0, true);
  else {
    discardPendingRecording?.();
    stopPlayback();
    render();
  }
  announce((completed.size === lessons.length ? '太棒了，' + lessons.length + ' 课都完成了！' : '完成一课，继续加油！') + (reviewDue ? ' 现在可以做下方的单词复习。' : '') + (saved ? '' : ' 当前浏览器无法保存进度。'));
};

get('listen').onclick = async () => {
  stopPlayback();
  updateButtons();
  announce();
  const attempt = { lesson: lesson + 1, sentence: sentence + 1 };
  const version = sentenceVersion;
  demo.src = demoUrl();
  demo.playbackRate = get('slow').checked ? 0.88 : 1;
  try {
    await demo.play();
    activity.track('demo', attempt);
    if (version !== sentenceVersion) return;
    demoStarted = true;
    updateButtons();
    if (!recordingUrl) announce('听完示范后，点「开始录音」读一遍。');
  } catch (error) {
    if (version === sentenceVersion && error.name !== 'AbortError') announce('示范音频无法播放，请重试。');
  }
};

get('record').onclick = async () => {
  if (mode === 'recording') {
    mode = 'saving';
    updateButtons();
    announce('正在保存录音…');
    recorder.stop();
    activity.track('record', { lesson: lesson + 1, sentence: sentence + 1 });
    return;
  }
  if (mode !== 'idle' || !demoStarted) return;
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    announce('录音需要浏览器的麦克风支持。请在 Mac 用 localhost 打开，或在 iPad 用已信任证书的 HTTPS 地址打开。');
    return;
  }
  clearRecording();
  mode = 'requesting';
  updateButtons();
  announce('请允许使用麦克风。');
  let stream;
  let timer;
  let settled = false;
  const cleanup = () => {
    if (settled) return;
    settled = true;
    discardPendingRecording = undefined;
    clearTimeout(timer);
    stream?.getTracks().forEach(track => track.stop());
    mode = 'idle';
    updateButtons();
  };
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const chunks = [];
    recorder = new MediaRecorder(stream);
    discardPendingRecording = cleanup;
    recorder.ondataavailable = event => {
      if (event.data.size) chunks.push(event.data);
    };
    recorder.onerror = () => {
      if (settled) return;
      cleanup();
      announce('录音没有成功，请再试一次。');
    };
    recorder.onstop = () => {
      if (settled) return;
      if (chunks.length) {
        clearRecording();
        const blob = new Blob(chunks, { type: recorder.mimeType || chunks[0].type });
        recordingUrl = URL.createObjectURL(blob);
        audio.src = recordingUrl;
        recordingScore = showScore(blob);
      }
      cleanup();
      announce(chunks.length ? '录音完成。点「播放我的录音」后即可继续。' : '没有录到声音，请再试一次。');
    };
    recorder.start();
    mode = 'recording';
    timer = setTimeout(() => {
      if (mode === 'recording' && recorder.state === 'recording') get('record').click();
    }, 60_000);
    updateButtons();
    announce('正在录音。读完后点「停止录音」，最长录制 60 秒。');
  } catch (error) {
    cleanup();
    announce(error.name === 'NotAllowedError' ? '麦克风权限未开启，请在浏览器的网站设置中允许。' : '没有连上麦克风，请检查设备后重试。');
  }
};

get('play').onclick = async () => {
  const wasPlaying = previewing;
  stopPlayback();
  if (!wasPlaying) {
    const currentUrl = recordingUrl;
    audio.currentTime = 0;
    try {
      await audio.play();
      if (recordingUrl === currentUrl) {
        previewing = !audio.paused;
        replayStarted = true;
        announce('可以继续，也可以听完这段录音。');
      }
    } catch (error) {
      if (recordingUrl === currentUrl && error.name !== 'AbortError') announce('录音无法播放，请重新录制。');
    }
  }
  updateButtons();
};
audio.onended = () => {
  previewing = false;
  updateButtons();
};

select(lesson, 0);
