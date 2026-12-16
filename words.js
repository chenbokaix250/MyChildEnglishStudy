'use strict';

const byId = id => document.getElementById(id);
const lessons = byId('word-lesson');
const modes = [...byId('word-modes').querySelectorAll('button')];
const demo = new Audio();
const replay = new Audio();
const params = new URLSearchParams(location.search);
const start = Number(params.get('lesson'));
const lessonWords = wordLessons.flat();
const allWords = [...lessonWords, ...starterWords];
const wordsPerGroup = 10;
const groupCount = wordLessons.length * 2 / wordsPerGroup;
let group = params.get('set') === 'starter' ? groupCount :
  Number.isInteger(start) && start >= 1 && start <= wordLessons.length ? Math.floor((start - 1) / 5) : 0;
const isStarter = () => group === groupCount;
const itemNumber = () => index % wordsPerGroup + 1;
const wordKey = wordIndex => wordIndex >= lessonWords.length ? 'starter-' + (wordIndex - lessonWords.length + 1) : wordIndex;
const progressKey = 'bear-english-word-progress';
let progress = {};
try { progress = JSON.parse(localStorage.getItem(progressKey) || '{}') || {}; } catch {}
const skills = { repeat: '跟读', spell: '拼写', translate: '翻译' };
const spellingVariants = { colour: ['color'], bike: ['bicycle'] };
const lastWord = () => (group + 1) * wordsPerGroup - 1;
const done = (wordIndex, skill) => progress[wordKey(wordIndex)]?.[skill] === true;
const ready = wordIndex => Object.keys(skills).every(skill => done(wordIndex, skill));
function resumeIndex() {
  for (let i = group * wordsPerGroup; i <= lastWord(); i++) if (!ready(i)) return i;
  return lastWord();
}
let index = resumeIndex();
let mode = 'repeat';
let recording = false;
let pending = false;
let stop;
let clip;
let revision = 0;
let demoStarted = false;
let finishedGroup = false;
let scoreMessage = '';

function showWordScore(message = scoreMessage) {
  scoreMessage = message;
  const output = byId('word-score');
  output.hidden = mode !== 'repeat' || !message;
  output.textContent = message;
}

function markDone(skill) {
  const key = wordKey(index);
  progress[key] = { ...progress[key], [skill]: true };
  try { localStorage.setItem(progressKey, JSON.stringify(progress)); } catch {}
  controls();
}

const entry = () => allWords[index];
const eventData = () => isStarter() ? { wordItem: itemNumber() } :
  { lesson: Math.floor(index / 2) + 1, sentence: index % 2 + 1 };
const demoUrl = () => '/words-audio/' + (isStarter() ? 'starter-' + itemNumber() : (index + 1)) + '.m4a?v=daniel-2';
const status = text => { byId('word-status').textContent = text; };

for (let i = 0; i < groupCount; i++) {
  lessons.add(new Option('第 ' + (i * 5 + 1) + '–' + ((i + 1) * 5) + ' 课', i));
}

lessons.add(new Option('单词专项 · 第一组', groupCount));

function controls() {
  const busy = recording || pending;
  lessons.disabled = busy;
  modes.forEach(button => { button.disabled = busy; });
  byId('word-prev').disabled = busy || index === group * wordsPerGroup;
  byId('word-next').disabled = busy || !ready(index) || finishedGroup;
  byId('word-next').textContent = index === lastWord() ? (finishedGroup ? '本组已完成' : '完成本组') : '下一个词';
  byId('word-steps').textContent = Object.entries(skills)
    .map(([skill, label]) => label + (done(index, skill) ? ' ✓' : ' 待完成')).join('　');
  const missing = Object.keys(skills).find(skill => !done(index, skill));
  const action = byId('word-continue');
  action.hidden = !missing || missing === mode || busy;
  action.textContent = missing ? '继续做' + skills[missing] : '';
  action.onclick = () => switchMode(missing);
  byId('word-demo').disabled = busy;
  byId('word-record').disabled = pending || !demoStarted;
  byId('word-play').disabled = busy || !clip;
}

function resetClip() {
  revision++;
  demo.pause();
  replay.pause();
  replay.removeAttribute('src');
  if (clip) URL.revokeObjectURL(clip);
  clip = undefined;
  showWordScore('');
}

function finishAnswer(kind, correct, text) {
  status(text);
  if (correct) {
    markDone(kind === 'word_spell' ? 'spell' : 'translate');
    if (kind === 'word_spell') byId('word-submit').disabled = true;
  }
  activity.track(kind, { ...eventData(), score: correct ? 100 : 0 });
}

function render(newWord = true) {
  if (newWord) {
    resetClip();
    demoStarted = false;
  } else {
    demo.pause();
    replay.pause();
  }
  status('');
  const [word, chinese] = entry();
  lessons.value = group;
  byId('word-count').textContent = '本组第 ' + (index % wordsPerGroup + 1) + ' / 10 个词';
  for (const button of modes) button.setAttribute('aria-pressed', button.dataset.mode === mode);
  byId('word-repeat').hidden = mode !== 'repeat';
  showWordScore();
  byId('word-spell').hidden = mode !== 'spell';
  byId('word-translate').hidden = mode !== 'translate';
  const prompt = byId('word-prompt');
  prompt.textContent = mode === 'spell' ? chinese : word;
  prompt.lang = mode === 'spell' ? 'zh-CN' : 'en-GB';
  byId('word-hint').textContent = mode === 'repeat' ? chinese : mode === 'spell' ? '看中文，写出英文。' : '选出这个词的中文意思。';
  byId('word-spell').reset();
  byId('word-spelling-hint').textContent = word.split(' ').map(part => part.replace(/[a-z]/gi, '＿')).join(' ');
  byId('word-submit').disabled = false;
  if (mode === 'translate') {
    const options = isStarter() ? starterWords : lessonWords;
    const offsetIndex = isStarter() ? itemNumber() - 1 : index;
    const offsets = isStarter() ? [2, 5, 7] : [7, 19, 33];
    const distractors = offsets.map(offset => options[(offsetIndex + offset) % options.length][1]);
    const choices = [...new Set(distractors.filter(value => value !== chinese))].slice(0, 2);
    choices.splice(index % (choices.length + 1), 0, chinese);
    byId('word-translate').replaceChildren(...choices.map(choice => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'action';
      button.textContent = choice;
      button.onclick = () => {
        const correct = choice === chinese;
        finishAnswer('word_translate', correct, correct ? '答对了！' : '再想想，试试另一个选项。');
        button.disabled = true;
        if (correct) for (const option of button.parentNode.children) option.disabled = true;
      };
      return button;
    }));
  }
  controls();
}

