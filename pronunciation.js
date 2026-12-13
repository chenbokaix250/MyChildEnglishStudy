'use strict';

const pronunciation = (() => {
  const rate = 16000;
  const size = 512;
  const mel = hz => 2595 * Math.log10(1 + hz / 700);
  const hz = m => 700 * (10 ** (m / 2595) - 1);
  const edges = Array.from({ length: 26 }, (_, i) => hz(mel(170) + i * (mel(7400) - mel(170)) / 25));
  // Apply one frequency scale to a whole utterance so individual sounds cannot choose their own warp.
  const scales = [0.92, 1, 1.08, 1.16, 1.24, 1.32];
  const filterBanks = scales.map(scale => edges.slice(1, -1).map((center, i) =>
    Array.from({ length: size / 2 }, (_, k) => {
      const f = k * rate / size;
      // Keep the top of the filter bank fixed to retain the high-frequency consonant bands.
      const normalized = f <= 3700 * scale ? f / scale :
        3700 + (f - 3700 * scale) * (7400 - 3700) / (7400 - 3700 * scale);
      return Math.max(0, Math.min((normalized - edges[i]) / (center - edges[i]),
        (edges[i + 2] - normalized) / (edges[i + 2] - center)));
    }).flatMap((weight, k) => weight > 0 ? [[k, weight]] : [])));
  const windowWeights = Array.from({ length: size }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (size - 1)));
  const reverse = Array.from({ length: size }, (_, i) => parseInt(i.toString(2).padStart(9, '0').split('').reverse().join(''), 2));
  const cos = Array.from({ length: size / 2 }, (_, i) => Math.cos(-2 * Math.PI * i / size));
  const sin = Array.from({ length: size / 2 }, (_, i) => Math.sin(-2 * Math.PI * i / size));
  const cepstrum = Array.from({ length: 12 }, (_, i) =>
    edges.slice(1, -1).map((_, j, bands) => Math.cos(Math.PI * (i + 1) * (j + 0.5) / bands.length) / Math.sqrt(bands.length)));

  function features(input, sampleRate, adaptVoice = false) {
    const step = sampleRate / rate;
    const count = Math.floor(input.length / step);
    const signal = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const start = Math.floor(i * step);
      const end = Math.max(start + 1, Math.floor((i + 1) * step));
      let sum = 0;
      for (let j = start; j < end; j++) sum += input[j];
      signal[i] = sum / (end - start);
    }

    const hop = 320;
    const energy = [];
    for (let offset = 0; offset + hop <= count; offset += hop) {
      let sum = 0;
      for (let j = offset; j < offset + hop; j++) sum += signal[j] ** 2;
      energy.push(Math.sqrt(sum / hop));
    }
    const peak = Math.max(0, ...energy);
    if (peak < 0.002) return null;
    const gate = Math.max(0.001, peak * 0.09);
    const first = energy.findIndex(value => value >= gate);
    let last = energy.length - 1;
    while (last >= first && energy[last] < gate) last--;
    if (energy.slice(first, last + 1).filter(value => value >= gate).length < 9) return null;
    if (last - first > 750) return null;

    const bankIndexes = adaptVoice ? scales.map((_, i) => i) : [scales.indexOf(1)];
    const sequences = bankIndexes.map(() => []);
    const power = new Float64Array(size / 2);
    const real = new Float64Array(size);
    const imag = new Float64Array(size);
    for (let f = Math.max(0, first - 2); f <= Math.min(energy.length - 1, last + 2); f++) {
      const offset = f * hop - 96;
      imag.fill(0);
      for (let j = 0; j < size; j++) {
        const current = signal[offset + j] ?? 0;
        const previous = signal[offset + j - 1] ?? 0;
        real[reverse[j]] = (current - 0.94 * previous) * windowWeights[j];
      }
      for (let width = 2; width <= size; width *= 2) {
        const half = width / 2;
        for (let base = 0; base < size; base += width) {
          for (let k = 0; k < half; k++) {
            const t = k * size / width;
            const left = base + k;
            const right = left + half;
            const r = real[right] * cos[t] - imag[right] * sin[t];
            const s = real[right] * sin[t] + imag[right] * cos[t];
            real[right] = real[left] - r;
            imag[right] = imag[left] - s;
            real[left] += r;
            imag[left] += s;
          }
        }
      }
      for (let k = 0; k < power.length; k++) power[k] = real[k] ** 2 + imag[k] ** 2;
      bankIndexes.forEach((bank, sequence) => {
        const bands = filterBanks[bank].map(filter => filter.reduce((sum, [k, weight]) => sum + weight * power[k], 0));
        const floor = Math.max(1e-10, Math.max(...bands) * 0.0001);
        const logBands = bands.map(value => Math.log(Math.max(floor, value)));
        sequences[sequence].push(cepstrum.map(weights => weights.reduce((sum, weight, i) => sum + weight * logBands[i], 0)));
      });
    }
    const centered = sequences.map(frames => {
      const mean = cepstrum.map((_, i) => frames.reduce((sum, frame) => sum + frame[i], 0) / frames.length);
      return frames.map(frame => frame.map((value, i) => value - mean[i]));
    });
    return adaptVoice ? centered : centered[0];
  }

  function compare(reference, recording, scale = 1) {
    if (!reference || !recording) return null;
    const rows = reference.length;
    const cols = recording.length;
    let previous = new Float64Array(cols + 1).fill(Infinity);
    let current = new Float64Array(cols + 1);
    previous[0] = 0;
    const band = Math.max(3, Math.ceil(cols * 0.24), Math.ceil(cols / rows));
    for (let i = 1; i <= rows; i++) {
      current.fill(Infinity);
      const center = Math.round(i * cols / rows);
      for (let j = Math.max(1, center - band); j <= Math.min(cols, center + band); j++) {
        const a = reference[i - 1];
        const b = recording[j - 1];
        const cost = Math.sqrt(a.reduce((sum, value, k) => sum + (value - b[k]) ** 2 / (1 + k * 0.2), 0) / a.length);
        current[j] = Math.min(previous[j - 1] + cost * 2, previous[j] + cost + 0.12, current[j - 1] + cost + 0.12);
      }
      [previous, current] = [current, previous];
    }
    const distance = previous[cols] / (rows + cols);
    const durationPenalty = Math.max(0, Math.abs(Math.log(cols / rows)) - 0.48) * 0.46;
    const warpPenalty = 0.18 * Math.abs(Math.log(scale));
    return Math.round(100 * Math.exp(-0.41 * distance - durationPenalty - warpPenalty));
  }

  function compareAdapted(reference, recordings) {
    if (!reference || !recordings) return null;
    return Math.max(...recordings.map((recording, i) => compare(reference, recording, scales[i])));
  }

  // Keep the old 68-point reward threshold (raw 59), with more resolution around it.
  const scoreCurve = [[0, 50], [43, 55], [50, 59], [59, 68], [68, 75], [82, 78], [100, 80]];
  function practiceScore(similarity) {
    if (!Number.isFinite(similarity)) return null;
    const raw = Math.min(100, Math.max(0, similarity));
    const upper = scoreCurve.findIndex(([point], index) => index > 0 && raw <= point);
    const [start, minimum] = scoreCurve[upper - 1];
    const [end, maximum] = scoreCurve[upper];
    return Math.round(minimum + (raw - start) / (end - start) * (maximum - minimum));
  }

  const references = new Map();
  let decoder;
  async function decode(data, adaptVoice = false) {
    const Context = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    decoder ||= new Context(1, 1, rate);
    const audio = await decoder.decodeAudioData(data);
    return features(audio.getChannelData(0), audio.sampleRate, adaptVoice);
  }

  async function score(blob, url) {
    if (!references.has(url)) {
      const request = fetch(url).then(response => {
        if (!response.ok) throw new Error('Demo audio unavailable');
        return response.arrayBuffer();
      }).then(decode).catch(error => {
        references.delete(url);
        throw error;
      });
      references.set(url, request);
    }
    const [reference, recording] = await Promise.all([references.get(url), blob.arrayBuffer().then(data => decode(data, true))]);
    const similarity = compareAdapted(reference, recording);
    return practiceScore(similarity);
  }

  return { features, compare, compareAdapted, practiceScore, score, version: 2 };
})();
