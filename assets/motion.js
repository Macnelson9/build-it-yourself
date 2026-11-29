/* Shared motion for Build It Yourself pages.
   Usage: <script src="assets/motion.js" data-reveal=".card, h2" data-tilt=".demo" defer></script>
   Everything is skipped when the visitor prefers reduced motion. */
(function () {
  "use strict";
  var me = document.currentScript;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(pointer: fine)").matches;

  var css = [
    "html{scroll-behavior:smooth}",
    ".mx-progress{position:fixed;left:0;top:0;height:3px;width:100%;transform-origin:0 50%;transform:scaleX(0);z-index:9999;background:var(--mx-accent,linear-gradient(90deg,#2BB3A0,#c6f432));pointer-events:none}",
    ".mx-r{opacity:0;transform:translateY(28px) scale(.985);transition:opacity .7s cubic-bezier(.2,.7,.2,1),transform .7s cubic-bezier(.2,.7,.2,1);transition-delay:var(--mx-d,0ms);will-change:opacity,transform}",
    ".mx-r.mx-in{opacity:1;transform:none}",
    ".mx-tilt{transition:transform .25s ease,box-shadow .25s ease;transform-style:preserve-3d}",
    ".mx-shine{position:relative;overflow:hidden;isolation:isolate}",
    ".mx-shine::after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.45) 50%,transparent 70%);transform:translateX(-120%);z-index:1;pointer-events:none}",
    ".mx-shine:hover::after{transform:translateX(120%);transition:transform .8s ease}",
    "@keyframes mx-up{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}",
    ".mx-enter>*{animation:mx-up .8s cubic-bezier(.2,.7,.2,1) both}",
    ".mx-enter>*:nth-child(2){animation-delay:.08s}.mx-enter>*:nth-child(3){animation-delay:.16s}.mx-enter>*:nth-child(4){animation-delay:.24s}.mx-enter>*:nth-child(5){animation-delay:.32s}.mx-enter>*:nth-child(6){animation-delay:.4s}",
    "@media (prefers-reduced-motion: reduce){html{scroll-behavior:auto}.mx-r{opacity:1;transform:none;transition:none}.mx-enter>*{animation:none}.mx-shine::after{display:none}}"
  ].join("\n");
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  function all(sel) { return sel ? Array.prototype.slice.call(document.querySelectorAll(sel)) : []; }
  function attr(n) { return me && me.getAttribute(n); }

  // Hero entrance: children of [data-enter] rise in on load.
  if (!reduce) all("[data-enter]").forEach(function (el) { el.classList.add("mx-enter"); });

  // Shine sweep on buttons.
  all(attr("data-shine")).forEach(function (el) { el.classList.add("mx-shine"); });

  if (reduce) return;

  // Scroll progress bar.
  var bar = document.createElement("div");
  bar.className = "mx-progress";
  document.body.appendChild(bar);
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0) + ")";
      all("[data-parallax]").forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        var k = parseFloat(el.getAttribute("data-parallax")) || 0.15;
        el.style.transform = "translate3d(0," + (r.top + r.height / 2 - innerHeight / 2) * -k + "px,0)";
      });
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Reveal on scroll, staggered among siblings.
  var targets = all(attr("data-reveal"));
  if ("IntersectionObserver" in window && targets.length) {
    targets.forEach(function (el) {
      var sibs = el.parentElement ? Array.prototype.filter.call(el.parentElement.children, function (c) { return targets.indexOf(c) > -1; }) : [el];
      el.style.setProperty("--mx-d", Math.min(sibs.indexOf(el), 6) * 70 + "ms");
      el.classList.add("mx-r");
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("mx-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach(function (el) { io.observe(el); });
  }

  // Count up numbers: <b data-count="3000" data-prefix="$" data-suffix="+">
  var cio = "IntersectionObserver" in window && new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      var el = e.target, to = parseFloat(el.getAttribute("data-count")), pre = el.getAttribute("data-prefix") || "", suf = el.getAttribute("data-suffix") || "", t0 = performance.now();
      (function step(t) {
        var p = Math.min(1, (t - t0) / 1200), v = Math.round(to * (1 - Math.pow(1 - p, 3)));
        el.textContent = pre + v.toLocaleString("en-US") + suf;
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: 0.5 });
  if (cio) all("[data-count]").forEach(function (el) { cio.observe(el); });

  // 3D tilt on hover (mouse only).
  if (fine) all(attr("data-tilt")).forEach(function (el) {
    el.classList.add("mx-tilt");
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = "perspective(900px) rotateX(" + (-y * 6) + "deg) rotateY(" + (x * 8) + "deg) translateY(-4px)";
    });
    el.addEventListener("pointerleave", function () { el.style.transform = ""; });
  });
})();
