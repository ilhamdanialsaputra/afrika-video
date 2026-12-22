/* ENGINE: semua visual = fungsi dari waktu t (detik). Tanpa Math.random, tanpa audio.
   window.seekTo(t) -> gambar frame pada detik t (dipakai render.js).
   Data materi ada di timeline.js. */
(function () {
  const TL = window.TL, W = 1920, H = 1080, FPS = 30;
  const stage = document.getElementById('stage'), world = document.getElementById('world');
  const scenesEl = document.getElementById('scenes'), wipeEl = document.getElementById('wipe'), hudEl = document.getElementById('hud');
  const $ = (tag, cls, par) => { const e = document.createElement(tag); if (cls) e.className = cls; if (par) par.appendChild(e); return e; };
  const { clamp, lerp, E, hash, particles, TRD, transition, reset } = window.FX;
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
    const hls = [...el.querySelectorAll('.hl')];
    const cur = anim === 'type' ? $('span', 'cursor', host) : null;
    return {
      at: L.at || 0, el,
      upd(lc) {
        if (lc < 0) { el.style.visibility = 'hidden'; return; }
        el.style.visibility = 'visible';
        let tr = rot ? `rotate(${rot}deg)` : '', op = 1;
        const p = clamp(lc / dur);
        if (anim === 'words') units.forEach((u, i) => { const q = E.out(clamp((lc - i * stag) / dur)); u.style.transform = q < 1 ? `translateY(${(1 - q) * 118}%) rotate(${(1 - q) * 5}deg)` : 'none'; });
        else if (anim === 'chars') units.forEach((u, i) => { const q = clamp((lc - i * stag) / dur); u.style.transform = q < 1 ? `translateY(${(1 - E.out(q)) * 118}%) scale(${1 + .5 * (1 - E.out(q))})` : 'none'; });
        else if (anim === 'type') {
          let n = 0; units.forEach((u, i) => { const on = lc >= i * stag; u.style.visibility = on ? 'inherit' : 'hidden'; if (on) n = i + 1; });
          const done = lc - units.length * stag;
          if (n && n < units.length) units[n - 1].after(cur); else host.appendChild(cur);
          cur.style.visibility = done < 1.2 && Math.floor(lc * 4) % 2 === 0 ? 'inherit' : 'hidden';
        }
        else if (anim === 'fade') { op = p; if (p < 1) tr += ` translateY(${(1 - E.out(p)) * 26}px)`; }
        else if (anim === 'stamp') { op = clamp(p * 5); tr += ` scale(${2.4 - 1.4 * E.back(p)})`; }
        hls.forEach(h => h.style.setProperty('--u', (E.io(clamp((lc - dur - .35) / .7)) * 100).toFixed(2) + '%'));
        el.style.transform = tr || 'none'; el.style.opacity = (L.op != null ? L.op : 1) * op * outFade(L, lc);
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
      el.style.transform = `translate(${dr[0] * 3.2 * (k - .35)}px,${dr[1] * k}px) scale(${1 + .09 * k})`;
    } };
  }

  function loadImg(img, src) {
    return new Promise(res => { img.onload = () => (img.decode ? img.decode() : Promise.resolve()).then(() => res(true), () => res(true)); img.onerror = () => res(false); img.src = src; });
  }
  let nPhoto = 0;
  function mkPhoto(L, par) {
    const w = L.w, h = L.h || Math.round(w * 9 / 16), id = nPhoto++;
    const root = $('div', 'L', par); place(root, { x: L.x, y: L.y, w, h }); root.style.transformOrigin = '50% 50%';
    const sh = $('img', 'shadow', root); sh.src = 'assets/_gen/shadow.png'; sh.onerror = () => sh.remove();
    sh.style.cssText = `left:${-w * .09}px;top:${-h * .09 + 26}px;width:${w * 1.18}px;height:${h * 1.18}px`;
    const s2 = $('div', 'sheet', root), s1 = $('div', 'sheet', root);
    const mat = $('img', 'mat', root); mat.src = 'assets/_gen/torn.png'; mat.onerror = () => mat.remove();
    mat.style.cssText = `left:-24px;top:-24px;width:${w + 48}px;height:${h + 48}px`;
    const ph = $('div', 'ph', root); ph.style.inset = '0';
    const inn = $('div', 'ph-in', ph);
    const miss = $('div', 'miss', inn);
    const base = $('img', '', inn); let fg = null, cap = null;
    const tape = [$('div', 'tape', root), $('div', 'tape', root)];
    tape[0].style.cssText = `left:-58px;top:-14px;transform:rotate(-38deg)`;
    tape[1].style.cssText = `right:-58px;top:-14px;transform:rotate(38deg)`;
    if (L.cap) { cap = $('div', 'cap', root); }
    // daftar sumber: foto utama, lalu cadangan lama (keterangan ikut foto yang benar-benar dipakai)
    const srcs = [[L.src, L.cap, L.pos]].concat(L.alt ? [['assets/' + L.alt[0], L.alt[1], L.alt[2] || L.pos]] : []);
    imgPromises.push((async () => {
      for (const [src, text, pos] of srcs) {
        base.style.objectPosition = pos || 'center center';
        if (!await loadImg(base, src)) continue;
        if (cap) cap.textContent = text;
        const file = src.split('/').pop(), stem = file.replace(/\.\w+$/, '');
        if (L.depth && window.GEN && window.GEN.layers.includes(file)) {
          fg = $('img', '', inn); fg.style.objectPosition = base.style.objectPosition;
          if (await loadImg(fg, `assets/_gen/${stem}-fg.webp`)) await loadImg(base, `assets/_gen/${stem}-bg.jpg`); else { fg.remove(); fg = null; }
        }
        return;
      }
      base.style.display = 'none'; if (cap) cap.textContent = L.cap;
      miss.innerHTML = '<b>FOTO BELUM ADA</b><span>' + L.src + '</span>';
    })());
    const kb = L.kb || [1.06, 1.17, -1.6, .8, 1.6, -.8], rot = L.r || 0, dur = L.ad || 1.0;
    const side = L.x + w / 2 > 960 ? 1 : -1, flat = /peta/.test(L.src);
    return { at: L.at || 0, el: root, upd(lc, sc, sd) {
      if (lc < 0) { root.style.visibility = 'hidden'; return; } root.style.visibility = 'visible';
      const q = E.out(clamp(lc / dur)), k = clamp(lc / Math.max(.1, sd - (L.at || 0)));
      root.style.opacity = clamp(lc / .25) * outFade(L, lc);
      // datang dari kedalaman, lalu melayang pelan di ruang 3D
      const z = -1100 * (1 - q) + 30 * k, ry = side * -34 * (1 - q) + (flat ? 1.5 : 4) * side * (1 - 2 * k) * .7, rx = 9 * (1 - q) + Math.sin(lc * .45 + id) * (flat ? .4 : 1.1);
      root.style.transform = `perspective(1800px) translate3d(${(side * 160 * (1 - q)).toFixed(2)}px,${(Math.sin(lc * .6 + id) * 4).toFixed(2)}px,${z.toFixed(2)}px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) rotate(${rot}deg)`;
      s1.style.transform = `translate(${14 * q}px,${12 * q}px) rotate(${1.8 * q * side}deg)`; s2.style.transform = `translate(${-10 * q}px,${18 * q}px) rotate(${-2.4 * q * side}deg)`;
      s2.style.opacity = .7;
      const bs = lerp(kb[0], kb[1], k), bx = lerp(kb[2], kb[4], k), by = lerp(kb[3], kb[5], k);
      base.style.transform = `translate(${bx}%,${by}%) scale(${bs})`;
      if (fg) fg.style.transform = `translate(${bx * .55}%,${by * .55}%) scale(${bs + .028 * k})`;
      tape.forEach((tp, i) => tp.style.opacity = clamp((lc - dur * .7 - i * .12) / .15));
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
      if (it.b) { const b = $('div', 'cb', c); b.textContent = it.b; if (/^\d{4}$/.test(it.b)) c._roll = [b, +it.b]; b.style.fontSize = (it.bs || L.bs || 90) + 'px'; b.style.marginTop = '6px'; if (it.bc && !it.hi) b.style.color = COL[it.bc]; fitTasks.push(() => { const m = L.w - 52; b.style.whiteSpace = 'nowrap'; b.style.display = 'inline-block'; const bw = b.offsetWidth; if (bw > m) b.style.fontSize = (it.bs || L.bs || 90) * m / bw + 'px'; }); }
      if (it.s) { const s = $('div', 'cs', c); s.textContent = it.s; s.style.fontSize = (L.ss || 34) + 'px'; }
      els.push(c);
    });
    return { at: L.at || 0, el: root, upd(lc) {
      root.style.opacity = outFade(L, lc);
      els.forEach((c, i) => {
        const p = clamp((lc - i * step) / dur);
        c.style.visibility = p > 0 ? 'inherit' : 'hidden';
        c.style.opacity = clamp(p * 3); c.style.transformOrigin = '50% 0';
        c.style.transform = p < 1 ? `perspective(1400px) rotateX(${-78 * (1 - E.back(p))}deg) translateY(${(1 - E.out(p)) * 40}px)` : 'none';
        if (c._roll) c._roll[0].textContent = c._roll[1] - Math.round(40 * (1 - E.out(clamp((lc - i * step) / 1.2))));
      });
    } };
  }

  function mkSteps(L, par) {
    const root = $('div', 'L', par); place(root, { x: L.x, y: L.y });
    const gap = L.gap || 150, step = L.step || .8, dur = .6, n = L.items.length, ys = L.ysz || 40, ts = L.size || 44, ycol = L.ycol || 190;
    const line = $('div', 'bar', root); line.style.left = (ycol + 21) + 'px'; line.style.top = '14px'; line.style.width = '4px'; line.style.height = ((n - 1) * gap) + 'px'; line.style.background = 'var(--fg)'; line.style.opacity = .55;
    const head = $('div', 'L', root); head.style.cssText = `left:${ycol + 15}px;width:16px;height:16px;background:var(--ochre)`;
    const rows = L.items.map((it, i) => {
      const r = $('div', 'L', root); r.style.top = i * gap + 'px'; r.style.left = '0'; r.style.width = L.w + 'px';
      const y = $('div', 'L mono c-ochre', r); y.textContent = it.y; y.style.fontSize = ys + 'px'; y.style.width = ycol + 'px'; y.style.textAlign = 'right'; y.style.top = '2px'; y.style.left = '0'; y.style.letterSpacing = '0';
      const d = $('div', 'L', r); d.style.left = ycol + 14 + 'px'; d.style.top = '8px'; d.style.width = '18px'; d.style.height = '18px'; d.style.background = it.hi ? 'var(--terra)' : 'var(--fg)'; d.style.transform = 'rotate(45deg)';
      if (/^\d{4}$/.test(it.y)) r._roll = [y, +it.y];
      const t = $('div', 'L body', r); t.style.left = ycol + 56 + 'px'; t.style.top = '0'; t.style.width = (L.w - ycol - 56) + 'px'; t.style.fontSize = ts + 'px'; t.style.fontWeight = 700; t.innerHTML = '<span></span>'; t.firstChild.textContent = it.t;
      if (it.hi) t.firstChild.style.color = 'var(--acc)';
      if (it.s) { const s = $('div', '', t); s.textContent = it.s; s.style.fontSize = Math.max(38, L.ssz || 38) + 'px'; s.style.fontWeight = 600; s.style.color = 'var(--mut)'; s.style.marginTop = '4px'; }
      return r;
    });
    return { at: L.at || 0, el: root, upd(lc) {
      root.style.opacity = outFade(L, lc);
      line.style.transform = `scaleY(${E.io(clamp(lc / (step * n)))})`; line.style.transformOrigin = '0 0';
      const hk = E.io(clamp(lc / (step * n))); head.style.top = (14 + (n - 1) * gap * hk - 8) + 'px'; head.style.opacity = hk > 0 && hk < 1 ? 1 : 0;
      rows.forEach((r, i) => { const p = clamp((lc - i * step) / dur); r.style.visibility = p > 0 ? 'inherit' : 'hidden'; r.style.opacity = clamp(p * 3); r.style.transformOrigin = '0 50%'; r.style.transform = p < 1 ? `perspective(1200px) translateX(${(1 - E.out(p)) * -70}px) rotateY(${(1 - E.out(p)) * 38}deg)` : 'none'; if (r._roll) r._roll[0].textContent = r._roll[1] - Math.round(12 * (1 - E.out(clamp((lc - i * step) / .9)))); });
    } };
  }

  // penghitung 1..17 (Tahun Afrika 1960): intro angka raksasa, sentakan tiap angka, klimaks di 17
  function mkTally(L, par) {
    const root = $('div', 'L', par); root.style.cssText = 'left:0;top:0;width:1920px;height:1080px';
    const n = L.items.length, ticks = L.items.map((_, i) => L.t0 + (L.t1 - L.t0) * (1 - Math.pow(1 - (n > 1 ? i / (n - 1) : 0), 1.5)));
    const div = (cls, css, par2, text) => { const e = $('div', cls, par2 || root); e.style.cssText = css; if (text != null) e.textContent = text; return e; };
    const box = div('L', 'left:0;top:0;width:1920px;height:1080px');
    const ring = div('L', 'border:6px solid var(--ochre);border-radius:50%', box);
    const cells = L.items.map((it, i) => {
      const c = div('cell', `left:${L.gx + (i % L.cols) * (L.cw + L.gap)}px;top:${L.gy + Math.floor(i / L.cols) * (L.ch + L.gap)}px;width:${L.cw}px;height:${L.ch}px;flex-direction:column`, box);
      div('mono', 'font-size:28px;color:var(--ochre);letter-spacing:0', c, String(i + 1).padStart(2, '0'));
      const b = div('', 'font-size:40px;line-height:1.05;white-space:nowrap', c, it[0]);
      fitTasks.push(() => { b.style.display = 'inline-block'; const bw = b.offsetWidth, m = L.cw - 18; if (bw > m) b.style.fontSize = 40 * m / bw + 'px'; });
      return c;
    });
    const big = div('L cond', `left:${L.nx}px;top:${L.ny}px;font-size:${L.nsize}px;line-height:.9;font-weight:800;color:var(--acc);transform-origin:0 100%`, box);
    div('L cond', `left:${L.nx}px;top:${L.ny + L.nsize * .92}px;font-size:60px;white-space:nowrap`, box, L.label);
    const call = div('L cond', `left:${L.nx}px;top:${L.cy}px;font-size:88px;font-weight:800;white-space:nowrap`, box);
    const dt = div('L mono c-ochre', `left:${L.nx}px;top:${L.cy + 100}px;font-size:40px;white-space:nowrap`, box);
    const year = div('L cond', 'left:100px;top:170px;font-size:250px;font-weight:800;line-height:1;transform-origin:0 0;white-space:nowrap', root, '1960');
    const fin = div('L', 'left:0;top:0;width:1920px;height:1080px;background:#1E1D1A;color:#F4F0E8;overflow:hidden');
    const rays = []; for (let i = 0; i < 36; i++) rays.push(div('L', `left:960px;top:470px;width:1200px;height:${i % 3 ? 3 : 9}px;background:${i % 2 ? '#C9922C' : '#B34430'};opacity:.55;transform-origin:0 50%`, fin));
    div('L', 'left:510px;top:70px;width:900px;height:800px;border-radius:50%;background:#1E1D1A', fin);
    const num = div('L cond', 'left:0;top:70px;width:1920px;text-align:center;font-size:640px;font-weight:800;line-height:1;color:#C9922C;transform-origin:50% 55%', fin, '17');
    const f1 = div('L cond', 'left:0;top:730px;width:1920px;text-align:center;font-size:120px;font-weight:800;line-height:1', fin, 'NEGARA MERDEKA');
    const f2 = div('L mono', 'left:0;top:870px;width:1920px;text-align:center;font-size:48px;line-height:1', fin, 'DALAM SATU TAHUN · 1960');
    let W0 = 0; fitTasks.push(() => { W0 = year.offsetWidth; });
    return { at: L.at || 0, el: root, upd(lc) {
      let cnt = 0; ticks.forEach(tk => { if (lc >= tk) cnt++; });
      const last = cnt ? ticks[cnt - 1] : -9, hit = Math.max(0, 1 - (lc - last) / .3);
      // intro 1960
      const inQ = E.out(clamp((lc - .35) / .55)), mv = E.io(clamp((lc - 2.1) / .7)), sc = lerp(2.6 * (1 + .9 * (1 - inQ)) + .12 * clamp(lc / 2.1), 1, mv);
      const x0 = 960 - W0 * sc / 2 - 100, y0 = 540 - 125 * sc - 170;
      year.style.opacity = clamp((lc - .35) / .2); year.style.transform = `translate(${x0 * (1 - mv)}px,${y0 * (1 - mv)}px) scale(${sc})`;
      box.style.opacity = clamp((lc - 2.4) / .5);
      // sentakan kamera tiap angka
      const amp = hit * (3 + cnt * .7), fr = Math.floor(lc * 30);
      box.style.transform = amp > 0 ? `translate(${((hash(fr * 3 + 1) - .5) * amp).toFixed(2)}px,${((hash(fr * 5 + 2) - .5) * amp).toFixed(2)}px)` : 'none';
      cells.forEach((c, i) => {
        const age = lc - ticks[i], on = age >= 0, p = clamp(age / .4);
        c.style.opacity = on ? 1 : .2; c.style.background = on ? (i === cnt - 1 ? 'var(--terra)' : 'var(--card)') : 'transparent';
        c.style.color = on && i === cnt - 1 ? '#F4F0E8' : 'var(--fg)'; c.style.borderColor = on ? 'var(--rule)' : 'var(--mut)';
        c.style.transform = on && p < 1 ? `perspective(900px) rotateX(${90 * (1 - E.back(p))}deg) scale(${1 + .15 * (1 - p)})` : 'none';
      });
      big.textContent = String(cnt).padStart(2, '0'); big.style.transform = `scale(${1 + .14 * hit})`;
      call.textContent = cnt ? L.items[cnt - 1][0] : ''; dt.textContent = cnt ? L.items[cnt - 1][1] : '';
      const rk = clamp((lc - last) / .55), R = 60 + 420 * E.out(rk);
      ring.style.cssText += `;left:${L.nx + 130 - R}px;top:${L.ny + 110 - R}px;width:${2 * R}px;height:${2 * R}px;opacity:${cnt ? (1 - rk) * .45 : 0}`;
      // klimaks 17
      const a = lc - (L.t1 + .25);
      fin.style.visibility = a > 0 ? 'inherit' : 'hidden';
      fin.style.clipPath = `circle(${(E.out(clamp(a / .45)) * 2300).toFixed(1)}px at 960px 470px)`;
      num.style.transform = `scale(${2.6 - 1.6 * E.back(clamp((a - .05) / .45))})`;
      rays.forEach((r, i) => { r.style.transform = `rotate(${i * 10 + Math.max(0, a) * 6}deg) translateX(${330 + 80 * (i % 4)}px) scaleX(${E.out(clamp((a - .25 - (i % 5) * .04) / .7))})`; });
      f1.style.opacity = clamp((a - .5) / .2); f2.style.opacity = clamp((a - .85) / .2);
      root.style.opacity = outFade(L, lc);
    } };
  }

  const MK = { text: mkText, bar: mkBar, ghost: mkGhost, photo: mkPhoto, cards: mkCards, steps: mkSteps, tally: mkTally };

  // ---------- bangun scene ----------
  const CYCLE = ['page', 'drop', 'dive', 'tear']; let nc = 0;
  TL.scenes.forEach((s, si) => {
    s.theme = s.theme || 'paper';
    s.el = $('div', 'scene ' + s.theme, scenesEl);
    const ty = (s.layers || []).find(L => L.type === 'tally'); if (ty) s.tallyEnd = ty.t1 + .55;
    const extra = s.bg ? [{ type: 'ghost', t: s.bg, x: 260, y: s.bgy != null ? s.bgy : 560, size: 340, op: .07, drift: [si % 2 ? 90 : -90, -20] }] : [];
    s.layers = extra.concat(s.layers || []).map(L => MK[L.type](L, s.el));
    const prev = TL.scenes[si - 1];
    s.hasWipe = si > 0 && s.wipe !== false && (s.wipe === true || prev.ch !== s.ch || prev.theme !== s.theme);
    s.tr = si > 0 && !s.hasWipe ? (s.tr || CYCLE[nc++ % CYCLE.length]) : null;
  });
  const edge = $('div', 'tr-edge', scenesEl); edge.style.zIndex = 4;

  // ---------- wipe: tiga lembar berkecepatan beda + pita film ----------
  const box = (css, par, text, cls) => { const e = $('div', cls || 'L', par || wipeEl); e.style.cssText = css; if (text) e.textContent = text; return e; };
  const full = 'left:0;top:0;width:1920px;height:1080px;visibility:hidden;overflow:hidden';
  const p1 = box(full + ';background:#1E1D1A'), p2 = box(full + ';background:#EFE9DC'), wp = box(full);
  const holes = 'repeating-linear-gradient(90deg,#EFE9DC 0 34px,transparent 34px 74px)';
  const film = [0, 1].map(i => { const f = box(`left:0;top:${i ? 990 : 0}px;width:1920px;height:90px;background:#1E1D1A`, wp); box(`left:0;top:28px;width:2400px;height:34px;background:${holes}`, f); return f.firstChild; });
  const wpN = box('left:1050px;top:120px;font-size:760px;line-height:1;font-weight:800;opacity:.16', wp, '', 'L cond');
  const wpK = box('left:140px;top:340px;font-size:42px;letter-spacing:.2em', wp, '', 'L mono');
  const wpT = box('left:136px;top:410px;font-size:170px;white-space:nowrap;line-height:1.2', wp, '', 'L serif');
  const wpBar = box('left:140px;top:655px;width:900px;height:10px;background:currentColor;transform-origin:0 0', wp);
  const wpS = box('left:140px;top:700px;font-size:40px;letter-spacing:.1em', wp, '', 'L mono');
  function wipeAt(t) {
    let sc = null; for (const s of TL.scenes) if (s.hasWipe && t > s.t0 - .7 && t < s.t0 + .75) { sc = s; break; }
    [p1, p2, wp].forEach(e => e.style.visibility = sc ? 'inherit' : 'hidden');
    if (!sc) return;
    const prev = TL.scenes[TL.scenes.indexOf(sc) - 1], toCoal = sc.theme === 'coal', T0 = sc.t0;
    wp.style.background = toCoal ? '#B34430' : '#C9922C'; wp.style.color = toCoal ? '#F4F0E8' : '#1E1D1A';
    const newCh = prev.ch !== sc.ch;
    wpK.textContent = newCh ? 'BABAK ' + String(sc.ch).padStart(2, '0') + ' / 06' : 'LANJUT';
    wpT.textContent = newCh ? TL.chapters[sc.ch].name : (sc.wlabel || ''); wpS.textContent = sc.rec || ''; wpN.textContent = sc.ch;
    const pos = lag => t < T0 + .05 ? -1920 + 1920 * E.out(clamp((t - (T0 - .62 + lag)) / .4)) : 1920 * E.in(clamp((t - (T0 + .2 - lag)) / .45));
    [p1, p2, wp].forEach((e, i) => e.style.transform = `translateX(${pos(i * .07).toFixed(2)}px)`);
    film.forEach((f, i) => f.style.transform = `translateX(${-((t * (i ? 620 : 900)) % 444).toFixed(2)}px)`);
    wpT.style.transform = `translateX(${((t - T0) * -60).toFixed(2)}px)`; wpN.style.transform = `translateX(${((t - T0) * -220).toFixed(2)}px)`;
    wpBar.style.transform = `scaleX(${E.io(clamp((t - T0 + .3) / .6))})`;
    wpT.style.fontSize = '170px'; const w = wpT.offsetWidth; if (w > 1500) wpT.style.fontSize = (170 * 1500 / w) + 'px';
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
  const dctx = document.getElementById('dust').getContext('2d', { willReadFrequently: true });
  function findScene(t) { for (let i = 0; i < TL.scenes.length; i++) if (t < TL.scenes[i].t1) return i; return TL.scenes.length - 1; }
  const drawScene = (s, lc) => s.layers.forEach(l => l.upd(lc - l.at, lc, s.d));
  function render(t) {
    t = clamp(t, 0, TL.total - 1e-4);
    const f = Math.floor(t * FPS + 1e-6), si = findScene(t), s = TL.scenes[si], lc = t - s.t0;
    const trans = s.tr && lc < TRD[s.tr] ? s.tr : null;
    TL.scenes.forEach((o, i) => { o.el.style.display = i === si || (trans && i === si - 1) ? 'block' : 'none'; reset(o.el); });
    stage.className = s.theme;
    drawScene(s, lc);
    edge.style.display = 'none';
    if (trans) {
      const prev = TL.scenes[si - 1], p = lc / TRD[trans];
      drawScene(prev, prev.d + lc);
      transition(trans, prev.el, s.el, p);
      if (trans === 'tear') { edge.style.display = 'block'; edge.style.left = (2100 * E.in(p) - 10) + 'px'; edge.style.transform = `rotate(${5 * E.io(p)}deg)`; }
    }
    wipeAt(t);
    const tally = TL.scenes[si].tallyEnd; hudEl.style.color = tally && lc > tally ? '#F4F0E8' : '';
    particles(dctx, t, s.theme === 'coal');
    // hud
    const ch = TL.chapters[s.ch];
    hRec.style.opacity = Math.floor(t * 1.5) % 2 ? .25 : 1;
    hTR.textContent = s.rec || ''; hBL.textContent = 'TC ' + tc(t); hBR.textContent = 'BABAK ' + s.ch + '/6 · ' + ch.name;
    const yy = yearAt(t, si), kx = (clamp(yy, Y0, Y1) - Y0) / (Y1 - Y0);
    hMk.style.left = (LX + kx * LW) + 'px'; hFill.style.transform = `scaleX(${kx})`; hYL.textContent = Math.round(yy);
    // glitch (hanya judul & pergantian babak)
    const g = glitch(t);
    stage.style.setProperty('--sp', (1.5 + 4.5 * g * hash(f * 7 + 1)).toFixed(2) + 'px');
    if (g > 0) {
      stage.classList.add('gl');
      world.style.transform = `translateX(${Math.round((hash(f * 3 + 2) - .5) * 30 * g)}px)`;
      trackEl.style.opacity = .55 * g; trackEl.style.top = Math.floor(hash(f * 11 + 4) * 1000) + 'px'; trackEl.style.height = (40 + hash(f + 9) * 90) + 'px';
    } else { world.style.transform = 'none'; trackEl.style.opacity = 0; }
    // grain + roll
    gctx.putImageData(grainTiles[Math.floor(hash(Math.floor(f / 3) + 13) * 6)], 0, 0);
    roll.style.top = ((t * 110) % 1500 - 260) + 'px';
  }
  window.seekTo = t => {
    if (R) { stage.style.display = 'none'; void stage.offsetHeight; stage.style.display = ''; }
    render(t); return t;
  };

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
