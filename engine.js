/* ENGINE: semua visual = fungsi dari waktu t (detik). Tanpa Math.random, tanpa audio.
   window.seekTo(t) -> gambar frame pada detik t (dipakai render.js).
   Data materi ada di timeline.js. */
(function () {
  const TL = window.TL, W = 1920, H = 1080, FPS = 30;
  const stage = document.getElementById('stage'), world = document.getElementById('world');
  const scenesEl = document.getElementById('scenes'), wipeEl = document.getElementById('wipe'), hudEl = document.getElementById('hud');
  const $ = (tag, cls, par) => { const e = document.createElement(tag); if (cls) e.className = cls; if (par) par.appendChild(e); return e; };
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const E = {
    lin: x => x, out: x => 1 - Math.pow(1 - x, 3), in: x => x * x * x,
    io: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
    back: x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
  };
  // hash deterministik -> [0,1)
  function hash(n) { n = (n | 0) + 0x9e3779b9; n = Math.imul(n ^ (n >>> 16), 0x85ebca6b); n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35); n ^= n >>> 16; return (n >>> 0) / 4294967296; }
  const COL = { fg: 'var(--fg)', acc: 'var(--acc)', ochre: 'var(--ochre)', olive: 'var(--olive)', terra: 'var(--terra)', ink: '#1E1D1A', bone: '#F4F0E8', mut: 'var(--mut)' };

  // ---------- waktu ----------
  let T = 0;
  TL.scenes.forEach(s => { s.t0 = T; T += s.d; s.t1 = T; });
  TL.total = T;
  TL.chapters.forEach((c, i) => { if (!c) return; const ss = TL.scenes.filter(s => s.ch === i); c.t0 = ss[0].t0; c.t1 = ss[ss.length - 1].t1; });
  if (Math.abs(T - 330) > 0.001) console.warn('Total durasi bukan 330 detik:', T);

  // ---------- builder layer ----------
  const fitTasks = [], imgPromises = [];
  function place(el, L) {
    if (L.x != null) el.style.left = L.x + 'px';
    if (L.y != null) el.style.top = L.y + 'px';
    if (L.w != null) el.style.width = L.w + 'px';
    if (L.h != null) el.style.height = L.h + 'px';
  }
  function parse(str) {
    return str.split('\n').map(line => line.split(' ').filter(Boolean).map(tok => {
      let hl = false; const mm = tok.match(/^\*(.+)\*([.,:;!?]*)$/); if (mm) { hl = true; tok = mm[1] + mm[2]; }
      return { w: tok.replace(/_/g, '\u00a0'), hl };
    }));
  }
  function outFade(L, lc) { return L.out != null && lc > L.out ? 1 - clamp((lc - L.out) / .3) : 1; }

  function mkText(L, par) {
    const el = $('div', 'L ' + (L.f || 'body') + (L.c ? ' c-' + L.c : ''), par);
    place(el, L); el.style.fontSize = (L.size || 44) + 'px';
    if (L.lh) el.style.lineHeight = L.lh; if (L.ls != null) el.style.letterSpacing = L.ls + 'em';
    if (L.align) el.style.textAlign = L.align; if (L.up) el.style.textTransform = 'uppercase';
    if (L.fw) el.style.fontWeight = L.fw;
    if (L.stroke) { el.style.webkitTextStroke = L.stroke + 'px currentColor'; el.style.color = 'transparent'; }
    if (L.op != null) el.style.opacity = L.op;
    const anim = L.a || 'words', units = [];
    const lines = parse(L.t);
    const host = L.tag || L.stamp ? $('span', (L.tag ? 'tag ' + L.tag : 'stamp'), el) : el;
    if (L.stamp) host.style.color = COL[L.stamp === true ? 'acc' : L.stamp];
    lines.forEach((ws, li) => {
      if (li) $('br', '', host);
      ws.forEach((o, wi) => {
        let wd;
        if (anim === 'words') { wd = $('span', 'wm', host); const i = $('span', 'wi' + (o.hl ? ' hl' : ''), wd); i.textContent = o.w; units.push(i); }
        else if (anim === 'chars' || anim === 'type') {
          wd = $('span', 'wd' + (o.hl ? ' hl' : ''), host);
          [...o.w].forEach(ch => {
            if (anim === 'chars') { const m = $('span', 'wm', wd), i = $('span', 'wi', m); i.textContent = ch; units.push(i); }
            else { const i = $('span', '', wd); i.textContent = ch; units.push(i); }
          });
        } else { wd = $('span', o.hl ? 'hl' : '', host); wd.textContent = o.w; }
        host.appendChild(document.createTextNode(' '));
      });
    });
    if (L.fit) fitTasks.push(() => {
      const sv = [el.style.width, el.style.whiteSpace]; el.style.width = 'auto'; el.style.whiteSpace = 'nowrap';
      const w = el.offsetWidth; el.style.width = sv[0]; el.style.whiteSpace = sv[1];
      if (w > L.w) el.style.fontSize = ((L.size || 44) * L.w / w * .99) + 'px';
    });
    const rot = L.r || 0, stag = L.st != null ? L.st : (anim === 'chars' ? .04 : anim === 'type' ? .035 : .09), dur = L.ad || .6;
    if (L.stamp) el.style.transformOrigin = '50% 50%';
    return {
      at: L.at || 0, el,
      upd(lc) {
        if (lc < 0) { el.style.visibility = 'hidden'; return; }
        el.style.visibility = 'visible';
        let tr = rot ? `rotate(${rot}deg)` : '', op = 1;
        const p = clamp(lc / dur);
        if (anim === 'words' || anim === 'chars') units.forEach((u, i) => { u.style.transform = `translateY(${(1 - E.out(clamp((lc - i * stag) / dur))) * 118}%)`; });
        else if (anim === 'type') units.forEach((u, i) => { u.style.opacity = lc >= i * stag ? 1 : 0; });
        else if (anim === 'fade') { op = p; tr += ` translateY(${(1 - E.out(p)) * 26}px)`; }
        else if (anim === 'wipe') el.style.clipPath = `inset(-20px ${(1 - E.out(p)) * 100}% -20px -20px)`;
        else if (anim === 'stamp') { op = clamp(p * 5); tr += ` scale(${2.4 - 1.4 * E.back(p)})`; }
        el.style.transform = tr; el.style.opacity = (L.op != null ? L.op : 1) * op * outFade(L, lc);
      }
    };
  }

  function mkBar(L, par) {
    const el = $('div', 'bar', par); place(el, L); el.style.background = COL[L.col || 'fg'];
    const dur = L.ad || .7, vert = L.dir === 'y';
    return { at: L.at || 0, el, upd(lc) {
      if (lc < 0) { el.style.visibility = 'hidden'; return; } el.style.visibility = 'visible';
      const p = E.io(clamp(lc / dur)); el.style.transform = vert ? `scaleY(${p})` : `scaleX(${p})`;
      el.style.opacity = (L.op != null ? L.op : 1) * outFade(L, lc);
    } };
  }

  function mkGhost(L, par) {
    const el = $('div', 'L serif', par); place(el, L); el.style.fontSize = L.size + 'px'; el.style.lineHeight = 1; el.style.whiteSpace = 'nowrap';
    el.style.webkitTextStroke = '3px ' + (L.col ? COL[L.col] : 'var(--fg)'); el.style.color = 'transparent'; el.textContent = L.t;
    const dr = L.drift || [-30, 0];
    return { at: L.at || 0, el, upd(lc, sc, sd) {
      if (lc < 0) { el.style.visibility = 'hidden'; return; } el.style.visibility = 'visible';
      const k = clamp(lc / (sd - (L.at || 0)));
      el.style.opacity = (L.op != null ? L.op : .12) * clamp(lc / .8);
      el.style.transform = `translate(${dr[0] * k}px,${dr[1] * k}px)`;
    } };
  }

  function mkPhoto(L, par) {
    const w = L.w, h = L.h || Math.round(w * 9 / 16);
    const root = $('div', 'L', par); place(root, { x: L.x, y: L.y, w, h });
    const ph = $('div', 'ph', root); ph.style.inset = '0';
    const inn = $('div', 'ph-in', ph);
    const miss = $('div', 'miss', inn); miss.innerHTML = '<b>FOTO BELUM ADA</b><span>' + L.src + '</span>';
    const img = $('img', '', inn); img.style.objectPosition = L.pos || 'center center';
    imgPromises.push(new Promise(res => { img.onload = () => res(); img.onerror = () => { img.style.display = 'none'; res(); }; img.src = L.src; }));
    let cap = null;
    if (L.cap) { cap = $('div', 'cap', root); cap.textContent = L.cap; if (L.capc) { cap.style.background = COL[L.capc]; cap.style.color = L.capc === 'ochre' ? '#1E1D1A' : '#F4F0E8'; } }
    const kb = L.kb || [1.06, 1.17, -1.6, .8, 1.6, -.8], rot = L.r || 0, dur = L.ad || .7;
    return { at: L.at || 0, el: root, upd(lc, sc, sd) {
      if (lc < 0) { root.style.visibility = 'hidden'; return; } root.style.visibility = 'visible';
      const p = clamp(lc / dur), k = clamp(lc / Math.max(.1, sd - (L.at || 0)));
      root.style.opacity = clamp(p * 3) * outFade(L, lc);
      root.style.transform = `translate(${L.from ? (1 - E.out(p)) * L.from[0] : 0}px,${L.from ? (1 - E.out(p)) * L.from[1] : (1 - E.out(p)) * 34}px) rotate(${rot}deg)`;
      inn.style.clipPath = `inset(0 ${(1 - E.out(p)) * 100}% 0 0)`;
      img.style.transform = `translate(${lerp(kb[2], kb[4], k)}%,${lerp(kb[3], kb[5], k)}%) scale(${lerp(kb[0], kb[1], k)})`;
      if (cap) cap.style.opacity = clamp((lc - dur * .6) / .3);
    } };
  }

  function mkCards(L, par) {
    const root = $('div', 'L', par); place(root, { x: L.x, y: L.y });
    const cols = L.cols || L.items.length, step = L.step || .35, dur = L.ad || .6, els = [];
    L.items.forEach((it, i) => {
      const c = $('div', 'card', root);
      c.style.left = (i % cols) * (L.w + L.gap) + 'px'; c.style.top = Math.floor(i / cols) * (L.h + L.gap) + 'px';
      c.style.width = L.w + 'px'; c.style.height = L.h + 'px';
      if (it.hi) { c.style.background = COL[it.hi === true ? 'terra' : it.hi]; c.style.borderColor = 'transparent'; c.style.color = it.hi === 'ochre' ? '#1E1D1A' : '#F4F0E8'; }
      if (it.h) { const a = $('div', 'ch', c); a.textContent = it.h; if (it.hi) a.style.color = 'inherit'; a.style.fontSize = (L.hs || 26) + 'px'; }
      if (it.b) { const b = $('div', 'cb', c); b.textContent = it.b; b.style.fontSize = (it.bs || L.bs || 90) + 'px'; b.style.marginTop = '6px'; if (it.bc && !it.hi) b.style.color = COL[it.bc]; fitTasks.push(() => { const m = L.w - 52; b.style.whiteSpace = 'nowrap'; b.style.display = 'inline-block'; const bw = b.offsetWidth; if (bw > m) b.style.fontSize = (it.bs || L.bs || 90) * m / bw + 'px'; }); }
      if (it.s) { const s = $('div', 'cs', c); s.textContent = it.s; s.style.fontSize = (L.ss || 34) + 'px'; }
      els.push(c);
    });
    return { at: L.at || 0, el: root, upd(lc) {
      root.style.opacity = outFade(L, lc);
      els.forEach((c, i) => {
        const p = clamp((lc - i * step) / dur);
        c.style.visibility = p > 0 ? 'visible' : 'hidden';
        c.style.opacity = clamp(p * 3); c.style.transform = `translateY(${(1 - E.out(p)) * 50}px)`;
        c.style.clipPath = `inset(0 ${(1 - E.out(p)) * 100}% 0 0)`;
      });
    } };
  }

  function mkSteps(L, par) {
    const root = $('div', 'L', par); place(root, { x: L.x, y: L.y });
    const gap = L.gap || 150, step = L.step || .8, dur = .6, n = L.items.length, ys = L.ysz || 40, ts = L.size || 44, ycol = L.ycol || 190;
    const line = $('div', 'bar', root); line.style.left = (ycol + 21) + 'px'; line.style.top = '14px'; line.style.width = '4px'; line.style.height = ((n - 1) * gap) + 'px'; line.style.background = 'var(--fg)'; line.style.opacity = .55;
    const rows = L.items.map((it, i) => {
      const r = $('div', 'L', root); r.style.top = i * gap + 'px'; r.style.left = '0'; r.style.width = L.w + 'px';
      const y = $('div', 'L mono c-ochre', r); y.textContent = it.y; y.style.fontSize = ys + 'px'; y.style.width = ycol + 'px'; y.style.textAlign = 'right'; y.style.top = '2px'; y.style.left = '0'; y.style.letterSpacing = '0';
      const d = $('div', 'L', r); d.style.left = ycol + 14 + 'px'; d.style.top = '8px'; d.style.width = '18px'; d.style.height = '18px'; d.style.background = it.hi ? 'var(--terra)' : 'var(--fg)'; d.style.transform = 'rotate(45deg)';
      const t = $('div', 'L body', r); t.style.left = ycol + 56 + 'px'; t.style.top = '0'; t.style.width = (L.w - ycol - 56) + 'px'; t.style.fontSize = ts + 'px'; t.style.fontWeight = 700; t.innerHTML = '<span></span>'; t.firstChild.textContent = it.t;
      if (it.hi) t.firstChild.style.color = 'var(--acc)';
      if (it.s) { const s = $('div', '', t); s.textContent = it.s; s.style.fontSize = (L.ssz || 34) + 'px'; s.style.fontWeight = 600; s.style.color = 'var(--mut)'; s.style.marginTop = '4px'; }
      return r;
    });
    return { at: L.at || 0, el: root, upd(lc) {
      root.style.opacity = outFade(L, lc);
      line.style.transform = `scaleY(${E.io(clamp(lc / (step * n)))})`; line.style.transformOrigin = '0 0';
      rows.forEach((r, i) => { const p = clamp((lc - i * step) / dur); r.style.visibility = p > 0 ? 'visible' : 'hidden'; r.style.opacity = clamp(p * 3); r.style.transform = `translateX(${(1 - E.out(p)) * -60}px)`; });
    } };
  }

  // penghitung 1..17 dengan sel-sel negara (Tahun Afrika 1960)
  function mkTally(L, par) {
    const root = $('div', 'L', par); place(root, { x: 0, y: 0 });
    const n = L.items.length, ticks = L.items.map((_, i) => L.t0 + (L.t1 - L.t0) * (1 - Math.pow(1 - (n > 1 ? i / (n - 1) : 0), 1.5)));
    const cells = L.items.map((it, i) => {
      const c = $('div', 'cell', root); c.style.left = L.gx + (i % L.cols) * (L.cw + L.gap) + 'px'; c.style.top = L.gy + Math.floor(i / L.cols) * (L.ch + L.gap) + 'px';
      c.style.width = L.cw + 'px'; c.style.height = L.ch + 'px'; c.style.flexDirection = 'column';
      const a = $('div', 'mono', c); a.textContent = String(i + 1).padStart(2, '0'); a.style.fontSize = '30px'; a.style.color = 'var(--ochre)'; a.style.letterSpacing = '0';
      const b = $('div', '', c); b.textContent = it[0]; b.style.fontSize = '36px'; b.style.lineHeight = '1.05'; b.style.whiteSpace = 'nowrap';
      fitTasks.push(() => { b.style.display = 'inline-block'; const bw = b.offsetWidth, m = L.cw - 22; if (bw > m) b.style.fontSize = 36 * m / bw + 'px'; });
      return c;
    });
    const big = $('div', 'L cond', root); big.style.left = L.nx + 'px'; big.style.top = L.ny + 'px'; big.style.fontSize = L.nsize + 'px'; big.style.lineHeight = '.9'; big.style.fontWeight = 800; big.style.color = 'var(--acc)'; big.style.width = L.nw + 'px';
    const lab = $('div', 'L cond', root); lab.style.left = L.nx + 'px'; lab.style.top = (L.ny + L.nsize * .92) + 'px'; lab.style.fontSize = '60px'; lab.style.width = L.nw + 'px'; lab.textContent = L.label;
    const call = $('div', 'L cond', root); call.style.left = L.nx + 'px'; call.style.top = L.cy + 'px'; call.style.fontSize = '100px'; call.style.fontWeight = 800; call.style.width = L.nw + 'px'; call.style.whiteSpace = 'nowrap';
    const dt = $('div', 'L mono c-ochre', root); dt.style.left = L.nx + 'px'; dt.style.top = (L.cy + 100) + 'px'; dt.style.fontSize = '36px'; dt.style.whiteSpace = 'nowrap';
        return { at: L.at || 0, el: root, upd(lc) {
      let cnt = 0; ticks.forEach(tk => { if (lc >= tk) cnt++; });
      cells.forEach((c, i) => {
        const age = lc - ticks[i], on = age >= 0, p = clamp(age / .35);
        c.style.opacity = on ? 1 : .22; c.style.background = on ? (i === cnt - 1 ? 'var(--terra)' : 'var(--card)') : 'transparent';
        c.style.color = on && i === cnt - 1 ? '#F4F0E8' : 'var(--fg)'; c.style.borderColor = on ? 'var(--rule)' : 'var(--mut)';
        c.style.transform = on ? `scale(${1 + .10 * (1 - E.out(p))})` : 'none';
      });
      big.textContent = String(cnt).padStart(2, '0');
      const last = cnt ? ticks[cnt - 1] : 0; big.style.transform = `scale(${1 + .08 * Math.max(0, 1 - (lc - last) / .25)})`; big.style.transformOrigin = '0 100%';
      if (cnt) { call.textContent = L.items[cnt - 1][0].toUpperCase(); dt.textContent = L.items[cnt - 1][1]; call.style.opacity = clamp(1 - (lc - last) / 4 + .5); } else { call.textContent = ''; dt.textContent = ''; }
      root.style.opacity = outFade(L, lc);
    } };
  }

  const MK = { text: mkText, bar: mkBar, ghost: mkGhost, photo: mkPhoto, cards: mkCards, steps: mkSteps, tally: mkTally };

  // ---------- bangun scene ----------
  TL.scenes.forEach((s, si) => {
    s.el = $('div', 'scene', scenesEl); s.layers = (s.layers || []).map(L => MK[L.type](L, s.el));
    s.theme = s.theme || 'paper';
    const prev = TL.scenes[si - 1];
    s.hasWipe = si > 0 && s.wipe !== false && (s.wipe === true || prev.ch !== s.ch || prev.theme !== s.theme);
  });

  // ---------- wipe ----------
  const wp = $('div', 'L', wipeEl); wp.style.cssText = 'left:0;top:0;width:1920px;height:1080px;visibility:hidden;overflow:hidden';
  const wpEdge = $('div', 'L', wp); wpEdge.style.cssText = 'right:0;left:auto;top:0;width:26px;height:1080px;background:#1E1D1A';
  const wpK = $('div', 'L mono', wp); wpK.style.cssText = 'left:140px;top:380px;font-size:40px;letter-spacing:.2em';
  const wpT = $('div', 'L serif', wp); wpT.style.cssText = 'left:136px;top:440px;font-size:170px;white-space:nowrap;line-height:1';
  const wpS = $('div', 'L mono', wp); wpS.style.cssText = 'left:140px;top:660px;font-size:34px;letter-spacing:.14em;opacity:.8';
  function wipeAt(t, f) {
    let sc = null; for (const s of TL.scenes) if (s.hasWipe && t > s.t0 - .6 && t < s.t0 + .6) { sc = s; break; }
    if (!sc) { wp.style.visibility = 'hidden'; return; }
    const prev = TL.scenes[TL.scenes.indexOf(sc) - 1], toCoal = sc.theme === 'coal';
    wp.style.visibility = 'visible'; wp.style.background = toCoal ? '#B34430' : '#C9922C'; wp.style.color = toCoal ? '#F4F0E8' : '#1E1D1A';
    const newCh = prev.ch !== sc.ch;
    wpK.textContent = newCh ? 'BABAK ' + String(sc.ch).padStart(2, '0') + ' / 06' : 'LANJUT';
    wpT.textContent = newCh ? TL.chapters[sc.ch].name : (sc.wlabel || ''); wpS.textContent = sc.rec || '';
    let x; const T0 = sc.t0;
    if (t < T0 + .05) x = -W + W * E.out(clamp((t - (T0 - .55)) / .4)); else x = W * E.in(clamp((t - (T0 + .05)) / .45));
    wp.style.transform = `translateX(${x}px)`;
    wpT.style.fontSize = '170px';
    const w = wpT.offsetWidth; if (w > 1500) wpT.style.fontSize = (170 * 1500 / w) + 'px';
  }

  // ---------- HUD ----------
  const hRec = $('div', 'dot', hudEl); hRec.style.cssText = 'left:60px;top:38px';
  const hTL = $('div', 'tl', hudEl); hTL.style.left = '92px'; hTL.textContent = 'REC  SP';
  const hTR = $('div', 'tr', hudEl), hBL = $('div', 'bl', hudEl), hBR = $('div', 'br', hudEl);
  const Y0 = 1945, Y1 = 1994, LX = 420, LW = 800;
  const hLine = $('div', 'yr', hudEl); const hFill = $('div', 'yr', hudEl); hFill.style.height = '6px'; hFill.style.top = '998px'; hFill.style.opacity = .95; hFill.style.background = 'var(--terra)'; hFill.style.transformOrigin = '0 0';
  hLine.style.left = LX + 'px'; hLine.style.right = 'auto'; hLine.style.width = LW + 'px'; hFill.style.left = LX + 'px'; hFill.style.right = 'auto'; hFill.style.width = LW + 'px';
  [1945, 1950, 1955, 1960, 1965, 1970, 1975, 1980, 1985, 1990, 1994].forEach(y => {
    const tk = $('div', 'tk', hudEl); tk.style.left = (LX + (y - Y0) / (Y1 - Y0) * LW) + 'px';
    if ([1945, 1960, 1975, 1994].includes(y)) { const l = $('div', 'tl2', hudEl); l.style.left = (LX + (y - Y0) / (Y1 - Y0) * LW) + 'px'; l.textContent = y; }
  });
  const hMk = $('div', 'mk', hudEl), hYL = $('div', '', hudEl); hYL.style.cssText = 'left:' + (LX + LW + 34) + 'px;top:984px;font-size:34px';
  function yearAt(t, si) {
    const s = TL.scenes[si], py = si > 0 ? TL.scenes[si - 1].yr : s.yr; return lerp(py || s.yr, s.yr, E.io(clamp((t - s.t0) / 1.0)));
  }
  function tc(t) { const f = Math.floor(t * FPS + 1e-6), s = Math.floor(f / FPS); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') + ':' + String(f % FPS).padStart(2, '0'); }

  // ---------- efek VHS ----------
  const gcv = document.getElementById('grain'), gctx = gcv.getContext('2d');
  const grainTiles = [];
  for (let k = 0; k < 6; k++) {
    const id = gctx.createImageData(480, 270), d = id.data;
    for (let i = 0; i < 480 * 270; i++) {
      const r = hash(k * 1000003 + i), o = i * 4, dark = hash(k * 77 + i * 3 + 1) > .5;
      d[o] = d[o + 1] = d[o + 2] = dark ? 20 : 235; d[o + 3] = r > .93 ? Math.floor((r - .93) / .07 * 40) : 0;
    }
    grainTiles.push(id);
  }
  const roll = document.getElementById('roll'), trackEl = document.getElementById('track');
  const glEv = []; TL.scenes.forEach(s => { if (s.hasWipe) glEv.push(s.t0 + .05); (s.gl || []).forEach(g => glEv.push(s.t0 + g)); });
  function glitch(t) { let v = 0; for (const te of glEv) { const dt = t - te; if (dt >= -.12 && dt <= .45) v = Math.max(v, 1 - (dt + .12) / .57); } return v; }

  // ---------- render ----------
  let cur = -1;
  function findScene(t) { for (let i = 0; i < TL.scenes.length; i++) if (t < TL.scenes[i].t1) return i; return TL.scenes.length - 1; }
  function render(t) {
    t = clamp(t, 0, TL.total - 1e-4);
    const f = Math.floor(t * FPS + 1e-6), si = findScene(t), s = TL.scenes[si];
    if (si !== cur) { if (cur >= 0) TL.scenes[cur].el.style.display = 'none'; cur = si; s.el.style.display = 'block'; }
    TL.scenes.forEach((o, i) => { if (i !== si) o.el.style.display = 'none'; });
    stage.className = (s.theme === 'coal' ? 'coal' : 'paper');
    const lc = t - s.t0; s.layers.forEach(l => l.upd(lc - l.at, lc, s.d));
        wipeAt(t, f);
    // hud
    const ch = TL.chapters[s.ch];
    hRec.style.opacity = Math.floor(t * 1.5) % 2 ? .25 : 1;
    hTR.textContent = s.rec || ''; hBL.textContent = 'TC ' + tc(t); hBR.textContent = 'BABAK ' + s.ch + '/6 · ' + ch.name;
    const yy = yearAt(t, si), kx = (clamp(yy, Y0, Y1) - Y0) / (Y1 - Y0);
    hMk.style.left = (LX + kx * LW) + 'px'; hFill.style.transform = `scaleX(${kx})`; hYL.textContent = Math.round(yy);
    // glitch
    const g = glitch(t);
    if (g > 0) {
      stage.classList.add('gl'); stage.style.setProperty('--sp', (1.5 + 4.5 * g * hash(f * 7 + 1)).toFixed(2) + 'px');
      world.style.transform = `translateX(${((hash(f * 3 + 2) - .5) * 30 * g).toFixed(1)}px) skewX(${((hash(f * 5 + 3) - .5) * 1.4 * g).toFixed(2)}deg)`;
      trackEl.style.opacity = .55 * g; trackEl.style.top = Math.floor(hash(f * 11 + 4) * 1000) + 'px'; trackEl.style.height = (40 + hash(f + 9) * 90) + 'px';
    } else { world.style.transform = 'none'; trackEl.style.opacity = 0; }
    // grain + roll
    gctx.putImageData(grainTiles[Math.floor(hash((f >> 1) + 13) * 6)], 0, 0);
    roll.style.top = ((t * 110) % 1500 - 260) + 'px';
  }
  window.seekTo = t => { render(t); return t; };

  // ---------- siap & preview ----------
  const q = new URLSearchParams(location.search), R = q.has('render');
  if (R) document.body.classList.add('render');
  function fitStage() { if (R) { stage.style.transform = 'none'; return; } const s = Math.min(innerWidth / W, (innerHeight - 34) / H); stage.style.transform = `translate(${(innerWidth - W * s) / 2}px,0) scale(${s})`; }
  addEventListener('resize', fitStage); fitStage();
  const FONTS = ['900 100px "Playfair Display"', '700 40px "Barlow Condensed"', '800 40px "Barlow Condensed"', '600 40px "Barlow"', '700 40px "Barlow"', '600 30px "IBM Plex Mono"'];
  Promise.race([Promise.all(FONTS.map(f => document.fonts.load(f).catch(() => 0))), new Promise(r => setTimeout(r, 6000))])
    .then(() => Promise.race([Promise.all(imgPromises), new Promise(r => setTimeout(r, 15000))]))
      .then(() => { TL.scenes.forEach(o => o.el.style.display = 'block'); fitTasks.forEach(fn => fn()); TL.scenes.forEach(o => o.el.style.display = 'none'); render(+q.get('t') || 0); window.__ready = true; startPreview(); });

  function startPreview() {
    if (R) return;
    const rng = document.getElementById('rng'), lbl = document.getElementById('lbl'); rng.max = TL.total;
    let playing = true, base = (+q.get('t') || 0), t0 = performance.now();
    const tick = () => { if (playing) { const t = base + (performance.now() - t0) / 1000; if (t >= TL.total) { base = 0; t0 = performance.now(); } else { render(t); rng.value = t; lbl.textContent = t.toFixed(1) + ' / ' + TL.total; } } requestAnimationFrame(tick); };
    rng.addEventListener('input', () => { base = +rng.value; t0 = performance.now(); render(base); lbl.textContent = base.toFixed(1); });
    stage.addEventListener('click', () => { playing = !playing; if (playing) { t0 = performance.now(); base = +rng.value; } });
    requestAnimationFrame(tick);
  }
})();
