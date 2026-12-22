/* FX: utilitas, partikel, transisi antar-scene. Semua fungsi murni dari waktu. */
(function () {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const E = {
    out: x => 1 - Math.pow(1 - x, 3), in: x => x * x * x,
    io: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
    back: x => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2)
  };
  function hash(n) { n = (n | 0) + 0x9e3779b9; n = Math.imul(n ^ (n >>> 16), 0x85ebca6b); n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35); n ^= n >>> 16; return (n >>> 0) / 4294967296; }

  /* debu + serpihan kertas (lapisan paling depan, hanya di tepi agar teks tetap bersih) */
  function particles(ctx, t, coal) {
    ctx.clearRect(0, 0, 1920, 1080);
    for (let i = 0; i < 46; i++) {
      const sp = 8 + hash(i * 7 + 1) * 22, r = 1.2 + hash(i * 7 + 2) * 2.6;
      const x = (hash(i * 7 + 3) * 1920 + Math.sin(t * .3 + i) * 40 + t * sp * .4) % 1920;
      let y = (hash(i * 7 + 4) * 1080 + t * sp * (coal ? -1 : .5)) % 1080; if (y < 0) y += 1080;
      ctx.globalAlpha = .18 + .22 * hash(i * 7 + 5);
      ctx.fillStyle = coal ? (i % 6 === 0 ? '#B34430' : '#F4F0E8') : '#6b5a38';
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    }
    for (let i = 0; i < 7; i++) {
      const left = i % 2 === 0, x = (left ? 10 : 1868) + hash(i * 13 + 2) * 40 + Math.sin(t * .5 + i * 2) * 14;
      let y = (hash(i * 13 + 3) * 1300 + t * (26 + i * 5)) % 1300 - 110;
      const s = 16 + hash(i * 13 + 4) * 30;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * (.25 + hash(i) * .5) + i); ctx.scale(1, .35 + .65 * Math.abs(Math.cos(t * .8 + i)));
      ctx.globalAlpha = .5; ctx.fillStyle = coal ? (i % 3 ? '#4a463e' : '#B34430') : (i % 3 ? '#cbbf9f' : '#C9922C');
      ctx.beginPath(); ctx.moveTo(-s, -s * .5); ctx.lineTo(s * .7, -s * .8); ctx.lineTo(s, s * .4); ctx.lineTo(-s * .4, s * .8); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  /* TRANSISI: prev = scene lama (dibekukan di akhir), next = scene baru. p: 0..1 */
  const TRD = { page: .9, drop: .8, dive: .8, tear: .8 };
  const jag = (() => { const a = []; for (let i = 0; i <= 30; i++) a.push([(hash(i * 31 + 7) * 46).toFixed(0), (i / 30 * 1080).toFixed(0)]); return a; })();
  const tearClip = 'polygon(' + jag.map(q => q[0] + 'px ' + q[1] + 'px').join(',') + ',1920px 1080px,1920px 0px)';
  function reset(el) { el.style.transform = 'none'; el.style.opacity = 1; el.style.zIndex = 1; el.style.clipPath = 'none'; el.style.filter = 'none'; el.style.transformOrigin = '50% 50%'; el.style.boxShadow = 'none'; }
  function transition(type, prev, next, p) {
    const k = E.io(p);
    if (type === 'page') {
      prev.style.zIndex = 3; prev.style.transformOrigin = '0 50%';
      prev.style.transform = `perspective(2600px) rotateY(${(-96 * k).toFixed(3)}deg)`;
      prev.style.opacity = clamp((1 - p) * 5); prev.style.boxShadow = '40px 0 60px rgba(0,0,0,.35)';
      next.style.transform = `scale(${.965 + .035 * E.out(p)})`;
    } else if (type === 'drop') {
      next.style.zIndex = 3; next.style.transform = `translateY(${(-1100 * (1 - E.out(p))).toFixed(2)}px) rotate(${(-2.5 * (1 - E.out(p))).toFixed(3)}deg)`;
      next.style.boxShadow = '0 30px 70px rgba(0,0,0,.5)';
      prev.style.transform = `scale(${1 - .08 * k})`; prev.style.opacity = 1 - .5 * k;
    } else if (type === 'dive') {
      prev.style.zIndex = 3; prev.style.transformOrigin = '68% 45%';
      prev.style.transform = `scale(${1 + 2.2 * E.in(p)})`; prev.style.opacity = 1 - E.in(p);
      next.style.transform = `scale(${.86 + .14 * E.out(p)})`;
    } else if (type === 'tear') {
      prev.style.zIndex = 3; prev.style.clipPath = tearClip;
      prev.style.transform = `translateX(${(2100 * E.in(p)).toFixed(2)}px) rotate(${(5 * k).toFixed(3)}deg)`;
      next.style.transform = `scale(${1.05 - .05 * E.out(p)})`;
    }
  }
  window.FX = { clamp, lerp, E, hash, particles, TRD, transition, reset };
})();
