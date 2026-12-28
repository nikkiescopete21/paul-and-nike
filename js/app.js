(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const wait = ms => new Promise(r => setTimeout(r, calm.matches ? Math.min(ms, 30) : ms));
const easeOut = t => 1 - Math.pow(1 - t, 3), easeIO = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
function tween(ms, fn, ease = easeOut) {
  let live = true;
  const done = new Promise(res => {
    if (calm.matches) ms = 1;
    const t0 = performance.now();
    const step = now => { if (!live) return res(false); const t = clamp((now - t0) / ms, 0, 1); fn(ease(t)); t < 1 ? requestAnimationFrame(step) : res(true); };
    requestAnimationFrame(step);
  });
  return { done, stop: () => { live = false; } };
}

/* ---------------------------------------------------------------- table */
// [id, width/height ratio of the original photo, table print style]
const PHOTOS = [
  ['gazebo', 1250/1500], ['embrace', 1448/1086], ['kiss', 1000/1500], ['heart', 1500/1000], ['lawn', 1345/1500], ['porch', 1000/1500],
  ['bouquet', 1090/1024], ['bride', 1000/1500], ['balcony', 1500/1000],
  ['laugh', 1000/1500], ['whisper', 1500/913], ['rock', 1050/1500], ['steps', 1000/1500], ['bench', 1000/1500], ['touch', 1500/1000],
  ['roses', 1000/1500], ['book', 1500/1000], ['wave', 1500/867], ['window', 1500/1000],
  ['across', 1500/1000], ['cabin', 1500/1000], ['smile', 1477/1000], ['wagon', 1000/1500], ['gazebo2', 1000/1500], ['sun', 1500/1000], ['golden', 1000/1500], ['peek', 1500/1000], ['doorway', 1448/1086], ['gaze', 1000/1500], ['silly', 1000/1500], ['cheer', 1500/1000], ['close', 1448/1086], ['curtain', 1500/848]
].map(([id, r]) => ({ id, r }));
const ALT = { gazebo:'Paul and Nike arm in arm by a garden gazebo', embrace:'Paul and Nike embracing in front of pine trees', kiss:'Paul and Nike leaning in for a kiss', heart:'Paul and Nike making a heart with their hands', lawn:'Paul and Nike sitting on the grass in sunglasses', porch:'Paul and Nike laughing on the cabin steps', bouquet:'Paul and Nike facing each other with a white bouquet', bride:'Nike holding white flowers in the garden', balcony:'Paul and Nike laughing on the cabin balcony', laugh:'Paul and Nike laughing arm in arm', whisper:'Paul and Nike behind a white bouquet', rock:'Paul and Nike making playful hand signs on the grass', steps:'Paul and Nike resting on the cabin steps', bench:'Nike leaning on Paul on a garden bench', touch:'Nike touching the face of Paul', roses:'Nike holding out a bouquet of white roses', book:'Paul peeking over a red book beside Nike', wave:'Paul and Nike waving from the balcony', window:'Paul and Nike leaning on the balcony rail', across:'Paul and Nike facing each other across a balcony rail', cabin:'Paul and Nike in front of a log cabin', smile:'Paul and Nike resting their chins on their hands', wagon:'Nike holding a bouquet beside a wooden wagon', gazebo2:'Paul and Nike standing in front of the gazebo', sun:'Paul and Nike sitting on the grass', golden:'Nike smiling behind Paul in the garden', peek:'Paul holding Nike on the cabin balcony', doorway:'Paul and Nike hugging in front of the pine trees', gaze:'Paul and Nike looking at each other in the garden', silly:'Paul and Nike making funny faces', cheer:'Paul and Nike cheering on the cabin balcony', close:'Nike looking up at Paul on the balcony', curtain:'Paul and Nike standing together with a bouquet' };

/* Two separate arrangements. x is a share of the width. In portrait, y runs
   0-1 from the top edge to the deck, 1-2 along the deck, 2-3 below it.
   In landscape y is a share of the height. w is a share of the base unit. */
const SCENES = {
  portrait: {
    photos: { gazebo:[.755,.40,.35,6,13], embrace:[.935,.25,.31,-9,14], gaze:[.925,.88,.26,8,15], heart:[.05,1.13,.32,-9,3], porch:[.055,1.47,.27,8,4], cabin:[.05,1.83,.29,-7,3], lawn:[.955,1.42,.29,-8,4], silly:[.95,1.78,.25,9,3], golden:[.99,2.12,.23,12,3], doorway:[.63,2.24,.30,8,4], bouquet:[.85,2.64,.33,-8,6], curtain:[.45,2.95,.30,-5,4], bride:[.06,2.90,.27,9,3], kiss:[.30,1.02,.22,-10,2] },
    decor: { lace:[.62,2.25,1.15,-6,1], ribbon:[.965,1.16,.28,14,1], flowers:[1.03,2.10,.56,28,2], pearls:[.50,2.22,.42,12,3], rings:[.615,2.62,.17,-8,6], ribbon2:[.10,1.03,.6,-24,1], sprig:[-.01,2.0,.32,205,5], pressed:[.62,1.02,.24,30,1], stamp:[0,0,0,0,1] }
  },
  landscape: {
    photos: { gazebo:[.525,.27,.150,6,4], laugh:[.53,.60,.12,-7,3], heart:[.46,.95,.19,5,3], lawn:[.07,.80,.155,-10,6], cheer:[.20,.95,.17,6,5], cabin:[.235,.665,.15,-5,3], bouquet:[.60,.99,.15,-8,2], porch:[.575,.03,.11,10,2], embrace:[.945,.13,.20,8,3], silly:[.985,.36,.11,-6,4], kiss:[.95,.60,.13,-7,5], gaze:[.99,.80,.12,7,3], bride:[.93,.97,.12,-9,4], smile:[.73,1.0,.17,4,2], doorway:[.70,.0,.16,-5,2], golden:[.83,.0,.11,9,2] },
    decor: { lace:[.70,.985,.62,-4,1], ribbon:[.86,.40,.155,18,1], flowers:[.015,.05,.36,-30,8], pearls:[.49,.445,.21,-16,5], rings:[.335,.93,.09,12,6], ribbon2:[.17,.90,.36,-9,2], sprig:[.995,.37,.15,-60,6], pressed:[.40,.10,.12,-24,1], stamp:[.435,.72,.12,-20,6] }
  }
};
const JIT = [[0,0,-1.1],[5,4,2.6],[-6,3,-3.4],[7,-3,4.6],[-5,6,-5.4],[3,8,1.8],[-3,-5,6]];
const decorEls = {}, photoEls = {}; let S = {}, zTop = 14;
const root = document.documentElement, table = $('#table'), deck = $('#deck');
const inset = n => parseFloat(getComputedStyle($('#insets')).getPropertyValue(n)) || 0;
{ const p = document.createElement('i'); p.id = 'insets'; p.style.cssText = 'position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)'; document.body.append(p); }

for (const n of Object.keys(SCENES.portrait.decor)) { const d = document.createElement('div'); d.className = 'deco'; d.innerHTML = `<img src="assets/img/${n}.webp" alt="" draggable="false">`; $('#decor').append(d); decorEls[n] = d; }
PHOTOS.forEach((p, i) => {
  if (!SCENES.portrait.photos[p.id] && !SCENES.landscape.photos[p.id]) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'photo'; b.dataset.i = i; b.setAttribute('aria-label', 'Enlarge photo: ' + ALT[p.id]);
  b.innerHTML = `<img src="assets/photos/${p.id}-s.webp" alt="" draggable="false">`; $('#photos').append(b);
  photoEls[p.id] = { el: b, p, dx: 0, dy: 0, z: 0 };
});
function place(el, x, y, w, h, rot, z) { el.style.width = w + 'px'; if (h) el.style.height = h + 'px'; el.style.zIndex = z; el.style.transform = `translate(${x - w/2}px,${y - (h || 0)/2}px) rotate(${rot}deg)`; }
const RATIO = { lace:560/1300, ribbon:34/13, ribbon2:11/28, flowers:1, pearls:13/19, rings:4.4/5, sprig:19/14, pressed:17/14, stamp:10/12 };

// type and florals scale together so every card fits, even short ones
function sizeCard(el, w, h) { const k = Math.min(1, Math.pow(h / w / 1.44, 2)); for (const [p, v] of [['--cw', w * k], ['--k', k]]) el.style.setProperty(p, p === '--k' ? v : v + 'px'); el.style.setProperty('--f', Math.min(w / 21.5, (h - .42 * k * w) / 24.4) + 'px'); }
function layout() {
  const W = innerWidth, H = table.clientHeight, st = inset('padding-top'), sb = inset('padding-bottom');
  const port = W < H; let cw, ch, dx, dy, pw, unit, Y; const env = $('#envelope'), pl = $('#player');
  const setEnv = (w, x, y, r) => { env.style.width = w + 'px'; env.style.transform = `translate(${x}px,${y}px) rotate(${r}deg)`; };
  if (port) {
    pw = Math.min(W * .80, H * .44); const top = st + pw * .585, band = clamp(H * .185, 100, 250) + sb, avail = H - top - band;
    cw = Math.min(W * (W < 360 ? .80 : .765), avail / 1.22, 600); ch = Math.min(avail, cw * 1.46); dx = W * .5; dy = top + (avail - ch) * .5 + ch / 2; unit = W;
    const dt = dy - ch/2, db = dy + ch/2; Y = v => v < 1 ? v * dt : v < 2 ? dt + (v - 1) * ch : db + (v - 2) * (H - db);
    pl.style.transform = `translate(${-pw * .15}px,${st - pw * .15}px) rotate(-4deg)`;
    const bandH = H - db - sb, ew = Math.min(W * .52, bandH * 1.36, 380); setEnv(ew, W * .03, db + bandH / 2 - ew * .743 / 2 + 1, -5);
  } else {
    unit = Math.min(W, H * 1.75); ch = Math.min(H * .87, 780); cw = ch / 1.42; if (H < 480) { ch = H * .95; cw = ch / 1.2; }
    dx = W * .735; dy = H * .495; Y = v => v * H;
    pw = Math.min(W * .55, H * 1.02);
    pl.style.transform = `translate(${-pw * .1}px,${-pw * .12}px) rotate(-5deg)`;
    const ew = Math.min(unit * .235, H * .46); setEnv(ew, W * .30, H * .97 - ew * .80, 7);
  }
  $('#player').style.setProperty('--pw', pw + 'px');
  $('#player').style.width = pw + 'px';
  const sc = SCENES[port ? 'portrait' : 'landscape'];
  for (const n in decorEls) { const [x, y, w, r, z] = sc.decor[n]; const ww = w * unit; decorEls[n].style.display = w ? '' : 'none'; place(decorEls[n], x * W, Y(y), ww, ww * RATIO[n], r, z); }
  for (const id in photoEls) { const o = photoEls[id], a = sc.photos[id]; o.el.style.display = a ? '' : 'none'; if (!a) continue;
    if (S.port !== port) { o.dx = o.dy = 0; o.z = 0; }
    const w = a[2] * unit * (port && W > 600 ? .86 : 1), b = Math.max(3, w * .045), iw = w - 2*b, ih = iw / o.p.r, foot = o.p.id === 'gazebo' || o.p.id === 'lawn' || o.p.id === 'hug' ? b * 2.6 : b;
    o.el.style.padding = `${b}px ${b}px ${foot}px`; Object.assign(o, { x: a[0]*W, y: Y(a[1]), w, h: ih + b + foot, r: a[3], base: a[4] }); setPhoto(o); }
  sizeCard(deck, cw, ch);
  Object.assign(S, { W, H, port, cw, ch, dx, dy });
  deck.style.width = cw + 'px'; deck.style.height = ch + 'px'; deck.style.left = dx - cw/2 + 'px'; deck.style.top = dy - ch/2 + 'px';
  render();
}
function setPhoto(o, lift = 0) { const e = o.el; e.style.width = o.w + 'px'; e.style.height = o.h + 'px'; e.style.zIndex = lift ? 99 : o.z || o.base; e.style.transform = `translate(${o.x + o.dx - o.w/2}px,${o.y + o.dy - o.h/2}px) rotate(${o.r * (1 - lift * .5)}deg) scale(${1 + .07 * lift})`; }

/* ---------------------------------------------------------------- music */
const song = $('#song'), arm = $('.arm'), disc = $('.spin');
const spin = disc.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 1800, iterations: Infinity }); spin.pause();
let rate = 0, ramp = null, wantPlay = false;
function spinTo(to) { ramp && ramp.stop(); const from = rate; if (to) spin.play(); ramp = tween(to ? 900 : 1300, t => { rate = lerp(from, to, t); spin.playbackRate = Math.max(.001, rate); if (t === 1 && !to) spin.pause(); }); }
function armTo() { if (lifted) return; const on = !song.paused, k = song.duration ? song.currentTime / song.duration : 0; arm.style.setProperty('--a', on ? lerp(30, 48, k) + 'deg' : '0deg'); }
function musicUI() { const on = !song.paused; document.body.classList.toggle('playing', on); $('#deckBtn').setAttribute('aria-label', on ? 'Pause music' : 'Play music'); armTo(); }
song.addEventListener('play', () => { musicUI(); spinTo(calm.matches ? .25 : 1); });
song.addEventListener('pause', () => { musicUI(); spinTo(0); });
let lastArm = 0; song.addEventListener('timeupdate', () => { if (Math.abs(song.currentTime - lastArm) > 2) { lastArm = song.currentTime; armTo(); } });
const play = () => { wantPlay = true; return song.play().catch(() => { musicUI(); }); }, pause = () => { wantPlay = false; song.pause(); };
const toggle = () => song.paused ? play() : pause();
const songs = window.SONGS || []; let track = 0, lifted = 0, bad = 0;
function nextSong() { // the needle lifts, the record is changed, the next song starts
  if (!songs.length) return; track = (track + 1) % songs.length; const s = songs[track];
  song.src = s.file; nowPlaying(); lastArm = 0; clearTimeout(lifted); arm.style.setProperty('--a', '0deg'); lifted = 1; play();
  const d = $('.disc'), label = () => { $('#lblT').textContent = s.title; $('#lblB').textContent = s.artist; };
  if (calm.matches) label(); else { d.animate([{ translate: '-50% -50%', opacity: 1 }, { translate: '-58% -62%', opacity: 0, offset: .45 }, { translate: '-42% -62%', opacity: 0, offset: .5 }, { translate: '-50% -50%', opacity: 1 }], { duration: 900, easing: 'ease-in-out' }); setTimeout(label, 420); }
  lifted = setTimeout(() => { lifted = 0; armTo(); }, 850);
}
song.addEventListener('ended', nextSong);
song.addEventListener('playing', () => { bad = 0; });
song.addEventListener('error', () => { if (songs.length > 1 && ++bad < songs.length) nextSong(); });
$('#nextSong').onclick = nextSong;
$('#deckBtn').onclick = toggle; table.addEventListener('scroll', () => { table.scrollTop = table.scrollLeft = 0; });
song.volume = .85;
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!song.paused) song.pause(); } else if (wantPlay) play(); });
function nowPlaying() { if (!('mediaSession' in navigator && window.MediaMetadata)) return; const s = songs[track]; if (s) navigator.mediaSession.metadata = new MediaMetadata({ title: s.title, artist: s.artist }); try { navigator.mediaSession.setActionHandler('play', play); navigator.mediaSession.setActionHandler('pause', pause); navigator.mediaSession.setActionHandler('nexttrack', nextSong); } catch (e) {} }
nowPlaying();

