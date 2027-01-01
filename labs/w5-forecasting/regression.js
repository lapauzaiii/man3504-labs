/* Week 5 regression tool page. Uses W5Model. Nothing is stored or sent. */
(() => {
  'use strict';
  const M = window.W5Model;
  const $ = s => document.querySelector(s);
  const num = (n, d = 2) => n.toLocaleString('en-US', { maximumFractionDigits: d }).replace('-', '−');
  const SETS = {
    temp: {
      x: 'Average high (°F)', y: 'Cold brews per day', xName: 'temperature', unit: '°F', noun: 'one more degree', at: 88, week: w => `Week ${w}`,
      note: 'The five weeks from class: the weather drives demand.',
      data: [[70, 300], [75, 330], [80, 350], [85, 390], [90, 410]]
    },
    trend: {
      x: 'Month', y: 'Cold brews', xName: 'month number', unit: '', noun: 'one more month', at: 9, week: w => `Point ${w}`,
      note: 'The eight months from the Week 5 reading: time is the only driver, so this is a trend line.',
      data: [[1, 420], [2, 390], [3, 450], [4, 480], [5, 510], [6, 495], [7, 530], [8, 515]]
    }
  };
  let key = 'temp', data = [];
  function load(k) {
    key = k;
    data = SETS[k].data.map(p => p.slice());
    $('#rgAt').value = SETS[k].at;
    $('#rgNote').textContent = SETS[k].note;
    $('#rgAtLabel').textContent = k === 'temp' ? 'Forecast for a high of (°F)' : 'Forecast for month';
    $('#rgRain').hidden = k !== 'temp';
    $('#rgRain').setAttribute('aria-pressed', 'false');
    document.querySelectorAll('[data-set]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.set === k)));
    table(); update();
  }
  function table() {
    const s = SETS[key];
    $('#rgTable').innerHTML = `<thead><tr><th scope="col">Point</th><th scope="col">${s.x} (X)</th><th scope="col">${s.y} (Y)</th></tr></thead><tbody>${
      data.map((p, i) => `<tr><th scope="row">${s.week(i + 1)}</th>${[0, 1].map(j =>
        `<td><input type="number" step="any" inputmode="decimal" data-i="${i}" data-j="${j}" value="${p[j]}" aria-label="${s.week(i + 1)}, ${j ? s.y : s.x}"></td>`).join('')}</tr>`).join('')}</tbody>`;
  }
  function update() {
    const s = SETS[key], out = $('#rgResult');
    let f;
    try { f = M.regress(data); } catch (e) { out.innerHTML = `<p><strong>${e.message}</strong></p>`; $('#rgChart').innerHTML = ''; return; }
    const at = Number($('#rgAt').value), y = M.predict(f, at), where = M.position(f, at);
    const sign = f.b < 0 ? '−' : '+';
    const trust = {
      inside: `<strong>Inside the data.</strong> The line has seen conditions like this (${num(f.min)}${s.unit} to ${num(f.max)}${s.unit}), so the forecast is a fair starting point.`,
      near: key === 'trend'
        ? '<strong>One step past the data.</strong> A trend line always forecasts beyond its data. One step is normal; each extra step asks you to believe the trend continues.'
        : `<strong>Just past the data.</strong> The line stops at ${num(at > f.max ? f.max : f.min)}${s.unit}. Use it with care.`,
      far: `<strong>Outside the data. Do not trust this number on its own.</strong> The line only learned from ${num(f.min)}${s.unit} to ${num(f.max)}${s.unit}. Use judgment, and collect data out here before you rely on it.`
    }[where];
    out.innerHTML = `
      <p>Means: X̄ = ${num(f.mx)}, Ȳ = ${num(f.my)}</p>
      <p>Slope b = ${num(f.sxy)} ÷ ${num(f.sxx)} = <strong>${num(f.b)}</strong>: ${s.noun} goes with about ${num(Math.abs(f.b), 1)} ${f.b < 0 ? 'fewer' : 'more'} cold brews</p>
      <p>Intercept a = ${num(f.my)} − (${num(f.b)}) × ${num(f.mx)} = <strong>${num(f.a)}</strong></p>
      <p>r = ${num(f.r)}, R² = ${num(f.r2)}: ${s.xName} explains about <strong>${num(f.r2 * 100, 0)}%</strong> of the variation in this data</p>
      <p class="rg-big">Forecast at ${num(at)}${s.unit}: ${num(f.a)} ${sign} ${num(Math.abs(f.b))} × ${num(at)} ≈ ${num(y, 0)}</p>
      <p class="rg-trust rg-${where}">${trust}</p>
      ${y < 0 ? '<p>A negative forecast is impossible. That is what stretching a line too far looks like.</p>' : ''}`;
    draw(f, at, y, s);
  }
  function draw(f, at, y, s) {
    const svg = $('#rgChart'), W = Math.max(300, svg.clientWidth || 600), H = 300, L = 58, R = 16, T = 16, B = 44;
    const xs = data.map(p => +p[0]).concat(at), ys = data.map(p => +p[1]).concat(y);
    const pad = (lo, hi) => { const g = (hi - lo || 1) * 0.12; return [lo - g, hi + g]; };
    const [x0, x1] = pad(Math.min(...xs), Math.max(...xs)), [y0, y1] = pad(Math.min(...ys), Math.max(...ys));
    const X = v => L + (v - x0) / (x1 - x0) * (W - L - R), Y = v => H - B - (v - y0) / (y1 - y0) * (H - T - B);
    const line = (a, b, cls) => `<line class="${cls}" x1="${X(a)}" y1="${Y(M.predict(f, a))}" x2="${X(b)}" y2="${Y(M.predict(f, b))}"/>`;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = `<rect class="rg-band" x="${X(f.min)}" y="${T}" width="${X(f.max) - X(f.min)}" height="${H - T - B}"/>
      <text x="${X(f.min) + 6}" y="${T + 14}">Data</text>
      <line class="rg-axis" x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}"/><line class="rg-axis" x1="${L}" y1="${T}" x2="${L}" y2="${H - B}"/>
      ${[0, 0.5, 1].map(t => { const v = y0 + t * (y1 - y0); return `<text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${num(v, 0)}</text>`; }).join('')}
      ${[f.min, f.max].concat(at < f.min || at > f.max ? [at] : []).map(v => `<text x="${X(v)}" y="${H - B + 18}" text-anchor="middle">${num(v, 1)}</text>`).join('')}
      <text x="${(L + W - R) / 2}" y="${H - 6}" text-anchor="middle">${s.x}</text>
      ${line(f.min, f.max, 'rg-line')}${at > f.max ? line(f.max, at, 'rg-line rg-dash') : at < f.min ? line(at, f.min, 'rg-line rg-dash') : ''}
      ${data.map(p => `<circle class="rg-dot" cx="${X(+p[0])}" cy="${Y(+p[1])}" r="5"/>`).join('')}
      <path class="rg-mark" d="M${X(at)} ${Y(y) - 9}l9 9l-9 9l-9 -9z"/>`;
  }
  $('#rgTable').addEventListener('input', e => {
    const { i, j } = e.target.dataset;
    if (i !== undefined) { data[+i][+j] = e.target.value === '' ? NaN : Number(e.target.value); update(); }
  });
  $('#rgAt').addEventListener('input', update);
  $('#rgRain').addEventListener('click', () => {
    const adding = $('#rgRain').getAttribute('aria-pressed') !== 'true';
    if (adding) data.push([90, 250]); else data = data.slice(0, SETS.temp.data.length);
    $('#rgRain').setAttribute('aria-pressed', String(adding));
    table(); update();
  });
  document.querySelectorAll('[data-set]').forEach(b => b.addEventListener('click', () => load(b.dataset.set)));
  $('#rgReset').addEventListener('click', () => load(key));
  window.addEventListener('resize', update);
  load('temp');
})();