lessons.onchange = () => {
  group = Number(lessons.value);
  index = resumeIndex();
  finishedGroup = false;
  mode = 'repeat';
  render();
};
function switchMode(nextMode) {
  if (nextMode === mode) return;
  mode = nextMode;
  // Preserve the current recording and completed demo when moving among this word’s exercises.
  render(false);
}
for (const button of modes) button.onclick = () => switchMode(button.dataset.mode);
byId('word-prev').onclick = () => {
  if (byId('word-prev').disabled) return;
  index--;
  finishedGroup = false;
  render();
};
byId('word-next').onclick = () => {
  if (byId('word-next').disabled) return;
  if (index === lastWord()) {
    finishedGroup = true;
    status('完成本组 10 个词！');
    controls();
    return;
  }
  index++;
  mode = 'repeat';
  render();
};
byId('word-spell').onsubmit = event => {
  event.preventDefault();
  if (byId('word-submit').disabled) return;
  const input = byId('word-answer');
  const answer = input.value.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!answer) { status('先输入你想到的英文。'); input.focus(); return; }
  const normalizeApostrophe = text => text.replace(/[‘’]/g, "'");
  const word = entry()[0].toLowerCase();
  const correct = [word, ...(spellingVariants[word] || [])].some(option => normalizeApostrophe(answer) === normalizeApostrophe(option));
  finishAnswer('word_spell', correct, correct ? '拼对了！' : '再试一次，注意字母顺序。');
};

byId('word-demo').onclick = async () => {
  replay.pause();
  const version = revision;
  demo.src = demoUrl();
  try {
    await demo.play();
    if (version !== revision) return;
    demoStarted = true;
    controls();
  }
  catch (error) { if (error.name !== 'AbortError') status('示范音频暂时无法播放。'); }
};
byId('word-play').onclick = async () => {
  demo.pause();
  if (!replay.paused) { replay.pause(); return; }
  if (!clip) return;
  const version = revision;
  try {
    // Set the source on the user’s tap so playback starts at the beginning without seeking before metadata.
    replay.src = clip;
    await replay.play();
    if (version === revision) {
      markDone('repeat');
      status(ready(index) ? '三项都完成了，可以继续。' : '跟读完成！接着完成本词的其他练习。');
    }
  } catch (error) {
    if (version === revision && error.name !== 'AbortError') status('录音暂时无法回放，请重试或重新录音。');
  }
};
byId('word-record').onclick = async () => {
  if (recording) { stop(); return; }
  if (pending || !demoStarted) return;
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    status('当前浏览器无法录音，请用 Mac 本机地址或已信任证书的 HTTPS 地址打开。');
    return;
  }
  resetClip();
  pending = true;
  controls();
  const attempt = eventData();
  const url = demoUrl();
  const version = revision;
  let stream;
  let timeout;
  let released = false;
  function release() {
    if (released) return false;
    released = true;
    clearTimeout(timeout);
    stream?.getTracks().forEach(track => track.stop());
    recording = pending = false;
    byId('word-record').textContent = '🎙 开始录音';
    controls();
    return true;
  }
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    const chunks = [];
    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    recorder.onerror = () => { if (release()) status('录音失败，请重试。'); };
    recorder.onstop = async () => {
      if (!release()) return;
      if (!chunks.length) { status('没有录到声音，请再试一次。'); return; }
      const blob = new Blob(chunks, { type: recorder.mimeType || chunks[0].type });
      clip = URL.createObjectURL(blob);
      controls();
      status('录音完成，请点「播放录音」。');
      showWordScore('正在比较读音…');
      try {
        const score = await pronunciation.score(blob, url);
        if (score !== null) activity.track('word_score', { ...attempt, score, scoreVersion: pronunciation.version });
        if (version === revision) showWordScore(score === null ? '声音太轻或太短，可以回放检查。' : '跟读相似度 ' + score + ' 分 · 练习范围 50–80');
      } catch {
        if (version === revision) showWordScore('录音可以回放，这次暂时无法评分。');
      }
    };
    stop = () => {
      if (recorder.state !== 'recording') return;
      recording = false;
      pending = true;
      controls();
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        if (release()) status('录音保存超时，请重录一次。');
      }, 5_000);
      try {
        recorder.stop();
      } catch {
        if (release()) status('录音无法保存，请重录一次。');
        return;
      }
      activity.track('word_record', attempt);
    };
    recorder.start();
    pending = false;
    recording = true;
    byId('word-record').textContent = '⏹ 停止录音';
    controls();
    status('请读一遍单词，然后点「停止录音」。');
    timeout = setTimeout(stop, 15_000);
  } catch {
    if (release()) status('无法使用麦克风，请检查权限后重试。');
  }
};

render();