/* ----------------------------------------------------------------- deck */
const cards = $$('#deck .card').map((el, i) => ({ el, id: el.dataset.card, j: JIT[i % JIT.length] })), n = cards.length;
cards.forEach(c => { c.sh = document.createElement('i'); c.sh.className = 'lift'; c.el.prepend(c.sh); });
let order = cards.slice(), motion = null, busy = false;
const pose = (c, d) => { const k = clamp(d, 0, 4.2), s = Math.min(1, k); return { x: c.j[0] * s * S.cw / 300 + k * .6, y: c.j[1] * s * S.cw / 300 + k * 1.2, r: lerp(-.8, c.j[2], s), s: 1 }; };
const put = (c, p, z, lift = 0) => { c.el.style.transform = `translate3d(${p.x}px,${p.y}px,0) rotate(${p.r}deg) scale(${p.s})`; c.el.style.zIndex = z; if (c.up !== lift) c.sh.style.opacity = c.up = lift; };
/* m.dir 1: the top card travels out to side m.side and slips to the back.
   m.dir -1: the last card slides back in from the left and lands on top. */
function render() {
  const m = motion;
  order.forEach((c, i) => {
    if (!m) return put(c, pose(c, i), 20 - i);
    if (!m.dir) { const a = pose(c, i); if (!i) { a.y += m.dy; a.r += m.dy * .012; } return put(c, a, i ? 20 - i : 30, i ? 0 : Math.min(1, Math.abs(m.dy) / 90)); }
    const p = m.p, X = S.cw * 1.05;
    if (m.dir > 0) {
      if (i) return put(c, pose(c, i - p), 20 - i);
      const a = pose(c, 0), b = pose(c, n - 1), o = Math.sin(Math.PI * p);
      put(c, { x: lerp(a.x, b.x, p) + m.side * X * o, y: lerp(a.y, b.y, p) + (m.dy || 0) * o, r: lerp(a.r, b.r, p) + m.side * 13 * o, s: 1 + .025 * o * (p < .5 ? 1 : -1) }, p < .5 ? 30 : 1, p < .5 ? o : 0);
    } else {
      if (i < n - 1) return put(c, pose(c, i + p), 20 - i);
      const b = pose(c, 0), q = 1 - p;
      put(c, { x: b.x - S.cw * 1.16 * q, y: b.y - 10 * Math.sin(Math.PI * p), r: b.r - 11 * q, s: 1 + .025 * q }, 30, q); c.el.style.opacity = Math.min(1, p * 9);
    }
  });
}
function settle(say = true) {
  order.forEach((c, i) => { c.el.inert = i > 0; c.el.tabIndex = i ? -1 : 0; c.el.setAttribute('aria-hidden', i > 0); });
  if (say) $('#live').textContent = order[0].el.getAttribute('aria-label') + ' card';
}
/* Carries p to its target starting at the speed the finger had, so letting go
   never changes the pace. A new swipe during the move hurries it along. */
