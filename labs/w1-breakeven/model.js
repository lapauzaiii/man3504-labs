/* Week 1 lab model: break-even analysis. Pure functions; also loaded by tests. */
(function (root) {
  'use strict';
  function breakEven(fixed, variable, price, volume) {
    if (!(price > 0)) throw new Error('Price must be above zero.');
    const cm = price - variable;
    if (!(cm > 0)) return { cm, ratio: cm / price, beqExact: Infinity, beq: Infinity, ber: Infinity, profit: volume * cm - fixed, never: true };
    const beqExact = fixed / cm;
    // Round up, but don't let floating-point noise push an exact result up a unit.
    const beq = Math.ceil(beqExact - 1e-9);
    return { cm, ratio: cm / price, beqExact, beq, ber: fixed / (cm / price), profit: volume * cm - fixed, never: false };
  }
  const api = { breakEven };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.W1Model = api;
})(this);
