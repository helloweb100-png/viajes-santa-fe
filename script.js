/* ==========================================================
   Viajes Santa Fe · script.js
   Todo el contenido es visible sin JS. Cada módulo va en su propio
   try/catch para que un fallo nunca deje una sección oculta.
   ========================================================== */

/* ÚNICA constante del número de WhatsApp (formato internacional, sin +). Vacía = se oculta el envío. */
const WHATSAPP_NUMBER = "528113246181";

(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const safe = (name, fn) => { try { fn(); } catch (e) { console.warn('[' + name + ']', e); } };
  const root = document.documentElement;
  const body = document.body;
  const waUrl = t => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(t);

  /* ---------------- CARGADOR ---------------- */
  safe('loader', () => {
    const L = $('#loader');
    if (!L) { body.classList.add('listo'); return; }
    root.classList.add('ld-js');
    const num = $('#ldNum'), fill = $('#ldFill'), plane = $('#ldPlane');
    const t0 = performance.now();
    let loaded = document.readyState === 'complete', done = false;
    addEventListener('load', () => { loaded = true; });
    const exit = () => {
      if (done) return; done = true;
      num.textContent = '100';
      L.classList.add('out');
      setTimeout(() => body.classList.add('listo'), 350);
      setTimeout(() => { L.style.display = 'none'; }, 900);
    };
    const step = now => {
      if (done) return;
      const e = now - t0, p = clamp(e / 1600);
      num.textContent = String(Math.round(p * 100)).padStart(3, '0');
      fill.style.width = (p * 100) + '%';
      plane.style.left = (p * 100) + '%';
      if ((p >= 1 && loaded) || e >= 1800) { exit(); return; }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    setTimeout(exit, 1900);
  });
  setTimeout(() => body.classList.add('listo'), 2600);

  /* ---------------- WHATSAPP ---------------- */
  const waLinks = () => $$('[data-wa]').forEach(a => {
    if (!WHATSAPP_NUMBER) return;
    a.href = waUrl(a.dataset.wa);
    a.target = '_blank'; a.rel = 'noopener';
  });
  safe('wa', () => {
    waLinks();
    const fl = $('#waFloat'), bub = $('#waBubble');
    if (!WHATSAPP_NUMBER) {
      fl && fl.classList.add('off');
      const s = $('#fSend'), sw = $('#sinWa');
      s && (s.hidden = true); s && (s.style.display = 'none');
      sw && (sw.hidden = false);
      return;
    }
    setTimeout(() => bub && bub.classList.add('show'), 6000);
    setTimeout(() => bub && bub.classList.remove('show'), 14000);
  });

  /* ---------------- REVELADOS ---------------- */
  const reveals = $$('[data-reveal]');
  const showEl = el => el.classList.add('in');
  safe('reveal', () => {
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { showEl(e.target); io.unobserve(e.target); }
      }), { threshold: .15, rootMargin: '0px 0px -4% 0px' });
      reveals.forEach(el => io.observe(el));
    } else reveals.forEach(showEl);
  });
  let revRaf = 0;
  const revealGeo = () => {
    revRaf = 0;
    const h = innerHeight;
    reveals.forEach(el => {
      if (el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < h * .9 && r.bottom > 0) showEl(el);
    });
  };
  const schedReveal = () => { if (!revRaf) revRaf = requestAnimationFrame(revealGeo); };
  addEventListener('scroll', schedReveal, { passive: true });
  addEventListener('resize', schedReveal);
  setTimeout(revealGeo, 2000);
  setTimeout(revealGeo, 4000);
  if (reduce) reveals.forEach(showEl);

  /* ---------------- MENÚ MÓVIL ---------------- */
  let menuOpen = false;
  safe('menu', () => {
    const b = $('#burger'), m = $('#menu');
    if (!b || !m) return;
    const set = o => {
      menuOpen = o;
      b.setAttribute('aria-expanded', String(o));
      b.setAttribute('aria-label', o ? 'Cerrar menú' : 'Abrir menú');
      m.classList.toggle('open', o);
      m.setAttribute('aria-hidden', String(!o));
      root.style.overflow = o ? 'hidden' : '';
    };
    b.addEventListener('click', () => set(!menuOpen));
    $$('a', m).forEach(a => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen) set(false); });
    addEventListener('resize', () => { if (innerWidth >= 1024 && menuOpen) set(false); });
  });

  /* ---------------- HERO ---------------- */
  const hero = $('#inicio');
  let heroVis = true;
  safe('heroVis', () => {
    new IntersectionObserver(es => { heroVis = es[0].isIntersecting; }).observe(hero);
  });

  // Ventana de 4 paneles: ciclo de fotos con barrido
  safe('ventana', () => {
    const panels = $$('.panel');
    const loadSecond = () => panels.forEach(pn => {
      const im = $$('.ph', pn)[1];
      if (im && im.dataset.src && !im.src) im.src = im.dataset.src;
    });
    if (document.readyState === 'complete') loadSecond(); else addEventListener('load', loadSecond);
    if (reduce) return;
    panels.forEach((pn, i) => {
      const imgs = $$('.ph', pn), wipe = $('.wipe', pn), tag = $('.tag', pn);
      const labels = [pn.dataset.a, pn.dataset.b];
      let state = 0;
      const swap = () => {
        const nx = imgs[1 - state];
        if (document.hidden || !heroVis || !nx.complete || !nx.naturalWidth) return;
        wipe.classList.remove('go'); void wipe.offsetWidth; wipe.classList.add('go');
        setTimeout(() => {
          state = 1 - state;
          imgs.forEach((im, k) => im.classList.toggle('on', k === state));
          tag.textContent = labels[state];
        }, 420);
      };
      setTimeout(() => { swap(); setInterval(swap, 3600); }, 4200 + i * 900);
    });
  });

  // Tablero de salidas (split-flap)
  safe('tablero', () => {
    const box = $('#cells');
    if (!box) return;
    const names = ['CANCÚN', 'LOS CABOS', 'MAZATLÁN', 'P. VALLARTA', 'HUATULCO', 'LAS VEGAS', 'ORLANDO', 'SANTORINI', 'ROMA', 'PARÍS', 'VENECIA', 'PRAGA', 'JAPÓN'];
    const N = 13, abc = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZÁÉÍÓÚ';
    box.textContent = '';
    box.classList.add('ready');
    const cells = Array.from({ length: N }, () => { const c = document.createElement('span'); c.className = 'cell'; box.appendChild(c); return c; });
    let cur = '';
    const put = name => {
      const t = name.padEnd(N, ' ');
      cells.forEach((c, i) => {
        const to = t[i] === ' ' ? '' : t[i];
        if (c.textContent === to) return;
        if (reduce) { c.textContent = to; return; }
        let n = 0;
        const total = 6 + (i % 3);
        setTimeout(() => {
          const iv = setInterval(() => {
            n++;
            if (n >= total) {
              clearInterval(iv);
              c.textContent = to;
              c.classList.remove('flip'); void c.offsetWidth; c.classList.add('flip');
            } else c.textContent = abc[Math.floor(Math.random() * abc.length)];
          }, 30);
        }, i * 45);
      });
      cur = name;
    };
    let k = 0;
    put(names[0]);
    setInterval(() => {
      if (document.hidden || !heroVis) return;
      k = (k + 1) % names.length; put(names[k]);
    }, 3500);
  });

  // Anime.js: chips que entran (con guarda)
  addEventListener('load', () => safe('anime', () => {
    if (!window.anime || reduce) return;
    setTimeout(() => {
      anime({ targets: '.chip-f', opacity: [0, 1], scale: [.6, 1], delay: anime.stagger(160), duration: 800, easing: 'easeOutBack' });
      anime({ targets: '.eyebrow .mini4', scale: [0, 1], duration: 700, easing: 'easeOutBack' });
    }, 2400);
  }));

  // Polvo de sol (canvas)
  let drawDust = () => {};
  safe('polvo', () => {
    const cv = $('#dust');
    if (!cv || reduce) return;
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, parts = [];
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const init = () => {
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = W < 700 ? 28 : 55;
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.5,
        a: .25 + Math.random() * .35, v: .12 + Math.random() * .35, ph: Math.random() * 6.28,
        c: Math.random() < .5 ? '255,194,14' : '255,107,0'
      }));
    };
    init(); addEventListener('resize', init);
    drawDust = t => {
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        p.y -= p.v; if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
        const x = p.x + Math.sin(t / 1400 + p.ph) * 14;
        ctx.beginPath(); ctx.fillStyle = 'rgba(' + p.c + ',' + p.a + ')';
        ctx.arc(x, p.y, p.r, 0, 6.283); ctx.fill();
      }
    };
  });

  /* ---------------- MANIFIESTO: palabras ---------------- */
  const man = $('#manifiesto'), manText = $('#manText');
  let words = [];
  safe('palabras', () => {
    if (!manText) return;
    const wrap = node => {
      Array.from(node.childNodes).forEach(ch => {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
            else { const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s); }
          });
          node.replaceChild(frag, ch);
        } else if (ch.nodeType === 1) wrap(ch);
      });
    };
    wrap(manText);
    words = $$('.w', manText);
    if (!reduce) words.forEach(w => { w.style.opacity = .15; });
  });

  /* ---------------- TIPOS (scroll horizontal) ---------------- */
  const tipos = $('#tipos'), track = $('#track');
  let hs = false, hsDist = 0;
  const layoutHS = () => safe('hs', () => {
    if (!tipos || !track) return;
    hs = matchMedia('(min-width: 900px)').matches && !reduce;
    tipos.classList.toggle('hs', hs);
    track.style.transform = '';
    if (hs) {
      hsDist = Math.max(0, track.scrollWidth - innerWidth);
      tipos.style.height = (innerHeight + hsDist) + 'px';
    } else { tipos.style.height = ''; hsDist = 0; }
  });

  /* ---------------- LA VENTANA SE ABRE ---------------- */
  const abre = $('#abre'), aFoto = $('#abreFoto'), aImg = $('#abreImg'), aPan = $('#abrePanels'), aT2 = $('#abreT2'), aT1 = $('#abre-t');

  /* ---------------- SPARKS ---------------- */
  safe('sparks', () => {
    const box = $('#sparks'); if (!box || reduce) return;
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('i'); s.className = 'sp';
      const sz = 3 + Math.random() * 2;
      s.style.cssText = 'left:' + (Math.random() * 100) + '%;top:' + (30 + Math.random() * 65) + '%;width:' + sz + 'px;height:' + sz + 'px;--t:' + (5 + Math.random() * 5) + 's;--dl:' + (-Math.random() * 8) + 's';
      box.appendChild(s);
    }
  });

  /* ---------------- PROCESO ---------------- */
  const proc = $('#procList'), pSvg = $('#procSvg'), pBase = $('#procBase'), pDraw = $('#procDraw'), pPlane = $('#procPlane');
  const steps = $$('.step');
  let pX = 22, pH = 0, pLen = 1;
  const layoutProc = () => safe('procLayout', () => {
    if (!proc) return;
    const W = proc.clientWidth; pH = proc.clientHeight;
    pX = innerWidth >= 768 ? W / 2 : 22;
    pSvg.setAttribute('viewBox', '0 0 ' + W + ' ' + pH);
    const d = 'M' + pX + ' 0 V' + pH;
    pBase.setAttribute('d', d); pDraw.setAttribute('d', d);
    pLen = pDraw.getTotalLength() || pH;
    pDraw.style.strokeDasharray = pLen; pDraw.style.strokeDashoffset = pLen;
  });

  /* ---------------- MOTOR DE SCROLL ---------------- */
  const header = $('.site-header'), hdProg = $('.hd-prog');
  const sq4 = $('#sq4'), manCta = $('#manCta'), mks = $$('.mk');
  const tCount = $('#tCount'), tBar = $('#tBar');
  const ventana = $('#ventana'), lunaSec = $('#lunas-de-miel');
  const pars = $$('[data-par]');
  const paseImgs = $$('.pase-foto img');
  const aps = $$('.ap'), apHint = $('.ap-hint');
  let lastScroll = 0;

  const secP = el => {
    const r = el.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - innerHeight));
  };
  const lastW = []; // cache de opacidades

  const update = y => {
    safe('hdr', () => {
      header.classList.toggle('solid', y > 40);
      header.classList.toggle('hide', y > lastScroll && y > 320 && !menuOpen);
      if (y < lastScroll || y < 320) header.classList.remove('hide');
      lastScroll = y;
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      hdProg.style.setProperty('--sp', clamp(y / max).toFixed(4));
    });
    safe('hero-par', () => {
      const r = hero.getBoundingClientRect();
      if (ventana && r.bottom > 0) ventana.style.setProperty('--q', clamp(-r.top / r.height).toFixed(3));
    });
    if (reduce) return;
    safe('manif', () => {
      if (!man) return;
      const r = man.getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight + 50) return;
      const p = secP(man), n = words.length;
      words.forEach((w, i) => {
        const v = .15 + .85 * clamp((p - .04) / .72 * n - i);
        const q = Math.round(v * 50) / 50;
        if (lastW[i] !== q) { lastW[i] = q; w.style.opacity = q; }
      });
      sq4 && sq4.style.setProperty('--rot', (p * 360).toFixed(1) + 'deg');
      mks.forEach(m => m.classList.toggle('draw', p > .8));
      manCta && manCta.classList.toggle('show', p > .9);
    });
    safe('tipos', () => {
      if (!tipos) return;
      const r = tipos.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      if (hs) {
        const p = secP(tipos);
        track.style.transform = 'translate3d(' + (-p * hsDist).toFixed(1) + 'px,0,0)';
        tCount && (tCount.textContent = '0' + (Math.round(p * 4) + 1) + ' / 05');
        tBar && (tBar.style.transform = 'scaleX(' + p.toFixed(3) + ')');
      }
      paseImgs.forEach(im => {
        const c = im.closest('.pase').getBoundingClientRect();
        if (c.right < 0 || c.left > innerWidth) return;
        const t = clamp(((c.left + c.width / 2) - innerWidth / 2) / innerWidth, -1, 1);
        im.style.transform = 'translateX(' + (-t * 8).toFixed(2) + '%)';
      });
    });
    safe('abre', () => {
      if (!abre) return;
      const r = abre.getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight + 50) return;
      const p = secP(abre), f = ease(clamp(p / .6));
      const mob = innerWidth < 700;
      aFoto.style.setProperty('--t', lerp(mob ? 40 : 34, 0, f).toFixed(2) + '%');
      aFoto.style.setProperty('--l', lerp(mob ? 16 : 30, 0, f).toFixed(2) + '%');
      aFoto.style.setProperty('--r', lerp(36, 0, f).toFixed(1) + 'px');
      aFoto.style.setProperty('--s', lerp(1.25, 1, f).toFixed(3));
      aFoto.style.setProperty('--b', lerp(6, 0, f).toFixed(2) + 'px');
      const g = ease(clamp(p / .35));
      const dirs = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
      aps.forEach((a, i) => { a.style.transform = 'translate(' + (dirs[i][0] * g * 101).toFixed(1) + '%,' + (dirs[i][1] * g * 101).toFixed(1) + '%)'; });
      aPan.style.visibility = g >= 1 ? 'hidden' : 'visible';
      apHint && (apHint.style.opacity = (1 - clamp(p / .1)).toFixed(2));
      aT1.style.opacity = (clamp((p - .2) / .08) * (1 - clamp((p - .42) / .1))).toFixed(2);
      const o2 = clamp((p - .6) / .1);
      aT2.style.opacity = o2.toFixed(2);
      aT2.classList.toggle('show', o2 > .5);
    });
    safe('luna', () => {
      if (!lunaSec) return;
      const r = lunaSec.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const q = (clamp((innerHeight - r.top) / (r.height + innerHeight)) - .5) * 2;
      pars.forEach(el => {
        const a = parseFloat(el.dataset.par) || 0;
        const amt = innerWidth < 900 ? Math.sign(a) * Math.min(Math.abs(a), 20) : a;
        el.style.transform = 'translate3d(0,' + (q * amt).toFixed(1) + 'px,0)';
      });
    });
    safe('proceso', () => {
      if (!proc || !pH) return;
      const r = proc.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) return;
      const p = clamp((innerHeight * .6 - r.top) / pH);
      pDraw.style.strokeDashoffset = (pLen * (1 - p)).toFixed(1);
      const pt = pDraw.getPointAtLength(pLen * p);
      pPlane.style.left = pt.x + 'px'; pPlane.style.top = pt.y + 'px';
      pPlane.style.transform = 'translate(-50%,-50%) rotate(90deg)';
      steps.forEach(s => s.classList.toggle('on', pt.y >= s.offsetTop + 22));
    });
    safe('hdPlane', () => {});
  };

  /* ---------------- BUCLE MAESTRO (rAF) ---------------- */
  const rowEls = $$('.cinta-in');
  const cinta = $('#cinta');
  let cintaVis = true, offs = [0, 0], sm = 0, lastY = -1, lastT = performance.now();
  let tgtX = 0, tgtY = 0, curX = 0, curY = 0;
  safe('cintaVis', () => {
    if (!cinta) return;
    new IntersectionObserver(es => { cintaVis = es[0].isIntersecting; }).observe(cinta);
    if (!reduce) cinta.classList.add('js-drive');
  });
  if (fine && !reduce) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      tgtY = ((e.clientX - r.left) / r.width - .5) * 12;
      tgtX = -((e.clientY - r.top) / r.height - .5) * 12;
    });
    hero.addEventListener('pointerleave', () => { tgtX = 0; tgtY = 0; });
  }
  const loop = t => {
    const dt = Math.min(.1, (t - lastT) / 1000); lastT = t;
    const y = scrollY || window.pageYOffset || 0;
    const v = lastY < 0 ? 0 : y - lastY;
    if (y !== lastY) { update(y); }
    lastY = y;
    if (!reduce) {
      sm = lerp(sm, v, .1);
      if (cintaVis) {
        const sp = 1.25 + Math.min(Math.abs(sm) * .22, 5);
        const sk = clamp(sm * .35, -6, 6);
        rowEls.forEach((el, i) => {
          offs[i] = (offs[i] + sp * dt) % 50;
          const x = i === 0 ? -offs[i] : -50 + offs[i];
          el.style.transform = 'translate3d(' + x.toFixed(3) + '%,0,0) skewX(' + (-sk).toFixed(2) + 'deg)';
        });
      }
      if (heroVis && ventana) {
        if (!fine) { tgtY = 3 * Math.sin(t / 6000 * 6.283); tgtX = 1.5 * Math.cos(t / 6000 * 6.283); }
        curX = lerp(curX, tgtX, .08); curY = lerp(curY, tgtY, .08);
        ventana.style.setProperty('--rx', curX.toFixed(2) + 'deg');
        ventana.style.setProperty('--ry', curY.toFixed(2) + 'deg');
        if (!document.hidden) drawDust(t);
      }
    }
    requestAnimationFrame(loop);
  };

  const relayout = () => { layoutHS(); layoutProc(); lastY = -1; };
  addEventListener('resize', () => { relayout(); });
  addEventListener('load', () => { setTimeout(relayout, 100); setTimeout(relayout, 1200); });
  layoutHS(); layoutProc();
  requestAnimationFrame(loop);

  /* ---------------- TILT y MAGNÉTICO ---------------- */
  if (fine && !reduce) {
    safe('tilt', () => {
      $$('[data-tilt], .pass').forEach(el => {
        el.addEventListener('pointermove', e => {
          const r = el.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
          el.style.setProperty('--rx', ((.5 - py) * 10).toFixed(2) + 'deg');
          el.style.setProperty('--ry', ((px - .5) * 12).toFixed(2) + 'deg');
          el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
          el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
          el.classList.add('tilting');
        });
        el.addEventListener('pointerleave', () => {
          el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
          el.classList.remove('tilting');
        });
      });
    });
    safe('mag', () => {
      $$('[data-mag]').forEach(el => {
        el.addEventListener('pointermove', e => {
          const r = el.getBoundingClientRect();
          const dx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1) * 8;
          const dy = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1, 1) * 8;
          el.style.setProperty('--bx', dx.toFixed(1) + 'px'); el.style.setProperty('--by', dy.toFixed(1) + 'px');
        });
        el.addEventListener('pointerleave', () => { el.style.setProperty('--bx', '0px'); el.style.setProperty('--by', '0px'); });
      });
    });
  }

  /* ---------------- DESTINOS ---------------- */
  safe('destinos', () => {
    const list = $('#destList'); if (!list) return;
    const btns = $$('button', list), imgs = $$('.dimg');
    const data = [
      { c: 'CUN', n: 'Cancún', d: 'Arena blanca, mar turquesa y noches que no quieres que terminen.' },
      { c: 'SJD', n: 'Los Cabos', d: 'El arco, el mar y atardeceres de postal.' },
      { c: 'LAS', n: 'Las Vegas', d: 'Luces, shows y una ciudad que nunca se apaga.' },
      { c: 'JTR', n: 'Santorini', d: 'Domos azules sobre el Egeo.' },
      { c: 'ROM', n: 'Roma', d: 'Historia viva en cada esquina.' },
      { c: 'TYO', n: 'Japón', d: 'Castillos, templos y tradición.' }
    ];
    let cur = 0, timer = 0, resume = 0;
    const go = i => {
      if (i === cur) return;
      imgs.forEach(x => x.classList.remove('prev'));
      imgs[cur].classList.remove('on'); imgs[cur].classList.add('prev');
      imgs[i].classList.add('on');
      cur = i;
      btns.forEach((b, k) => { b.classList.remove('on'); b.setAttribute('aria-selected', String(k === i)); });
      void list.offsetWidth; btns[i].classList.add('on');
      if (innerWidth < 900) btns[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      const d = data[i];
      $('#dCode').textContent = d.c; $('#dName').textContent = d.n; $('#dDesc').textContent = d.d;
      const bt = $('#dBtn'); bt.textContent = 'Cotizar ' + d.n;
      bt.dataset.wa = 'Hola, quiero cotizar un viaje a ' + d.n + '.';
      if (WHATSAPP_NUMBER) bt.href = waUrl(bt.dataset.wa);
    };
    const start = () => { clearInterval(timer); timer = setInterval(() => { if (!document.hidden) go((cur + 1) % data.length); }, 4500); };
    const user = i => {
      go(i); list.classList.add('paused'); clearInterval(timer); clearTimeout(resume);
      resume = setTimeout(() => { list.classList.remove('paused'); void list.offsetWidth; btns[cur].classList.remove('on'); void list.offsetWidth; btns[cur].classList.add('on'); start(); }, 8000);
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => user(i));
      b.addEventListener('focus', () => user(i));
      if (fine) b.addEventListener('mouseenter', () => user(i));
    });
    if (!reduce) start(); else list.classList.add('paused');
  });

  /* ---------------- FAQ ---------------- */
  safe('faq', () => {
    $$('.faq details').forEach(d => {
      const s = $('summary', d);
      s.addEventListener('click', e => {
        e.preventDefault();
        if (!d.classList.contains('is-open')) {
          d.open = true;
          requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-open')));
        } else {
          d.classList.remove('is-open');
          setTimeout(() => { if (!d.classList.contains('is-open')) d.open = false; }, 460);
        }
      });
    });
  });

  /* ---------------- FORMULARIO + PASE DE ABORDAR ---------------- */
  safe('form', () => {
    const f = $('#form'); if (!f) return;
    const nombre = $('#fNombre'), destino = $('#fDestino'), pax = $('#fPax'), mes = $('#fMes'), notas = $('#fNotas');
    const pN = $('#pNombre'), pD = $('#pDestino'), pT = $('#pTipo'), pP = $('#pPax'), pM = $('#pMes'), sello = $('#sello');
    const mesTxt = () => {
      if (!mes.value) return '';
      const [y, m] = mes.value.split('-').map(Number);
      if (!y || !m) return '';
      return new Date(y, m - 1, 1).toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });
    };
    const tipoVal = () => { const c = f.querySelector('input[name="tipo"]:checked'); return c ? c.value : ''; };
    const fill = () => {
      pN.textContent = nombre.value.trim() || 'Tu nombre';
      pD.textContent = destino.value.trim() || 'A dónde vamos';
      pT.textContent = tipoVal() || '—';
      pP.textContent = pax.value || '1';
      pM.textContent = mesTxt() || '—';
      sello.classList.remove('show');
    };
    f.addEventListener('input', fill); f.addEventListener('change', fill);
    const setPax = d => { pax.value = clamp((parseInt(pax.value, 10) || 1) + d, 1, 20); fill(); };
    $('#paxM').addEventListener('click', () => setPax(-1));
    $('#paxP').addEventListener('click', () => setPax(1));
    pax.addEventListener('blur', () => { pax.value = clamp(parseInt(pax.value, 10) || 1, 1, 20); fill(); });
    const err = (id, msg, fld) => {
      const el = $(id); el.textContent = msg;
      fld && fld.classList.toggle('bad', !!msg);
    };
    nombre.addEventListener('input', () => err('#eNombre', '', nombre.closest('.fld')));
    $$('input[name="tipo"]').forEach(r => r.addEventListener('change', () => err('#eTipo', '')));
    f.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      if (!nombre.value.trim()) { err('#eNombre', 'Escribe tu nombre para saber a quién saludar.', nombre.closest('.fld')); ok = false; nombre.focus(); }
      if (!tipoVal()) { err('#eTipo', 'Elige qué tipo de viaje te late.'); if (ok) $('input[name="tipo"]', f).focus(); ok = false; }
      if (!ok) return;
      if (!WHATSAPP_NUMBER) return;
      const n = clamp(parseInt(pax.value, 10) || 1, 1, 20);
      const d = destino.value.trim() || 'un destino por definir';
      const m = mesTxt() || 'fechas por definir';
      let msg = 'Hola, soy ' + nombre.value.trim() + '. Quiero cotizar un viaje (' + tipoVal() + ') a ' + d + '. Viajamos ' + n + ' persona(s) en ' + m + '.';
      if (notas.value.trim()) msg += ' ' + notas.value.trim();
      sello.classList.add('show');
      const w = window.open(waUrl(msg), '_blank', 'noopener');
      if (!w) location.href = waUrl(msg);
    });
  });

  /* ---------------- VOLVER ARRIBA ---------------- */
  safe('up', () => {
    const u = $('#up'); if (!u) return;
    u.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
  });
})();