let hinting = null, hurry = 1, queued = 0, settling = null;
function glide(to, ms, v0, on) {
  if (calm.matches) ms = Math.min(ms, 320);
  return new Promise(res => { const from = motion.p, d = to - from, k = d ? clamp(v0 * ms / d, 0, 2.7) : 0; let t = 0, last = performance.now();
    const step = now => { t = Math.min(1, t + Math.min(40, Math.max(0, now - last)) * hurry / ms); last = now;
      motion.p = from + d * ((t*t*t - 2*t*t + t) * k + (3*t*t - 2*t*t*t)); render(); t < 1 ? requestAnimationFrame(step) : res(); };
    requestAnimationFrame(step); });
}
async function finish(ms = 620, v0 = 0) {
  busy = true; settling = true; hurry = 1; const m = motion; await glide(1, ms, v0);
  const moved = m.dir > 0 ? order[0] : order[n - 1]; m.dir > 0 ? order.push(order.shift()) : order.unshift(order.pop());
  moved.el.style.opacity = ''; motion = null; render(); settle(); busy = settling = false; hurry = 1;
  if (queued) { const d = Math.sign(queued); queued -= d; go(d, 440); if (queued) hurry = 1.7; }
}
async function cancel(v0 = 0) { busy = true; const m = motion; await glide(0, 340, v0); if (m.dir < 0) order[n - 1].el.style.opacity = ''; motion = null; render(); busy = false; }
const queue = d => { queued = clamp(queued + d, -3, 3); hurry = 2.4; };
const go = async (dir, ms) => { if (settling) { queue(dir); return; } if (busy || motion) return; motion = { dir, p: 0, side: -1 }; await finish(ms || 700); };
async function shuffle() {
  if (busy || motion) return; busy = true;
  for (let pass = 0; pass < 2; pass++) {
    const before = order.slice(); let after = before.slice();
    do { for (let i = n - 1; i > 0; i--) { const k = Math.random() * (i + 1) | 0; [after[i], after[k]] = [after[k], after[i]]; } } while (after[0] === before[0]);
    await tween(720, p => before.forEach((c, i) => {
      const e = after.indexOf(c), side = i < n / 2 ? -1 : 1, q = clamp(p * 1.35 - e * .05, 0, 1), o = Math.sin(Math.PI * easeIO(q)), a = pose(c, i), b = pose(c, e), t = easeIO(q);
      put(c, { x: lerp(a.x, b.x, t) + side * S.cw * (.54 + .03 * (i % 3)) * o, y: lerp(a.y, b.y, t) + (i % 3 - 1) * 9 * o, r: lerp(a.r, b.r, t) + side * (7 + i) * o, s: 1 }, t < .5 ? 20 - i : 20 - e, o * .6);
    }), t => t).done;
    order = after; render();
  }
  settle(); busy = false;
}
$('#next').onclick = () => go(1); $('#prev').onclick = () => go(-1); $('#shuffle').onclick = shuffle;

