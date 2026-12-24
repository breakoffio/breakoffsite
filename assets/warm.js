/*
 * BreakOff link pages: the warm moving background from the app's new look.
 * Slow copper glow at the bottom plus a few sparks. About 2 KB, no
 * libraries. Reduce Motion: draws nothing, the CSS gradient stays.
 * Stops while the tab is hidden.
 */
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var c = document.createElement('canvas');
  c.className = 'warm-bg';
  c.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(c, document.body.firstChild);
  var x = c.getContext('2d');
  if (!x) return;
  var W, H, D, raf = 0, last = 0, t = 0, puffs = [], sparks = [];
  function size() {
    D = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    c.width = W * D; c.height = H * D;
  }
  for (var i = 0; i < 9; i++) puffs.push({ x: Math.random(), y: 0.72 + Math.random() * 0.4, r: 0.22 + Math.random() * 0.24, o: Math.random() * 6.28, v: 0.08 + Math.random() * 0.12 });
  function spark(first) {
    return { x: Math.random(), y: first ? 0.35 + Math.random() * 0.65 : 1.02, v: 0.022 + Math.random() * 0.03, o: Math.random() * 6.28, r: 0.7 + Math.random() * 0.9 };
  }
  for (i = 0; i < 16; i++) sparks.push(spark(true));
  function draw(now) {
    raf = requestAnimationFrame(draw);
    var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; t += dt;
    x.setTransform(D, 0, 0, D, 0, 0);
    x.clearRect(0, 0, W, H);
    x.globalCompositeOperation = 'lighter';
    var m = Math.max(W, H * 0.6);
    puffs.forEach(function (p) {
      var px = (p.x + Math.sin(t * p.v + p.o) * 0.12) * W, py = (p.y + Math.cos(t * p.v * 0.8 + p.o) * 0.04) * H, r = p.r * m;
      var g = x.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, 'rgba(217,138,69,' + (0.10 + 0.04 * Math.sin(t * 0.5 + p.o)) + ')');
      g.addColorStop(1, 'rgba(217,138,69,0)');
      x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2);
    });
    sparks.forEach(function (s, k) {
      s.y -= s.v * dt;
      if (s.y < 0.3) { sparks[k] = spark(false); return; }
      var a = Math.min(1, (s.y - 0.3) * 3) * (0.5 + 0.5 * Math.sin(t * 2 + s.o));
      var sx = (s.x + Math.sin(t * 0.4 + s.o) * 0.02) * W, sy = s.y * H;
      x.fillStyle = 'rgba(240,178,124,' + a * 0.18 + ')'; x.beginPath(); x.arc(sx, sy, s.r * 4, 0, 6.29); x.fill();
      x.fillStyle = 'rgba(255,232,206,' + a + ')'; x.beginPath(); x.arc(sx, sy, s.r, 0, 6.29); x.fill();
    });
  }
  function go() { cancelAnimationFrame(raf); last = 0; if (!document.hidden) raf = requestAnimationFrame(draw); }
  size(); go();
  window.addEventListener('resize', size);
  document.addEventListener('visibilitychange', go);
})();
