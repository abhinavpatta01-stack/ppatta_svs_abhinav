/* Main behaviour: theme toggle, pages (views), transitions, interactions. */

(function () {
  var r = document.documentElement,
    reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  /* ---- Dusk palette settings, as requested ---- */
  var G = Grainient(document.getElementById("gr"), {
    colors: ["#120f17", "#3f0d1a", "#be123c", "#fb923c", "#fde68a"],
    angle: 150,
    flow: 0.8,
    bands: 1,
    silk: 0.4,
    softness: 1,
    lightMode: false,
  });
  /* ---- Meteors ---- */
  var met = document.getElementById("met");
  for (var i = 0; i < 14; i++) {
    var m = document.createElement("i");
    m.style.cssText =
      "left:" +
      (10 + Math.random() * 100) +
      "%;--d:" +
      (4 + Math.random() * 5).toFixed(1) +
      "s;--w:" +
      (Math.random() * 9).toFixed(1) +
      "s";
    met.appendChild(m);
  }
  /* ---- Day / night ---- */
  var btn = document.getElementById("mode");
  function dark() {
    var t = r.getAttribute("data-theme");
    return t ? t === "dark" : matchMedia("(prefers-color-scheme:dark)").matches;
  }
  function paint() {
    btn.textContent = dark() ? "☀" : "☾";
    if (G) G.set("lightMode", !dark());
  }
  try {
    var sv = localStorage.getItem("theme");
    if (sv) r.setAttribute("data-theme", sv);
  } catch (e) {}
  paint();
  matchMedia("(prefers-color-scheme:dark)").addEventListener("change", paint);
  btn.addEventListener("click", function (e) {
    var go = function () {
      var n = dark() ? "light" : "dark";
      r.setAttribute("data-theme", n);
      try {
        localStorage.setItem("theme", n);
      } catch (x) {}
      paint();
    };
    if (!document.startViewTransition || reduce) {
      go();
      return;
    }
    var x = e.clientX,
      y = e.clientY;
    r.classList.add("vt-theme");
    var t = document.startViewTransition(go);
    t.ready.then(function () {
      r.animate(
        {
          clipPath: [
            "circle(0px at " + x + "px " + y + "px)",
            "circle(" +
              Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) +
              "px at " +
              x +
              "px " +
              y +
              "px)",
          ],
        },
        { duration: 650, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" },
      );
    });
    t.finished.finally(function () {
      r.classList.remove("vt-theme");
    });
  });
  /* ---- Views (Home / Work / About / Contact) ---- */
  var V = ["home", "work", "about", "journey", "contact"],
    first = true;
  function show() {
    var h = location.hash.slice(1);
    if (V.indexOf(h) < 0) h = "home";
    var go = function () {
      V.forEach(function (v) {
        document.getElementById(v).classList.toggle("on", v === h);
      });
      document.querySelectorAll("nav a[data-v]").forEach(function (a) {
        a.classList.toggle("cur", a.dataset.v === h);
      });
      scrollTo(0, 0);
    };
    if (first || !document.startViewTransition || reduce) {
      go();
      first = false;
    } else {
      var t = document.startViewTransition(go);
      t.finished.catch(function () {});
    }
  }
  addEventListener("hashchange", show);
  show();
  /* ---- Gentle portrait tilt ---- */
  if (matchMedia("(hover:hover)").matches && !reduce)
    addEventListener(
      "pointermove",
      function (e) {
        r.style.setProperty("--px", (e.clientX / innerWidth - 0.5).toFixed(2));
        r.style.setProperty("--py", (e.clientY / innerHeight - 0.5).toFixed(2));
      },
      { passive: true },
    );

  /* ---- Extra interactions ---- */
  var fine = matchMedia("(hover:hover)").matches && !reduce;
  var tk = document.getElementById("tk");
  tk.innerHTML += tk.innerHTML;
  var rw = ["AI automations", "websites", "hardware prototypes", "CAD models", "things people actually use"],
    ri = 0,
    rot = document.getElementById("rot");
  setInterval(function () {
    rot.style.opacity = 0;
    rot.style.transform = "translateY(8px)";
    setTimeout(function () {
      ri = (ri + 1) % rw.length;
      rot.textContent = rw[ri];
      rot.style.transform = "translateY(-8px)";
      requestAnimationFrame(function () {
        rot.style.opacity = 1;
        rot.style.transform = "none";
      });
    }, 300);
  }, 2600);
  document.querySelectorAll(".rv").forEach(function (el, i) {
    var p = el.parentNode,
      k = Array.prototype.indexOf.call(p.children, el);
    el.style.setProperty("--i", Math.min(k, 8));
  });
  var io = new IntersectionObserver(
    function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 },
  );
  document.querySelectorAll(".rv").forEach(function (el) {
    io.observe(el);
  });
  var st = document.querySelectorAll(".st");
  st.forEach(function (el) {
    var on = function () {
      st.forEach(function (x) {
        x.classList.remove("act");
      });
      el.classList.add("act");
    };
    el.addEventListener("pointerenter", on);
    el.addEventListener("click", on);
  });
  var rows = document.querySelectorAll("#work .row");
  function num() {
    var n = 0;
    rows.forEach(function (r) {
      if (!r.hidden) {
        n++;
        r.querySelector(".n").textContent = (n < 10 ? "0" : "") + n;
      }
    });
  }
  num();
  document.getElementById("fc").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var f = b.dataset.f,
      go = function () {
        document.querySelectorAll("#fc button").forEach(function (x) {
          x.classList.toggle("on", x === b);
        });
        rows.forEach(function (r) {
          r.hidden = !(f === "all" || r.dataset.c.split(" ").indexOf(f) > -1);
        });
        num();
      };
    if (document.startViewTransition && !reduce) document.startViewTransition(go);
    else go();
  });
  document.querySelectorAll(".row").forEach(function (el) {
    el.addEventListener("pointermove", function (e) {
      var b = el.getBoundingClientRect();
      el.style.setProperty("--rx", e.clientX - b.left + "px");
      el.style.setProperty("--ry", e.clientY - b.top + "px");
    });
  });
  var fab = document.getElementById("fab"),
    fb = document.getElementById("fabb");
  fb.addEventListener("click", function () {
    var o = fab.classList.toggle("open");
    fb.setAttribute("aria-expanded", o);
    fb.textContent = o ? "Close" : "Let’s talk";
  });
  document.addEventListener("click", function (e) {
    if (!fab.contains(e.target) && fab.classList.contains("open")) {
      fab.classList.remove("open");
      fb.textContent = "Let’s talk";
    }
  });
  addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= 5) location.hash = V[n - 1];
    if (e.key === "Escape") {
      fab.classList.remove("open");
      fb.textContent = "Let’s talk";
    }
  });
  var pb = document.getElementById("pb"),
    tl = document.getElementById("tl"),
    evs = document.querySelectorAll(".ev");
  function onScroll() {
    var h = r.scrollHeight - innerHeight;
    pb.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%";
    if (tl.offsetParent) {
      var b = tl.getBoundingClientRect(),
        line = innerHeight * 0.6,
        p = Math.max(0, Math.min(b.height, line - b.top));
      tl.style.setProperty("--p", p + "px");
      evs.forEach(function (ev) {
        ev.classList.toggle("lit", ev.getBoundingClientRect().top < line);
      });
    }
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("hashchange", function () {
    setTimeout(onScroll, 60);
  });
  onScroll();
  if (fine) {
    var cr = document.getElementById("cr"),
      cx = 0,
      cy = 0,
      tx = 0,
      ty = 0;
    addEventListener(
      "pointermove",
      function (e) {
        tx = e.clientX;
        ty = e.clientY;
        cr.style.opacity = 1;
        var h = e.target.closest && e.target.closest("a,button,.st");
        cr.classList.toggle("big", !!h);
      },
      { passive: true },
    );
    document.addEventListener("pointerleave", function () {
      cr.style.opacity = 0;
    });
    (function lp() {
      cx += (tx - cx) * 0.2;
      cy += (ty - cy) * 0.2;
      cr.style.transform = "translate(" + cx + "px," + cy + "px)";
      requestAnimationFrame(lp);
    })();
    document.querySelectorAll(".btn,.cta,.fab>button").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var b = el.getBoundingClientRect();
        el.style.transform =
          "translate(" +
          ((e.clientX - b.left - b.width / 2) * 0.12).toFixed(1) +
          "px," +
          ((e.clientY - b.top - b.height / 2) * 0.22).toFixed(1) +
          "px)";
      });
      el.addEventListener("pointerleave", function () {
        el.style.transform = "";
      });
    });
  }
})();