/* one gesture helper: distinguishes a tap from a drag and keeps links tappable */
function gesture(el, { start, move, end, tap }) {
  let g = null;
  el.addEventListener('pointerdown', e => { if (g || e.button) return; if (start && start(e) === false) return; g = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, vx: 0, lx: e.clientX, lt: e.timeStamp, t: e.timeStamp, target: e.target }; });
  addEventListener('pointermove', e => { if (!g || e.pointerId !== g.id) return; const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.moved && Math.hypot(dx, dy) > 7) { g.moved = true; try { el.setPointerCapture(g.id); } catch (_) {} }
    const dt = e.timeStamp - g.lt; if (dt > 0) { g.vx = lerp(g.vx, (e.clientX - g.lx) / dt, .6); g.lx = e.clientX; g.lt = e.timeStamp; }
    if (g.moved) move(dx, dy, e); });
  const up = (e, cancelled) => { if (!g || e.pointerId !== g.id) return; const q = g; g = null; if (q.moved) { if (e.timeStamp - q.lt > 90) q.vx = 0; end(e.clientX - q.x, e.clientY - q.y, cancelled ? 0 : q.vx, cancelled); swallow = performance.now(); } else if (!cancelled && tap && !q.target.closest('a,.btn,.go')) { tap(e); swallow = performance.now(); } };
  addEventListener('pointerup', e => up(e, false)); addEventListener('pointercancel', e => up(e, true));
}
let swallow = -1e9; // the click that follows a handled gesture
document.addEventListener('click', e => { if (e.detail && performance.now() - swallow < 60) { e.preventDefault(); e.stopPropagation(); } }, true);

const SLOP = 7, pOf = d => Math.asin(clamp(d / (S.cw * 1.05), 0, .999)) / Math.PI;
const settledAt = (dx, dy) => Math.hypot(dx, dy) < 26 ? { x: Math.sign(dx) * Math.min(SLOP, Math.abs(dx)), y: Math.sign(dy) * Math.min(SLOP, Math.abs(dy)) } : { x: dx, y: dy };
let base = null, early = false; // where the finger was when the cards became free to follow it
gesture(deck, {
  start: () => { early = !!settling; base = null;
    if (hinting) { hinting.stop(); hinting = null; early = true; base = { x: S.cw * 1.05 * Math.sin(Math.PI * motion.p), y: 0 }; motion = null; busy = false; } // take the card over mid-hint
    else if (settling) hurry = 2.4; else if (busy || motion) return false; },
  move(dx, dy) {
    if (busy) return;
    if (!base) base = settledAt(dx, dy); dx -= base.x; dy -= base.y;
    if (!motion && Math.hypot(dx, dy) < 1) return; // no direction yet
    if (motion ? motion.dir === 0 : Math.abs(dy) > Math.abs(dx) * 1.5) { motion = { dir: 0, dy: dy * .7, p: 0 }; return render(); }
    const dir = dx < 0 ? 1 : -1; if (motion && motion.dir === -1 && dir === 1) order[n - 1].el.style.opacity = '';
    motion = dir > 0 ? { dir, side: -1, dy: dy * .6, p: pOf(-dx) } : { dir, side: -1, p: clamp(dx / (S.cw * 1.16), 0, .98) }; render();
  },
  end(dx, dy, v, c) {
    if (busy || !motion) { const d = dx < 0 ? 1 : -1; if (!c && Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) settling ? queue(d) : !busy && go(d, 520); return; }
    if (!motion.dir) { const y = motion.dy; busy = true; tween(220, t => { motion.dy = y * (1 - t); render(); }).done.then(() => { motion = null; render(); busy = false; if (!c && Math.abs(dy) > 70) shuffle(); }); return; }
    const m = motion, far = Math.abs(early ? dx : dx - base.x) > S.cw * .22, flick = Math.abs(v) > .3 && Math.sign(v) === -m.dir && Math.abs(dx) > 16;
    // finger speed in px/ms, turned into the speed of p
    const vp = m.dir > 0 ? -v / (S.cw * 1.05 * Math.PI * Math.max(.3, Math.cos(Math.PI * m.p))) : v / (S.cw * 1.16);
    !c && (flick || (far && Math.sign(v) !== m.dir)) ? finish(clamp(640 - Math.abs(v) * 110, 430, 640), vp) : cancel(vp);
  },
  tap: () => { render(); openReader(); }
});
deck.addEventListener('keydown', e => { if (e.target.closest('a,button')) return; if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openReader(); } });

