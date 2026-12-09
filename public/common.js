(function () {
  // Interactive business card tilt & animation
    (function () {
      var hero = document.querySelector(".hero.bc"), scene = document.querySelector(".bc-scene"), card =
  document.getElementById("bcCard");
      if (!hero || !scene || !card) return;
      if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      var cur = { rx: 0, ry: 0, tz: 0, sc: 1, gx: 50, gy: 30, go: 0 }, tgt = { rx: 0, ry: 0, tz: 0, sc: 1, gx: 50, gy:
  30, go: 0 };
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
        new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible && !raf) raf =
  requestAnimationFrame(tick); }).observe(hero);
      }
      document.addEventListener("visibilitychange", function () { if (!document.hidden && !raf) raf =
  requestAnimationFrame(tick); });

      function tick(t) {
        raf = 0;
        if (!visible || document.hidden) return;
        var active = pointer && t - lastMove < 2600;
        if (active && over) {
          tgt.ry = (pointer.ox - 0.5) * 2 * 12; tgt.rx = -(pointer.oy - 0.5) * 2 * 8;
          tgt.tz = -30; tgt.sc = 0.975; tgt.go = 1; tgt.gx = pointer.ox * 100; tgt.gy = pointer.oy * 100;
        } else if (active) {
          tgt.ry = pointer.nx * 5; tgt.rx = -pointer.ny * 3; tgt.tz = 0; tgt.sc = 1; tgt.go = 0.25; tgt.gx = 50 +
  pointer.nx * 30; tgt.gy = 30 + pointer.ny * 20;
        } else {
          tgt.ry = Math.cos(t * 0.0005) * 2.2; tgt.rx = Math.sin(t * 0.0007) * 1.4; tgt.tz = Math.sin(t * 0.0009) * 4;
  tgt.sc = 1; tgt.go = 0.15;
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
  var d = document, h = d.documentElement, id = h.lang === "id";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var y = d.getElementById("yr");
  if (y) y.textContent = new Date().getFullYear();


  // Invoice totals count up when they scroll into view
  (function () {
    var nodes = d.querySelectorAll(".total .now");
    if (!nodes.length || reduce || !("IntersectionObserver" in window)) return;
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        io2.unobserve(en.target);
        run(en.target);
      });
    }, { threshold: 0, rootMargin: "0px 0px -12% 0px" });
    function fmt(v, pre, sep) { var s = String(v); if (sep) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, sep); return pre + s; }
    function run(el) {
      var cnt = el.querySelector(".cnt"), val = +el.dataset.val, pre = el.dataset.pre, sep = el.dataset.sep;
      var t0 = performance.now(), dur = 1700;
      (function f(t) {
        var k = Math.min(1, (t - t0) / dur), e = k === 1 ? 1 : 1 - Math.pow(2, -10 * k);
        cnt.textContent = fmt(Math.round(val * e), pre, sep);
        if (k < 1) requestAnimationFrame(f); else el.classList.add("done");
      })(t0);
    }
    nodes.forEach(function (el) {
      var txt = el.textContent.trim(), m = txt.match(/^([^\d]*)([\d.,]+)$/);
      if (!m) return;
      var digits = m[2].replace(/\d/g, "");
      el.dataset.pre = m[1]; el.dataset.sep = digits ? digits.charAt(0) : ""; el.dataset.val = m[2].replace(/[.,]/g, "");
      el.innerHTML = '<span class="cnt" aria-hidden="true">' + txt + '</span><span class="vh">' + txt + "</span>";
      io2.observe(el);
    });
  })();

  // Mobile menu
  var mb = d.querySelector(".menu-btn"), nv = d.querySelector("header nav");
  if (mb && nv) {
    mb.addEventListener("click", function () {
      var o = nv.classList.toggle("open");
      mb.setAttribute("aria-expanded", o ? "true" : "false");
    });
    nv.addEventListener("click", function (e) {
      if (e.target.tagName === "A") { nv.classList.remove("open"); mb.setAttribute("aria-expanded", "false"); }
    });
  }

  // Scroll progress bar
  var pr = d.querySelector(".prog");
  function sp() {
    if (!pr) return;
    var m = h.scrollHeight - innerHeight;
    pr.style.width = (m > 0 ? (scrollY / m) * 100 : 0) + "%";
  }
  addEventListener("scroll", sp, { passive: true });
  sp();

  // Reveal on scroll
  var els = d.querySelectorAll(".step,.inv,.sec-head,details.faq,.tabs");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.1 });
    els.forEach(function (e) { e.classList.add("rv"); io.observe(e); });
  }

  // Cookie consent (stored in localStorage; no cookies are set by this site)
  var K = "tg_consent";
  var T = id
    ? { t: "Kami hanya memakai penyimpanan esensial agar situs ini berfungsi. Cookie opsional, seperti analitik, tetap mati kecuali Anda menerimanya.", a: "Terima semua", r: "Hanya esensial", p: "Kebijakan Cookie", l: "/cookies-id", n: "Pemberitahuan cookie" }
    : { t: "We only use essential storage to make this site work. Optional cookies, such as analytics, stay off unless you accept them.", a: "Accept all", r: "Essential only", p: "Cookie Policy", l: "/cookies", n: "Cookie notice" };
  function get() { try { return JSON.parse(localStorage.getItem(K)); } catch (e) { return null; } }
  function save(a) {
    try { localStorage.setItem(K, JSON.stringify({ v: 1, analytics: a, ts: Date.now() })); } catch (e) {}
    window.tgConsent = { essential: true, analytics: a };
    var b = d.getElementById("cc"); if (b) b.remove();
    d.dispatchEvent(new CustomEvent("tg-consent", { detail: window.tgConsent }));
  }
  function banner() {
    if (d.getElementById("cc")) return;
    var b = d.createElement("div");
    b.id = "cc"; b.className = "cc"; b.setAttribute("role", "region"); b.setAttribute("aria-label", T.n);
    b.innerHTML = '<p>' + T.t + ' <a href="' + T.l + '">' + T.p + '</a></p><div><button type="button" class="btn alt" data-a>' + T.a + '</button><button type="button" class="btn ghost" data-r>' + T.r + '</button></div>';
    b.querySelector("[data-a]").addEventListener("click", function () { save(true); });
    b.querySelector("[data-r]").addEventListener("click", function () { save(false); });
    d.body.appendChild(b);
  }
  var c = get();
  window.tgConsent = c ? { essential: true, analytics: !!c.analytics } : { essential: true, analytics: false };
  if (!c) banner();

  // Analytics: Cloudflare Web Analytics (no cookies). Paste your token between the quotes.
  // It only loads after the visitor presses "Accept all". Leave empty to keep analytics off.
  var CF_TOKEN = "";
  function analytics() {
    if (!CF_TOKEN || window.tgCF) return;
    window.tgCF = true;
    var s = d.createElement("script");
    s.defer = true; s.src = "https://static.cloudflareinsights.com/beacon.min.js";
    s.setAttribute("data-cf-beacon", JSON.stringify({ token: CF_TOKEN }));
    d.head.appendChild(s);
  }
  if (window.tgConsent.analytics) analytics();
  d.addEventListener("tg-consent", function (e) { if (e.detail.analytics) analytics(); });
    // Trustpilot review widget: loads only after "Accept all"
  function trustpilot() {
    if (window.tgTP || !d.querySelector(".trustpilot-widget")) return;
    window.tgTP = true;
    var s = d.createElement("script");
    s.async = true; s.src = "https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js";
    s.onload = function () { if (window.Trustpilot) d.querySelectorAll(".trustpilot-widget").forEach(function (el) { window.Trustpilot.loadFromElement(el, true); }); };
    d.head.appendChild(s);
  }
  if (window.tgConsent.analytics) trustpilot();
  d.addEventListener("tg-consent", function (e) { if (e.detail.analytics) trustpilot(); });
  d.querySelectorAll("[data-cookie-settings]").forEach(function (b) { b.addEventListener("click", banner); });
})();
