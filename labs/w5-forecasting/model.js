/* Week 5 lab model: simple linear regression. Pure functions; also loaded by tests. */
(function (root) {
  'use strict';
  // points: [[x, y], ...]
  function regress(points) {
    const pts = points.map(([x, y]) => [Number(x), Number(y)]);
    if (pts.length < 3) throw new Error('Use at least three points.');
    if (pts.some(p => !p.every(Number.isFinite))) throw new Error('Fill in every X and Y with a number.');
    const n = pts.length;
    const mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n;
    let sxy = 0, sxx = 0, syy = 0;
    pts.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; });
    if (!sxx) throw new Error('X has to change, or there is no line to fit.');
    const b = sxy / sxx, a = my - b * mx;
    const r = syy ? sxy / Math.sqrt(sxx * syy) : 0;
    const xs = pts.map(p => p[0]);
    return { n, mx, my, sxy, sxx, a, b, r, r2: r * r, min: Math.min(...xs), max: Math.max(...xs) };
  }
  // Where a forecast sits relative to the data: inside, just past it, or far outside.
  // "Just past" = no more than one average gap beyond the last point.
  function position(fit, x) {
    if (x >= fit.min && x <= fit.max) return 'inside';
    const gap = (fit.max - fit.min) / (fit.n - 1);
    const beyond = x > fit.max ? x - fit.max : fit.min - x;
    return beyond <= gap + 1e-9 ? 'near' : 'far';
  }
  const api = { regress, position, predict: (fit, x) => fit.a + fit.b * x };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.W5Model = api;
})(this);