/* --------------------------------------------------------------- layers */
let open = null, lastFocus = null;
function showLayer(el, focus) { lastFocus = document.activeElement; el.hidden = false; table.inert = true; el.offsetWidth; el.classList.add('on'); open = el; focus && focus.focus({ preventScroll: true }); }
function hideLayer(el) { el.hidden = true; el.classList.remove('on'); table.inert = false; open = null; lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); }
const closers = { reader: closeReader, viewer: closeViewer, rsvp: closeRsvp };
$$('.layer').forEach(l => l.addEventListener('click', e => { if (e.target.closest('[data-close]')) closers[l.id](); }));
addEventListener('keydown', e => {
  if (!open) return; if (e.key === 'Escape') return closers[open.id]();
  if (open.id === 'reader' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) stepCard(e.key === 'ArrowRight' ? 1 : -1);
  if (open.id === 'viewer' && e.key === 'ArrowRight') step(1); if (open.id === 'viewer' && e.key === 'ArrowLeft') step(-1);
  if (e.key === 'Tab') { const f = $$('a[href],button,input,textarea,[tabindex="0"]', open).filter(x => x.offsetParent !== null && !x.disabled && getComputedStyle(x).visibility !== 'hidden'); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && (document.activeElement === a || !f.includes(document.activeElement))) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
});

/* card brought close */
const reader = $('#reader'), sheet = $('.sheet', reader); let rBusy = false;
function openReader() {
  if (open || rBusy) return; const c = order[0].el, vh = innerHeight; const w = Math.min(innerWidth * .955, (vh - 84) / 1.22, 600), h = Math.min(w * 1.46, vh - 76); sizeCard(sheet, w, h);
  fillSheet();
  Object.assign(sheet.style, { width: w + 'px', height: h + 'px', left: (innerWidth - w) / 2 + 'px', top: Math.max(62, (vh - h) / 2 + 10) + 'px' });
  if (parseFloat(sheet.style.top) + h > vh - 6) sheet.style.top = vh - h - 8 + 'px';
  sheet.style.transform = ''; showLayer(reader, sheet); c.style.visibility = 'hidden'; fly(sheet, true).then(() => { if (open === reader && !rBusy) sheet.getAnimations().forEach(a => a.cancel()); }).catch(() => {});
}
function fillSheet() {
  const c = order[0].el; sheet.className = 'sheet ' + c.className; sheet.innerHTML = c.innerHTML; sheet.setAttribute('aria-label', c.getAttribute('aria-label'));
  const b = $('[data-open-rsvp]', sheet); if (b) b.onclick = async () => { await closeReader(); openRsvp(); };
}
/* swiping the card that is held close: the deck underneath keeps up, so closing returns the right card */
const slideCard = x => sheet.style.transform = x ? `translate(${x}px,0) rotate(${x / innerWidth * 6}deg)` : '';
async function stepCard(d, from = 0, v = 0) {
  if (rBusy || open !== reader || sheet.getAnimations().length) return; rBusy = true;
  const out = -d * innerWidth * 1.08;
  await tween(clamp(280 - Math.abs(v) * 60, 170, 280), t => slideCard(lerp(from, out, t))).done;
  order[0].el.style.visibility = ''; d > 0 ? order.push(order.shift()) : order.unshift(order.pop()); render(); order[0].el.style.visibility = 'hidden';
  fillSheet(); slideCard(-out); await tween(320, t => slideCard(-out * (1 - t))).done; slideCard(0); rBusy = false;
}
let axis = 0; // 1 sideways, 2 up and down (left to the card's own scrolling)
gesture(sheet, {
  start: () => { axis = 0; return !rBusy && !sheet.getAnimations().length; },
  move(dx, dy) { if (rBusy) return; axis = axis || (Math.abs(dx) > Math.abs(dy) ? 1 : 2); if (axis === 1) slideCard(dx); },
  end(dx, dy, v, c) {
    if (rBusy || axis !== 1) return;
    if (!c && (Math.abs(dx) > 70 || (Math.abs(v) > .35 && Math.abs(dx) > 18 && Math.sign(v) === Math.sign(dx)))) return stepCard(dx < 0 ? 1 : -1, dx, v);
    rBusy = true; tween(240, t => slideCard(dx * (1 - t))).done.then(() => { slideCard(0); rBusy = false; });
  }
});
function fly(el, inn, ms = 430) {
  const r = { w: S.cw, x: S.dx, y: S.dy }, w = parseFloat(el.style.width), cx = parseFloat(el.style.left) + w / 2, cy = parseFloat(el.style.top) + parseFloat(el.style.height) / 2;
  const from = `translate(${r.x - cx}px,${r.y - cy}px) rotate(-.8deg) scale(${r.w / w})`, k = [{ transform: from }, { transform: 'none' }];
  return el.animate(inn ? k : k.reverse(), { duration: calm.matches ? 1 : ms, easing: 'cubic-bezier(.22,.8,.26,1)', fill: 'both' }).finished;
}
async function closeReader() { if (rBusy || open !== reader) return; rBusy = true; reader.classList.remove('on'); await fly(sheet, false, 330); order[0].el.style.visibility = ''; hideLayer(reader); rBusy = false; }

/* photographs */
const viewer = $('#viewer'), print = $('.print', viewer), pimg = $('img', print); let cur = 0, vBusy = false;
function fit(i) { const r = PHOTOS[i].r, maxW = innerWidth - 24, maxH = innerHeight - 128, b = clamp(innerWidth * .025, 8, 20); let iw = Math.min(maxW - 2*b, (maxH - 2*b) * r); const ih = iw / r;
  Object.assign(print.style, { width: iw + 2*b + 'px', height: ih + 2*b + 'px', padding: b + 'px', left: (innerWidth - iw - 2*b) / 2 + 'px', top: (innerHeight - ih - 2*b) / 2 + 8 + 'px' });
  $('.guide', viewer).style.top = (innerHeight + ih + 2*b) / 2 + 20 + 'px'; }
