/* Breek, the family cat. He waits on the opening page, then wanders all over
   the table: along the bottom, up and down across the whole screen, and after
   a ball of yarn. He sits, washes his face and flops onto his back, where he also naps. He keeps
   off the record player. The round-eared black patch is on his left side only,
   so it shows when he walks to the left. A tap makes him happy. */
(() => {
'use strict';
const table = document.querySelector('#table'), deck = document.querySelector('#deck'), env = document.querySelector('#envelope');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const img = n => `<img class="b-${n}" src="assets/img/breek/${n}.webp?v=2" alt="" draggable="false">`;
table.insertAdjacentHTML('beforeend', `<button id="cat" type="button" tabindex="-1" aria-label="Breek the cat" hidden><span class="b-hop">
  <span class="b-walk">${['walk-tail', 'leg-1', 'leg-2'].map(img).join('')}<span class="b-bob">${img('walk-body')}${img('walk-plain')}</span>${['leg-3', 'leg-4'].map(img).join('')}<span class="b-bob">${img('walk-hips')}<span class="b-face">${img('walk-head')}${img('walk-happy')}</span></span></span>
  <span class="b-sit">${img('sit-tail')}${img('sit-body')}${img('sit-leg-l')}${img('sit-leg-r')}<span class="b-look">${img('sit-tongue')}${img('sit-head')}${img('sit-happy')}</span>${img('sit-arm')}</span>
  <span class="b-back"><span class="b-roll">${['back-shadow', 'back-tail', 'back-body', 'paw-3', 'paw-4', 'paw-1', 'paw-2'].map(img).join('')}<span class="b-look">${img('back-head')}${img('back-happy')}</span></span></span></span><i class="b-z">z</i><i class="b-z">z</i><i class="b-z">z</i></button>`);
const cat = document.querySelector('#cat'), wait = ms => new Promise(r => setTimeout(r, ms));
let run = 0, move = null, pets = -1e9, size = 0;
const mode = m => { cat.className = m; };
const at = (x, y) => { cat.style.transform = `translate(${x}px,${y}px)`; };
const box = el => { const r = el.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; };

function petted() { // happy eyes, a small hop and three hearts
  pets = performance.now(); cat.classList.add('happy'); clearTimeout(petted.t); petted.t = setTimeout(() => cat.classList.remove('happy'), 1900);
  if (move) { const m = move; m.pause(); cat.classList.add('still'); clearTimeout(petted.m); petted.m = setTimeout(() => { cat.classList.remove('still'); if (move === m) m.play(); }, 1900); }
  if (!calm.matches) cat.firstChild.animate([{ translate: '0 0' }, { translate: '0 -9%' }, { translate: '0 0' }], { duration: 340, easing: 'ease-out' });
  for (let i = 0; i < 3; i++) {
    const h = document.createElement('i'); h.className = 'b-heart'; h.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 21C-3 11 3 1 9 4c2 1 3 3 3 3s1-2 3-3c6-3 12 7-3 17z"/></svg>'; cat.append(h);
    const dx = (i - 1) * size * .22, gone = () => h.remove();
    h.animate([{ transform: 'translate(-50%,0) scale(.2)', opacity: 0 }, { transform: `translate(calc(-50% + ${dx * .6}px),${-size * .22}px) scale(1)`, opacity: 1, offset: .3 }, { transform: `translate(calc(-50% + ${dx}px),${-size * .6}px) scale(.8)`, opacity: 0 }], { duration: 1300, delay: i * 140, fill: 'both', easing: 'ease-out' }).finished.then(gone, gone);
  }
}
cat.addEventListener('click', petted);

async function walk(from, to, through, speed = .43) { // points on the table; through: taps reach what is under him
  mode('walk' + (to.x > from.x ? ' right' : '')); cat.style.pointerEvents = through ? 'none' : '';
  const slope = Math.max(-26, Math.min(26, Math.atan2(to.y - from.y, Math.abs(to.x - from.x)) * 57.3)) * (to.x > from.x ? 1 : -1); // leans into a climb
  cat.style.setProperty('--step', (.46 * .48 / speed).toFixed(3) + 's');
  const T = p => `translate(${p.x}px,${p.y}px) rotate(${slope}deg)`, m = move = cat.animate([{ transform: T(from) }, { transform: T(to) }], { duration: Math.hypot(to.x - from.x, to.y - from.y) / (size * speed) * 1000, fill: 'forwards' });
  try { await m.finished; } catch (e) { return false; } at(to.x, to.y); m.cancel(); if (move === m) move = null; cat.style.pointerEvents = ''; return true;
}
async function pause(ms) { cat.classList.add('still'); await rest(ms); cat.classList.remove('still'); }
async function rest(ms) { const t0 = performance.now(), id = run; while (id === run && (performance.now() - t0 < ms || performance.now() - pets < 2200)) await wait(200); }
const opening = document.querySelector('#opening'); let lobby = true;
function measure() {
  if (lobby) { // on the opening page he stays below the envelope
    const W = innerWidth, H = innerHeight, room = H - box(opening.querySelector('#open')).b;
    size = Math.max(64, Math.min(W * .32, room * .92, 200)); cat.style.setProperty('--k', size + 'px');
    return { W, H, port: true, y: H - size * .686 - Math.max(4, H * .012), rise: Math.max(0, Math.min(size * .5, room - size * .8)), spot: W * .5 - size * .5 };
  }
  const W = innerWidth, H = table.clientHeight, port = W < H, e = box(env), d = box(deck);
  size = port ? Math.min(W * .28, (H - d.b) * .8, 190) : Math.min(H * .22, W * .13, 210);
  cat.style.setProperty('--k', size + 'px');
  return { W, H, port, y: H - size * .686 - Math.max(0, H * .004), rise: port ? Math.max(0, Math.min(size * .22, H - d.b - size * .72)) : size * .3, spot: port ? Math.min(W - size * .86, Math.max(e.r - size * .1, W * .54)) : e.l - size * .92, d };
}
const enter = z => { cat.style.zIndex = z; cat.hidden = false; };
async function show(id, m, p, long) { // sit, wash, flop onto his back, sit again
  const on = () => id === run, x = m.port ? Math.min(p.x, m.W - size * 1.08) : p.x;
  mode('sit'); await rest(1800); if (!on()) return false;
  mode('sit groom'); await rest(6000); if (!on()) return false;
  mode('sit'); await rest(700); if (!on()) return false;
  if (long) { await flop(x, p.y, 'back', -1); await rest(4500); if (!on()) return false; mode('back sleep'); await rest(11000); if (!on()) return false; mode('back'); await rest(1600); if (!on()) return false; await flop(p.x, p.y, 'sit', 1); await rest(900); }
  return on();
}
async function roam(id) { // in from the right, all the way across, back again, the full show, then out
  const m = measure(), y = m.y, up = y - m.rise, R = { x: m.W + 10, y }, far = { x: m.W * .04, y: up }, spot = { x: m.spot, y };
  enter(31); if (!await walk(R, far, true) || id !== run) return; await pause(900); if (id !== run) return;
  if (!await walk(far, spot, true) || id !== run) return;
  if (!await show(id, m, spot, true)) return;
  await walk(spot, { x: -size - 10, y: up }, true);
}
async function cross(id) { // in from the left, a wash, out to the right
  const m = measure(), spot = { x: m.spot, y: m.y }; enter(31);
  if (!await walk({ x: -size - 10, y: m.y - m.rise }, spot, true) || id !== run) return;
  if (!await show(id, m, spot, false)) return; await walk(spot, { x: m.W + 10, y: m.y });
}
async function climb(id) { // zigzags over the cards, up or down, passing under the record player
  const m = measure(), h = size * .686, deckH = m.d.b - m.d.t, L = m.port ? m.W * .01 : m.d.l - size * .1, R = m.port ? m.W - size * 1.01 : m.d.r - size * .8;
  let p = [{ x: -size - 10, y: m.y - m.rise }, { x: R, y: m.d.b - h * 1.1 }, { x: L, y: m.d.t + deckH * .50 }, { x: m.W + 10, y: m.d.t + deckH * (m.port ? .10 : .06) }];
  climb.down = !climb.down; if (!climb.down) p.reverse(); enter(60);
  for (let i = 1; i < p.length; i++) { if (!await walk(p[i - 1], p[i], true, .95) || id !== run) return; }
}
/* a ball of yarn rolls in; he chases it, bats it back and forth, then juggles it on his back */
const YARN = '<svg viewBox="0 0 60 60"><defs><radialGradient id="yg" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#b9c293"/><stop offset=".55" stop-color="#8b955f"/><stop offset="1" stop-color="#555f37"/></radialGradient></defs><circle cx="30" cy="30" r="27" fill="url(#yg)"/><g fill="none" stroke="#4b5530" stroke-opacity=".55" stroke-width="1.7"><path d="M6 20C20 10 42 10 55 21M4 29C20 18 42 18 56 30M6 39C20 28 40 28 54 40M13 9C10 26 18 46 32 56M23 5C18 24 26 44 42 53M35 4C30 20 36 38 50 47"/></g><g fill="none" stroke="#dbe0bd" stroke-opacity=".6" stroke-width="1.3"><path d="M8 24C22 14 40 14 54 25M18 7C14 25 22 45 37 55"/></g></svg>';
async function playtime(id) {
  const m = measure(), on = () => id === run, d = size * .27, floor = m.y + size * .686 - d * 1.05, ball = document.createElement('i'); let bx = m.W + 20, turn = 0;
  ball.className = 'b-yarn'; ball.innerHTML = YARN; ball.style.width = ball.style.height = d + 'px'; ball.style.zIndex = 32; cat.parentNode.append(ball);
  const B = (x, y, a) => `translate(${x}px,${y}px) rotate(${a}deg)`;
  const roll = (to, ms) => { const from = bx, a = turn; turn += (to - from) / d * 114.6; bx = to; return ball.animate([{ transform: B(from, floor, a) }, { transform: B(to, floor, turn) }], { duration: ms, easing: 'cubic-bezier(.15,.6,.35,1)', fill: 'forwards' }).finished.catch(() => {}); };
  const bat = () => calm.matches || cat.firstChild.animate([{ transform: 'none' }, { transform: 'translateY(-10%) rotate(-7deg)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
  const gone = () => ball.remove();
  const far = m.W * .06, mid = Math.min(m.spot, m.W - size * 1.3);
  roll(mid, 1500); await rest(500); if (!on()) return gone(); enter(33);
  let x = mid + d * .55; if (!await walk({ x: m.W + 10, y: m.y }, { x, y: m.y }, true, 1.05) || !on()) return gone();
  bat(); roll(far, 1000); await rest(350); if (!on()) return gone();
  if (!await walk({ x, y: m.y }, { x: far + d * .55, y: m.y }, true, 1.05) || !on()) return gone();
  mode('walk right'); await rest(250); bat(); const back = Math.min(m.W - d * 1.4, far + size * 2.1); roll(back, 1100); await rest(350); if (!on()) return gone();
  x = back - size * .96; if (!await walk({ x: far + d * .55, y: m.y }, { x, y: m.y }, true, 1.05) || !on()) return gone();
  mode('sit'); await rest(900); if (!on()) return gone();
  x = Math.min(x, m.W - size * 1.1); await flop(x, m.y, 'back play', -1); if (!on()) return gone();
  ball.style.zIndex = 34; const cx = x + size * .62, hi = m.y - size * .22, lo = m.y + size * .10, hop = ball.animate([{ transform: B(cx - d * .2, lo, turn) }, { transform: B(cx + d * .5, hi, turn + 120), easing: 'ease-in' }, { transform: B(cx + d * 1.0, lo, turn + 220), easing: 'ease-out' }, { transform: B(cx + d * .4, hi, turn + 100), easing: 'ease-in' }, { transform: B(cx - d * .2, lo, turn) }], { duration: calm.matches ? 2600 : 1500, iterations: Infinity, easing: 'ease-out' });
  await rest(7500); hop.cancel(); ball.style.zIndex = 32; if (!on()) return gone(); bx = cx; roll(-d * 2, 1500);
  await flop(x, m.y, 'sit', 1); await rest(500); if (!on()) return gone();
  await walk({ x, y: m.y }, { x: -size - 10, y: m.y }, true, .95); gone();
}
async function flop(x, y, to, d) { // tips over sideways into the next pose
  if (calm.matches) { mode(to); at(x, y); return; } // reduced motion: he still strolls, without the tumbling
  const h = cat.firstChild, a = h.animate([{ transform: 'none', opacity: 1 }, { transform: `rotate(${d * 34}deg) translateY(6%) scale(.96)`, opacity: 1, offset: .8 }, { transform: `rotate(${d * 42}deg) translateY(8%) scale(.95)`, opacity: 0 }], { duration: 300, easing: 'ease-in' });
  await a.finished.catch(() => {}); mode(to); at(x, y);
  await h.animate([{ transform: `rotate(${-d * 26}deg) scale(.93)`, opacity: 0 }, { transform: `rotate(${-d * 18}deg) scale(.97)`, opacity: 1, offset: .2 }, { transform: `rotate(${d * 5}deg) scale(1.02)`, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'ease-out' }).finished.catch(() => {});
}
const acts = [roam, climb, playtime, cross, climb], waiting = [roam, playtime, cross];
function clear() { if (move) { const m = move; move = null; m.cancel(); } document.querySelectorAll('.b-yarn').forEach(b => b.remove()); cat.hidden = true; cat.style.pointerEvents = ''; return ++run; }
async function life() {
  const id = clear();
  for (let k = 0; id === run; k++) {
    await wait(lobby && !k ? 900 : 2000 + Math.random() * 2000); if (id !== run) return;
    while (document.hidden || (!lobby && table.inert)) { await wait(700); if (id !== run) return; }
    const list = lobby ? waiting : acts; await list[k % list.length](id); if (id === run) cat.hidden = true;
  }
}
let rs, w0 = innerWidth, h0 = innerHeight;
addEventListener('resize', () => { if (!run || (innerWidth === w0 && Math.abs(innerHeight - h0) < 160)) return; w0 = innerWidth; h0 = innerHeight; clearTimeout(rs); rs = setTimeout(life, 400); });
document.addEventListener('opening-go', () => { clear(); }); // steps aside while the envelope opens
document.addEventListener('opening-gone', () => { lobby = false; table.append(cat); });
document.addEventListener('invitation-open', life);
if (opening) { opening.append(cat); (document.readyState === 'complete' ? Promise.resolve() : new Promise(r => addEventListener('load', r, { once: true }))).then(() => lobby && !opening.classList.contains('opened') && life()); }
window.__cat = { acts, stop: () => { run++; if (move) move.cancel(); return run; }, life, flop, mode, at, el: cat };
})();
