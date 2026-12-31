(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('header');
  const burger = document.querySelector('.burger');
  const onScroll = () => header.classList.toggle('solid', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const setMenu = open => {
    header.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.textContent = open ? 'Close' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!header.classList.contains('open')));
  document.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  } else document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));

  // copy buttons
  document.querySelectorAll('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    const label = btn.textContent;
    try { await navigator.clipboard.writeText(btn.dataset.copy); btn.textContent = 'Copied'; }
    catch (e) { btn.textContent = 'Press and hold the address to copy'; }
    setTimeout(() => btn.textContent = label, 2500);
  }));

  // email buttons: open a chooser, so a click always does something
  const framed = window.self !== window.top; // previews often block mail apps
  const box = document.createElement('dialog');
  box.className = 'mailbox';
  box.setAttribute('aria-labelledby', 'mailtitle');
  box.innerHTML = '<h3 id="mailtitle">Email us</h3><p class="address"></p><p class="subj"></p>' +
    '<div class="btns"><a class="btn b-red gm" target="_blank" rel="noopener">Open in Gmail</a>' +
    '<a class="btn b-ink ol" target="_blank" rel="noopener">Open in Outlook</a>' +
    (framed ? '' : '<a class="btn b-soft app">Use my email app</a>') +
    '<button type="button" class="btn b-soft cp">Copy email address</button></div>' +
    '<button type="button" class="btn b-soft x">Close</button>';
  document.body.appendChild(box);
  const q = s => box.querySelector(s);
  let address = '';
  q('.x').addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  q('.cp').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(address); q('.cp').textContent = 'Copied'; }
    catch (e) { q('.cp').textContent = 'Press and hold the address to copy'; }
  });
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="mailto:"]');
    if (!link || box.contains(link)) return;
    e.preventDefault();
    const url = new URL(link.getAttribute('href'));
    address = url.pathname;
    const subject = url.searchParams.get('subject') || '', body = url.searchParams.get('body') || '';
    const enc = encodeURIComponent;
    q('.address').textContent = address;
    q('.subj').textContent = subject ? 'Subject: ' + subject : '';
    q('.gm').href = `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(address)}&su=${enc(subject)}&body=${enc(body)}`;
    q('.ol').href = `https://outlook.live.com/mail/0/deeplink/compose?to=${enc(address)}&subject=${enc(subject)}&body=${enc(body)}`;
    if (q('.app')) q('.app').href = link.getAttribute('href');
    q('.cp').textContent = 'Copy email address';
    box.showModal();
  });

  // zoom the billboard in on phones so its words stay readable
  const small = matchMedia('(max-width: 760px)');
  const frame = () => document.querySelectorAll('.board').forEach(b => {
    b.setAttribute('viewBox', small.matches ? '430 150 1370 1100' : '0 0 2109 1405');
    b.style.aspectRatio = small.matches ? '1370 / 1100' : '';
  });
  small.addEventListener('change', frame); frame();

  // hero animations
  const cv = document.querySelector('.hero canvas');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const kind = cv.dataset.anim;
  let W = 0, H = 0, mx = 0, my = 0, seen = true;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const nodes = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), vx: rnd(-.00035, .00035), vy: rnd(-.00035, .00035), p: rnd(0, 6) }));
  const sphere = Array.from({ length: 520 }, (_, i) => {
    const y = 1 - (i / 519) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2), r = cv.getBoundingClientRect();
    W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  function glow(x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // columns of soft red light: the signature effect
  function tubes(t, strength) {
    const n = W < 700 ? 3 : 5, gap = W < 700 ? 34 : 46;
    for (let c = 0; c < n; c++) {
      const x = W - 24 - c * gap;
      for (let y = -20; y < H + 30; y += 30) {
        const wave = .5 + .5 * Math.sin(t * 1.6 - y * .012 + c * .9);
        const a = strength * (W < 700 ? .5 : 1) * (.12 + .88 * wave) * (1 - c / (n + 1));
        glow(x, y, 46, `rgba(255,40,70,${a * .55})`);
        ctx.fillStyle = `rgba(255,${120 + 110 * wave | 0},${130 + 100 * wave | 0},${a})`;
        ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fill();
      }
    }
  }
  function ribbons(t, colors, base) {
    colors.forEach((col, i) => {
      ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = 0; x <= W + 20; x += 20) {
        ctx.lineTo(x, H * (base + i * .09) + Math.sin(x * .004 + t * (.7 + i * .2) + i * 2) * H * .09 + Math.sin(x * .011 - t + i) * H * .02 - x / W * H * .22);
      }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    });
  }
  function ball(t, cx, cy, R, rgb) {
    const ay = t * .25 + mx * .6, ax = .35 + my * .4;
    sphere.forEach((p, i) => {
      const k = 1 + .13 * Math.sin(p[1] * 5 + t * 1.4) * Math.cos(p[0] * 4 + t);
      let x = p[0] * Math.cos(ay) - p[2] * Math.sin(ay), z = p[0] * Math.sin(ay) + p[2] * Math.cos(ay);
      let y = p[1] * Math.cos(ax) - z * Math.sin(ax); z = p[1] * Math.sin(ax) + z * Math.cos(ax);
      const s = (z + 1.6) / 2.6;
      ctx.fillStyle = `rgba(${rgb},${.12 + s * .8})`;
      ctx.beginPath(); ctx.arc(cx + x * R * k, cy + y * R * k, .6 + s * 2.6, 0, 7); ctx.fill();
    });
  }
  function network(t, rgb) {
    const pts = nodes.map(n => {
      if (!reduce) { n.x += n.vx; n.y += n.vy; }
      if (n.x < 0 || n.x > 1) n.vx *= -1;
      if (n.y < 0 || n.y > 1) n.vy *= -1;
      return { x: n.x * W, y: n.y * H, p: n.p };
    });
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 170) {
        ctx.strokeStyle = `rgba(${rgb},${(1 - d / 170) * .5})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        if ((i * 7 + j) % 13 === 0) {
          const q = (t * .5 + a.p) % 1;
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q, 1.8, 0, 7); ctx.fill();
        }
      }
    }
    pts.forEach(p => {
      ctx.fillStyle = `rgba(${rgb},.95)`;
      ctx.beginPath(); ctx.arc(p.x, p.y, 2 + Math.sin(t * 2 + p.p), 0, 7); ctx.fill();
    });
  }
  const puffs = [[-70,10,42],[-20,-18,62],[45,-4,48],[90,16,34],[10,18,50]];
  const glitter = Array.from({ length: 46 }, () => {
    const c = puffs[Math.random() * puffs.length | 0], a = rnd(0, 7), r = Math.sqrt(Math.random()) * c[2] * .9;
    return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, rnd(2.5, 6.5), rnd(0, 7), rnd(1.4, 3.2)];
  });
  function star(x, y, r, color) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill();
  }
  function cloud(x, y, k, a, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(-90, -80, 90, 70);
    [[0,'#ffffff'],[.3,'#e3e9f0'],[.5,'#ffffff'],[.72,'#bcc8d6'],[1,'#eef3f8']].forEach(s => g.addColorStop(s[0], s[1]));
    ctx.fillStyle = g; ctx.shadowColor = 'rgba(110,135,160,.35)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12;
    ctx.beginPath();
    puffs.forEach(c => { ctx.moveTo(c[0] + c[2], c[1]); ctx.arc(c[0], c[1], c[2], 0, 7); });
    ctx.fill(); ctx.shadowColor = 'transparent';
    glitter.forEach((s, i) => {
      const tw = Math.pow(.5 + .5 * Math.sin(t * s[4] + s[3]), 3);
      star(s[0], s[1], s[2] * (.45 + tw), i % 3 ? `rgba(130,150,175,${.25 + .6 * tw})` : `rgba(80,165,225,${.25 + .65 * tw})`);
      if (tw > .7) star(s[0], s[1], s[2] * tw, '#fff');
    });
    ctx.restore();
  }
  function clouds(t) {
    [[.62,.2,1.25,14,.92],[.86,.42,.8,22,.75],[.5,.1,.55,30,.45],[.74,.66,1.6,10,.3],[.1,.14,.6,18,.22],[.95,.14,.7,26,.55]].forEach(c => {
      const span = W + 420, x = ((c[0] * W + 210 + t * c[3]) % span) - 210;
      cloud(x, c[1] * H + Math.sin(t * .6 + c[0] * 9) * 8, c[2] * (W < 700 ? .6 : 1), c[4], t);
    });
  }
  function draw(ms) {
    const t = ms / 1000, wide = W > 980;
    ctx.clearRect(0, 0, W, H);
    const bx = wide ? W * .66 : W * .66, by = wide ? H * .38 : H * .27, R = Math.min(W, H) * (wide ? .27 : .25);
    if (kind === 'home') {
      glow(bx + Math.sin(t * .5) * 60, by, H * .8, 'rgba(209,0,44,.75)');
      glow(W * .95, H * .8, H * .6, 'rgba(255,71,102,.45)');
      tubes(t, 1); ball(t, bx, by, R, '255,170,184');
    } else if (kind === 'glow') {
      glow(W * (.7 + .1 * Math.sin(t * .4)), H * .3, H * .9, 'rgba(209,0,44,.7)');
      ribbons(t, ['rgba(209,0,44,.35)', 'rgba(255,71,102,.3)', 'rgba(255,131,152,.22)'], .72);
      tubes(t, .8);
    } else if (kind === 'venture') {
      ribbons(t, ['rgba(255,131,152,.45)', 'rgba(255,71,102,.55)', 'rgba(209,0,44,.85)'], .66);
      glow(W * .8, H * .22 + Math.sin(t) * 14, H * .28, 'rgba(255,255,255,.95)');
    } else if (kind === 'ai') {
      glow(W * .72, H * .4, H * .75, 'rgba(209,0,44,.4)');
      network(t, '255,71,102'); ball(t * .6, bx, by, R * .7, '255,194,205');
    } else if (kind === 'sky') {
      clouds(t);
    } else {
      glow(W * .75, H * .4, H * .8, 'rgba(255,71,102,.9)');
      ribbons(t, ['rgba(255,131,152,.35)', 'rgba(23,0,3,.25)', 'rgba(23,0,3,.45)'], .6);
      ball(t, bx, by, R, '255,255,255');
    }
  }
  size(); draw(2000);
  addEventListener('resize', () => { size(); draw(2000); });
  if (reduce) return;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  new IntersectionObserver(es => seen = es[0].isIntersecting).observe(cv);
  (function loop(ms) { if (seen) draw(ms || 2000); requestAnimationFrame(loop); })();
})();