function load(i) { cur = i; const p = PHOTOS[i], full = `assets/photos/${p.id}.webp`; pimg.src = `assets/photos/${p.id}-s.webp`; pimg.alt = ALT[p.id]; const im = new Image(); im.src = full; im.decode().then(() => { if (cur === i) pimg.src = full; }).catch(() => {}); fit(i);
  for (const d of [1, -1]) new Image().src = `assets/photos/${PHOTOS[(i + d + PHOTOS.length) % PHOTOS.length].id}.webp`; }
const onTable = i => { const o = photoEls[PHOTOS[i].id]; return o && o.el.style.display !== 'none' ? o : null; };
function photoFly(inn) { const o = onTable(cur), w = parseFloat(print.style.width), h = parseFloat(print.style.height), cx = parseFloat(print.style.left) + w/2, cy = parseFloat(print.style.top) + h/2;
  const from = o ? { transform: `translate(${o.x + o.dx - cx}px,${o.y + o.dy - cy}px) rotate(${o.r}deg) scale(${o.w / w})` } : { transform: 'translate(0,40px) scale(.7)', opacity: 0 }, k = [from, { transform: 'none', opacity: 1 }];
  return print.animate(inn ? k : k.reverse(), { duration: calm.matches ? 1 : inn ? 460 : 360, easing: 'cubic-bezier(.22,.8,.26,1)', fill: 'both' }).finished; }
async function openViewer(i) { if (open || vBusy) return; vBusy = true; load(i); showLayer(viewer, $('.x', viewer)); const o = onTable(i); o && o.el.classList.add('away'); await photoFly(true); print.getAnimations().forEach(a => a.cancel()); vBusy = false; }
async function closeViewer() { if (vBusy || open !== viewer) return; vBusy = true; viewer.classList.remove('on'); print.style.transform = ''; const o = onTable(cur); $$('.photo.away').forEach(e => { if (!o || e !== o.el) e.classList.remove('away'); }); o && o.el.classList.add('away'); await photoFly(false); $$('.photo.away').forEach(e => e.classList.remove('away')); hideLayer(viewer); print.getAnimations().forEach(a => a.cancel()); vBusy = false; }
async function step(d, from = 0, v = 0) { if (vBusy) return; vBusy = true; const out = -d * innerWidth * 1.05, ms = clamp(300 - Math.abs(v) * 60, 180, 300);
  await tween(ms, t => slide(lerp(from, out, t))).done; load((cur + d + PHOTOS.length) % PHOTOS.length); slide(-out); await tween(340, t => slide(-out * (1 - t))).done; print.style.transform = ''; vBusy = false; }
const slide = (x, y = 0) => print.style.transform = `translate(${x}px,${y}px) rotate(${x / innerWidth * 7}deg)`;
$('.pv', viewer).onclick = () => step(-1); $('.nx', viewer).onclick = () => step(1);
gesture(print, { start: () => !vBusy, move: (dx, dy) => { if (!vBusy) slide(dx, dy * .5); }, end(dx, dy, v, c) { if (vBusy) return; if (!c && dy > 130 && dy > Math.abs(dx) * 1.4) return closeViewer(); if (!c && (Math.abs(dx) > 80 || (Math.abs(v) > .35 && Math.abs(dx) > 18))) return step(dx < 0 ? 1 : -1, dx, v); vBusy = true; tween(260, t => slide(dx * (1 - t), dy * .5 * (1 - t))).done.then(() => { print.style.transform = ''; vBusy = false; }); } });
for (const id in photoEls) { const o = photoEls[id]; let bx, by;
  gesture(o.el, { start() { if (open) return false; bx = o.dx; by = o.dy; },
    move(dx, dy) { o.el.classList.add('held'); o.dx = clamp(o.x + bx + dx, 12, S.W - 12) - o.x; o.dy = clamp(o.y + by + dy, 12, S.H - 12) - o.y; setPhoto(o, 1); },
    end(dx, dy, v) { o.el.classList.remove('held'); o.z = ++zTop > 28 ? (zTop = 28) : zTop; const fx = o.dx, fy = o.dy, under = Math.abs(o.x + o.dx - S.dx) < S.cw * .42 && Math.abs(o.y + o.dy - S.dy) < S.ch * .44; let gx = clamp(o.x + fx + v * 70, 12, S.W - 12) - o.x, gy = fy; if (under) { gx = bx; gy = by; } // never lose a photo beneath the cards
      tween(under ? 420 : 300, t => { o.dx = lerp(fx, gx, t); o.dy = lerp(fy, gy, t); setPhoto(o, 1 - t); }).done.then(() => setPhoto(o)); },
    tap: () => openViewer(+o.el.dataset.i) });
  o.el.addEventListener('click', e => { if (!e.detail) openViewer(+o.el.dataset.i); }); // keyboard
}

/* ----------------------------------------------------------------- rsvp */
const rsvp = $('#rsvp'), renv = $('.env', rsvp), form = $('#form'), manual = $('#manual'), endpoint = ((window.RSVP_CONFIG || {}).endpoint || '').trim();
const submit = $('[type=submit]', form); const subText = endpoint ? 'Send reply' : 'Prepare my reply'; submit.textContent = subText;
let rs = 0; const stage = (...c) => { ['s1','s2','s2b','s3','s4'].forEach(k => rsvp.classList.toggle(k, c.includes(k))); };
function envFly(inn) { const a = $('#envelope'), m = new DOMMatrix(getComputedStyle(a).transform), w = a.offsetWidth, h = a.offsetHeight, x = m.e, y = m.f, r = Math.atan2(m.b, m.a) * 180 / Math.PI, ex = renv.offsetLeft + renv.offsetWidth/2, ey = renv.offsetTop + renv.offsetHeight/2;
  // style transforms rotate about the centre, so the centre is translation + half size
  const mt = a.style.transform.match(/translate\(([-\d.]+)px, ?([-\d.]+)px\)/), cx = +mt[1] + w/2, cy = +mt[2] + h/2;
  const k = [{ transform: `translate(${cx - ex}px,${cy - ey}px) rotate(${r}deg) scale(${w / renv.offsetWidth})` }, { transform: 'none' }]; return renv.animate(inn ? k : k.reverse(), { duration: calm.matches ? 1 : 480, easing: 'cubic-bezier(.3,.7,.25,1)', fill: 'both' }).finished; }
