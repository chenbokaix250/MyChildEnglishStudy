'use strict';

function renderRows(id, rows, columns) {
  const body = document.getElementById(id);
  if (!rows.length) {
    const cell = body.insertRow().insertCell();
    cell.colSpan = columns;
    cell.textContent = '暂无记录';
    return;
  }
  for (const values of rows) {
    const row = body.insertRow();
    for (const value of values) row.insertCell().textContent = value;
  }
}

async function loadReport() {
  const status = document.getElementById('report-status');
  try {
    const response = await fetch('/api/report');
    if (!response.ok) throw new Error();
    const { total, daily, scores } = await response.json();
    const totals = document.getElementById('report-totals');
    for (const [label, value] of [
      ['打卡天数', total.checkedDays ?? 0], ['完成课数', total.completed + ' / 100'], ['课程完成次数', total.completionAttempts ?? total.completed],
      ['示范播放', total.demos ?? 0], ['录音次数', total.recordings ?? 0],
      ['评分次数', total.scores ?? 0], ['平均相似度', total.average ?? '—'],
      ['单词跟读', total.wordRecordings ?? 0], ['单词评分', total.wordScores ?? 0],
      ['拼写作答', total.spelling ?? 0], ['翻译作答', total.translations ?? 0],
    ]) {
      const box = document.createElement('div');
      const name = document.createElement('dt');
      const number = document.createElement('dd');
      name.textContent = label;
      number.textContent = value;
      box.append(name, number);
      totals.append(box);
    }
    renderRows('report-days', daily.map(d => [d.day, d.checked ? '已打卡' : '—', d.opens, d.demos, d.recordings, d.completed, d.completionAttempts ?? d.completed, d.average ?? '—', d.wordAttempts]), 9);
    renderRows('report-scores', scores.map(s => [s.day, s.lesson, s.sentence, s.score + ' 分', s.scoreVersion === 2 ? '新版' : '旧版']), 5);
    status.hidden = true;
  } catch {
    status.textContent = '暂时无法读取学习记录，请刷新重试。';
  }
}
void loadReport();
