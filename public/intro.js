// Animated logo reveal: slices of the logo glitch into place, then the logo flies up
// into the header while the dark panel lifts away. Plays once per visit.
// Add ?intro to the address to see it again. Any click or key skips it.
(function () {
  var d = document, h = d.documentElement;
  var force = /[?&]intro\b/.test(location.search);
  var seen = false;
  try { seen = !!sessionStorage.getItem("tgIntro"); } catch (e) {}
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ((!force && (seen || location.hash || reduce)) || !Element.prototype.animate) { h.classList.add("noint"); return; }
  h.classList.add("intro-lock");

  var done = false;
  function finish() {
    if (done) return;
    done = true;
    var el = d.getElementById("intro");
    if (el) el.remove();
    h.classList.remove("intro-lock");
    h.classList.add("introdone");
    try { sessionStorage.setItem("tgIntro", "1"); } catch (e) {}
  }

  function run() {
    var el = d.getElementById("intro");
    var il = el && el.querySelector(".il"), ip = el && el.querySelector(".ip");
    if (!el || !il || !ip) return finish();
    window.scrollTo(0, 0);
    el.addEventListener("pointerdown", finish);
    d.addEventListener("keydown", finish);
    setTimeout(finish, 6000);

    var R = 3.2951, N = 9;
    il.innerHTML = "";
    for (var i = 0; i < N; i++) {
      var s = d.createElement("i");
      var top = Math.max(0, i * 100 / N - 0.4), bottom = Math.max(0, 100 - (i + 1) * 100 / N - 0.4);
      s.style.clipPath = "inset(" + top + "% 0 " + bottom + "% 0)";
      il.appendChild(s);
      var dir = i % 2 ? 1 : -1;
      var a = (14 + Math.random() * 28) * dir, b = (6 + Math.random() * 16) * -dir, c = (2 + Math.random() * 6) * dir;
      s.animate([
        { transform: "translateX(" + a + "%)", opacity: 0 },
        { transform: "translateX(" + a + "%)", opacity: 1, offset: 0.18 },
        { transform: "translateX(" + b + "%)", offset: 0.45 },
        { transform: "translateX(" + c + "%)", offset: 0.7 },
        { transform: "translateX(0)", opacity: 1 }
      ], { duration: 900, delay: 200 + i * 55, easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" });
    }

    setTimeout(function () {
      if (done) return;
      var lg = d.querySelector("header .logo");
      var t = lg && lg.getBoundingClientRect(), bb = il.getBoundingClientRect();
      if (!t || !t.width) return finish();
      var tw = t.width, th = tw / R, ty = t.top + (t.height - th) / 2;
      var sc = tw / bb.width, dx = t.left - bb.left, dy = ty - bb.top;
      var ease = "cubic-bezier(.76,0,.24,1)", dur = 1000;
      il.animate([
        { transform: "translate(0,0) scale(1)", filter: "brightness(0) invert(1)" },
        { filter: "brightness(0) invert(1)", offset: 0.88 },
        { transform: "translate(" + dx + "px," + dy + "px) scale(" + sc + ")", filter: "none" }
      ], { duration: dur, easing: ease, fill: "forwards" });
      var pa = ip.animate([{ transform: "translateY(0)" }, { transform: "translateY(-101%)" }], { duration: dur, easing: ease, fill: "forwards" });
      pa.onfinish = finish;
    }, 1950);
  }

  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", run); else run();
})();
