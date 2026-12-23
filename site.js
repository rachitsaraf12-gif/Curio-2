/* Curio — shared behaviour. No dependencies, no build step. */

/* --- scroll reveal ----------------------------------------------------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const delay = Number(e.target.dataset.delay || 0);
    setTimeout(() => e.target.classList.add('in'), delay);
    io.unobserve(e.target);
  });
}, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.r').forEach((el) => io.observe(el));

/* --- hero highlight stroke draws itself -------------------------------- */
document.querySelectorAll('.hl').forEach((el) => {
  const path = el.querySelector('path');
  if (!path) return;
  const len = path.getTotalLength();
  el.style.setProperty('--len', len);
  requestAnimationFrame(() => el.classList.add('drawn'));
});

/* --- the ledger: 40 weeks, only the first few recorded ------------------ */
const ledger = document.getElementById('marks');
if (ledger) {
  const RECORDED = 4;
  const h = [58, 41, 72, 50, 30, 40, 34, 47, 27, 38, 33, 44, 29, 36, 42, 31, 39, 27, 35, 44,
             29, 41, 33, 37, 27, 43, 31, 39, 35, 29, 41, 33, 37, 43, 27, 35, 39, 31, 45, 29];
  h.forEach((v, i) => {
    const b = document.createElement('i');
    if (i < RECORDED - 1) b.className = 'sig';
    else if (i === RECORDED - 1) b.className = 'live';
    ledger.appendChild(b);
    setTimeout(() => {
      b.classList.add('on');
      b.style.height = (i < RECORDED ? v : 7) + '%';
    }, 260 + i * 26);
  });
}

/* --- signature motion: four years, compressed into one scroll ----------
   Scroll drives week count upward. As signals accumulate, each construct's
   uncertainty band narrows and the estimate settles. This is the product
   thesis rendered as motion: nothing is knowable early, everything is
   knowable eventually.
------------------------------------------------------------------------ */
const compound = document.getElementById('compound');
if (compound) {
  const CONSTRUCTS = [
    { name: 'Diagnostic reasoning',   settle: 0.78, rate: 1.00 },
    { name: 'Systems reasoning',      settle: 0.71, rate: 0.92 },
    { name: 'Spatial & mechanical',   settle: 0.66, rate: 0.80 },
    { name: 'Quantitative reasoning', settle: 0.54, rate: 0.70 },
    { name: 'Verbal reasoning',       settle: 0.47, rate: 0.44 },
    { name: 'Social & persuasive',    settle: 0.52, rate: 0.36 }
  ];
  const GATE = 12; // REPORTING_GATE.minSignals — the same number as the API

  const host = document.getElementById('cbars');
  const rows = CONSTRUCTS.map((c) => {
    const row = document.createElement('div');
    row.className = 'cbar';
    row.innerHTML =
      `<div class="cl"><b>${c.name}</b><span class="sig"></span></div>
       <div class="ctrack"><div class="cband"></div><div class="cpt"></div></div>`;
    host.appendChild(row);
    return { row, band: row.querySelector('.cband'), pt: row.querySelector('.cpt'),
             sig: row.querySelector('.sig'), c };
  });

  const weekEl = document.getElementById('weekno');
  const captionEl = document.getElementById('cap');

  const CAPTIONS = [
    [0,   'Nothing is knowable yet. One answer is not a pattern.'],
    [12,  'The first construct clears the reporting gate. The rest stay silent.'],
    [40,  'A year in. Two constructs have separated from the noise.'],
    [96,  'Bands narrowing. The shape of how this child thinks is now visible.'],
    [140, 'Class 9. Three years of evidence, in the month the decision is made.']
  ];

  let ticking = false;
  function draw() {
    ticking = false;
    const rect = compound.getBoundingClientRect();
    const total = compound.offsetHeight - window.innerHeight;
    const p = Math.min(1, Math.max(0, -rect.top / total));

    const week = Math.round(p * 160);
    weekEl.textContent = String(week).padStart(3, '0');

    let cap = CAPTIONS[0][1];
    for (const [w, t] of CAPTIONS) if (week >= w) cap = t;
    if (captionEl.textContent !== cap) captionEl.textContent = cap;

    rows.forEach(({ band, pt, sig, row, c }) => {
      const signals = Math.floor(week * c.rate * 0.55);
      const reportable = signals >= GATE;
      row.classList.toggle('thin', !reportable);

      // Wilson-ish narrowing: half-width shrinks with sqrt(n).
      const n = Math.max(signals, 0.6);
      const half = Math.min(0.46, 0.62 / Math.sqrt(n + 1));
      // Estimate wanders early, converges on its settled value.
      const wobble = Math.sin(week * 0.13 + c.settle * 9) * half * 0.42;
      const est = reportable ? c.settle + wobble * 0.3 : 0.5 + wobble;

      const lo = Math.max(0, est - half) * 100;
      const hi = Math.min(1, est + half) * 100;
      band.style.left = lo + '%';
      band.style.width = (hi - lo) + '%';
      pt.style.left = Math.min(99.5, Math.max(0.5, est * 100)) + '%';
      sig.textContent = reportable ? signals + ' signals' : 'not enough data';
    });
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(draw); } }, { passive: true });
  addEventListener('resize', draw);
  draw();
}

