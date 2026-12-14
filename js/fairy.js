(() => {
  document.body.addEventListener('contextmenu', (event) => event.preventDefault());
  /* ---------- the Winged M crest (animated SVG) ---------- */
  const crest = (size = 260) => {
    const leaves = [];
    const N = 22;
    for (let i = 0; i < N; i++) {
      const a = ((-200 + i * (220 / (N - 1))) * Math.PI) / 180,
        a2 = ((-160 - i * (220 / (N - 1))) * Math.PI) / 180;
      [a].forEach(() => {});
    }
    let w =
      '<circle cx="130" cy="138" r="104" fill="none" stroke="#A7B893" stroke-width="2" stroke-dasharray="560 120" stroke-dashoffset="-40" opacity=".7"/>';
    for (let side of [-1, 1]) {
      for (let i = 0; i < 15; i++) {
        const t = i / 14,
          deg = 90 + side * (14 + t * 150),
          ang = (deg * Math.PI) / 180,
          r = 104;
        const x = 130 + Math.cos(ang) * r,
          y = 138 + Math.sin(ang) * r;
        const rot = deg + 90 + side * 35;
        w += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})"><ellipse class="leaf leaf-delay" data-order="${i}" cx="0" cy="-9" rx="6.5" ry="13" fill="#A7B893" opacity="${(0.8 + 0.2 * (i % 2)).toFixed(2)}"/></g>`;
        if (i % 3 === 1) {
          w += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="leaf flower-delay" data-order="${i}"><circle r="9" fill="${i % 2 ? '#E3B7C6' : '#CDA6D6'}"/><circle r="3.4" fill="#C6A14E"/></g></g>`;
        }
      }
    }
    const sparks = [
      [38, 50, 3],
      [224, 46, 2.5],
      [24, 150, 2],
      [236, 170, 3],
      [70, 222, 2],
      [196, 230, 2.5],
      [130, 18, 2],
      [96, 40, 1.8],
      [168, 36, 1.8],
    ]
      .map(
        ([x, y, r], i) =>
          `<path class="spark spark-delay" data-order="${i}" d="M${x} ${y - r * 2.4}L${x + r * 0.6} ${y - r * 0.6}L${x + r * 2.4} ${y}L${x + r * 0.6} ${y + r * 0.6}L${x} ${y + r * 2.4}L${x - r * 0.6} ${y + r * 0.6}L${x - r * 2.4} ${y}L${x - r * 0.6} ${y - r * 0.6}Z" fill="#C6A14E"/>`,
      )
      .join('');
    return `<svg class="crest" width="${size}" height="${size}" viewBox="0 0 260 260" role="img" aria-label="The Winged M crest for Chimalobim: a lilac and pink M with fluttering fairy wings, a gold tiara and a wreath of leaves and blossoms">
 <defs>
  <linearGradient id="gM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CDA6D6"/><stop offset="1" stop-color="#E3B7C6"/></linearGradient>
  <radialGradient id="gW" cx=".3" cy=".4" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".55" stop-color="#E3B7C6" stop-opacity=".75"/><stop offset="1" stop-color="#CDA6D6" stop-opacity=".85"/></radialGradient>
 </defs>
 ${w}
 <g class="wingL"><path d="M112 128C82 86 40 84 46 112c4 20 34 26 64 22Z" fill="url(#gW)" stroke="#C6A14E" stroke-width="1.2"/><path d="M112 136C86 144 58 168 72 180c12 10 34-14 42-36Z" fill="url(#gW)" stroke="#C6A14E" stroke-width="1.2"/></g>
 <g class="wingR"><path d="M148 128c30-42 72-44 66-16-4 20-34 26-64 22Z" fill="url(#gW)" stroke="#C6A14E" stroke-width="1.2"/><path d="M148 136c26 8 54 32 40 44-12 10-34-14-42-36Z" fill="url(#gW)" stroke="#C6A14E" stroke-width="1.2"/></g>
 <g class="mletter"><text x="130" y="170" text-anchor="middle" font-family="CG,Georgia,serif" font-weight="600" font-size="92" fill="url(#gM)" stroke="#6C2F78" stroke-width="1.6">M</text></g>
 <g class="tiara" transform="translate(0 14)"><path d="M108 84l6 -18 10 12 6 -16 6 16 10 -12 6 18Z" fill="#C6A14E"/><circle cx="130" cy="64" r="3.4" fill="#fff"/><circle cx="114" cy="68" r="2.2" fill="#E3B7C6"/><circle cx="146" cy="68" r="2.2" fill="#E3B7C6"/></g>
 ${sparks}
 </svg>`;
  };

  /* ---------- falling petals ---------- */
  const P = document.getElementById('petals');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!RM) {
    for (let i = 0; i < 14; i++) {
      const p = document.createElement('i');
      p.className = 'petal';
      p.style.left = Math.random() * 100 + '%';
      p.style.background = ['#E3B7C6', '#CDA6D6', '#F2D7E2'][i % 3];
      p.style.animationDuration = 9 + Math.random() * 9 + 's';
      p.style.animationDelay = -Math.random() * 16 + 's';
      p.style.setProperty('--dx', (Math.random() - 0.5) * 160 + 'px');
      P.appendChild(p);
    }
  }

  /* ---------- guest list (demo) ----------
   In the live version these come from the planner's back end, one code per invited household.
   A code is claimed by the first phone that uses it. Any other phone is refused. */
  const CODES = {
    'ROSE-24': { fam: 'The Adeyemi family', seats: 3 },
    'LILY-57': { fam: 'Mrs. Okafor', seats: 2 },
    'DAISY-81': { fam: 'The Bello family', seats: 4, claimedBy: 'another-phone' },
  };
  const store = {
    get(k, d) {
      try {
        return JSON.parse(localStorage.getItem('fp_' + k)) ?? d;
      } catch (e) {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem('fp_' + k, JSON.stringify(v));
      } catch (e) {}
    },
  };
  let device = store.get('device', null);
  if (!device) {
    device = 'phone-' + Math.random().toString(36).slice(2, 8);
    store.set('device', device);
  }
  const claims = () => store.get('claims', {});
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  let state = {
    step: store.get('pass', null) ? 'pass' : 'welcome',
    code: '',
    err: '',
    adults: 1,
    kids: 1,
  };
  const $ = (s) => document.querySelector(s);
  const stepper = (n) =>
    `<div class="stepper" aria-label="Step ${n} of 3">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>`;

  const screens = {
    welcome: () => {
      const welcome = $('#welcome').cloneNode(true);
      welcome.content.querySelector('.welcome-crest').innerHTML = crest(250);
      return welcome.innerHTML;
    },
    code: () => `<section class="step">
  ${stepper(1)}
  <h2 class="code-heading">Your fairy code</h2>
  <p class="step-hint">It is on the message we sent you. Each code opens one pass, once.</p>
  <form class="card" id="fcode" autocomplete="off">
   <label for="cin">Fairy code</label>
   <input id="cin" class="code" maxlength="9" placeholder="ROSE-24" value="${esc(state.code)}" autocapitalize="characters" required>
   <p class="msg ${state.err ? 'bad' : ''}" role="alert">${esc(state.err)}</p>
   <button class="btn" type="submit">Continue</button>
  </form>
  ${demo()}
 </section>`,
    rsvp: () => {
      const c = CODES[state.code];
      return `<section class="step">
  ${stepper(2)}
  <p class="eyebrow welcome-guest">Welcome</p>
  <h2 class="guest-family">${esc(c.fam)}</h2>
  <p class="step-hint">Your pass has room for <b class="seat-count">${c.seats}</b>. Who is coming?</p>
  <form class="card" id="frsvp" autocomplete="off">
   <label for="nm">Name on the pass</label><input id="nm" required maxlength="40" placeholder="Your full name">
   <label>Grown-ups</label><div class="count"><span>Adults</span><span class="counter-controls"><button type="button" data-cnt="adults:-1" aria-label="One fewer adult">−</button><b>${state.adults}</b><button type="button" data-cnt="adults:1" aria-label="One more adult">+</button></span></div>
   <label>Little fairies</label><div class="count"><span>Children</span><span class="counter-controls"><button type="button" data-cnt="kids:-1" aria-label="One fewer child">−</button><b>${state.kids}</b><button type="button" data-cnt="kids:1" aria-label="One more child">+</button></span></div>
   <label for="al">Any food allergies? (optional)</label><input id="al" maxlength="60" placeholder="e.g. nuts">
   <p class="msg ${state.err ? 'bad' : ''}" role="alert">${esc(state.err)}</p>
   <button class="btn" type="submit">Make my pass</button>
  </form></section>`;
    },
    pass: () => {
      const p = store.get('pass', null);
      if (!p) return screens.welcome();
      return `<section class="step">
  ${stepper(3)}
  <div class="pass" aria-label="Your fairy pass">
   <div class="wm" aria-hidden="true">${Array(18)
     .fill(esc(p.name.toUpperCase()))
     .map((n) => `<span>${n}</span>`)
     .join('')}</div>
   <div class="shimmer" aria-hidden="true"></div>
   <div class="pass-content">
    <div class="pass-crest">${crest(150)}</div>
    <p class="eyebrow">Fairy pass · ${esc(p.code)}</p>
    <h2 class="guest-name">${esc(p.name)}</h2>
    <p class="guest-count">${p.adults} adult${p.adults > 1 ? 's' : ''} · ${p.kids} child${p.kids === 1 ? '' : 'ren'}</p>
    <div class="card live-card">
     <p class="live-label"><span class="dot"></span>Live door code · changes every 30 seconds</p>
     <p class="live" id="live">------</p>
     <div class="bar"><i class="live-fill" id="lbar"></i></div>
     <p class="live-note">Show this screen at the gate. A photo of it will not work.</p>
    </div>
    <p class="pass-date">Monday 28 December 2026</p>
    <p class="pass-host">Hosted by D’Posh Events</p>
   </div>
  </div>
  <button class="btn soft" type="button" data-go="wish">Send Chimalobim a birthday wish</button>
  ${demo()}
 </section>`;
    },
    wish: () => `<section class="step centered">
  <div class="wish-crest">${crest(160)}</div>
  <h2 class="wish-heading">A wish for Chimalobim</h2>
  <form class="card wish-form" id="fwish"><label for="ws">Your wish</label><input id="ws" maxlength="120" required placeholder="Happy birthday, little fairy!">
  <button class="btn" type="submit">Send with fairy dust</button><p class="msg" role="status" id="wok"></p></form>
  <button class="btn soft" type="button" data-go="pass">Back to my pass</button>
 </section>`,
  };
  function demo() {
    return $('#preview-controls').innerHTML;
  }

  /* ---------- live door code: changes every 30 s, derived from the pass code and the time ---------- */
  let timer = null;
  function liveTick() {
    const p = store.get('pass', null),
      el = $('#live');
    if (!p || !el) return;
    const slot = Math.floor(Date.now() / 30000);
    let h = 0;
    const s = p.code + '|' + slot;
    for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    el.textContent = String(h % 1000000)
      .padStart(6, '0')
      .replace(/(\d{3})(\d{3})/, '$1 $2');
    $('#lbar').style.width = 100 - (Date.now() % 30000) / 300 + '%';
  }

  function render() {
    $('#app').innerHTML = screens[state.step]();
    document
      .querySelectorAll('[data-order]')
      .forEach((el) => el.style.setProperty('--order', el.dataset.order));
    clearInterval(timer);
    if (state.step === 'pass') {
      liveTick();
      timer = setInterval(liveTick, 1000);
    }
    scrollTo(0, 0);
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.go) {
      state.err = '';
      state.step = b.dataset.go;
      render();
    }
    if (b.dataset.cnt) {
      const [k, d] = b.dataset.cnt.split(':');
      const seats = CODES[state.code].seats;
      const v = Math.max(k === 'adults' ? 1 : 0, state[k] + +d);
      if (v + (k === 'adults' ? state.kids : state.adults) <= seats) state[k] = v;
      else state.err = 'Your pass has room for ' + seats + '.';
      render();
    }
    if (b.dataset.demo === 'phone') {
      device = 'phone-' + Math.random().toString(36).slice(2, 8);
      store.set('device', device);
      store.set('pass', null);
      state = { step: 'code', code: '', err: '', adults: 1, kids: 1 };
      render();
    }
    if (b.dataset.demo === 'reset') {
      try {
        Object.keys(localStorage)
          .filter((k) => k.startsWith('fp_'))
          .forEach((k) => localStorage.removeItem(k));
      } catch (e) {}
      device = 'phone-' + Math.random().toString(36).slice(2, 8);
      store.set('device', device);
      state = { step: 'welcome', code: '', err: '', adults: 1, kids: 1 };
      render();
    }
  });
  document.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    if (f.id === 'fcode') {
      const c = $('#cin').value.trim().toUpperCase();
      state.code = c;
      const rec = CODES[c];
      const cl = claims();
      if (!rec) {
        state.err = 'We cannot find that code. Check the message from the host.';
        return render();
      }
      const owner = rec.claimedBy || cl[c];
      if (owner && owner !== device) {
        state.err =
          'This pass is already in use on another phone. Each guest has their own code. Ask the host for yours.';
        return render();
      }
      state.err = '';
      state.adults = 1;
      state.kids = Math.min(1, rec.seats - 1);
      state.step = 'rsvp';
      render();
    }
    if (f.id === 'frsvp') {
      const nm = $('#nm').value.trim();
      if (nm.length < 2) {
        state.err = 'Please add the name for the pass.';
        return render();
      }
      const cl = claims();
      cl[state.code] = device;
      store.set('claims', cl);
      store.set('pass', {
        code: state.code,
        name: nm,
        adults: state.adults,
        kids: state.kids,
        al: $('#al').value.trim(),
      });
      state.err = '';
      state.step = 'pass';
      render();
    }
    if (f.id === 'fwish') {
      $('#wok').textContent = 'Your wish is on its way to Chimalobim.';
      f.reset();
    }
  });
  /* privacy: hide the pass when the page is not in view */
  document.addEventListener('visibilitychange', () =>
    document.body.classList.toggle('away', document.hidden),
  );
  addEventListener('blur', () => document.body.classList.add('away'));
  addEventListener('focus', () => document.body.classList.remove('away'));
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && ['s', 'p', 'c'].includes(e.key.toLowerCase()))
      e.preventDefault();
  });
  render();
})();
