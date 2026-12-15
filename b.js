(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const hasIO = 'IntersectionObserver' in window;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const seg = (t, a, b) => clamp01((t - a) / (b - a));
  const lerp = (a, b, u) => a + (b - a) * u;
  const eo = (u) => 1 - Math.pow(1 - u, 3);
  const eio = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

  const dialog = document.getElementById('video-dialog');
  if (dialog && typeof dialog.showModal === 'function') {
    const frame = dialog.querySelector('[data-video-frame]');
    const title = dialog.querySelector('#video-dialog-title');
    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('a[data-video]');
      if (!trigger || event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const iframe = document.createElement('iframe');
      iframe.src = `https://player.vimeo.com/video/${encodeURIComponent(trigger.dataset.video)}?autoplay=1&dnt=1&title=0&byline=0&portrait=0`;
      iframe.title = title ? title.textContent : 'Video';
      iframe.allow = 'autoplay; fullscreen; picture-in-picture';
      iframe.allowFullscreen = true;
      frame.replaceChildren(iframe);
      dialog.showModal();
    });
    dialog.addEventListener('close', () => frame.replaceChildren());
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog || event.target.closest('[data-dialog-close]')) dialog.close();
    });
  }

  const header = document.querySelector('.site-header');
  const top = document.querySelector('.hero, .page-top');
  if (header && top && hasIO) {
    const sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.className = 'sr-only';
    top.prepend(sentinel);
    new IntersectionObserver(([entry]) => {
      header.toggleAttribute('data-solid', !entry.isIntersecting);
    }, { rootMargin: '64px 0px 0px 0px' }).observe(sentinel);
    root.classList.add('js-header');
  }

  const film = document.querySelector('[data-film]');
  if (film && !reduce.matches) setupFilm(film);

  setupMade();

  const arrivals = document.querySelectorAll('[data-reveal]');
  const arrive = (el) => el.classList.add('is-in');
  if (hasIO && !reduce.matches) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) { arrive(entry.target); io.unobserve(entry.target); }
    }, { rootMargin: '0px 0px -10% 0px' });
    for (const el of arrivals) io.observe(el);
  } else {
    for (const el of arrivals) el.classList.add('is-in');
  }

  const crop = document.querySelector('[data-crop]');
  const channels = [...document.querySelectorAll('[data-channel]')];
  if (crop && channels.length && hasIO && !reduce.matches) {
    for (const c of channels) c.classList.remove('is-lit');
    crop.dataset.state = '1';
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add('is-lit'); io.unobserve(entry.target); }
      let state = 1;
      for (const c of channels) if (c.classList.contains('is-lit')) state = Math.max(state, Number(c.dataset.channel));
      if (crop.dataset.state !== String(state)) {
        crop.dataset.state = String(state);
        crop.classList.remove('is-moving');
        void crop.offsetWidth;
        crop.classList.add('is-moving');
      }
    }, { rootMargin: '0px 0px -42% 0px' });
    for (const c of channels) io.observe(c);
  }

  const compose = document.querySelector('[data-compose]');
  const send = compose && compose.querySelector('[data-compose-send]');
  if (send) {
    const address = send.getAttribute('href').split('?')[0];
    const section = compose.closest('section');
    const heading = section && document.getElementById(section.getAttribute('aria-labelledby') || '');
    const subject = heading ? heading.textContent.trim() : '';
    const read = (key) => {
      const field = compose.querySelector(`[data-compose-field="${key}"]`);
      return field ? field.value.trim().replace(/\r?\n/g, '\r\n') : '';
    };
    const update = () => {
      const signature = [read('name'), read('phone')].filter(Boolean).join('\r\n');
      const body = [read('message'), signature].filter(Boolean).join('\r\n\r\n');
      const query = [subject && `subject=${encodeURIComponent(subject)}`, body && `body=${encodeURIComponent(body)}`].filter(Boolean);
      send.setAttribute('href', query.length ? `${address}?${query.join('&')}` : address);
    };
    compose.addEventListener('input', update);
    for (const part of compose.querySelectorAll('[data-compose-only]')) part.hidden = false;
    update();
  }

  function setupFilm(fig) {
    const END = 20;
    const CLOCK = [[0, 0], [3.4, 0], [6.4, 9], [8.0, 11], [10.4, 17], [12.2, 26], [15.0, 27], [17.8, 30], [20, 33]];
    const SHOT_IN = { 1: [3.3, 4.4], 2: [7.4, 8.0], 3: [10.1, 10.6], 4: [12.05, 12.35], 5: [14.85, 15.15], 6: [17.7, 18.3] };
    const CAPTIONS = [
      { t0: 0, text: 'Every second of surgery, a storm of signals.' },
      { t0: 3.4, text: 'The nerves every surgeon must protect.' },
      { t0: 6.6, tag: 'AIM™', text: 'From noise to a clear response.' },
      { t0: 17.8, text: 'AIM™ – Effectively adds an expert neurophysiologist to the team' },
    ];
    const VIEW = { full: [1, 0, 0], mep: [1.75, 1 - 1 / 1.75, 0], mep2: [1.82, 1 - 1 / 1.82, 0], ssep: [1.75, 0, 0.17] };
    const CAM = [[0, 'full'], [12.0, 'full'], [13.3, 'mep'], [15.9, 'mep2'], [17.15, 'ssep'], [17.75, 'ssep'], [19.0, 'full']];
    const SW = 2576, SH = 1449;
    const ARM_L = [[606.5, 652.5], [627.5, 610], [650, 570], [672.5, 530], [700, 495], [725, 450], [750, 395], [772.5, 340], [790, 320], [810, 297.5], [855, 265], [884, 250]];
    const LEG_L = [[833, 1272], [822, 1250], [819, 1205], [816, 1145], [817, 1085], [817, 1040], [819, 1010], [815, 965], [810, 920], [806, 890], [803, 860], [800, 830], [799, 800], [800, 755], [806, 725], [817, 695], [835, 660], [855, 630], [872, 598], [884, 520]];
    const LEG_R = [[937, 1272], [949, 1250], [951, 1190], [952, 1100], [951, 1040], [950, 1010], [951, 980], [955, 950], [961, 920], [962, 890], [966, 860], [968, 830], [970, 785], [971, 770], [965, 740], [957, 710], [936, 660], [916, 630], [899, 598], [886, 520]];
    const SPINE = [[884, 520], [884, 250]];
    const HEAD = [[884, 185], [885, 130], [885, 96]];
    const mirror = (pts) => pts.map(([x, y]) => [1771 - x, y]);
    const ROUTES = {
      legL: [...LEG_L, ...SPINE.slice(1), ...HEAD],
      legR: [...LEG_R, ...SPINE.slice(1), ...HEAD],
      armL: [...ARM_L, ...HEAD],
      armR: [...mirror(ARM_L).slice(0, -1), [884, 250], ...HEAD],
      mepL: [[1653, 90], [1690, 165], [1690, 520]],
      mepR: [[1730, 90], [1690, 165], [1690, 520]],
    };
    const PULSES = [
      { r: 'legL', t0: 4.0, dur: 1.75 }, { r: 'legR', t0: 4.0, dur: 1.75 },
      { r: 'armL', t0: 4.75, dur: 1.0 }, { r: 'armR', t0: 4.75, dur: 1.0 },
      { r: 'mepL', t0: 6.85, dur: 0.6 }, { r: 'mepR', t0: 6.85, dur: 0.6 },
      { r: 'legR', t0: 16.5, dur: 1.75 }, { r: 'legL', t0: 16.5, dur: 1.75, lost: 0.3 },
    ];
    const SPARKS = [
      { at: [885, 92], t: 5.75 }, { at: [1691, 90], t: 6.8 }, { at: [885, 92], t: 18.25 },
    ];
    const FLARES = [
      { rect: [2111, 91, 446, 329], kind: 'amber', t: 12.3 }, { rect: [2111, 91, 446, 329], kind: 'amber', t: 12.95 },
      { rect: [2111, 91, 446, 329], kind: 'red', t: 15.1 }, { rect: [2111, 91, 446, 329], kind: 'red', t: 15.75 },
      { rect: [18, 470, 447, 362], kind: 'red', t: 17.2 }, { rect: [18, 470, 447, 362], kind: 'red', t: 17.85 },
    ];
    const SSEP_STATES = [
      [0, 'is-wait', 'waiting for the first record'], [3.4, 'is-wait', 'waiting for baseline'],
      [10.4, 'is-ok', 'no change'], [12.2, 'is-retest', 'retest left lower limb now'], [15.0, 'is-confirmed', 'Confirmed fall below 50%'],
    ];
    const MEP_STATES = [
      [0, 'is-wait', 'waiting for the first test'], [3.4, 'is-wait', 'waiting for baseline'],
      [8.0, 'is-ok', 'no change'], [12.2, 'is-probable', 'Probable signal loss'], [15.0, 'is-confirmed', 'Confirmed signal loss'],
    ];
    let t = 0, playing = false, want = true, inView = true, last = 0, raf = 0;

    const wide = window.matchMedia('(min-width: 48em)');
    const screen = fig.querySelector('.monitor__screen');
    const zoom = fig.querySelector('[data-film-zoom]');
    const shots = [...fig.querySelectorAll('.shot')].map((el) => ({ el, n: Number(el.dataset.shot) }));
    const caption = fig.querySelector('[data-film-caption]');
    const clock = fig.querySelector('[data-film-clock]');
    const fill = fig.querySelector('[data-film-fill]');
    const head = fig.querySelector('[data-film-head]');
    const pips = [...fig.querySelectorAll('[data-pip]')].map((el) => ({ el, m: Number(el.dataset.pip) }));
    const button = fig.querySelector('[data-film-toggle]');
    const label = fig.querySelector('[data-film-label]');
    const NS = 'http://www.w3.org/2000/svg';
    const div = (cls, parent) => { const d = document.createElement('div'); d.className = cls; parent.append(d); return d; };

    function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    function pnoise(seed, cells) { const r = rng(seed); const v = Array.from({ length: cells }, () => r() * 2 - 1); return (u) => { const x = u * cells, i = Math.floor(x), f = x - i, a = v[i % cells], b = v[(i + 1) % cells], s = f * f * (3 - 2 * f); return a + (b - a) * s; }; }
    function noise(seed, k = 1) { const n1 = pnoise(seed, 9 * k), n2 = pnoise(seed + 11, 29 * k), n3 = pnoise(seed + 23, 83 * k), sp = pnoise(seed + 37, 13 * k); return (u) => { let y = 0.45 * n1(u) + 0.33 * n2(u) + 0.22 * n3(u); const s = sp(u); if (s > 0.3) y += (s - 0.3) * 2.4 * n3((u * 3) % 1); return y; }; }
    const g = (d, w) => Math.exp(-(d / w) * (d / w));
    const peak = (u) => g(u - 0.5, 0.032) - 0.22 * g(u - 0.585, 0.045) + 0.05 * g(u - 0.43, 0.03);
    const mepBurst = (u) => 0.85 * g(u - 0.44, 0.016) - 1.0 * g(u - 0.48, 0.015) + 0.8 * g(u - 0.52, 0.016) - 0.5 * g(u - 0.56, 0.02) + 0.22 * g(u - 0.61, 0.024);
    function periodic(fn, L, step, yc, amp) { let d = ''; for (let x = 0; x <= 2 * L + 0.001; x += step) { const u = (x % L) / L; d += (x ? 'L' : 'M') + x.toFixed(1) + ' ' + (yc - amp * fn(u)).toFixed(2); } return d; }
    function svg(viewBox, paths) {
      const s = document.createElementNS(NS, 'svg');
      s.setAttribute('viewBox', viewBox); s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('focusable', 'false');
      for (const [cls, d] of paths) { const p = document.createElementNS(NS, 'path'); if (cls) p.setAttribute('class', cls); p.setAttribute('d', d); s.append(p); }
      return s;
    }

    const storm = div('storm', screen);
    storm.setAttribute('aria-hidden', 'true');
    const chans = [];
    function buildStorm() {
      storm.replaceChildren();
      chans.length = 0;
      const n = wide.matches ? 7 : 4;
      for (let i = 0; i < n; i++) {
        const y = n === 7 ? 0.12 + i * 0.126 : 0.16 + i * 0.22;
        const el = div('storm__ch', storm);
        el.style.top = `${(y - 0.065) * 100}%`;
        const d = periodic(noise(101 + i * 17), 1600, 6, 50, 40 * (0.8 + (i % 3) * 0.15));
        el.append(svg('0 0 3200 100', [['gl', d], ['tr', d]]));
        const gut = div('storm__gutter', storm);
        gut.style.top = `${y * 100}%`;
        chans.push({ el, gut, y, op: 0.45 + 0.55 * Math.abs(Math.sin(i * 1.7 + 0.4)), speed: 210 + i * 12, off: i * 137 });
      }
    }
    buildStorm();
    const sweep = div('monitor__sweep', screen);
    sweep.setAttribute('aria-hidden', 'true');

    const routes = {};
    for (const [k, pts] of Object.entries(ROUTES)) {
      const cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      routes[k] = { pts, cum, len: cum[cum.length - 1] };
    }
    const at = (r, dist) => {
      const d = Math.max(0, Math.min(r.len, dist));
      let i = 1; while (i < r.cum.length - 1 && r.cum[i] < d) i++;
      const u = (d - r.cum[i - 1]) / (r.cum[i] - r.cum[i - 1] || 1);
      return [lerp(r.pts[i - 1][0], r.pts[i][0], u), lerp(r.pts[i - 1][1], r.pts[i][1], u)];
    };
    const pulses = PULSES.map((p) => ({ ...p, route: routes[p.r], dots: [div(`pulse${p.lost ? ' pulse--red' : ''}`, zoom), div(`pulse pulse--trail${p.lost ? ' pulse--red' : ''}`, zoom), div(`pulse pulse--trail${p.lost ? ' pulse--red' : ''}`, zoom)] }));
    const sparks = SPARKS.map((s) => ({ ...s, el: div('spark', zoom) }));
    const flares = FLARES.map((f) => {
      const el = div(`flare flare--${f.kind}`, zoom);
      el.style.left = `${(f.rect[0] / SW) * 100}%`; el.style.top = `${(f.rect[1] / SH) * 100}%`;
      el.style.width = `${(f.rect[2] / SW) * 100}%`; el.style.height = `${(f.rect[3] / SH) * 100}%`;
      return { ...f, el };
    });

    const readouts = ['ssep', 'mep'].map((key) => {
      const el = fig.querySelector(`[data-readout="${key}"]`);
      const box = el.querySelector('[data-readout-trace]');
      const mover = div('readout__mover', box);
      const isSsep = key === 'ssep';
      const fn = isSsep ? (u) => peak((u * 2) % 1) : mepBurst;
      const yc = isSsep ? 38 : 30, amp = isSsep ? 28 : 25;
      const levels = isSsep ? [1, 0.62, 0.3] : [1, 0.5, 0.12];
      const layers = [periodic(noise(isSsep ? 61 : 67, 1), 300, 2, 30, 13), ...levels.map((a) => periodic(fn, 300, 1.5, yc, amp * a))].map((d) => {
        const s = svg('0 0 600 60', [[null, d]]); mover.append(s); return s;
      });
      return { el, mover, layers, state: el.querySelector('[data-readout-state]'), cls: 'is-confirmed', text: el.querySelector('[data-readout-state]').textContent, speed: isSsep ? 120 : 92, states: isSsep ? SSEP_STATES : MEP_STATES };
    });

    let W = screen.clientWidth, H = screen.clientHeight;
    if ('ResizeObserver' in window) new ResizeObserver(() => { W = screen.clientWidth; H = screen.clientHeight; render(t); }).observe(screen);
    wide.addEventListener('change', () => { buildStorm(); render(t); });

    const minuteAt = (tt) => {
      for (let i = 1; i < CLOCK.length; i++) if (tt <= CLOCK[i][0]) return lerp(CLOCK[i - 1][1], CLOCK[i][1], seg(tt, CLOCK[i - 1][0], CLOCK[i][0]));
      return 33;
    };
    const viewAt = (tt) => {
      if (!wide.matches) return VIEW.full;
      for (let i = 1; i < CAM.length; i++) {
        if (tt <= CAM[i][0]) {
          const a = VIEW[CAM[i - 1][1]], b = VIEW[CAM[i][1]], u = eio(seg(tt, CAM[i - 1][0], CAM[i][0]));
          return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
        }
      }
      return VIEW.full;
    };

    let capIndex = -2, words = [];
    function renderCaption(tt) {
      let idx = -1;
      for (let i = 0; i < CAPTIONS.length; i++) if (tt >= CAPTIONS[i].t0) idx = i;
      if (idx !== capIndex) {
        capIndex = idx;
        const line = document.createElement('span'); caption.replaceChildren(line);
        words = [];
        if (idx >= 0) {
          const c = CAPTIONS[idx];
          if (c.tag) { const s = document.createElement('span'); s.className = 'w tag'; s.textContent = c.tag; line.append(s, ' '); words.push(s); }
          c.text.split(' ').forEach((w, i, all) => {
            const s = document.createElement('span'); s.className = 'w'; s.textContent = w + (i < all.length - 1 ? ' ' : '');
            line.append(s); words.push(s);
          });
        }
      }
      if (idx < 0) return;
      const c = CAPTIONS[idx];
      words.forEach((w, i) => {
        const a = eo(seg(tt, c.t0 + i * 0.05, c.t0 + i * 0.05 + 0.4));
        w.style.opacity = (0.35 + 0.65 * a).toFixed(3);
        w.style.transform = a < 1 ? `translateX(${((1 - a) * 12).toFixed(1)}px)` : '';
      });
    }

    function setReadout(r, tt) {
      let s = r.states[0];
      for (const st of r.states) if (tt >= st[0]) s = st;
      const [, cls, text] = s;
      if (cls !== r.cls) { r.el.classList.remove(r.cls); r.el.classList.add(cls); r.cls = cls; }
      if (text !== r.text) {
        r.text = text; r.state.textContent = text;
        r.state.classList.remove('is-new'); void r.state.offsetWidth; r.state.classList.add('is-new');
      }
    }

    let lastClock = '';
    function render(tt) {
      const m = minuteAt(tt);
      for (const s of shots) { const w = SHOT_IN[s.n]; s.el.style.opacity = seg(tt, w[0], w[1]).toFixed(3); }
      const [s, x, y] = viewAt(tt);
      zoom.style.transform = s === 1 && x === 0 && y === 0 ? '' : `translate(${(-x * W * s).toFixed(2)}px, ${(-y * H * s).toFixed(2)}px) scale(${s.toFixed(4)})`;
      const fold = eio(seg(tt, 2.8, 4.0)), gone = seg(tt, 3.0, 4.3);
      storm.style.opacity = (1 - gone).toFixed(3);
      storm.style.visibility = gone >= 1 ? 'hidden' : '';
      if (gone < 1) {
        for (const c of chans) {
          const p = ((tt * c.speed + c.off) % 1600) / 1600;
          c.el.style.transform = `translate(${(-p * 50).toFixed(3)}%, ${((0.97 - c.y) * H * fold).toFixed(1)}px)`;
          c.el.style.opacity = (c.op * (1 - gone)).toFixed(3);
          c.gut.style.opacity = (1 - fold).toFixed(3);
        }
      }
      if (tt < 3.6) { const u = (tt % 1.4) / 1.4; sweep.style.opacity = (Math.sin(u * Math.PI) * (1 - seg(tt, 3.0, 3.6))).toFixed(3); sweep.style.transform = `translateX(${(-100 + u * 600).toFixed(1)}%)`; }
      else if (tt < 19.2) { const u = ((tt - 3.6) % 3.9) / 3.9; sweep.style.opacity = (0.35 * Math.sin(u * Math.PI)).toFixed(3); sweep.style.transform = `translateX(${(-100 + u * 600).toFixed(1)}%)`; }
      else sweep.style.opacity = '0';
      for (const p of pulses) {
        const r = p.route;
        let dist, op;
        if (p.lost) {
          const travel = seg(tt, p.t0, p.t0 + p.dur * p.lost);
          dist = r.len * p.lost * travel;
          op = tt < p.t0 ? 0 : (1 - seg(tt, p.t0 + p.dur * p.lost, p.t0 + p.dur * p.lost + 0.45)) * (0.75 + 0.25 * Math.sin(tt * 40));
        } else {
          const u = seg(tt, p.t0, p.t0 + p.dur);
          dist = r.len * u;
          op = tt < p.t0 || u >= 1 ? 0 : Math.min(1, u * 14, (1 - u) * 14);
        }
        p.dots.forEach((d, i) => {
          const [px, py] = at(r, dist - i * 22);
          d.style.opacity = (op * (i ? 0.5 / i : 1)).toFixed(3);
          if (op > 0) d.style.transform = `translate(${((px / SW) * W).toFixed(1)}px, ${((py / SH) * H).toFixed(1)}px)`;
        });
      }
      for (const sp of sparks) {
        const u = seg(tt, sp.t, sp.t + 0.75);
        sp.el.style.opacity = u > 0 && u < 1 ? (0.95 * (1 - u)).toFixed(3) : '0';
        if (u > 0 && u < 1) sp.el.style.transform = `translate(${((sp.at[0] / SW) * W).toFixed(1)}px, ${((sp.at[1] / SH) * H).toFixed(1)}px) scale(${(0.5 + 1.1 * eo(u)).toFixed(3)})`;
      }
      for (const f of flares) {
        const u = seg(tt, f.t, f.t + 0.9);
        f.el.style.opacity = u > 0 && u < 1 ? (0.95 * (1 - u)).toFixed(3) : '0';
        f.el.style.transform = u > 0 && u < 1 ? `scale(${(1 + 0.07 * eo(u)).toFixed(4)})` : '';
      }
      const clear = eio(seg(tt, 5.9, 7.6)), b = seg(tt, 12.2, 12.6), c = seg(tt, 15.0, 15.4);
      for (const r of readouts) {
        setReadout(r, tt);
        const p = ((tt * r.speed) % 300) / 300;
        r.mover.style.transform = `translateX(${(-p * 50).toFixed(3)}%)`;
        const ops = [1 - clear, clear * (1 - b), clear * b * (1 - c), clear * c];
        r.layers.forEach((l, i) => { l.style.opacity = ops[i].toFixed(3); });
      }
      const k = m / 33;
      fill.style.transform = `scaleX(${k.toFixed(4)})`;
      head.style.transform = `translateX(${(k * 100).toFixed(2)}%)`;
      const minute = String(Math.floor(m + 1e-6));
      if (minute !== lastClock) { clock.textContent = minute; lastClock = minute; }
      for (const pip of pips) pip.el.classList.toggle('is-on', m >= pip.m - 1e-6);
      renderCaption(tt);
    }

    const setButton = (state) => {
      button.dataset.state = state;
      label.textContent = state === 'playing' ? 'Pause the film' : 'Play the film';
    };
    const frame = (now) => {
      raf = 0;
      if (!playing) return;
      t += Math.min(0.1, (now - last) / 1000);
      last = now;
      if (t >= END) { t = END; render(t); stop(); setButton('ended'); want = false; return; }
      render(t);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (playing) return;
      playing = true; last = performance.now();
      fig.classList.add('is-playing');
      for (const c of chans) c.el.style.willChange = 'transform';
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      playing = false;
      fig.classList.remove('is-playing');
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    button.addEventListener('click', () => {
      if (button.dataset.state === 'playing') { want = false; stop(); setButton('paused'); return; }
      if (t >= END) t = 0;
      want = true; setButton('playing');
      if (inView) start();
    });
    reduce.addEventListener('change', () => { if (reduce.matches) { stop(); t = END; render(t); button.hidden = true; } });

    fig.classList.add('is-live');
    button.hidden = false;
    const asked = new URLSearchParams(location.search).get('film');
    if (asked !== null && !Number.isNaN(Number(asked))) {
      t = Math.max(0, Math.min(END, Number(asked)));
      want = false;
      render(t);
      setButton(t >= END ? 'ended' : 'paused');
    } else {
      render(0);
      setButton('playing');
    }
    if (hasIO) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (inView && want && t < END) start(); else if (!inView) stop();
      }, { threshold: 0.2 }).observe(fig);
    } else if (want) start();
  }

  function setupMade() {
    const MADE = { by: 'Gil Zeevi', tool: 'Claude Code', hours: '12', agents: '42', tokens: '936 M', tokensInWords: '936 million' };
    const title = 'How this website was made';
    const text = `Designed and developed by ${MADE.by} with ${MADE.tool}.`;
    console.log(`%c NERVIO %c ${title}\n\n${text}\nAbout ${MADE.hours} hours of work, ${MADE.agents} subagents and ${MADE.tokensInWords} tokens.`,
      'font: 600 12px/2 system-ui, sans-serif; letter-spacing: 0.2em; color: #11151c; background: #e9edf3; border-radius: 3px;',
      'font: 500 12px/2 system-ui, sans-serif; color: inherit;');

    const bottom = document.querySelector('.site-footer__bottom');
    const copy = bottom && bottom.querySelector('.site-footer__copy');
    if (!copy) return;
    const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
    const dot = el('button', 'made__dot');
    dot.type = 'button';
    dot.title = title;
    dot.setAttribute('aria-label', title);
    dot.setAttribute('aria-expanded', 'false');
    dot.setAttribute('aria-controls', 'made-card');
    const card = el('div', 'made__card');
    card.id = 'made-card';
    card.hidden = true;
    const stats = el('ul', 'made__stats');
    for (const [value, unit] of [[`${MADE.hours} h`, 'of work'], [MADE.agents, 'subagents'], [MADE.tokens, 'tokens']]) {
      const li = el('li');
      li.append(el('strong', '', value), el('span', '', unit));
      stats.append(li);
    }
    card.append(el('p', 'made__label', title), el('p', 'made__text', text), stats);
    copy.append(dot);
    bottom.append(card);

    const open = (yes) => { card.hidden = !yes; dot.setAttribute('aria-expanded', String(yes)); };
    dot.addEventListener('click', () => open(card.hidden));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !card.hidden) { open(false); dot.focus(); } });
    document.addEventListener('click', (e) => { if (!card.hidden && !card.contains(e.target) && e.target !== dot) open(false); });
  }
})();
