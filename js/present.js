/* MAN 3504 class deck engine.
 *
 * One file drives every week's deck. Two modes:
 *   Read mode (default): the deck is a scrolling page. Worked steps reveal one
 *     at a time with a button, and polls are clickable self-checks.
 *   Present mode: one slide fills the screen. Each "next" press reveals the
 *     next step or poll answer, then moves to the next slide.
 *
 * Presenter remotes send ordinary key presses. Logitech's R400/R700/R800 send
 * PageDown, PageUp, F5/Esc, and period (black screen). The Logitech Spotlight
 * sends whatever Logi Options+ assigns, usually arrow keys or PageUp/PageDown.
 * Every one of those is handled below, so no remote needs special setup.
 */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  const slides = $$('.slide');
  if (!slides.length) return;
  document.documentElement.classList.add('js-deck');
  const ui = $('.present-ui');
  const counter = $('.counter', ui);
  const bar = $('.progress span', ui);
  const blackout = $('.blackout');
  const btnPresent = $('#btnPresent');
  const btnRevealAll = $('#btnRevealAll');

  // Everything on a slide that a "next" press can reveal, in page order.
  const revealables = slides.map(s => $$('.step, .question.poll', s));
  let cur = 0;
  let presenting = false;
  let weEnteredFullscreen = false;

  const isShown = el => el.classList.contains('shown');
  const setShown = (el, on) => {
    el.classList.toggle('shown', on);
    if (el.matches('.question.poll')) {
      el.classList.toggle('revealed', on);
      const exp = $('.q-explain', el);
      if (exp) exp.hidden = !on;
      if (!on) {
        el.classList.remove('answered');
        $$('.q-opt', el).forEach(o => {
          o.classList.remove('chosen', 'is-right', 'is-wrong');
          o.removeAttribute('aria-pressed');
          $('.q-mark', o).textContent = '';
        });
      }
    }
  };
  const shownCount = i => revealables[i].filter(isShown).length;

  /* ---------- read mode: per-slide step buttons ---------- */

  slides.forEach((slide, i) => {
    const steps = $$('.step', slide);
    if (!steps.length) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn ghost step-btn';
    const label = () => {
      const n = steps.filter(isShown).length;
      btn.textContent = n < steps.length ? `Reveal step ${n + 1} of ${steps.length}` : 'Hide the steps';
    };
    btn.addEventListener('click', () => {
      const next = steps.find(s => !isShown(s));
      if (next) setShown(next, true); else steps.forEach(s => setShown(s, false));
      label();
    });
    label();
    $('.slide-body', slide).append(btn);
    slide._relabel = label;
  });

  const relabelAll = () => slides.forEach(s => s._relabel && s._relabel());

  btnRevealAll?.addEventListener('click', () => {
    const on = !document.body.classList.contains('reveal-all');
    document.body.classList.toggle('reveal-all', on);
    $$('.step').forEach(s => setShown(s, on));
    btnRevealAll.textContent = on ? 'Hide the steps' : 'Show every step';
    btnRevealAll.setAttribute('aria-pressed', String(on));
    relabelAll();
  });

  /* ---------- present mode ---------- */

  // Shrink a slide's type until everything fits on the screen. Hidden steps
  // and answers keep their space while presenting, so one fit per slide is
  // enough and nothing jumps when a step appears.
  function fit(slide) {
    slide.style.fontSize = '';
    let scale = 1;
    while (slide.scrollHeight > slide.clientHeight + 1 && scale > 0.55) {
      scale -= 0.05;
      slide.style.fontSize = `${scale}em`;
    }
  }

  function render() {
    slides.forEach((s, i) => s.classList.toggle('current', i === cur));
    fit(slides[cur]);
    counter.textContent = `${cur + 1} / ${slides.length}`;
    bar.style.width = `${((cur + 1) / slides.length) * 100}%`;
    history.replaceState(null, '', `${location.pathname}${location.search}#s${cur + 1}`);
  }

  function goTo(i, revealAll = false) {
    cur = Math.max(0, Math.min(slides.length - 1, i));
    revealables[cur].forEach(el => setShown(el, revealAll));
    render();
  }

  function next() {
    if (!blackout.hidden) { blackout.hidden = true; return; }
    const hidden = revealables[cur].find(el => !isShown(el));
    if (hidden) { setShown(hidden, true); return; }
    if (cur < slides.length - 1) goTo(cur + 1);
  }

  function prev() {
    if (!blackout.hidden) { blackout.hidden = true; return; }
    const n = shownCount(cur);
    if (n > 0) { setShown(revealables[cur][n - 1], false); return; }
    if (cur > 0) goTo(cur - 1, true);
  }

  function present(on) {
    if (on === presenting) return;
    presenting = on;
    document.body.classList.toggle('presenting', on);
    ui.hidden = !on;
    blackout.hidden = true;
    if (on) {
      const fromHash = slides.findIndex(s => `#${s.id}` === location.hash);
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      goTo(fromHash >= 0 ? fromHash : 0);
      const root = document.documentElement;
      if (root.requestFullscreen && !document.fullscreenElement) {
        root.requestFullscreen().then(() => { weEnteredFullscreen = true; }).catch(() => {});
      }
    } else {
      slides.forEach(s => { s.classList.remove('current'); s.style.fontSize = ''; });
      if (document.fullscreenElement && weEnteredFullscreen) document.exitFullscreen().catch(() => {});
      weEnteredFullscreen = false;
      relabelAll();
      slides[cur].scrollIntoView({ block: 'start' });
    }
  }

  // Browsers use Esc to leave full screen before the page sees the key, so
  // leaving full screen we entered also ends present mode.
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && weEnteredFullscreen) { weEnteredFullscreen = false; present(false); }
  });

  window.addEventListener('resize', () => { if (presenting) fit(slides[cur]); });

  btnPresent?.addEventListener('click', () => present(true));
  $$('[data-go]', ui).forEach(b => b.addEventListener('click', () => {
    ({ next, prev, exit: () => present(false) })[b.dataset.go]();
  }));

  const NEXT = new Set(['PageDown', 'ArrowRight', 'ArrowDown', ' ', 'Spacebar', 'n', 'N']);
  const PREV = new Set(['PageUp', 'ArrowLeft', 'ArrowUp', 'p', 'P']);
  const BLACK = new Set(['.', 'b', 'B']);

  document.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
    // F5 starts a slideshow in PowerPoint; here it starts present mode instead of reloading.
    if (e.key === 'F5') { e.preventDefault(); present(true); return; }
    if (!presenting) return;
    if (NEXT.has(e.key)) { e.preventDefault(); next(); }
    else if (PREV.has(e.key)) { e.preventDefault(); prev(); }
    else if (BLACK.has(e.key)) { e.preventDefault(); blackout.hidden = !blackout.hidden; }
    else if (e.key === 'Home') { e.preventDefault(); goTo(0); }
    else if (e.key === 'End') { e.preventDefault(); goTo(slides.length - 1); }
    else if (e.key === 'Escape') { e.preventDefault(); present(false); }
  });

  // Swipe on a tablet or phone when presenting from one.
  let touchX = null;
  document.addEventListener('touchstart', e => { if (presenting) touchX = e.touches[0].clientX; }, { passive: true });
  document.addEventListener('touchend', e => {
    if (!presenting || touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
  }, { passive: true });

  if (/[?&]present\b/.test(location.search)) present(true);
  else if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();

  // Exposed for tests.
  window.__deck = { next, prev, present, goTo, state: () => ({ cur, presenting, shown: shownCount(cur), black: !blackout.hidden }) };
})();