/* --- episode player ---------------------------------------------------- */
const player = document.getElementById('player');
if (player) {
  const SCENES = [
    { hint: 'Scene one · the setup',
      story: [
        'The tank on the roof of Jhalana School holds nine thousand litres, and for eleven years it has been full by seven in the morning.',
        'This week it has been empty by ten. Nobody has changed anything. The rain has been heavier than usual, and the caretaker, Bhoop Singh, has already replaced the float valve twice.',
        'Meera is thirteen, and she has been sitting on the water tank steps for four days, watching.'
      ] },
    { hint: 'Scene two · the story stalls',
      story: [
        'On the fourth morning Meera notices three things. The overflow pipe is dry, which it never used to be. The pressure at the ground-floor tap is fine. And the tank fills perfectly on Sundays.',
        'Bhoop Singh wants to replace the pump. It costs eleven thousand rupees, and the school does not have eleven thousand rupees.'
      ],
      q: {
        prompt: 'Meera has one morning before the pump is ordered. What does she do?',
        sub: 'There is no correct answer. Each route is a different way of thinking, and we are noting which one your child reaches for.',
        opts: [
          { k: 'A', t: 'Ask what is different about Sundays, and work backwards from that.',
            c: 'Diagnostic reasoning', n: 'Isolating the variable that changes. How a physician, an engineer or a debugger thinks.' },
          { k: 'B', t: 'Map every pipe and valve in the building before touching anything.',
            c: 'Systems reasoning', n: 'Building the whole model before acting. Slower, and it catches what isolation misses.' },
          { k: 'C', t: 'Measure the flow at each floor, hour by hour, and compare the numbers.',
            c: 'Quantitative reasoning', n: 'Reaching for measurement over inference. Data first, hypothesis second.' },
          { k: 'D', t: 'Persuade Bhoop Singh to wait a week, and find out who benefits from a new pump.',
            c: 'Social reasoning', n: 'Treating the situation as human before technical. Often correct, and rarely the taught instinct.' }
        ] } },
    { hint: 'Scene three · next Monday', end: true,
      story: [
        'Meera does not get her morning. At 6:40 the next day the tank is full, and the overflow pipe is running hard.',
        'Bhoop Singh is standing directly beneath it, entirely dry, holding a torch and looking up at something none of the children can see.'
      ] }
  ];

  let i = 0, answered = false;
  const sceneEl = document.getElementById('scene');
  const nextEl  = document.getElementById('next');
  const progEl  = document.getElementById('prog');
  const hintEl  = document.getElementById('hint');

  function render() {
    const s = SCENES[i];
    progEl.textContent = 'Scene ' + (i + 1) + ' of ' + SCENES.length;
    hintEl.textContent = s.hint;

    let h = s.story.map((p, n) =>
      `<p class="story" style="animation-delay:${n * 130}ms">${p}</p>`).join('');

    if (s.q) {
      h += `<div class="q"><h3>${s.q.prompt}</h3>
            <p class="dim" style="font-size:.92rem;margin-top:8px">${s.q.sub}</p>
            <div class="opts" id="opts">` +
        s.q.opts.map((o, j) =>
          `<button class="opt" data-j="${j}"><span class="k">${o.k}</span><span>${o.t}</span></button>`).join('') +
        `</div><div id="after"></div></div>`;
    }
    if (s.end) {
      h += `<div class="after" style="margin-top:32px"><b>End of episode one.</b>
            Next Monday: what Bhoop Singh was looking at, and why the tank fills on Sundays.
            One signal has been added to the ledger. Thirty-nine to go this year.</div>`;
    }
    sceneEl.innerHTML = h;
    nextEl.textContent = i === SCENES.length - 1 ? 'Watch again' : 'Continue';
    nextEl.style.display = (s.q && !answered) ? 'none' : 'inline-flex';

    if (s.q) {
      sceneEl.querySelectorAll('.opt').forEach((b) => {
        b.onclick = () => {
          const o = s.q.opts[b.dataset.j];
          sceneEl.querySelectorAll('.opt').forEach((x) => { x.disabled = true; });
          b.classList.add('chosen');
          document.getElementById('after').innerHTML =
            `<div class="after"><b>Signal logged — ${o.c}.</b> ${o.n}
             <br><br>Your child never sees this. One choice proves nothing; twelve are needed
             before a word of it reaches a parent. On their screen, the story simply continues.</div>`;
          answered = true;
          nextEl.style.display = 'inline-flex';
          hintEl.textContent = 'Signal recorded · week 1 of 40';
        };
      });
    }
  }
  nextEl.onclick = () => {
    i = (i + 1) % SCENES.length; answered = false; render();
    player.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  render();
}

/* --- static report bars ------------------------------------------------ */
const staticBars = document.getElementById('staticbars');
if (staticBars) {
  const ROWS = [
    { n: 'Diagnostic reasoning',   lo: 64, hi: 82, p: 74, s: '6 signals' },
    { n: 'Systems reasoning',      lo: 58, hi: 79, p: 69, s: '5 signals' },
    { n: 'Spatial & mechanical',   lo: 52, hi: 76, p: 64, s: '3 signals' },
    { n: 'Quantitative reasoning', lo: 41, hi: 68, p: 55, s: '2 signals' },
    { n: 'Verbal reasoning',       lo: 22, hi: 70, p: 44, s: 'not enough data', thin: true },
    { n: 'Social & persuasive',    lo: 18, hi: 74, p: 47, s: 'not enough data', thin: true }
  ];
  staticBars.innerHTML = ROWS.map((r) => `
    <div class="cbar${r.thin ? ' thin' : ''}">
      <div class="cl"><b>${r.n}</b><span>${r.s}</span></div>
      <div class="ctrack">
        <div class="cband" style="left:${r.lo}%;width:${r.hi - r.lo}%"></div>
        <div class="cpt" style="left:${r.p}%"></div>
      </div>
    </div>`).join('');
}