async function openRsvp() { if (open || rs) return; const id = rs = Date.now(); stage(); form.hidden = false; manual.hidden = true; $('.thanks').hidden = true; showLayer(rsvp, $('.x', rsvp)); document.body.classList.add('layer-rsvp');
  await envFly(true); if (rs !== id) return; stage('s1'); await wait(260); if (rs !== id) return; stage('s1','s2'); await wait(360); if (rs !== id) return; stage('s1','s2','s2b'); await wait(220); if (rs !== id) return; stage('s1','s2','s2b','s3'); await wait(520); if (rs !== id) return; stage('s1','s2','s2b','s3','s4'); $('.reply').scrollTop = 0; $('.reply').focus({ preventScroll: true }); }
async function sealUp() { stage('s1','s2','s2b','s3'); await wait(420); stage('s1','s2','s2b'); await wait(720); stage('s1','s2'); await wait(60); stage('s1'); await wait(640); stage(); await wait(420); }
let closing = false;
async function closeRsvp() { if (open !== rsvp || closing) return; closing = true; rs = -1; document.activeElement.blur(); if (rsvp.classList.contains('s1')) { stage('s1','s2','s2b'); await wait(300); stage(); await wait(320); } rsvp.classList.remove('on'); $('.thanks').hidden = true; await envFly(false); document.body.classList.remove('layer-rsvp'); hideLayer(rsvp); rs = 0; closing = false; }
$('#envelope').onclick = openRsvp; $$('#deck [data-open-rsvp]').forEach(b => b.onclick = openRsvp);
form.addEventListener('input', e => { const m = { name:'#e-name', attending:'#e-att' }[e.target.name]; if (m) { $(m).textContent = ''; e.target.removeAttribute('aria-invalid'); } });
const data = () => { const f = new FormData(form), o = {}; for (const [k, v] of f) o[k] = String(v).trim(); return o; };
function valid(o) { const bad = []; const set = (k, id, msg) => { $(id).textContent = msg; const el = form.elements[k]; if (msg) { bad.push(el.length && !el.tagName ? el[0] : el); el.setAttribute && el.setAttribute('aria-invalid', 'true'); } };
  set('name', '#e-name', o.name ? '' : 'Please enter your full name.'); set('attending', '#e-att', o.attending ? '' : 'Please choose one.'); if (bad[0]) bad[0].focus(); return !bad.length; }
const asText = o => [`RSVP for Paul and Nike's wedding reception (January 22, 2027)`, `Name: ${o.name}`, `Attending: ${o.attending === 'yes' ? 'Yes' : 'No'}`, o.message && `Message: ${o.message}`].filter(Boolean).join('\n');
function showManual(o, why) { $('#manualWhy').textContent = why; $('#replyText').textContent = asText(o); $('#copied').textContent = ''; form.hidden = true; manual.hidden = false; $('#share').hidden = !navigator.share; $('.reply').scrollTop = 0; $('.reply').focus({ preventScroll: true }); }
let sending = false;
form.addEventListener('submit', async e => { e.preventDefault(); if (sending) return; const o = data(); $('#e-form').textContent = ''; if (!valid(o)) return; document.activeElement.blur();
  if (!endpoint) return showManual(o, 'Your reply has not been sent yet. Copy it, then send it to Nikki Bueno Escopete or John Paul Boag in Messenger.');
  sending = submit.disabled = true; submit.textContent = 'Sending your reply';
  try { const c = new AbortController(), t = setTimeout(() => c.abort(), 25000); const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(o), signal: c.signal }); clearTimeout(t); const j = await r.json(); if (!r.ok || !j.ok) throw new Error('not saved');
    if (open === rsvp && !closing) { $('.x', rsvp).focus(); await sealUp(); $('.thanks p').textContent = o.attending === 'yes' ? 'Your reply has been received. See you on January 22.' : 'Your reply has been received. Thank you for letting us know.'; $('.thanks').hidden = false; $('.thanks .btn').focus(); } form.reset();
  } catch (err) { showManual(o, 'We could not confirm that your reply was received. Please copy it and send it to Nikki Bueno Escopete or John Paul Boag in Messenger.'); }
  sending = submit.disabled = false; submit.textContent = subText; });
