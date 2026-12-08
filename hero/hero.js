// Hero integration: wires the Computational Core to the page.
// Policy: draw only when something changes; run the continuous loop only while the hero is
// on screen, the tab is visible, motion is allowed and the visitor has not paused it.
// The renderer is imported only after a hardware WebGL2 context exists: a browser without one
// shows the static image at once and never downloads or parses the 3D code.

// Same attributes as renderer.js: the first getContext call on a canvas decides them.
const CONTEXT = {
  alpha: true, premultipliedAlpha: true, antialias: true, depth: true, stencil: false,
  preserveDrawingBuffer: false, powerPreference: 'default', failIfMajorPerformanceCaveat: true,
};

// The script is async: it may run before the parser reaches the hero, and it never waits
// for the other scripts of the page.
function start() {
  const root = document.querySelector('[data-hero]');
  if (root) boot(root);
}
if (document.readyState === 'loading') document.addEventListener('readystatechange', start, { once: true });
else start();

async function boot(stage) {
  const host = stage.querySelector('.core');
  const canvas = host.querySelector('canvas');
  const frameBox = host.querySelector('.core-frame');
  const list = stage.querySelector('.core-layers');
  const items = [...list.children];
  const controls = stage.querySelector('.core-controls');
  const params = new URLSearchParams(location.search);
  const debug = params.get('hero') || '';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 760px)');
  const compact = matchMedia('(max-width: 1000px)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');

  let core = null;
  if (debug === 'nogl' || !canvas.getContext('webgl2', CONTEXT)) return still();
  try {
    const { createCore } = await import('./core.js');
    core = createCore(canvas, {
      detail: narrow.matches ? 0.6 : 1,
      shadowSize: narrow.matches ? 1024 : 2048,
      profile: debug === 'stats',
      onLost: () => { cancelAnimationFrame(raf); raf = 0; },
      onRestored: () => { core.nudge(); request(); },
    });
  } catch (error) {
    console.warn(error);
  }
  if (!core) return still();

  // ── State ──
  let raf = 0, last = 0, live = false, visible = true, paused = reduce.matches, introDone = false;
  let scale = 1, budget = narrow.matches ? 2.4e6 : 3.6e6, slow = 0, windowSum = 0, windowN = 0, trial = null, settled = false;
  let locked = -1, hot = -1, drag = null, homeTimer = 0, device = null, activeMask = 0;
  const dot = stage.querySelector('.masthead i');
  const base = core.cfg;
  const stats = debug === 'stats' ? { dt: [], cpu: [], gpu: [], scale: () => scale, core, frames: 0 } : null;
  if (stats) window.__hero = stats;

  canvas.hidden = false;
  controls.hidden = false;
  stage.classList.add('is-live');
  const tech = stage.querySelector('[data-core-live]');
  if (tech) tech.textContent = tech.dataset.coreLive.replace('{n}', core.scene.boxCount + core.scene.cylinderCount);

  // Each caption becomes a real control once the renderer exists.
  const buttons = items.map((item, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'core-layer';
    button.setAttribute('aria-pressed', 'false');
    button.append(...item.firstElementChild.childNodes);
    item.firstElementChild.replaceWith(button);
    button.addEventListener('click', () => lock(locked === index ? -1 : index));
    button.addEventListener('pointerenter', () => fine.matches && hover(index));
    button.addEventListener('pointerleave', () => hover(-1));
    button.addEventListener('focus', () => hover(index));
    button.addEventListener('blur', () => hover(-1));
    return button;
  });

  function focusLayer() {
    core.target.focus = locked >= 0 ? locked : hot;
    items.forEach((item, i) => item.classList.toggle('is-hot', i === core.target.focus));
    request();
  }
  function hover(index) { if (hot !== index) { hot = index; focusLayer(); } }
  function lock(index) {
    locked = index;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    focusLayer();
  }

  // ── Layout: the buffer matches the box in device pixels exactly (no resampling by the
  //    compositor) unless that exceeds the pixel budget, in which case it is scaled down. ──
  function layout() {
    const box = host.getBoundingClientRect(), f = frameBox.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) return;
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    // The snapped size is trusted only when it agrees with CSS size × density: under emulated
    // densities some browsers report it unscaled.
    const exact = device && Math.abs(device[0] - box.width * dpr) < 2 && Math.abs(device[1] - box.height * dpr) < 2;
    const dw = exact ? device[0] : Math.round(box.width * dpr), dh = exact ? device[1] : Math.round(box.height * dpr);
    const k = Math.min(1, Math.sqrt(budget / (dw * dh)));
    const pw = Math.round(dw * k), ph = Math.round(dh * k);
    scale = pw / box.width;
    core.resize(box.width, box.height, scale, f.left - box.left, f.top - box.top, f.width, f.height, pw, ph);
    // Captions sit at the resting height of each stratum; the canvas draws the connecting wires.
    const wide = !compact.matches, listBox = list.getBoundingClientRect();
    items.forEach((item, l) => {
      if (wide) {
        const y = core.restY(l);
        item.style.setProperty('--y', `${(box.top + y - listBox.top).toFixed(1)}px`);
        core.labels[l * 2] = (listBox.left - box.left - 9) * scale;
        core.labels[l * 2 + 1] = y * scale;
      } else {
        item.style.removeProperty('--y');
        core.labels[l * 2] = -1;
      }
    });
    base.zoomAssembled = wide ? 1.22 : 1.12;
    request();
  }
  // device-pixel-content-box reports the box after the browser snaps it to the pixel grid;
  // where it is not supported the size is derived from CSS pixels × devicePixelRatio.
  const sizes = new ResizeObserver((entries) => {
    const size = entries[entries.length - 1].devicePixelContentBoxSize?.[0];
    device = size ? [size.inlineSize, size.blockSize] : null;
    layout();
  });
  try { sizes.observe(canvas, { box: 'device-pixel-content-box' }); } catch { sizes.observe(canvas); }
  compact.addEventListener('change', layout);

  // ── Frame loop ──
  function frame(now) {
    raf = 0;
    const dt = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    const t0 = stats ? performance.now() : 0;
    const active = core.tick(dt, live && introDone);
    core.render();
    echo();
    if (stats) {
      stats.frames++;
      if (stats.dt.length < 6000) { stats.dt.push(dt * 1000); stats.cpu.push(performance.now() - t0); stats.gpu.push(core.renderer.pollGpu()); }
    }
    if (live) adapt(dt);
    if (active || live) request(); else last = 0;
  }
  function request() { if (!raf && !core.renderer.lost) raf = requestAnimationFrame(frame); }

  // The page answers the core: the caption of the stratum being crossed lights up and, when the
  // request reaches computation, the full stop of the name beats once. DOM is touched only
  // when a stratum changes state (a handful of times per cycle), never per frame.
  function echo() {
    let mask = 0;
    for (let l = 0; l < items.length; l++) if (core.frame.layerB[l * 4] > 0.2 && core.target.focus < 0) mask |= 1 << l;
    if (mask === activeMask) return;
    for (let l = 0; l < items.length; l++) items[l].classList.toggle('is-act', (mask >> l & 1) === 1);
    if (mask & 8 && !(activeMask & 8) && dot && !reduce.matches) {
      dot.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22)', offset: 0.3 }, { transform: 'scale(1)' }], { duration: 900, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' });
    }
    activeMask = mask;
  }

  // Resolution governor. Frame intervals are averaged over windows of 90 frames. Two slow
  // windows in a row (under ~48 frames per second) start a trial at 60% of the pixels:
  // if the cadence improves by 15% or more the GPU was the limit and the lower budget stays
  // (and may be tried again); if it does not, the rate is capped by something else — a 30 Hz
  // display, a power-saving mode — so the resolution is restored and the governor retires.
  function adapt(dt) {
    const ms = dt * 1000;
    if (settled || ms > 250) return;                     // ms > 250: tab switch or debugger pause
    windowSum += ms; windowN++;
    if (windowN < 90) return;
    const mean = windowSum / windowN;
    windowSum = 0; windowN = 0;
    if (trial) {
      if (trial.skip) { trial.skip = false; return; }    // first window after a resize is not representative
      if (mean > trial.mean * 0.85) { budget = trial.budget; settled = true; layout(); }
      trial = null; slow = 0;
      return;
    }
    slow = mean > 21 ? slow + 1 : 0;
    if (slow < 2) return;
    if (scale <= 0.8) { settled = true; return; }        // floor: never far below one buffer pixel per CSS pixel
    trial = { budget, mean, skip: true };
    budget = Math.min(budget, canvas.width * canvas.height) * 0.6;
    layout();
  }

  function policy() {
    const next = visible && !document.hidden && !paused;
    if (next === live) return;
    live = next;
    last = 0;
    if (live) request();
  }
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; policy(); }, { threshold: 0.02 }).observe(stage);
  document.addEventListener('visibilitychange', policy);
  reduce.addEventListener('change', () => {
    if (reduce.matches) { finishIntro(); if (pressed('motion')) toggle('motion'); }
    request();
  });

  // ── Entrance: the core condenses stratum by stratum, holds as one object, then opens. ──
  // The captions fade in with a CSS animation; here it is re-timed against the real start of
  // the entrance (the script may boot late), or finished at once when the entrance is skipped.
  function captions(delay) {
    items.forEach((item, i) => item.getAnimations().forEach((animation) => {
      if (delay < 0) return animation.finish();
      const elapsed = animation.startTime == null ? 0 : document.timeline.currentTime - animation.startTime;
      animation.effect.updateTiming({ delay: elapsed + delay + i * 90 });
    }));
  }
  function finishIntro() {
    if (!introDone) captions(-1);
    introDone = true;
    core.skipIntro();
    core.target.explode = pressed('explode') ? 1 : 0;
    core.target.leaders = 1;
  }
  if (reduce.matches || debug === 'still') {
    finishIntro();
    core.settle();
  } else {
    core.target.explode = 0;
    core.target.leaders = 0;
    core.settle();
    core.startIntro(1.55);
    captions(2150);
    setTimeout(() => { if (!introDone) { core.target.explode = 1; request(); } }, 1750);
    setTimeout(() => { if (!introDone) { introDone = true; core.skipIntro(); core.target.leaders = 1; request(); } }, 2250);
  }

  // ── Pointer: drag to orbit, tap to open or close, hover to read a stratum. ──
  function home() {
    homeTimer = 0;
    core.target.yaw = Math.round(core.target.yaw / (Math.PI * 2)) * Math.PI * 2;
    core.target.pitch = 0;
    request();
  }
  function scheduleHome() { clearTimeout(homeTimer); homeTimer = setTimeout(home, 2600); }
  canvas.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw: core.target.yaw, pitch: core.target.pitch, moved: false, vx: 0, lx: event.clientX };
    canvas.setPointerCapture(event.pointerId);
    clearTimeout(homeTimer);
  });
  canvas.addEventListener('pointermove', (event) => {
    const box = canvas.getBoundingClientRect();
    if (drag && event.pointerId === drag.id) {
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
      drag.vx = event.clientX - drag.lx; drag.lx = event.clientX;
      core.target.yaw = drag.yaw - dx * 0.0085;
      core.target.pitch = Math.max(-0.32, Math.min(0.5, drag.pitch + dy * 0.005));
      request();
    } else if (fine.matches) {
      hover(core.layerAt(event.clientX - box.left, event.clientY - box.top));
    }
  });
  const release = (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const { moved, vx } = drag;
    drag = null;
    if (event.type === 'pointerup' && !moved) toggle('explode');
    else if (moved) { core.target.yaw -= vx * 0.03; scheduleHome(); }
    request();
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('pointerleave', () => !drag && hover(-1));

  // A light parallax ties the sculpture to the cursor anywhere over the hero.
  stage.addEventListener('pointermove', (event) => {
    if (!fine.matches || drag || !live || homeTimer || reduce.matches) return;
    const box = stage.getBoundingClientRect();
    core.target.yaw = -((event.clientX - box.left) / box.width - 0.5) * 0.22;
    core.target.pitch = ((event.clientY - box.top) / box.height - 0.5) * 0.07;
  });
  stage.addEventListener('pointerleave', () => { if (!drag && !homeTimer) home(); });

  // ── Keyboard: every pointer action has an equivalent. ──
  canvas.addEventListener('keydown', (event) => {
    const step = 0.2;
    switch (event.key) {
      case 'ArrowLeft': core.target.yaw += step; break;
      case 'ArrowRight': core.target.yaw -= step; break;
      case 'ArrowUp': core.target.pitch = Math.min(0.5, core.target.pitch + step / 2); break;
      case 'ArrowDown': core.target.pitch = Math.max(-0.32, core.target.pitch - step / 2); break;
      case 'Home': clearTimeout(homeTimer); homeTimer = 0; home(); break;
      case 'Enter': case ' ': toggle('explode'); break;
      case 'Escape': lock(-1); break;
      case '1': case '2': case '3': case '4': lock(locked === +event.key - 1 ? -1 : +event.key - 1); break;
      default: return;
    }
    if (event.key.startsWith('Arrow')) { clearTimeout(homeTimer); homeTimer = -1; }
    event.preventDefault();
    request();
  });

  // ── Discreet toggles ──
  function pressed(name) { return controls.querySelector(`[data-core="${name}"]`).getAttribute('aria-pressed') === 'true'; }
  function toggle(name) {
    const button = controls.querySelector(`[data-core="${name}"]`);
    const on = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(on));
    if (name === 'explode') { if (!introDone) finishIntro(); core.target.explode = on ? 1 : 0; }
    if (name === 'wire') core.target.wire = on ? 1 : 0;
    if (name === 'motion') { paused = !on; policy(); }
    request();
  }
  controls.addEventListener('click', (event) => {
    const button = event.target.closest('[data-core]');
    if (button) toggle(button.dataset.core);
  });
  if (reduce.matches) controls.querySelector('[data-core="motion"]').setAttribute('aria-pressed', 'false');

  layout();
  policy();
  request();
  if (stats) Object.assign(stats, { toggle, lock, layout, request, finishIntro, info: () => ({ ...core.renderer.info(), scale, budget, live, settled, trial: !!trial, css: [core.layout.w, core.layout.h], buffer: [canvas.width, canvas.height] }) });

  // Static image: the same picture the no-JavaScript page shows.
  function still() {
    const image = new Image();
    image.className = 'core-still';
    image.alt = canvas.getAttribute('aria-label');
    image.width = +host.dataset.stillWidth; image.height = +host.dataset.stillHeight;
    image.fetchPriority = 'high';
    image.sizes = host.dataset.stillSizes;
    image.srcset = host.dataset.stillSrcset;
    image.src = host.dataset.still;
    canvas.replaceWith(image);
  }
}
