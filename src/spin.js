// Turn the whale by hand, in the hero and in the last scene: swipe on a phone, drag with a mouse. It goes all the way round, glides on when let go,
// then eases back to its own pose. On touch, a swipe that starts up or down still scrolls the page.
const GLIDE = 1.5, WAIT = 2.2, HOME = 1.7, FASTEST = 9;

export function makeSpin(stage, active, onFirst) {
  const s = {x: 0, y: 0, vx: 0, vy: 0, held: false, dirty: false}, TAU = Math.PI * 2;
  let g = null, idle = 9, used = false, tm = 0;
  const wrap = a => a - TAU * Math.round(a / TAU), cap = v => Math.max(-FASTEST, Math.min(FASTEST, v));
  stage.addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary || !active() || e.target.closest('a:not(.badge),button')) return; // the animals' names may be swiped across
    clearTimeout(tm); s.dragged = false;
    g = {id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp};
  });
  stage.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return;
    if (!s.held) {
      if (Math.hypot(e.clientX - g.x0, e.clientY - g.y0) < 6) return;
      s.held = s.dragged = true; s.vx = s.vy = 0; try { stage.setPointerCapture(g.id) } catch {}
      if (!used) { used = true; onFirst() }
    }
    const k = TAU / Math.max(300, Math.min(760, stage.clientWidth * .8)), dy = (e.clientX - g.x) * k, dx = (e.clientY - g.y) * k, dt = Math.max(.004, (e.timeStamp - g.t) / 1000);
    s.y = wrap(s.y + dy); s.x = wrap(s.x + dx); s.vy = cap(s.vy * .6 + dy / dt * .4); s.vx = cap(s.vx * .6 + dx / dt * .4);
    g.x = e.clientX; g.y = e.clientY; g.t = e.timeStamp; s.dirty = true;
  });
  const end = e => {
    if (!g || e.pointerId !== g.id) return;
    if (e.timeStamp - g.t > 90) s.vx = s.vy = 0; // held still before letting go: no throw
    g = null; if (s.held) { s.held = false; idle = 0; tm = setTimeout(() => s.dragged = false, 60) }
  };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  // letting go over a link after a drag must not open it
  stage.addEventListener('click', e => { if (s.dragged) { e.preventDefault(); e.stopImmediatePropagation() } }, true);
  stage.addEventListener('dragstart', e => e.preventDefault());
  stage.addEventListener('selectstart', e => g && e.preventDefault());
  s.reset = () => { s.x = s.y = s.vx = s.vy = 0; s.held = false; g = null };
  s.step = dt => {
    if (s.held) { if (!active()) { s.held = s.dragged = false; g = null; idle = WAIT } else return }
    s.x = wrap(s.x + s.vx * dt); s.y = wrap(s.y + s.vy * dt); const f = Math.exp(-dt * GLIDE); s.vx *= f; s.vy *= f; idle += dt;
    const away = !active(), h = away ? 5 : Math.min(1, Math.max(0, idle - WAIT) / 1.2) * HOME, q = Math.exp(-dt * h);
    s.x *= q; s.y *= q; if (h) { s.vx *= q; s.vy *= q }
  };
  // how hard the whale is being swung, 0 to 1. The sea animals dart away from it
  s.stir = () => Math.min(1, Math.hypot(s.vx, s.vy) / 4);
  return s;
}