$('#copy').onclick = async () => { const t = $('#replyText').textContent; let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (_) { const r = document.createRange(); r.selectNodeContents($('#replyText')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); try { ok = document.execCommand('copy'); } catch (_) {} } $('#copied').textContent = ok ? 'Copied. Now paste it in Messenger to send.' : 'Press and hold the text above to copy it.'; };
$('#share').onclick = () => navigator.share({ text: $('#replyText').textContent }).catch(() => {});
$('#edit').onclick = () => { manual.hidden = true; form.hidden = false; $('#f-name').focus(); };
const vv = window.visualViewport; if (vv) { const f = () => { root.style.setProperty('--vvh', vv.height + 'px'); document.body.classList.toggle('typing', innerHeight - vv.height > 120 || vv.height < 480); }; vv.addEventListener('resize', f); f(); }
form.addEventListener('focusin', e => { if (e.target.matches('input[type=text],textarea')) setTimeout(() => e.target.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' }), 280); });

/* -------------------------------------------------------------- opening */
layout(); settle(false); table.inert = true;
let rw = innerWidth, rt; addEventListener('resize', () => { if (innerWidth === rw && document.activeElement && document.activeElement.matches('input,textarea')) return; rw = innerWidth; clearTimeout(rt); rt = setTimeout(() => { layout(); if (open === viewer) fit(cur); if (open === reader) { order[0].el.style.visibility = ''; hideLayer(reader); } }, 80); });
$('#opening .env').onclick = () => $('#open').click();
async function hint() { // the top card slides a little, showing that the stack can be swiped
  if (calm.matches || busy || motion || open) return; busy = true; motion = { dir: 1, side: -1, p: 0 };
  hinting = tween(1150, t => { motion.p = .075 * Math.sin(Math.PI * t); render(); }, easeIO); if (await hinting.done) { hinting = null; motion = null; render(); busy = false; } }
const nap = ms => new Promise(r => setTimeout(r, ms));
function tuck() { // a copy of the first card waits inside the envelope, ready before the tap
  const big = $('#opening .big'), win = $('.win', big), w = big.offsetWidth, key = [w, S.cw, S.ch].join(); if (win.dataset.key === key) return win.firstChild;
  const rise = document.createElement('div'), card = order[0].el.cloneNode(true); rise.className = 'rise'; card.removeAttribute('tabindex'); card.removeAttribute('style'); rise.append(card); win.replaceChildren(rise); win.dataset.key = key;
  sizeCard(rise, S.cw, S.ch); Object.assign(rise.style, { width: S.cw + 'px', height: S.ch + 'px', left: (w - S.cw) / 2 + 'px', transform: `translate(0px,${big.offsetHeight * .16}px) rotate(0deg) scale(${w * .76 / S.cw})` }); return rise;
}
addEventListener('load', () => setTimeout(() => $('#opening:not(.opened)') && tuck(), 120));
/* The seal cracks, the flap swings up, the real first card rises out of the
   pocket, then lands exactly where that card lies on the table. */
async function unseal() {
  const box = $('#opening'), big = $('.big', box), w = big.offsetWidth, h = big.offsetHeight, ex = big.offsetLeft, ey = big.offsetTop, top = order[0], q = s => $(s, big);
  const go = (el, k, duration, delay = 0, easing = 'ease') => el.animate(k, { duration, delay, easing, fill: 'both' }).finished.catch(() => {});
  const win = q('.win'), rise = tuck();
  const s0 = w * .76 / S.cw, y0 = h * .16, rel = y0 + S.ch * s0 - h * .07, up = Math.min(rel, Math.max(0, ey + y0 - Math.max(16, innerHeight * .045))), D = rel - up;
  const T = (x, y, r, s) => ({ transform: `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})` }), X = d => ({ transform: `perspective(1100px) rotateX(${d}deg)` });
  go($('#open'), [{ opacity: 1 }, { opacity: 0, translate: '0 10px' }], 260);
  go(big, [{ rotate: '-4deg', scale: 1 }, { rotate: '-3deg', scale: .965, offset: .3 }, { rotate: '0deg', scale: 1 }], 720, 0, 'ease-in-out');
  const crack = d => [{ transform: 'none', opacity: 1, easing: 'cubic-bezier(.2,.9,.3,1)' }, { transform: `translate(${d * 9}%,2%) rotate(${d * 7}deg)`, opacity: 1, offset: .28, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${d * 46}%,150%) rotate(${d * 58}deg)`, opacity: 0 }];
  go(q('.seal.l'), crack(-1), 780, 170); go(q('.seal.r'), crack(1), 780, 170);
  await nap(560);
  const front = q('.front .flap'), inside = q('.back .flap');
  await go(front, [X(0), X(90)], 300, 0, 'cubic-bezier(.5,0,.9,.7)'); front.style.visibility = 'hidden'; inside.style.visibility = 'visible';
  go(inside, [{ ...X(90), easing: 'cubic-bezier(.15,.6,.3,1)' }, { ...X(184), offset: .7, easing: 'ease-in-out' }, X(180)], 520);
  await nap(230);
  if (!calm.matches) for (let i = 0; i < 18; i++) { // petals and leaves from inside
    const p = document.createElement('i'), a = (i / 17 - .5) * 2, r = Math.random(), x = ex + w * (.5 + a * .26), y = ey + h * .3; p.className = 'petal' + (i % 3 ? '' : ' g'); box.append(p);
    const at = (dx, dy, t, z) => `translate(${x + dx}px,${y + dy}px) rotate(${t}deg) rotateY(${z}deg)`, side = a * w * (.22 + r * .22);
    go(p, [{ transform: at(0, 0, a * 40, 0), opacity: 0, easing: 'cubic-bezier(.1,.6,.4,1)' }, { transform: at(side, -h * (.55 + r * .55), a * 160, 140), opacity: 1, offset: .32, easing: 'cubic-bezier(.45,0,.75,.75)' }, { transform: at(side * 1.7, h * (.9 + r * .7), a * 420, 420), opacity: 0 }], 1900 + r * 700, i % 6 * 45);
  }
  const E = 'cubic-bezier(.45,.02,.2,1)', out = { '.o1': '70vw -50vh', '.o4': '-60vw -40vh', '.o3': '-60vw 20vh', '.o2': '0 60vh' };
  for (const k in out) go($(k, box), [{ translate: '0 0', opacity: 1 }, { opacity: 1, offset: .6 }, { translate: out[k], opacity: 0 }], 1300, 260, 'cubic-bezier(.6,0,.8,.4)');
  for (const k of ['.back', '.win', '.front']) go(q(k), [{ translate: '0 0' }, { translate: `0 ${D}px` }], 1150, 0, E);
  await go(rise, [T(0, y0, 0, s0), T(0, y0 - rel, 0, s0)], 1150, 0, E);
  // free of the pocket: the envelope drops away and the card settles on the table
  win.classList.add('out'); document.body.classList.add('settling'); document.body.classList.remove('closed');
  const at = pose(top, 0), a = at.r * Math.PI / 180, tx = S.dx + at.x + Math.sin(a) * S.ch / 2 - ex - w / 2, ty = S.dy + at.y - Math.cos(a) * S.ch / 2 - ey - D;
  for (const k of ['.back', '.front']) go(q(k), [{ translate: `0 ${D}px` }, { translate: `0 ${innerHeight + h}px` }], 620, 0, 'cubic-bezier(.6,0,.9,.6)');
  await go(rise, [T(0, y0 - rel, 0, s0), T(tx, ty, at.r, 1)], 820, 40, 'cubic-bezier(.4,0,.15,1)');
  await nap(60);
}
$('#open').onclick = async () => { const box = $('#opening'); if (box.classList.contains('opened')) return; play(); box.classList.add('opened'); document.dispatchEvent(new Event('opening-go')); try { await unseal(); } catch (e) { console.warn(e); } document.body.classList.remove('closed'); table.inert = false; document.dispatchEvent(new Event('opening-gone')); box.remove(); order[0].el.focus({ preventScroll: true }); await nap(800); document.body.classList.remove('settling'); hint(); document.dispatchEvent(new Event('invitation-open')); };
})();
