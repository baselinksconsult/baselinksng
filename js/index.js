{
  const $ = (s) => document.querySelector(s);
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const store = {
    get(k, d) {
      try {
        return JSON.parse(localStorage.getItem('blp_' + k)) ?? d;
      } catch (e) {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem('blp_' + k, JSON.stringify(v));
      } catch (e) {}
    },
  };
  let dev = 'd',
    door = 'site',
    page = 'home',
    tab = 0,
    form = { step: 0, a: {} };

  /* ---------- shared data ---------- */
  const WORK = [
    {
      c: 'Psaltry International',
      w: 'Branding, print and website',
      t: 'Product launch · UK branding · foundation',
    },
    { c: 'Emmanuel Bakery', w: 'Branding and identity', t: 'Rebrand' },
    { c: 'Jolly Security Limited', w: 'Branding and identity', t: 'Identity' },
    { c: 'Ruvieh Travel and Consults', w: 'Branding and website', t: 'Identity + web' },
  ];
  const FIXES = [
    [
      'Google rating claim',
      'Live site says 5 stars from 33. Google shows 4.7 from 32. Show the real number.',
      'Tech',
    ],
    ['Phone link', 'Shows 0707 000 0867, but tapping it calls 0701 161 7988. One number.', 'Tech'],
    [
      'Journal post date',
      '"Digital skills in 2027" links to a 2025 page. Pulled from public; replace with the Own It article.',
      'Content',
    ],
    ['Client logo spelling', '"Lynxglow" on the logo row. The client is Lyxglow.', 'Design'],
    [
      'No socials, podcast, YouTube',
      'Footer links missing. Add Instagram, Facebook, TikTok, Pinterest, podcast, YouTube.',
      'Tech',
    ],
    [
      'BaseDirect on the work wall',
      'Hold until the trademark is filed: register before release, as we did for Emmanuel\u2019s Bakery. Then add The Pass.',
      'You',
    ],
    [
      'House of Wara, Kerith Studio, Basio Studio, Profiler',
      'No finished files here yet. Send the logos and best pieces; they join the wall with no founder name.',
      'Design',
    ],
    [
      'Review link everywhere',
      'Add the Google review link to emails, invoices, cards, proposals and the site.',
      'Relationship Manager',
    ],
  ];
  const REVIEW = 'https://g.page/r/CcS9bHxPZTPUEAE/review';
  const REVS = [
    ['A very reliable branding company. You should patronize their services', 'Victoria W.'],
    ['Great guys to work with! Nothing short of quality and timely delivery.', 'Joseph J.'],
    [
      'Beautiful organization to work with. Diligent and well detailed. Highly professional.',
      'Larjib Nigeria',
    ],
    [
      'Baselink is a professional service provider with an excellent skill in logo design, corporate branding, etc. I highly recommend them.',
      'Abiade A.',
    ],
    ["The synonym for 'Baselinks'...? That would be 'Excellence'!", 'Olaniyi O.'],
    [
      'Great place, fantastic delivery and very professional team of workers',
      'Oluremi O. · Local Guide',
    ],
    [
      'Very professional and highly recommended for all your branding and products promotions.',
      'Victoria A.',
    ],
    [
      'Baselinks Business Consults are good in what they do and their customer service was outstanding.',
      'Ucheawaji A.',
    ],
    ['Professionalism at its peak... breath taking', 'Sola A.'],
    ['They were professional and prompt in their service delivery', 'Rita L.'],
  ];
  let gate = null,
    got = null;
  const FREE = [
    [
      'The rate card',
      'Every service and its starting price, VAT shown. Know your number before you call.',
      'free/rate-card-2026.pdf',
    ],
    [
      'Own It: seven things',
      'The checklist every business should pass before it spends on branding. Score yourself in two minutes.',
      'free/own-it-checklist.pdf',
    ],
  ];
  const freeBlock = () =>
    `<section class="pad downloads"><p class="lab text-gold">FREE · FOR YOUR EMAIL</p><h2 class="downloads-heading">Take these with you.</h2><div class="grid">${FREE.map((x, i) => `<div class="card download-card"><h3 class="download-title">${x[0]}</h3><p class="download-description">${x[1]}</p><button class="btn gold" type="button" data-free="${i}">Get it free</button></div>`).join('')}</div>${gate !== null ? `<form id="gate" class="card download-form"><p class="lab">${esc(FREE[gate][0])}</p>${got === gate ? `<p class="text-compact">Thank you. Your copy is ready, and a copy is on its way to your inbox.</p><a class="btn" href="${FREE[gate][2]}" target="_blank" rel="noopener" download>Open your copy</a>` : `<div class="grid"><label>Your name<input class="form-field" id="gn" required autocomplete="name"></label><label>Email<input class="form-field" id="ge" type="email" required autocomplete="email"></label><label>Where are you?<select class="form-field" id="gw"><option>Starting a business</option><option>Growing a business</option><option>Rebuilding a brand</option><option>Running events</option><option>Corporate or institution</option></select></label></div><button class="btn mt-12" type="submit">Send it to me</button>`}</form>` : ''}</section>`;
  const SHOW = ['Motion graphic', 'Advert', 'Campaign', 'Business card', 'NFC card', 'Packaging'];
  const BOOKS = [
    { n: 'The Cost of Inaction', k: 'Founder book', s: 'Live' },
    { n: 'The Friction Advantage', k: 'Founder book', s: 'Live' },
    { n: 'The Brand Obstacle Course', k: 'Course book', s: 'In development' },
    {
      n: 'The Branding Handbook',
      k: 'Handbook · one final edition',
      s: 'Live',
      arch: '4 older copies moved to Archive',
    },
    { n: 'Folio Series · Book One', k: 'Portfolio book', s: 'Print-ready' },
    { n: 'Business Value Chain Manager Handbook', k: 'Team handbook', s: 'Internal' },
    { n: 'VARS Masterclass', k: 'Client relations training', s: 'Internal' },
    { n: 'Academy Handbooks: Junior, Senior, AI Video', k: 'Training', s: 'Internal' },
    { n: 'Baselinks Brand Book v1', k: 'Brand rules', s: 'Internal' },
    {
      n: 'The Client Journey Handbook',
      k: 'For sale · 4 licences from ₦45,000 incl. VAT',
      s: 'Live',
    },
  ];
  const PACKS = [
    {
      n: 'Discovery Session',
      p: 'from ₦100,000 + 7.5% VAT',
      d: 'One structured session. We tell you exactly where to start, no guessing on either side.',
    },
    {
      n: 'Brand Identity',
      p: 'from ₦450,000 + 7.5% VAT',
      d: 'Logo, visual identity and messaging, growing to a full brand manual as you grow.',
    },
    {
      n: 'Quick Services',
      p: 'from ₦10,000 + 7.5% VAT',
      d: 'Walk in for a logo concept, cards, flyers, headshots or a print run. No consultation needed.',
    },
  ];
  const AV = [
    { n: 'The Scaling Manufacturer', t: 'Premium' },
    { n: 'The Returning Founder', t: 'Premium' },
    { n: 'The Global Event Brand', t: 'Premium' },
    { n: 'The Locked-Out Business', t: 'Standard' },
    { n: 'The Fashion Label', t: 'Standard' },
  ];

  /* upcoming holidays, from today */
  const HOL = [
    ['New Year', 0, 1],
    ["Valentine's Day", 1, 14],
    ["Father's Day", 5, 21],
    ['Independence Day', 9, 1],
    ['Black Friday', 10, 27],
    ['Christmas', 11, 25],
  ];
  function nextHols() {
    const now = new Date(),
      y = now.getFullYear();
    return HOL.map(([n, m, d]) => {
      let t = new Date(y, m, d);
      if (t < now) t = new Date(y + 1, m, d);
      return { n, t, days: Math.ceil((t - now) / 864e5) };
    })
      .sort((a, b) => a.days - b.days)
      .slice(0, 4);
  }
  const tz = (off) => {
    const d = new Date(Date.now() + off * 36e5);
    return (
      String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0')
    );
  };
  const fmt = (n) => '₦' + n.toLocaleString('en-NG');

  /* ---------- public site ---------- */
  function publicPage(name, populate) {
    const page = $('#page-' + name).cloneNode(true);
    populate?.(page.content);
    const footer = name === 'home' ? '' : $('#site-footer').innerHTML;
    return $('#site-header').innerHTML + page.innerHTML + footer;
  }

  const WORKS = [
    ['psaltry', 'Psaltry International', 'Packaging · cassava and sorbitol'],
    ['alero', 'Alero Foods', 'Brand identity · fleet'],
    ['purijoy', 'Purijoy', 'Logo design'],
    ['dd', 'D&D', 'Brand identity · stationery'],
    ['evolution', 'Psaltry', 'Logo evolution 2005 → 2022'],
    ['wayei', 'WAYEI', 'Logo · education institute'],
    ['bodyvigor', 'Body Vigor', 'Business card'],
    ['tee', 'Tee Digital', 'Business card'],
    ['heritage', 'Heritage', 'Product flyers'],
    ['foundation', 'Psaltry Foundation', 'Brand applications'],
    ['toriah', 'Toriah Cocktail', 'Logo sketch'],
    ['patricia', 'Patricia & James', 'Swing tag'],
    ['dcards', 'D\u2019Posh Events', 'Business card and tap card'],
    ['dposh_site', 'D\u2019Posh Events', 'Website · season film · rate card'],
    ['fairy_crest', 'The Fairy Post', 'Monogram · animated guest pass'],
  ];
  const workTiles = (items) =>
    items
      .map(
        ([i, c, w]) =>
          `<div class="tile"><img src="img/${i}.jpg" alt="${c}: ${w}"><b>${c}<br><small class="sample">${w}</small></b></div>`,
      )
      .join('');

  const SITE = {
    iamsam: () => {
      const card = CARDS[1],
        m = store.get('mode_' + card.id, card.def),
        M = MODES.find((x) => x.k === m) || MODES[0];
      const H = (t) => `<h2 class="sam-heading">${t}</h2>`;
      return `<div class="sam-site">
<header class="sam-header"><span class="sam-logo">IAM<span class="sam-accent">SAM</span></span><nav class="sam-nav"><a class="text-white" href="#sk">Sketches</a><a class="text-white" href="#road">Travels</a><a class="text-white" href="#tap">My card</a><a class="btn sam-contact" href="https://wa.me/2347085379979">Work with me</a></nav></header>
<section class="sam-hero"><p class="sam-label">YOMI BALOGUN S. · BRAND CONSULTANT &amp; CREATIVE DIRECTOR</p>
${H('YOUR BUSINESS HAS<br>OUTGROWN YOUR BRAND.')}<p class="sam-tagline">WE FIX THAT.</p>
<p class="sam-intro">I help B2B and SME brands turn attention into revenue. Designing since 2009. Brands across 8+ countries.</p>
<div class="actions"><a class="btn sam-primary" href="https://wa.me/2347085379979">Start a conversation</a><a class="btn ghost sam-outline" href="#sk">See the sketches</a></div></section>
<div class="sam-divider"></div>
<section class="sam-section" id="sk"><p class="sam-label">SKETCH FIRST. ALWAYS.</p>${H('EVERY BRAND STARTS<br>ON PAPER.')}
<p class="sam-copy">In a world where anyone can generate a logo in seconds, the pencil is the proof. These are real first thoughts, drawn by hand before a single pixel.</p>
<div class="sketches">${[
        ['toriah', 'Toriah Cocktail'],
        ['surveil', 'Surveillance Security System'],
        ['wysketch', 'Women & Youth Education'],
        ['hez', 'Hez Outfit'],
      ]
        .map(
          ([i, n]) =>
            `<figure class="sketch"><img class="sketch-image" src="img/${i}.jpg" alt="Pencil sketch: ${n}"><figcaption class="sketch-title">${n}</figcaption></figure>`,
        )
        .join('')}</div></section>
<section class="sam-showcase"><p class="sam-label">FROM SKETCH TO SHELF</p>${H('THEN IT GOES OUT<br>INTO THE WORLD.')}
<div class="showcase-grid">${[
        ['evolution', 'Psaltry · logo evolution 2005 → 2022'],
        ['psaltry', 'Psaltry · cassava and sorbitol launch'],
        ['foundation', 'Psaltry Foundation'],
        ['alero', 'Alero Foods · fleet'],
      ]
        .map(
          ([i, n]) =>
            `<figure class="m-0"><img class="showcase-image" src="img/${i}.jpg" alt="${n}"><figcaption class="showcase-title">${n}</figcaption></figure>`,
        )
        .join('')}</div>
<p class="sam-credit">As Brand Creative Director for Psaltry International: the leadership retreat, the sorbitol plant launch, the UK branding and the foundation.</p></section>
<section class="sam-section" id="road"><p class="sam-label">THE ROAD IS THE RÉSUMÉ</p>${H('WHERE THE WORK<br>HAS TAKEN ME.')}
<div class="mt-24">${[
        ['IBADAN', 'Grew up in Odo Ona Apata. Taught maths and English.'],
        ['ILE-IFE', 'Electrical/Electronics Engineering, Ife Polytechnic.'],
        ['LAGOS · 2012', 'Student President, Professional Pilot Ground School, Stay Up Aviation.'],
        ['ACCRA · 2012–2016', 'Graphics and web design, IPMC. User-centred design at CEIBS.'],
        ['KIGALI', 'Conference and exhibition, as Brand Creative Director.'],
        ['NAIROBI', 'Strathmore Business School, international marketing immersion.'],
        ['DUBAI · NETHERLANDS', 'Brand work, on the ground.'],
        ['LAGOS · NOW', 'Baselinks. Lagos Business School. B.O.S.S. pioneer cohort.'],
      ]
        .map(
          ([c, t]) =>
            `<div class="travel-row"><span class="travel-place">${c}</span><span class="travel-description">${t}</span></div>`,
        )
        .join('')}</div>
<p class="travel-note">Trip films drop in here as they are edited. Every clip is evidence.</p></section>
<section class="sam-stats">${[
        ['15+', 'years designing'],
        ['8+', 'countries'],
        ['60+', 'projects'],
        ['1', 'Edge Award: Outstanding Creative Visual Story Teller'],
      ]
        .map(
          ([a, b]) =>
            `<div class="sam-stat"><div class="sam-value">${a}</div><div class="text-sm">${b}</div></div>`,
        )
        .join('')}</section>
<section class="sam-tap" id="tap"><div><p class="sam-label">JUST TAPPED MY CARD?</p>${H('HERE IS WHAT<br>I WANT YOU TO SEE.')}<p class="sam-tap-intro">My card shows different things on different days. Right now it is set to: <b class="text-white">${M.n}</b>.</p><p class="sample sam-preview-label">Live preview of IS · 001. Change it from the CEO hub, My card.</p></div>
<div class="sam-phone"><div class="phone-intro"><div class="sam-phone-logo">IAM<span class="sam-accent">SAM</span></div><h3 class="sam-phone-heading">${M.title(card)}</h3></div><div class="phone-body">${M.body(card)}</div></div></section>
<footer class="sam-footer"><span>sambalogun.com · test home of the Tap + Hub card</span><span>${[
        ['Instagram', 'https://www.instagram.com/iamsambalogun'],
        ['Behance', 'https://www.behance.net/balogunsamson'],
        ['Telegram', 'https://t.me/iamsambalogun'],
        ['WhatsApp', 'https://wa.me/2347085379979'],
      ]
        .map(([n, u]) => `<a class="sam-link" href="${u}">${n}</a>`)
        .join('')}</span></footer></div>`;
    },
    bd: () => {
      const h = (t) => `<h2 class="direct-heading">${t}</h2>`;
      const pass = (name, tag) =>
        `<div class="direct-pass"><div class="pass-header"><span>BASEDIRECT PASS</span><span class="direct-accent">${tag}</span></div><div class="pass-name">${name}</div><div class="pass-host">Hosted by D’Posh Events</div><div class="pass-divider"></div><div class="pass-details"><div><div class="pass-label">TABLE</div><div class="pass-table">07</div></div><div class="pass-code"></div></div></div>`;
      return `<div class="direct-site">
<header class="preview-header"><span class="direct-logo">base<span class="direct-accent">direct</span></span><a class="btn direct-book" href="https://wa.me/2347070000867">Book a demo</a></header>
<section class="direct-hero"><div><p class="direct-label">EVENT ACCESS · GUEST EXPERIENCE</p>${h('Every guest expected.<br>Every entry accounted for.')}<p class="direct-intro">For planners: control at the door. For celebrants: the feeling of being honoured.</p><div class="actions"><a class="btn direct-primary" href="https://wa.me/2347070000867">Book a demo</a><a class="btn ghost direct-outline" href="#how">How it works</a></div></div>
<div class="pass-stack">${pass('Mrs. Adeleye', 'VIP')}<div class="pass-overlap">${pass('Tolu Bakare', 'CHECKED IN')}</div></div></section>
<section class="direct-how" id="how">${h('One link. Invite to thank-you.')}<div class="direct-steps">${[
        ['01', 'Invite', 'A branded link with the celebrant’s monogram in motion.'],
        ['02', 'RSVP', 'Guests confirm and get their own pass.'],
        ['03', 'The door', 'Scan or tap. The planner sees every arrival live.'],
        ['04', 'Guest book', 'Wishes, photos and voice notes for the celebrant.'],
        ['05', 'Thank-you', 'A personal thank-you goes to every guest after.'],
      ]
        .map(
          ([n, a, b]) =>
            `<div class="direct-step"><div class="step-number">${n}</div><h3 class="step-title">${a}</h3><p class="step-copy">${b}</p></div>`,
        )
        .join('')}</div></section>
<section class="direct-planners"><div><p class="direct-label">FOR PLANNERS</p>${h('Your name on every pass.')}<p class="direct-muted">Sold through you, never around you. You earn through the trade price. Guest data stays with your event.</p></div>
<div class="stack">${['Design and set-up sold through the planner, never direct to their client.', 'Guest data stays with the event. No marketing to guests or celebrants.', 'The planner’s name on every pass.', 'Planners earn through the trade price, so nobody goes around them.'].map((t, i) => `<div class="planner-row"><span class="planner-number">${i + 1}</span><span>${t}</span></div>`).join('')}</div></section>
<section class="direct-scale">${h('From 50 guests to 500.')}<p class="direct-summary">Intimate is exclusive, not small. Weddings, birthdays, retreats, seminars and brand activations. First live run: a fairy-tale fifth birthday in Lagos, hosted by D’Posh Events.</p></section>
<section class="direct-cta">${h('Your next event, handled at the door.')}<a class="btn direct-demo" href="https://wa.me/2347070000867">Book a demo</a></section>
<footer class="direct-footer"><span>basedirectng.com · @basedirectng</span><span>A Baselinks Holding company</span></footer></div>`;
    },

    siteb: () => `<div class="campaign">
<header class="preview-header"><img class="campaign-logo" src="mark-white.png" alt="Baselinks"><button class="btn gold btn-small" type="button" data-go="start">Start here</button></header>
<section class="campaign-hero"><p class="lab text-gold">1977 · A FAREWELL</p>
<h1 class="campaign-heading"><span class="strike">Let\u2019s do it.</span><br><span class="dimmed">Just do it.</span><br><span class="text-gold">Own it.</span></h1></section>
<div class="campaign-marquee"><div class="mq">${Array(2)
      .fill([
        '“I know more about my business now.”',
        '“I’m more confident.”',
        '“I’m excited to share my brand.”',
        '“We never knew it would be this thorough and deep.”',
      ])
      .flat()
      .map((t) => `<span class="marquee-phrase">${t}</span>`)
      .join('')}</div></div>
<section class="poster-demo"><p class="lab text-gold">TRY IT</p><h2 class="poster-heading">Type your brand. Watch it own it.</h2>
<label class="sr-only" for="bname">Your brand name</label><input class="poster-input" id="bname" placeholder="Your brand name" maxlength="24">
<div class="brand-poster" id="bposter"><span class="lab text-gold">BASELINKS · FOR</span><div><div class="poster-name" id="bn">Your Brand</div><div class="poster-slogan">Own it.</div></div><span class="tread poster-tread"></span></div></section>
<section class="campaign-work"><h2 class="campaign-title">Proof, not promises.</h2>
<div class="portfolio-columns">${WORKS.map(([i, c, w]) => `<figure class="portfolio-print"><img class="portfolio-image" src="img/${i}.jpg" alt="${c}: ${w}"><figcaption class="portfolio-caption">${c} · ${w}</figcaption></figure>`).join('')}</div></section>
<section class="campaign-cta"><h2 class="campaign-prompt">Your turn.</h2><p class="campaign-subtitle">Two minutes. One recommendation. No price list.</p><button class="btn campaign-button" type="button" data-go="start">Start here</button></section>
</div>`,

    home: () =>
      publicPage('home', (view) => {
        view.querySelector('.glide-track').innerHTML = [...WORKS, ...WORKS]
          .map(
            ([i, c, w]) =>
              `<figure><img src="img/${i}.jpg" alt="${esc(c)}: ${esc(w)}" loading="lazy"><figcaption><b>${esc(c)}</b><small>${esc(w)}</small></figcaption></figure>`,
          )
          .join('');
        view.querySelector('.revs-track').innerHTML = [...REVS, ...REVS]
          .map(
            ([q, w]) =>
              `<blockquote><p class="st">★★★★★</p><p>“${esc(q)}”</p><small>${esc(w)} · Google</small></blockquote>`,
          )
          .join('');
        view.querySelector('[data-review]').href = REVIEW;
        view.querySelector('.wall').innerHTML = workTiles(WORKS.slice(0, 8));
        view.querySelector('.downloads-wrap').innerHTML = freeBlock();
      }),
    work: () =>
      publicPage('work', (view) => {
        view.querySelector('.wall').innerHTML = workTiles(WORKS);
      }),
    library: () =>
      publicPage('library', (view) => {
        view.querySelector('.card').innerHTML = BOOKS.map(
          (b) =>
            `<div class="row"><span><b class="regular">${b.n}</b><br><small class="muted">${b.k}${b.arch ? ' · ' + b.arch : ''}</small></span><span class="pill ${b.s === 'Live' ? 'ok' : b.s === 'Internal' ? '' : 'warn'}">${b.s}</span></div>`,
        ).join('');
        view.querySelector('section').insertAdjacentHTML('beforeend', freeBlock());
      }),
    community: () => publicPage('community'),
    founder: () => publicPage('founder'),
  };

  /* ---------- start form ---------- */
  const Q = [
    {
      k: 'who',
      q: 'Which sounds most like you?',
      o: [
        'I run a product business that is growing',
        'I built something before and I am rebuilding',
        'I sell a premium service on referrals',
        'A past vendor locked me out of my own accounts',
        'I run a fashion or lifestyle label',
      ],
    },
    {
      k: 'pain',
      q: 'Which line sounds like you?',
      o: [
        'I am not sure what my business actually needs',
        'I do not have a real brand identity yet',
        'My look needs refreshing, not reinventing',
        'I have no website, or mine is not working',
        'My social media is quiet or inconsistent',
        'I was hacked, or my accounts are scattered',
        'I just need something small: a logo, flyer or print',
      ],
    },
    {
      k: 'where',
      q: 'Where are most of your clients?',
      o: ['Nigeria', 'USA', 'UK', 'Dubai', 'Everywhere'],
    },
    {
      k: 'when',
      q: 'When do you want this sorted?',
      o: ['This month', 'In 1–3 months', 'I am just looking'],
    },
  ];
  const MAP = [
    [
      'not sure',
      'Discovery Session',
      '₦100,000',
      'One conversation and we tell you exactly where to start.',
    ],
    [
      'identity',
      'Brand Identity',
      '₦450,000',
      'Logo, look and words that match the business you are becoming.',
    ],
    [
      'refreshing',
      'Visual Refresh',
      '₦250,000',
      'A refreshed look. The strategy underneath stays.',
    ],
    [
      'website',
      'Business Website',
      '₦450,000',
      'A mobile-ready site that represents you properly, UI/UX included.',
    ],
    [
      'social',
      'Growth & Marketing Retainer',
      '₦1,300,000 / month',
      'Social, growth and paid ads run together, every month.',
    ],
    [
      'hacked',
      'Cybersecurity & Recovery',
      '₦250,000',
      'Get every account back under your name, then lock it down.',
    ],
    [
      'small',
      'Quick Services',
      '₦10,000',
      'No consultation. Tell us what you need and we quote on WhatsApp.',
    ],
  ];
  const REC = (a) => {
    const p = a.pain || '';
    const m = MAP.find((x) => p.includes(x[0])) || MAP[0];
    const loc = (a.who || '').includes('locked') && m[1] !== 'Cybersecurity & Recovery';
    return {
      n: m[1],
      why: m[3] + (loc ? ' We also check your accounts are in your name first.' : ''),
      price:
        'From ' +
        m[2] +
        ' + 7.5% VAT for small businesses. Final price confirmed after a short call.',
    };
  };
  const start = () => {
    const s = form.step,
      a = form.a;
    if (s < Q.length) {
      const q = Q[s];
      return `<section class="pad start-form">
<div class="between"><button class="btn ghost btn-small" type="button" data-back>${s ? 'Back' : 'Home'}</button><span class="sample">Step ${s + 1} of ${Q.length + 1}</span></div>
<div class="question-track"><div class="question-fill" data-progress="${(s / (Q.length + 1)) * 100}"></div></div>
<h1 class="question-title">${q.q}</h1>
<div class="stack">${q.o.map((o) => `<button class="chip" type="button" data-ans="${esc(o)}" aria-pressed="${a[q.k] === o}">${o}</button>`).join('')}</div>
${q.k === 'where' && a.where && a.where !== 'Nigeria' ? `<p class="sample">We'll book your calls in your time zone. Lagos is ${tz(1)} now.</p>` : ''}</section>`;
    }
    const r = REC(a);
    return `<section class="pad start-result">
<span class="sample">Step ${Q.length + 1} of ${Q.length + 1}</span>
<p class="lab">WE RECOMMEND</p><h1 class="result-title">${r.n}</h1><p class="result-copy">${r.why}</p><p class="muted-copy">${r.price}</p>
<form class="stack" id="lead">
<label for="ln">Your name</label><input class="lead-input" id="ln" required>
<label for="lw">WhatsApp number</label><input class="lead-input" id="lw" required inputmode="tel">
<button class="btn" type="submit">Send, and Taya will reply within 2 working hours</button></form>
<p class="lead-status" id="leadok" aria-live="polite"></p>
<p class="sample">That's everything. No long forms: a strategist fills in the rest with you on the call.</p></section>`;
  };

  /* ---------- hubs ---------- */
  const HUB = {
    client: [
      [
        'My brand',
        () => `${viewAs !== null ? `<div class="preview-banner"><span>CEO card · you are seeing exactly what ${esc(CL().n)} sees</span><button class="btn btn-compact" type="button" data-back-ceo>Back to CEO view</button></div>` : ''}<p class="lab">${esc(CL().n).toUpperCase()} · ${esc(CL().t)}</p><h2 class="dashboard-heading">Your brand, at a glance.</h2><div class="grid">
<div class="card"><p class="lab">PROGRESS</p><p class="progress-value">${CL().p}%</p><div class="progress-track"><div class="progress-fill" data-progress="${CL().p}"></div></div><p class="sample mt-8">Next: ${esc(CL().next)}</p></div>
<div class="card"><p class="lab">BEFORE AND AFTER</p><div class="comparison"><div class="comparison-before">${esc(CL().b)}</div>${CL().img ? `<img class="comparison-image" src="img/${CL().img}.jpg" alt="After: ${esc(CL().a)}">` : `<div class="comparison-after">${esc(CL().a)}</div>`}</div></div>
<div class="card"><p class="lab">YOUR CARD</p><h3 class="summary-title">Baselinks access card</h3><p class="mb-8">Tap to open this page. Works with any email, no custom email needed.</p><span class="pill ok">Active</span></div><div class="card"><p class="lab">HAPPY WITH US?</p><h3 class="summary-title">One minute on Google helps us more than you know.</h3><a class="btn btn-medium" href="${REVIEW}" target="_blank" rel="noopener">Leave a review</a></div></div>${CL().demo ? `<div class="card mt-16"><p class="lab">LIVE DEMO \u00b7 THE FAIRY POST GUEST PASS</p><p class="preview-note">Try it as a guest. Codes: ROSE-24 or LILY-57. DAISY-81 shows what a shared code looks like.</p><iframe class="guest-preview" src="fairy.html" title="The Fairy Post guest pass, live demo"></iframe></div>` : ''}`,
      ],
      [
        'Payments',
        () => `<h2 class="hub-title">Payments</h2><div class="card">
<div class="row"><span>Deposit · 50%</span><span class="pill ok">Paid</span></div>
<div class="row"><span>Balance · 50% · due 14 days before delivery</span><span class="pill warn">Due in 6 days</span></div>
<div class="row"><span>Protect plan · monthly</span><span class="pill">Next: 1st</span></div></div>
<div class="card mt-12"><p class="lab">HOW TO PAY</p><p class="caption">Naira or dollars to Baselinks Business Consult. Details appear on your invoice. VAT shown on every line.</p></div>`,
      ],
      [
        'Calendar',
        () => `<h2 class="hub-title">Calendar, in your time zone</h2>
<div class="card clock-list">${[
          ['Lagos', 1],
          ['Washington DC', -5],
          ['London', 0],
          ['Dubai', 4],
        ]
          .map(
            ([c, o]) =>
              `<span><b class="clock-time">${tz(o)}</b><br><small class="sample">${c}</small></span>`,
          )
          .join('')}</div>
<div class="card">${[
          ['Thu', 'Website review call', '4pm Lagos · 10am DC'],
          ['Mon', 'Moodboard approval', 'any time'],
          ['Fri', 'Launch film delivered', 'by 6pm Lagos'],
        ]
          .map(
            ([d, t, w]) =>
              `<div class="row"><span><b class="regular">${t}</b><br><small class="sample">${w}</small></span><span class="pill">${d}</span></div>`,
          )
          .join('')}</div>`,
      ],
      [
        'Files',
        () =>
          `<h2 class="hub-title">Everything we made. Yours to keep.</h2><div class="grid">${SHOW.map((s) => `<div class="card between"><span>${s}</span><button class="btn ghost btn-small" type="button">Open</button></div>`).join('')}</div>`,
      ],
    ],
    staff: [
      [
        'Today',
        () => {
          const c = store.get('clock', null);
          return `<p class="lab">BLS-0001 · RELATIONSHIP MANAGER · 5 ACCOUNTS</p><h2 class="dashboard-heading">Good morning.</h2><div class="grid">
<div class="card"><p class="lab">${c ? 'CLOCKED IN SINCE' : 'NOT CLOCKED IN'}</p><p class="clock-date">${c ? esc(new Date(c).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })) : '--:--'}</p><button class="btn ${c ? 'gold' : ''}" type="button" id="clk">${c ? 'Clock out' : 'Clock in'}</button></div>
<div class="card"><p class="lab">THIS QUARTER · TARGET</p><p class="text-compact">${fmt(3400000)} of ${fmt(5000000)} <span class="sample">(min ${fmt(3000000)})</span></p><div class="progress-track"><div class="goal-fill"></div></div><p class="sample mt-8">Minimum met: commission unlocked. Hit the full target for the quarterly bonus.</p></div>
</div><div class="card mt-14"><p class="lab">MY 5 ACCOUNTS · WHAT IS DUE</p>${[
            ['Queen · USA-based', 'Start form filled with her', 'Today', 'warn'],
            ['D’Posh Events', '12 posts scheduled for January', 'Scheduled', 'ok'],
            ['Visions Opticals', 'THEO video delivered', 'Overdue', 'bad'],
            ['Kedor Global', 'Next-layer offer sent', 'Fri', 'warn'],
            ['Higher Study Nigeria', 'Monthly report', 'Delivered on time', 'ok'],
          ]
            .map(
              ([n, d, s, c]) =>
                `<div class="row"><span>${n}<br><small class="sample">${d}</small></span><span class="pill ${c}">${s}</span></div>`,
            )
            .join('')}
<p class="sample mt-10">You are measured on one thing: delivered by the promised date. How you get there is yours. Sketch only when the job needs it.</p></div>`;
        },
      ],
      [
        'This week',
        () =>
          `<p class="lab">WEEK OF 14 DECEMBER · NEXT REVIEW MON 21 DEC</p><h2 class="task-title">Replace every placeholder. December is busy.</h2><p class="task-intro">Each job is done when the file is in the library, approved, and live on the site.</p><div class="card">${JOBS.map(([j, o, d]) => `<div class="row"><span>${j}<br><small class="sample">${o}</small></span><span class="pill warn">${d}</span></div>`).join('')}</div>`,
      ],
      [
        'My hours',
        () =>
          `<h2 class="hub-title">Time record</h2>${logTable()}<p class="sample">Every clock in and out lands here and in the CEO view. Card taps will log the same way.</p>`,
      ],
      [
        'Holidays',
        () => `<h2 class="hub-title">Coming up: prepare now.</h2><div class="grid">${nextHols()
          .map(
            (h) =>
              `<div class="card"><p class="lab">IN ${h.days} DAYS</p><h3 class="holiday-title">${h.n}</h3><p class="holiday-copy">Design, copy and offer for each brand, ready ${Math.min(14, h.days)} days before.</p><span class="pill ${h.days < 15 ? 'bad' : h.days < 40 ? 'warn' : ''}">${h.days < 15 ? 'Late: start today' : h.days < 40 ? 'Start this week' : 'Planned'}</span></div>`,
          )
          .join('')}</div>
<p class="sample mt-8">Moving dates (Easter, Eid, Mother&#39;s Day) are added each year by the CEO.</p>`,
      ],
      [
        'Inbox',
        () => `<p class="lab">DEVICE@BASELINKSNG.COM · BARNABAS · TRIAL TO MONTH 3</p><h2 class="task-title">Everything lands here first.</h2><p class="task-intro">Check it morning, midday and before you clock out. Pass each message to its owner the same day.</p><div class="card">${[
          ['Client · Kedor Global', 'Website change request', 'Barnabas (web)', 'Passed'],
          ['Lead · start form', 'Visual Refresh, SME, Lagos', 'Relationship Manager', 'Passed'],
          ['Vendor · NFC card quote', 'Price for 5, 50, 500', 'Samson', 'Waiting'],
          ['Google · new review', '5 stars, Emmanuel Bakery', 'Relationship Manager', 'To pass'],
          ['Domain renewal notice', 'dposhevents.com', 'Femi', 'To pass'],
        ]
          .map(
            ([f, m, o, st]) =>
              `<div class="row"><span>${f}<br><small class="sample">${m} → ${o}</small></span><span class="pill ${st === 'Passed' ? 'ok' : st === 'Waiting' ? 'warn' : 'bad'}">${st}</span></div>`,
          )
          .join('')}</div>
<p class="sample mt-8">Rule: nothing sits unpassed overnight. Money, complaints and anything legal go to the CEO the same hour.</p>`,
      ],
      [
        'Old work',
        () => `<p class="lab">BEFORE ARCHIVE · OLD DESIGNS</p><h2 class="task-title">Upload it. Then say it again, better.</h2><p class="task-intro">Every old design gets a client, a date and a redo plan in the client's own words. Nothing is deleted.</p>
<div class="card"><label for="old" class="lab upload-label">ADD OLD DESIGNS</label><input class="upload-field" id="old" type="file" accept="image/*" multiple>
<p class="sample upload-note">Prototype: pictures stay on this device only.</p></div>
<div class="grid mt-14" id="oldgrid">${OLD.map((o, i) => `<div class="card"><img class="design-preview" src="${o.src}" alt="Old design: ${esc(o.n)}"><p class="design-name">${esc(o.n)}</p><div class="design-actions">${['Old brand', 'Redo planned', 'Redone'].map((st) => `<button type="button" class="chip design-status" data-old="${i}" data-st="${st}" aria-pressed="${o.s === st}">${st}</button>`).join('')}</div></div>`).join('') || '<p class="sample">No old designs yet.</p>'}</div>`,
      ],
      [
        'Rules',
        () => `<p class="lab">LEVEL 2 TRAINING · WHAT WE NEVER DO</p><h2 class="panel-heading">Some things stay inside.</h2><div class="grid">${[
          [
            'Never say how',
            'Do not name the tools, templates or AI behind the work. The client buys the result.',
          ],
          [
            'Never share another client',
            'No names, prices, files or stories from one client to another without the CEO.',
          ],
          [
            'Never discuss money inside',
            'Staff pay, balances, account numbers and costs stay internal. Payment details only appear on the invoice.',
          ],
          ['Never discount', 'Only the CEO changes a price. Say: let me check with the team.'],
          [
            'Never promise a date you have not confirmed',
            'Check the calendar first. A missed promise costs more than a late answer.',
          ],
          [
            'Never use your own number or email',
            'Clients reach Baselinks, not you. Use the shared lines.',
          ],
          [
            'Never send source files before full payment',
            'Previews carry a watermark until the balance clears.',
          ],
          [
            'Never write passwords in chats or docs',
            'Use the password manager. If you see one written down, tell the CEO.',
          ],
          [
            'Never argue in public',
            'A complaint goes to the complaints email the same hour. Reply calmly, once, then hand over.',
          ],
        ]
          .map(
            ([a, b]) =>
              `<div class="card"><h3 class="text-md">${a}</h3><p class="panel-copy">${b}</p></div>`,
          )
          .join('')}</div>
<p class="sample mt-8">Break one: a warning. Break it twice: the CEO decides.</p>`,
      ],
      [
        'Rewards',
        () =>
          `<h2 class="hub-title">What you earn for staying and delivering.</h2><div class="card">${[
            ['Every quarter', 'Target met: [QUARTERLY BONUS]'],
            ['3 months', 'Confirmed in role'],
            ['6 months', '[6-MONTH REWARD]'],
            ['1 year', '[1-YEAR REWARD] and a step up'],
          ]
            .map(([a, b]) => `<div class="row"><span>${a}</span><span>${b}</span></div>`)
            .join('')}</div>`,
      ],
    ],
    ceo: [
      [
        'Home',
        () => {
          const done = store.get('moves', []);
          return (
            `<p class="lab">WEEK OF 14 DEC \u00b7 REVIEW MON 21 DEC</p><h2 class="weekly-heading">Three moves this week.</h2><p class="task-intro">Everything else waits. Tick a move when it is done: your week is tracked too.</p>
<div class="grid">${MOVES.map((m, i) => `<button type="button" class="card move-card" data-move="${i}" aria-pressed="${done.includes(i)}"><p class="lab">${i + 1} \u00b7 ${m[0]}</p><h3 class="summary-title">${m[1]}</h3><small class="sample">${m[2]}</small><p class="move-state">${done.includes(i) ? '\u2713 Done' : 'Tap when done'}</p></button>`).join('')}</div>
<p class="lab mt-22">FOLLOW UP</p><div class="card">` +
            `
<div class="row"><span><b class="regular">Visions Opticals · THEO video paid, not yet delivered</b><br><small class="sample">Premium client. Call them today and set a delivery date.</small></span><span class="pill bad">Urgent</span></div>
<div class="row"><span><b class="regular">Balance overdue 3 days · sample client</b><br><small class="sample">RM reminded twice. Your call next.</small></span><span class="pill bad">Overdue</span></div>
<div class="row"><span><b class="regular">Queen · start form not sent</b><br><small class="sample">USA-based Nigerian client, RM handling.</small></span><span class="pill warn">Today</span></div>
<div class="row"><span><b class="regular">UBA domiciliary account · follow-up</b><br><small class="sample">Email drafted, waiting for you to send.</small></span><span class="pill warn">This week</span></div>
<div class="row"><span><b class="regular">Offer the Client Journey Handbook</b><br><small class="sample">Shows here when a service-business client reaches Hand Over. 2 clients due this week.</small></span><span class="pill">Book</span></div>
<div class="row"><span><b class="regular">Christmas campaign</b><br><small class="sample">${nextHols().find((h) => h.n === 'Christmas').days} days away.</small></span><span class="pill warn">Prepare</span></div></div><p class="sample mt-14">Team logins, hours and pay sit in Team and Time log. Open them when you want them.</p>`
          );
        },
      ],
      [
        'Money',
        () => `<h2 class="hub-title">Goals</h2><div class="grid">${[
          ['This week', [640000, 1000000]],
          ['This month', [2900000, 4000000]],
          ['This quarter', [7100000, 12000000]],
        ]
          .map(
            ([l, [a, b]]) =>
              `<div class="card"><p class="lab">${l.toUpperCase()}</p><p class="text-compact">${fmt(a)} of ${fmt(b)}</p><div class="progress-track"><div class="progress-fill" data-progress="${Math.round((a / b) * 100)}"></div></div></div>`,
          )
          .join('')}</div>
<div class="card mt-12"><p class="lab">WHERE MONEY GOES</p><div class="row"><span>Big projects and USD advances</span><span>UBA (Baselinks)</span></div><div class="row"><span>Under ₦500k, online spend</span><span>Providus (Baselinks)</span></div><div class="row"><span>Every project</span><span>50% deposit first</span></div></div>
<p class="sample mt-8">Targets are sample figures. No balances or account numbers ever show here.</p>`,
      ],
      [
        'Team',
        () => {
          const T = [
            [
              'Relationship Manager',
              '5 accounts min · follow-up after every contact',
              200000,
              'Commission on received money',
            ],
            [
              'Femi · Tech Lead',
              'Platform build, 5 milestones',
              100000,
              'Rises to ₦200,000 when all 5 milestones pass',
            ],
            [
              'Barnabas · Tech & Design',
              '5 websites, helps interns, runs device@baselinksng.com',
              50000,
              'Review at 3 months',
            ],
            [
              'Daniel · Designer (invited)',
              'Sketches logos and Wara pieces, 5 accounts',
              null,
              'Pay to confirm',
            ],
          ];
          const tot = T.reduce((a, t) => a + (t[2] || 0), 0);
          return `<h2 class="hub-title">Who is doing what.</h2><div class="card">${T.map(([n, a, p, r]) => `<div class="row"><span>${n}<br><small class="sample">${a} · ${r}</small></span><span>${p ? fmt(p) : 'TBC'}</span></div>`).join('')}<div class="row"><span><b class="regular">Monthly pay so far</b></span><b class="brand-value">${fmt(tot)} + Daniel</b></div></div>
<div class="card mt-12"><p class="lab">FEMI'S 5 MILESTONES TO ₦200,000</p>${['Phone fix and start form live', 'Client hub with payment alarm', 'Team hub: clock in, accounts, targets', 'CEO alerts and goals', 'NFC card tokens working'].map((m, i) => `<div class="row"><span>${i + 1}. ${m}</span><span class="pill">Not started</span></div>`).join('')}<p class="sample mt-8">Each one counts only when you have tested it yourself.</p></div>
<p class="sample mt-8">Pay shows only in the CEO view.</p>`;
        },
      ],
      [
        'Grow',
        () => `<h2 class="handover-title">No job ends at handover.</h2><p class="task-intro">Every finished job gets a next-layer offer within 7 days. The RM owns it.</p><div class="card">${[
          ['Emmanuel Bakery', 'Rebrand done', 'Product & Marketing Design Retainer', 'To offer'],
          ['Lyxglow Skincare', 'Logo redone', 'Product & Marketing Design (packaging)', 'To offer'],
          ['Larjib Nigeria', 'Logo revamp', 'Stationery + Business Website', 'To offer'],
          ['D’Posh Events', 'Brand + content', 'Guest Journey, website, NFC cards', 'In progress'],
          ['Kedor Global', 'Signage + website', 'Infrastructure & Support Retainer', 'Offered'],
          ['Soul Pot', 'Brand kit', 'E-commerce for the US market', 'To offer'],
        ]
          .map(
            ([c, d, n, s]) =>
              `<div class="row"><span>${c}<br><small class="sample">${d} → next: ${n}</small></span><span class="pill ${s === 'In progress' ? 'ok' : s === 'Offered' ? 'warn' : ''}">${s}</span></div>`,
          )
          .join('')}</div>
<h2 class="clients-title">Where each client sits</h2><p class="card-copy">Placed by what they have done with us, not by who they are.</p><div class="grid">${[
          ['First job', 'One project done', 'Offer the next layer'],
          ['Returning', 'Two or more projects', 'Offer a retainer'],
          ['Retainer', 'Paying monthly', 'Quarterly review, add a service'],
          ['Partner', 'Across everything', 'Perks, first access, referral rewards'],
        ]
          .map(
            ([a, b, c]) =>
              `<div class="card"><h3 class="text-md">${a}</h3><p class="panel-copy">${b}</p><p class="sample caption">${c}</p></div>`,
          )
          .join('')}</div>
<p class="sample mt-8">Size level (SME, Growth, Corporate) sets the price. Stage sets the next offer.</p>`,
      ],
      [
        'Time log',
        () =>
          `<p class="lab">EVERYONE · CLOCK IN AND OUT</p><h2 class="panel-heading">Who worked, when, for how long.</h2>${logTable()}`,
      ],
      [
        'My card',
        () => {
          const card = CARDS[cardSel],
            m = store.get('mode_' + card.id, card.def),
            M = MODES.find((x) => x.k === m) || MODES[0];
          return `<p class="lab">YOUR TAP + HUB CARDS · ONLY YOU SEE THIS</p><h2 class="task-title">Choose what a tap shows.</h2><p class="task-intro">The card never changes. Where it points does. Switch any time: the next tap follows.</p>
<div class="card-switcher">${CARDS.map((c, i) => `<button type="button" class="chip" data-cardsel="${i}" aria-pressed="${i === cardSel}">${c.name}</button>`).join('')}</div>
<div class="card-editor">
<div class="card"><p class="lab">${card.id} · WHAT PEOPLE SEE</p>${MODES.map((x) => `<button type="button" class="chip mode-choice" data-mode="${x.k}" aria-pressed="${x.k === m}"><b class="regular">${x.n}</b><br><small class="sample">${x.d}</small></button>`).join('')}
<p class="sample mt-12">When you tap your own card on your phone, it always opens this hub.</p></div>
<div class="card-phone ${card.theme}">
<div class="phone-intro"><div class="card-wordmark">${card.logo}</div><p class="card-eyebrow">A TAP SHOWS</p><h3 class="card-heading">${M.title(card)}</h3></div>
<div class="phone-body">${M.body(card)}</div></div></div>
<div class="card mt-16"><p class="lab">TAPS THIS WEEK · SAMPLE</p><div class="row"><span>${card.id}</span><span>23 taps · 9 saved your contact · 4 booked</span></div></div>`;
        },
      ],
      [
        'Fix list',
        () => `<p class="lab">ONLY YOU SEE THIS · EVERY FIX HAS AN OWNER</p><h2 class="panel-heading">What is wrong, and who fixes it.</h2><div class="card">${FIXES.map(
          (f, i) => {
            const d = store.get('fix', []).includes(i);
            return `<div class="row"><span><b class="regular">${f[0]}</b><br><small class="sample">${f[1]}</small></span><span class="status-actions"><span class="pill">${f[2]}</span><button class="chip btn-compact" type="button" data-fix="${i}" aria-pressed="${d}">${d ? 'Done' : 'Mark done'}</button></span></div>`;
          },
        ).join('')}</div>
<p class="lab mt-22">PULLED FROM THE PUBLIC SITE · KEPT HERE</p><div class="card"><div class="row"><span><b class="regular">Digital skills in 2027</b><br><small class="sample">Title says 2027, link says 2025. Hidden until Content rewrites it.</small></span><span class="pill warn">Hidden</span></div><div class="row"><span><b class="regular">In its place: Own it. Seven things every business must own</b><br><small class="sample">Built from the free checklist. Ends with the download and the review link.</small></span><span class="pill ok">Public</span></div></div>`,
      ],
      [
        'Sites',
        () => `<p class="lab">ONLY YOU SEE ALL THREE · THE PUBLIC SEES ONE</p><h2 class="task-title">Three samples. One live.</h2><p class="task-intro">Website A is what the public sees. B and the founder site stay here until you choose.</p><div class="grid">${[
          ['site', 'Website A · Own It', 'Live on the front', 'ok', 'img/hero.jpg'],
          ['siteb', 'Website B · rule-breaker', 'Sample', 'warn', 'img/poster.jpg'],
          ['iamsam', 'sambalogun.com · founder', 'Sample', 'warn', 'img/kitbl.jpg'],
        ]
          .map(
            ([d, n, st, c, im]) =>
              `<div class="card media-card"><img class="site-thumbnail" src="${im}" alt=""><div class="media-content"><span class="pill ${c}">${st}</span><h3 class="media-title">${n}</h3><button class="btn btn-medium" type="button" data-sitego="${d}">Open</button></div></div>`,
          )
          .join('')}</div>
<p class="lab mt-22">BRAND AND CLIENT SITES</p><div class="grid"><div class="card"><span class="pill">Brand</span><h3 class="media-title">BaseDirect</h3><button class="btn ghost btn-medium" type="button" data-sitego="bd">Open</button></div><div class="card"><span class="pill ok">Ready to go live</span><h3 class="media-title">D\u2019Posh Events</h3><a class="btn ghost btn-medium" href="dposh.html" target="_blank" rel="noopener">Open</a></div></div>`,
      ],
      [
        'Community',
        () => {
          const L = store.get('list', []);
          return `<p class="lab">EMAIL LIST · GROWS FROM EVERY FREE DOWNLOAD</p><h2 class="panel-heading"><span class="body-font">${L.length}</span> ${L.length === 1 ? 'person' : 'people'} so far.</h2><div class="card">${L.length ? L.map((r) => `<div class="row"><span>${esc(r.n)}<br><small class="sample">${esc(r.e)} \u00b7 ${esc(r.w)}</small></span><span class="pill">${esc(r.what)}</span></div>`).join('') : '<p class="sample m-0">Nobody yet. Try a free download on the website and come back.</p>'}</div><p class="sample mt-12">Live: every sign-up also goes to MailerLite and gets the welcome email.</p>`;
        },
      ],
      [
        'Access',
        () => {
          const C = codesNow(),
            inv = {};
          Object.entries(C).forEach(([k, v]) => (inv[v] = k));
          return `<p class="lab">ONLY YOU SEE THIS</p><h2 class="task-title">Who can get in.</h2><p class="task-intro">Change any code here. The old one stops working at once.</p><div class="grid">${[
            ['ceo', 'You \u00b7 CEO'],
            ['staff', 'Team \u00b7 Relationship Manager'],
            ['client:0', 'D\u2019Posh Events'],
            ['client:5', 'The Fairy Post \u00b7 Ike family'],
          ]
            .map(
              ([r, n]) =>
                `<form class="card" data-chg data-role="${r}"><p class="lab">${n}</p><p class="access-code">${inv[r] || 'none'}</p><label class="code-label">New code<input class="code-input"></label><button class="btn code-submit" type="submit">Change code</button><p class="msg sample caption" role="alert"></p></form>`,
            )
            .join('')}</div>`;
        },
      ],
      [
        'Logo bank',
        () =>
          `<p class="lab">ONLY YOU SEE THIS · NOTHING WASTED</p><h2 class="task-title">Four marks. Four jobs.</h2><p class="task-intro">BaseDirect Round 3. One is in use, one is planned, two wait for the right product.</p><div class="grid">${[
            [
              'pass',
              'The Pass',
              'In use',
              'BaseDirect. The B is the ticket. Lime signal colour, chosen Dec 2026.',
              'ok',
            ],
            [
              'directd',
              'The Direct D',
              'Planned',
              'Profiler. The corner is a scan frame: "scan for more info" on products.',
              '',
            ],
            [
              'door',
              'The Door',
              'Spare',
              'Suggested: the sign-in icon for every client and staff hub. A solid base, an open door.',
              'warn',
            ],
            [
              'seal',
              'The Seal',
              'Spare',
              'Suggested: Guest Book and the Prestige tier. A hand stamp, wax seal and sticker at the door.',
              'warn',
            ],
          ]
            .map(
              ([f, n, st, d, c]) =>
                `<div class="card media-card"><img class="logo-thumbnail" src="img/logo_${f}.jpg" alt="${n} logo concept"><div class="media-content"><span class="pill ${c}">${st}</span><h3 class="logo-title">${n}</h3><small class="sample">${d}</small></div></div>`,
            )
            .join('')}</div>`,
      ],
      [
        'See as client',
        () =>
          `<p class="lab">YOUR CARD · TWO PAIRS OF EYES</p><h2 class="task-title">See what each client sees.</h2><p class="task-intro">Tap a client to open their hub exactly as they see it. Your Baselinks view stays one tap away.</p><div class="grid">${CLIENTS.map((c, i) => `<button type="button" class="card client-switch" data-viewas="${i}">${c.img ? `<img class="client-thumbnail" src="img/${c.img}.jpg" alt="">` : ''}<span class="pill ${c.t === 'Partner' || c.t === 'Premium' ? 'ok' : ''}">${c.t}</span><h3 class="client-name">${esc(c.n)}</h3><span class="sample">${c.p}% · next: ${esc(c.next)}</span></button>`).join('')}</div>`,
      ],
      [
        'Clients',
        () => `<h2 class="hub-title">Client portals</h2><div class="card mb-16">${[
          ['D’Posh Events', 'D’Posh, Soul Pot, The Blush Bubble', 'Partner'],
          ['Samson Balogun / Yomi Balogun', 'Personal brand, one domain', 'Own'],
          ['Visions Opticals', 'THEO campaign', 'Premium'],
        ]
          .map(
            ([n, b, t]) =>
              `<div class="row"><span>${n}<br><small class="sample">${b} · sees only their own brands</small></span><span class="pill ${t === 'Partner' ? 'ok' : ''}">${t}</span></div>`,
          )
          .join('')}</div>
<h2 class="avatar-heading">Clients by avatar</h2><div class="grid">${AV.map((a) => `<div class="card"><span class="pill ${a.t === 'Premium' ? 'ok' : ''}">${a.t}</span><h3 class="avatar-name">${a.n}</h3></div>`).join('')}</div>`,
      ],
    ],
  };
  const CODE0 = {
    'SET-ON-SERVER': 'ceo',
    'BLS-0001': 'staff',
    'POSH-2026': 'client:0',
    'IKE-FAIRY': 'client:5',
  };
  const codesNow = () => store.get('codes', CODE0);
  let me = null;
  const login = () => {
    const form = $('#page-login').cloneNode(true);
    form.content
      .querySelector('section')
      .insertAdjacentHTML(
        'afterbegin',
        `<svg class="tyre" width="120" height="120" viewBox="0 0 120 120" aria-hidden="true"><g>${Array.from({ length: 28 }, (_, i) => `<rect x="56" y="2" width="8" height="15" rx="2" fill="#C9AB4C" opacity="${0.45 + 0.55 * (i % 2)}" transform="rotate(${(i * 360) / 28} 60 60)"/>`).join('')}<circle cx="60" cy="60" r="40" fill="#00332E" stroke="#C9AB4C" stroke-width="2"/>${[0, 72, 144, 216, 288].map((a) => `<rect x="58" y="24" width="4" height="36" rx="2" fill="#8FB8AE" transform="rotate(${a} 60 60)"/>`).join('')}<circle cx="60" cy="60" r="8" fill="#C9AB4C"/></g></svg>`,
      );
    return form.innerHTML;
  };
  const hub = (r) => {
    const v = HUB[r];
    return `<header class="hub-header"><span class="hub-brand"><img class="hub-mark" src="mark-white.png" alt=""><b class="heading-font">${{ client: 'Client', staff: 'Team', ceo: 'CEO' }[r]} hub</b></span><button class="btn gold btn-compact" type="button" data-out>Sign out</button></header>
${dev === 'app' ? '' : `<nav class="hub-tabs">${v.map((t, i) => `<button class="chip hub-tab" type="button" data-tab="${i}" aria-pressed="${i === tab}">${t[0]}</button>`).join('')}</nav>`}
<main class="pad hub-content">${v[tab][1]()}</main>
${dev === 'app' ? `<nav class="app-tabs">${v.map((t, i) => `<button class="app-tab" type="button" data-tab="${i}" aria-pressed="${i === tab}">${t[0]}</button>`).join('')}</nav>` : ''}`;
  };

  let OLD = [],
    viewAs = null,
    cardSel = 0;
  const SEEDLOG = [
    {
      who: 'Yomi Balogun · CEO',
      day: 'Mon 14 Dec 2026',
      in: '02:16',
      out: '04:02',
      hrs: '1h 46m',
      src: 'Out: lock-screen photo at 04:02. In: first instruction of the session.',
    },
  ];
  const hm = (t) => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const dur = (a, b) => {
    const m = Math.round((b - a) / 6e4);
    return Math.floor(m / 60) + 'h ' + (m % 60) + 'm';
  };
  const logRows = () => [
    ...store.get('log', []).map((r) => ({
      who: r.who,
      day: new Date(r.out).toDateString(),
      in: hm(r.inn),
      out: hm(r.out),
      hrs: dur(r.inn, r.out),
      src: r.src,
    })),
    ...SEEDLOG,
  ];
  const logTable = () =>
    `<div class="card table-scroll"><table class="log-table"><tr class="log-header"><th class="log-label">Who</th><th>Day</th><th>In</th><th>Out</th><th>Hours</th><th>Proof</th></tr>${logRows()
      .map(
        (r) =>
          `<tr class="log-entry"><td class="log-name">${esc(r.who)}</td><td>${esc(r.day)}</td><td>${r.in}</td><td>${r.out}</td><td><b class="brand-value">${r.hrs}</b></td><td class="sample">${esc(r.src)}</td></tr>`,
      )
      .join('')}</table></div>`;
  const JOBS = [
    [
      'Replace every screenshot crop on the Work wall with original files or fresh redesigns',
      'Senior designer',
      'Fri 18 Dec',
    ],
    [
      'Christmas and New Year campaign: 1 poster, 5-slide carousel, 1 reel cover, captions',
      'Daniel + intern',
      'Wed 16 Dec',
    ],
    [
      'December offer set: Brand Identity, Visual Refresh, Quick Services (cards, flyers, gifts)',
      'Project designer',
      'Thu 17 Dec',
    ],
    [
      'Corporate end-of-year pack: branded gifts, greeting cards, 2027 calendars',
      'Senior designer',
      'Fri 18 Dec',
    ],
    [
      'Event season: D\u2019Posh and BaseDirect promo set, passes, signage',
      'Project designer',
      'Fri 18 Dec',
    ],
    [
      'Founder photos for iamsambalogun: original files, no lock-screen overlay',
      'Yomi to send',
      'Tue 15 Dec',
    ],
    [
      'Trip clips: Kigali, Dubai, Accra, Nairobi, cut to 15 seconds each',
      'Basio Studio',
      'Sat 19 Dec',
    ],
    [
      'BaseDirect logo (The Pass) and D\u2019Posh master logo files into the library',
      'Yomi to send',
      'Tue 15 Dec',
    ],
  ];
  const CARDS = [
    {
      id: 'BL · 001',
      name: 'Baselinks card',
      def: 'profile',
      theme: 'baselinks-theme',
      logo: 'Baselinks',
      who: 'Yomi Balogun S.',
      role: 'CEO & Creative Director, Baselinks',
      site: 'baselinksng.com',
      wa: '2347070000867',
      vc: {
        org: 'Baselinks Business Consult',
        title: 'CEO & Creative Director',
        tel: [
          ['WORK', '+2347070000867'],
          ['CELL', '+2347085379979'],
        ],
        email: 'samson@baselinksng.com',
        url: 'https://baselinksng.com',
        adr: '3rd floor, Prime Mall, Orchid Road;Lekki;Lagos;;Nigeria',
      },
    },
    {
      id: 'IS · 001',
      name: 'IAMSAM card',
      def: 'contact',
      theme: 'sam-theme',
      logo: 'IAM<span class="sam-accent">SAM</span>',
      who: 'Yomi Balogun S.',
      role: 'Brand Consultant & Creative Director',
      site: 'sambalogun.com',
      wa: '2347085379979',
      vc: {
        org: 'IAMSAM',
        title: 'Brand Consultant & Creative Director',
        tel: [['CELL', '+2347085379979']],
        email: '',
        url: 'https://sambalogun.com',
        adr: ';Lekki;Lagos;;Nigeria',
      },
    },
  ];
  const vcard = (c) =>
    [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:Balogun;Yomi;Samson;;',
      'FN:Yomi Balogun S.',
      'ORG:' + c.vc.org,
      'TITLE:' + c.vc.title,
      ...c.vc.tel.map(([t, n]) => `TEL;TYPE=${t}:${n}`),
      c.vc.email ? 'EMAIL;TYPE=WORK:' + c.vc.email : '',
      'URL:' + c.vc.url,
      'ADR;TYPE=WORK:;;' + c.vc.adr,
      'NOTE:Saved with one tap from my card.',
      'END:VCARD',
    ]
      .filter(Boolean)
      .join('\r\n');
  const saveBtn = (c) =>
    `<button type="button" class="btn save-contact" data-vcf="${CARDS.indexOf(c)}">Save contact · one tap</button>`;
  let DL = null;
  try {
    window.claude &&
      window.claude.use &&
      window.claude
        .use('downloads')
        .then((d) => {
          DL = d;
        })
        .catch(() => {});
  } catch (e) {}
  const row = (a, b) =>
    `<div class="contact-row"><b class="regular">${a}</b><br><small class="contact-label">${b}</small></div>`;
  const MODES = [
    {
      k: 'contact',
      n: 'Save my contact',
      d: 'Phone saves your details in one tap.',
      title: (c) => c.who,
      body: (c) =>
        `<p class="muted-copy">${c.role}</p>${saveBtn(c)}<p class="contact-note">Name, numbers, email, website and address fill in by themselves. One confirm and it is saved.</p>${row('WhatsApp', 'wa.me/' + c.wa)}`,
    },
    {
      k: 'profile',
      n: 'My profile',
      d: 'Bio, links and socials.',
      title: (c) => c.who,
      body: (c) =>
        `<p class="m-0">${c.role}</p>${saveBtn(c)}${row('Website', c.site)}${row('Instagram · LinkedIn · Behance', 'All links in one place')}`,
    },
    {
      k: 'book',
      n: 'Book a call',
      d: 'Opens your calendar in their time zone.',
      title: (c) => 'Book 30 minutes',
      body: (c) =>
        `<p class="muted-copy">Times shown in the visitor's time zone.</p>${['Tue · 10:00', 'Wed · 14:00', 'Thu · 16:30'].map((t) => row(t, 'Free Brand Call')).join('')}`,
    },
    {
      k: 'work',
      n: 'Show my work',
      d: 'Case studies, best first.',
      title: (c) => 'The work',
      body: (c) =>
        `<div class="card-gallery">${['psaltry', 'alero', 'purijoy', 'dd'].map((i) => `<img class="card-image" src="img/${i}.jpg" alt="">`).join('')}</div>`,
    },
    {
      k: 'event',
      n: 'Event mode',
      d: 'Tonight only: one message and one action.',
      title: (c) => 'Great to meet you',
      body: (c) =>
        `<p class="m-0">Glad we met tonight. Here is the one thing I promised to send.</p>${saveBtn(c)}${row('Free book: The Cost of Inaction', 'Download')}`,
    },
  ];
  const MOVES = [
    ['CEO', 'Approve the Level Two pack and send it to Tech', 'Your sign-off unlocks the week.'],
    [
      'Creative Director',
      'Sign off the Fairy Post pass with Mr Richard',
      'First client live on the access system.',
    ],
    [
      'Strategy',
      'Open the first department emails',
      'tech@, care@, accounts@, noreply@ and D\u2019Posh rsvp@.',
    ],
  ];
  const CLIENTS = [
    {
      n: 'D\u2019Posh Events',
      t: 'Partner',
      p: 60,
      next: 'website review, Thursday',
      b: 'Old logo, no website, invite page on the home page',
      a: 'New identity, two cards, portal',
      img: 'dcards',
    },
    {
      n: 'Psaltry International',
      t: 'Premium',
      p: 100,
      next: 'case study approval',
      b: '2005 logo, scattered packaging',
      a: 'Logo evolution and shelf-ready packs',
      img: 'psaltry',
    },
    {
      n: 'Alero Foods',
      t: 'Standard',
      p: 100,
      next: 'next-layer offer: Product & Marketing Retainer',
      b: 'Plain van, no system',
      a: 'Fleet that sells on every street',
      img: 'alero',
    },
    {
      n: 'Visions Opticals',
      t: 'Premium',
      p: 85,
      next: 'THEO video delivery date',
      b: 'Activation footage unedited',
      a: 'THEO campaign film',
      img: null,
    },
    {
      n: 'Sample client',
      t: 'Standard',
      p: 72,
      next: 'website review, Thursday',
      b: 'Phone photos, no site',
      a: 'Launch film, site live',
      img: null,
    },
    {
      n: 'The Fairy Post \u00b7 Ike family',
      t: 'Premium',
      p: 80,
      next: 'guest list and codes, Fri 18 Dec',
      b: 'Paper invites, anyone could walk in',
      a: 'Animated invite, one pass per guest',
      img: null,
      demo: 1,
    },
  ];
  CLIENTS[0].demo = 1;
  const CL = () => (viewAs !== null ? CLIENTS[viewAs] : me !== null ? CLIENTS[me] : CLIENTS[4]);
  document.addEventListener('input', (e) => {
    if (e.target.id === 'bname') {
      const v = e.target.value.trim();
      $('#bn').textContent = v || 'Your Brand';
    }
  });
  document.addEventListener('change', (e) => {
    if (e.target.id !== 'old') return;
    const fs = [...e.target.files];
    let left = fs.length;
    fs.forEach((f) => {
      const r = new FileReader();
      r.onload = () => {
        OLD.push({ n: f.name.replace(/\.[^.]+$/, ''), src: r.result, s: 'Old brand' });
        if (--left === 0) render();
      };
      r.readAsDataURL(f);
    });
  });
  /* ---------- Taya chat ---------- */
  let chatOpen = false,
    chatLog = [];
  const ANS = {
    menu: 'Here are our packages, each with VAT shown: Discovery Session from ₦100,000, Brand Identity from ₦450,000, and Quick Services from ₦10,000. Want me to find your starting point?',
    audit:
      'The 5C Brand Audit is free and takes about 8 minutes. It scores your brand on Clarity, Consistency, Credibility, Connection and Conversion.',
    book: 'Happy to set up a free 30-minute Brand Call. Which day suits you this week? A strategist will confirm on WhatsApp.',
  };
  const chat = () => `<div class="chat-dock">
${
  chatOpen
    ? `<div class="chat-panel" role="dialog" aria-label="Chat with Taya">
<div class="chat-header"><span>Taya · Baselinks client care</span><button class="chat-close" type="button" data-chat="close" aria-label="Close chat">×</button></div>
<div class="chat-log" aria-live="polite">
<p class="chat-message">Hi, I'm Taya from Baselinks. How can we help today?</p>
${chatLog.map(([w, t]) => `<p class="chat-message${w === 'me' ? ' from-me' : ''}">${esc(t)}</p>`).join('')}</div>
<div class="chat-options">${[
        ['menu', 'Services and prices'],
        ['audit', 'Free brand audit'],
        ['book', 'Speak to a strategist'],
      ]
        .map(
          ([k, l]) => `<button class="chip chat-option" type="button" data-q="${k}">${l}</button>`,
        )
        .join(
          '',
        )}<a class="btn chat-contact" href="https://wa.me/2347070000867">Continue on WhatsApp</a></div></div>`
    : `<button class="btn gold chat-open" type="button" data-chat="open">Chat with Taya</button>`
}</div>`;

  /* ---------- render ---------- */
  const DOORS = [
    ['site', 'Website'],
    ['start', 'Start form'],
    ['login', 'Sign in'],
  ];
  function render() {
    $('#doors').innerHTML = DOORS.map(
      ([d, l]) =>
        `<button type="button" data-door="${d}" aria-pressed="${door === d || (d === 'login' && !!HUB[door])}">${l}</button>`,
    ).join('');
    const el = $('#dev');
    el.className = 'dev' + (dev === 'm' ? ' m' : dev === 'app' ? ' app' : '');
    let h = '';
    if (door === 'site') h = SITE[page]() + chat();
    else if (door === 'siteb') h = SITE.siteb() + chat();
    else if (door === 'iamsam') h = SITE.iamsam();
    else if (door === 'bd') h = SITE.bd();
    else if (door === 'start') h = start();
    else if (door === 'login') h = login();
    else h = hub(door);
    $('#screen').innerHTML = h;
    const tabs = $('.app-tabs');
    if (tabs) tabs.style.setProperty('--tab-count', tabs.childElementCount);
    document.querySelectorAll('[data-progress]').forEach((bar) => {
      bar.style.width = bar.dataset.progress + '%';
    });
    document.querySelectorAll('.cnt').forEach((el) => {
      const to = +el.dataset.to;
      const io = new IntersectionObserver((es) => {
        if (es[0].isIntersecting) {
          io.disconnect();
          let t0 = null;
          const st = (ts) => {
            t0 = t0 || ts;
            const k = Math.min(1, (ts - t0) / 1400);
            el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
            if (k < 1) requestAnimationFrame(st);
          };
          requestAnimationFrame(st);
        }
      });
      io.observe(el);
    });
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button,a');
    if (!b) return;
    if (b.dataset.dev) {
      dev = b.dataset.dev;
      document
        .querySelectorAll('[data-dev]')
        .forEach((x) => x.setAttribute('aria-pressed', x === b));
      render();
      return;
    }
    if (b.dataset.door) {
      e.preventDefault();
      door = b.dataset.door;
      page = 'home';
      tab = 0;
      if (door === 'start') form = { step: 0, a: {} };
      render();
      scrollTo(0, 0);
      return;
    }
    if (b.dataset.p) {
      e.preventDefault();
      door = 'site';
      page = b.dataset.p;
      render();
      scrollTo(0, 0);
      return;
    }
    if (b.dataset.go === 'start') {
      door = 'start';
      form = { step: 0, a: {} };
      render();
      scrollTo(0, 0);
      return;
    }
    if (b.dataset.ans !== undefined) {
      form.a[Q[form.step].k] = b.dataset.ans;
      form.step++;
      render();
      return;
    }
    if (b.hasAttribute('data-back')) {
      if (form.step) form.step--;
      else {
        door = 'site';
        page = 'home';
      }
      render();
      return;
    }
    if (b.dataset.tab !== undefined) {
      tab = +b.dataset.tab;
      render();
      return;
    }
    if (b.hasAttribute('data-out')) {
      viewAs = null;
      door = 'login';
      tab = 0;
      render();
      return;
    }
    if (b.dataset.vcf !== undefined) {
      const c = CARDS[+b.dataset.vcf];
      if (DL) {
        DL.save({ filename: 'Yomi-Balogun.vcf', data: vcard(c) }).catch(() => {});
      } else {
        const l = document.createElement('a');
        l.href = 'data:text/vcard;charset=utf-8,' + encodeURIComponent(vcard(c));
        l.download = 'Yomi-Balogun.vcf';
        l.click();
      }
      return;
    }
    if (b.dataset.cardsel !== undefined) {
      cardSel = +b.dataset.cardsel;
      render();
      return;
    }
    if (b.dataset.mode) {
      store.set('mode_' + CARDS[cardSel].id, b.dataset.mode);
      render();
      return;
    }
    if (b.dataset.viewas !== undefined) {
      viewAs = +b.dataset.viewas;
      door = 'client';
      tab = 0;
      render();
      scrollTo(0, 0);
      return;
    }
    if (b.hasAttribute('data-back-ceo')) {
      viewAs = null;
      door = 'ceo';
      tab = 0;
      render();
      scrollTo(0, 0);
      return;
    }
    if (b.dataset.old !== undefined) {
      OLD[+b.dataset.old].s = b.dataset.st;
      render();
      return;
    }
    if (b.dataset.chat) {
      chatOpen = b.dataset.chat === 'open';
      render();
      return;
    }
    if (b.dataset.q) {
      chatLog.push(['me', b.textContent], ['taya', ANS[b.dataset.q]]);
      render();
      return;
    }
    if (b.dataset.move !== undefined) {
      const d = store.get('moves', []),
        i = +b.dataset.move;
      store.set('moves', d.includes(i) ? d.filter((x) => x !== i) : [...d, i]);
      render();
      return;
    }
    if (b.dataset.fix !== undefined) {
      const d = store.get('fix', []),
        i = +b.dataset.fix;
      store.set('fix', d.includes(i) ? d.filter((x) => x !== i) : [...d, i]);
      render();
      return;
    }
    if (b.dataset.free !== undefined) {
      gate = +b.dataset.free;
      got = null;
      render();
      setTimeout(() => {
        const g = $('#gate');
        g && g.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 50);
      return;
    }
    if (b.dataset.sitego) {
      door = b.dataset.sitego;
      page = 'home';
      tab = 0;
      render();
      scrollTo(0, 0);
      return;
    }
    if (b.id === 'tapceo') {
      me = null;
      door = 'ceo';
      tab = 0;
      render();
      scrollTo(0, 0);
      return;
    }
    if (b.id === 'clk') {
      const c = store.get('clock', null);
      if (c) {
        const L = store.get('log', []);
        L.unshift({
          who: 'BLS-0001 · Relationship Manager',
          inn: c,
          out: Date.now(),
          src: 'Hub button',
        });
        store.set('log', L);
      }
      store.set('clock', c ? null : Date.now());
      render();
      return;
    }
  });
  document.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    if (f.id === 'lg') {
      const r = codesNow()[$('#code').value.trim().toUpperCase()];
      if (!r) {
        $('#lgerr').textContent = 'That code is not recognised. Check the message we sent you.';
        return;
      }
      const [d, i] = r.split(':');
      me = i !== undefined ? +i : null;
      door = d;
      tab = 0;
      render();
      scrollTo(0, 0);
    }
    if (f.dataset.chg !== undefined) {
      const role = f.dataset.role,
        v = f
          .querySelector('input')
          .value.trim()
          .toUpperCase()
          .replace(/[^A-Z0-9-]/g, '');
      const C = { ...codesNow() };
      if (v.length < 6) {
        f.querySelector('.msg').textContent = 'Use at least 6 letters or numbers.';
        return;
      }
      if (C[v] && C[v] !== role) {
        f.querySelector('.msg').textContent = 'That code is taken.';
        return;
      }
      Object.keys(C).forEach((k) => {
        if (C[k] === role) delete C[k];
      });
      C[v] = role;
      store.set('codes', C);
      render();
    }
    if (f.id === 'wait') {
      $('#waitok').textContent =
        'You are on the list. First class dates come to your inbox first (sample: nothing is sent yet).';
    }
    if (f.id === 'gate') {
      const L = store.get('list', []);
      L.unshift({
        n: $('#gn').value.trim(),
        e: $('#ge').value.trim(),
        w: $('#gw').value,
        what: FREE[gate][0],
        t: Date.now(),
      });
      store.set('list', L);
      got = gate;
      render();
      return;
    }
    if (f.id === 'sub') {
      $('#subok').textContent =
        'Thank you. The book is on its way to your inbox (sample: nothing is sent yet).';
    }
    if (f.id === 'lead') {
      const a = form.a,
        r = REC(a),
        t = `Hello Baselinks, I'm ${$('#ln').value.trim()} (${$('#lw').value.trim()}).\nI took the Start Here test:\n• ${a.who}\n• ${a.pain}\n• Clients in: ${a.where}\n• Timing: ${a.when}\nYou recommended: ${r.n}. What's next?`;
      const L = store.get('prospects', []);
      L.unshift({ n: $('#ln').value.trim(), w: $('#lw').value.trim(), rec: r.n, t: Date.now() });
      store.set('prospects', L);
      $('#leadok').textContent =
        'Opening WhatsApp with your answers. Press send and we reply the same working day.';
      window.open('https://wa.me/2347070000867?text=' + encodeURIComponent(t), '_blank');
    }
  });
  render();
}
