// Interactive business card: tilts toward the pointer, moves "backwards" when you hover it,
// sways gently when idle, and works with a finger drag on phones. Skipped for reduced motion.
(function () {
  var hero = document.querySelector(".hero.bc"), scene = document.querySelector(".bc-scene"), card = document.getElementById("bcCard");
  if (!hero || !scene || !card) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var cur = { rx: 0, ry: 0, tz: 0, sc: 1, gx: 50, gy: 30, go: 0 }, tgt = { rx: 0, ry: 0, tz: 0, sc: 1, gx: 50, gy: 30, go: 0 };
  var pointer = null, over = false, lastMove = 0, visible = true, raf = 0;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  function onMove(e) {
    var r = scene.getBoundingClientRect();
    var ox = (e.clientX - r.left) / r.width, oy = (e.clientY - r.top) / r.height;
    var nx = clamp((e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2), -1, 1);
    var ny = clamp((e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2), -1, 1);
    over = ox >= 0 && ox <= 1 && oy >= 0 && oy <= 1;
    pointer = { ox: ox, oy: oy, nx: nx, ny: ny };
    lastMove = performance.now();
  }
  function onLeave() { pointer = null; over = false; }

  hero.addEventListener("pointermove", onMove);
  hero.addEventListener("pointerdown", onMove);
  hero.addEventListener("pointerleave", onLeave);
  hero.addEventListener("pointerup", function (e) { if (e.pointerType !== "mouse") onLeave(); });
  hero.addEventListener("pointercancel", onLeave);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(tick); }).observe(hero);
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden && !raf) raf = requestAnimationFrame(tick); });

  function tick(t) {
    raf = 0;
    if (!visible || document.hidden) return;
    var active = pointer && t - lastMove < 2600;
    if (active && over) {
      tgt.ry = (pointer.ox - 0.5) * 2 * 12; tgt.rx = -(pointer.oy - 0.5) * 2 * 8;
      tgt.tz = -30; tgt.sc = 0.975; tgt.go = 1; tgt.gx = pointer.ox * 100; tgt.gy = pointer.oy * 100;
    } else if (active) {
      tgt.ry = pointer.nx * 5; tgt.rx = -pointer.ny * 3; tgt.tz = 0; tgt.sc = 1; tgt.go = 0.25; tgt.gx = 50 + pointer.nx * 30; tgt.gy = 30 + pointer.ny * 20;
    } else {
      tgt.ry = Math.cos(t * 0.0005) * 2.2; tgt.rx = Math.sin(t * 0.0007) * 1.4; tgt.tz = Math.sin(t * 0.0009) * 4; tgt.sc = 1; tgt.go = 0.15;
      tgt.gx = 50 + Math.cos(t * 0.0005) * 25; tgt.gy = 30 + Math.sin(t * 0.0007) * 15;
    }
    var k = 0.1;
    for (var p in cur) cur[p] += (tgt[p] - cur[p]) * k;
    card.style.setProperty("--rx", cur.rx.toFixed(2) + "deg");
    card.style.setProperty("--ry", cur.ry.toFixed(2) + "deg");
    card.style.setProperty("--tz", cur.tz.toFixed(1) + "px");
    card.style.setProperty("--sc", cur.sc.toFixed(3));
    card.style.setProperty("--gx", cur.gx.toFixed(1) + "%");
    card.style.setProperty("--gy", cur.gy.toFixed(1) + "%");
    card.style.setProperty("--go", cur.go.toFixed(2));
    card.style.setProperty("--sx", (-cur.ry * 1.6).toFixed(1));
    card.style.setProperty("--sy", (cur.rx * 1.6).toFixed(1));
    hero.style.setProperty("--bx", (-cur.ry * 1.4).toFixed(1));
    hero.style.setProperty("--by", (cur.rx * 1.4).toFixed(1));
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);
})();
