(function () {
  "use strict";

  var d = document;
  var W = window;
  var root = d.documentElement;
  var $$ = function (s, c) {
    return Array.prototype.slice.call((c || d).querySelectorAll(s));
  };
  var $ = function (s, c) {
    return (c || d).querySelector(s);
  };
  var clamp = function (v, a, b) {
    return Math.max(a, Math.min(b, v));
  };

  var btn = d.getElementById("menu-toggle");
  var nav = d.getElementById("site-nav");
  if (btn && nav) {
    var closeNav = function () {
      nav.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
      d.body.style.overflow = "";
      $$(".sub.open", nav).forEach(function (s) {
        s.classList.remove("open");
      });
      $$(".sub-toggle[aria-expanded='true']", nav).forEach(function (b) {
        b.setAttribute("aria-expanded", "false");
      });
    };
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      d.body.style.overflow = open ? "hidden" : "";
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a") && !e.target.closest(".sub-toggle")) closeNav();
    });
    d.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        closeNav();
        btn.focus();
      }
    });
  }

  /* Mobile Services / About submenu toggles (live parity) */
  $$(".sub-toggle").forEach(function (b) {
    b.addEventListener("click", function () {
      var s = d.getElementById(b.getAttribute("aria-controls"));
      if (!s) return;
      var o = s.classList.toggle("open");
      b.setAttribute("aria-expanded", o ? "true" : "false");
    });
  });

  var reduce =
    W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) root.classList.add("reduce-motion");

  var scrollFns = [];
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = W.scrollY || 0;
      for (var i = 0; i < scrollFns.length; i++) scrollFns[i](y);
    });
  }
  W.addEventListener("scroll", onScroll, { passive: true });
  W.addEventListener("resize", onScroll, { passive: true });

  /* Hero enter */
  var heroContent = $(".hero .hero-content, .page-hero .hero-content");
  if (heroContent) {
    if (reduce) {
      heroContent.classList.add("hero-in");
    } else {
      requestAnimationFrame(function () {
        heroContent.classList.add("hero-in");
      });
    }
  }

  /* Staggered scroll reveal — skip .step (handled by steps group like live) */
  if (!reduce) {
    var SEL = [
      "main > section:not(.hero):not(.page-hero):not(.steps-band)",
      ".section-head",
      ".intro-block",
      ".intro-media",
      ".pillar",
      ".svc-card",
      ".card",
      ".need-card",
      ".story-card",
      ".gallery-item",
      ".stat",
      ".service-item",
      ".form-card",
      ".photo-grid > *",
      ".cred-row > *",
      ".ship-grid > *",
      ".ship-feature-grid > *",
      ".freight-inner",
      ".photo-row > *",
      ".cards > *",
      ".check-list",
      ".map-wrap",
      ".cta-band .container",
      ".steps-band > .container > h2",
      ".steps-band > .container > .steps-lead"
    ].join(",");

    var nodes = $$(SEL);
    if (nodes.length && "IntersectionObserver" in W) {
      nodes.forEach(function (el, i) {
        el.classList.add("reveal");
        el.style.setProperty("--reveal-delay", Math.min(i % 4, 3) * 60 + "ms");
      });
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
      );
      nodes.forEach(function (el) {
        io.observe(el);
      });
      nodes.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var vh = W.innerHeight || root.clientHeight;
        if (r.top < vh * 0.92 && r.bottom > 0) {
          el.classList.add("is-in");
          io.unobserve(el);
        }
      });
    } else {
      nodes.forEach(function (el) {
        el.classList.add("is-in");
      });
    }

    /* Live-style steps group stagger (.in + .settled) */
    var stepGroups = $$(".steps");
    if (stepGroups.length && "IntersectionObserver" in W) {
      var sio = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var el = entry.target;
            el.classList.add("in");
            setTimeout(function () {
              el.classList.add("settled");
            }, 2200);
            sio.unobserve(el);
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.01 }
      );
      stepGroups.forEach(function (el) {
        sio.observe(el);
      });
    } else {
      stepGroups.forEach(function (el) {
        el.classList.add("in", "settled");
      });
    }
  }

  function inView(el, fn, opt) {
    if (!("IntersectionObserver" in W)) {
      fn();
      return;
    }
    var o = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          fn();
          o.disconnect();
        }
      });
    }, opt || { threshold: 0.3 });
    o.observe(el);
  }

  /* ---------- animated counters (live afd.js parity on .stat strong) ---------- */
  $$(".stat strong, .counter-num").forEach(function (el) {
    if (reduce) return;
    inView(el, function () {
      var txt = el.textContent.trim();
      var m = txt.match(/^(\D*)([\d,.]+)(\D*)$/);
      var target = m ? parseFloat(m[2].replace(/,/g, "")) : 0;
      if (!(m && target > 0)) {
        el.classList.add("counted");
        return;
      }
      var span = d.createElement("span");
      span.setAttribute("aria-hidden", "true");
      span.textContent = txt;
      var sr = d.createElement("span");
      sr.className = "sr-only";
      sr.textContent = txt;
      el.textContent = "";
      el.appendChild(span);
      el.appendChild(sr);
      var t0 = performance.now();
      var dur = 1600;
      el.classList.add("counting");
      (function f(t) {
        var k = clamp((t - t0) / dur, 0, 1);
        var e = 1 - Math.pow(1 - k, 3);
        if (m && target > 0) {
          var v = Math.round(target * e);
          span.textContent = m[1] + v.toLocaleString("en-US") + m[3];
        }
        if (k < 1) requestAnimationFrame(f);
        else {
          span.textContent = txt;
          el.classList.remove("counting");
          el.classList.add("counted");
        }
      })(t0);
    });
  });

  /* ---------- How It Works step timeline (scroll-linked --p + .on) ---------- */
  var tl = $$(".steps");
  var routes = $$(".tx-wrap");
  if (reduce) {
    tl.forEach(function (s) {
      s.style.setProperty("--p", 1);
      $$(".step", s).forEach(function (x) {
        x.classList.add("on");
      });
      s.classList.add("in", "settled");
    });
    routes.forEach(function (r) {
      r.classList.add("drawn");
    });
  } else if (tl.length || routes.length) {
    scrollFns.push(function () {
      var vh = W.innerHeight;
      var tr = tl.map(function (s) {
        return s.getBoundingClientRect();
      });
      var rr = routes.map(function (w) {
        return w.getBoundingClientRect();
      });
      tl.forEach(function (s, k) {
        var r = tr[k];
        var p = clamp((vh * 0.78 - r.top) / (r.height + vh * 0.15), 0, 1);
        s.style.setProperty("--p", p.toFixed(3));
        $$(".step", s).forEach(function (x, i, a) {
          x.classList.toggle("on", p >= (i + 0.25) / a.length || p >= 0.98);
        });
      });
      routes.forEach(function (w, k) {
        var r = rr[k];
        var p = clamp((vh * 0.9 - r.top) / (r.height * 0.75), 0, 1);
        w.style.setProperty("--draw", (1 - p).toFixed(3));
        w.classList.toggle("drawn", p > 0.85);
      });
    });
  }

  /* Gallery filters — live labels: All / Oversize / Equipment / Storage / Repair */
  var gf = $(".gal-filters");
  if (gf) {
    var grid = $(".gallery-grid");
    var status = $(".gal-status");
    gf.addEventListener("click", function (e) {
      var b = e.target.closest(".gf-btn");
      if (!b || !grid) return;
      var f = b.getAttribute("data-filter");
      $$(".gf-btn", gf).forEach(function (x) {
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      var n = 0;
      $$(".gallery-item", grid).forEach(function (fig) {
        var show = f === "all" || fig.classList.contains("cat-" + f);
        fig.hidden = !show;
        fig.classList.remove("gf-in");
        if (show) {
          n++;
          if (!reduce) {
            void fig.offsetWidth;
            fig.style.animationDelay = Math.min(n, 12) * 30 + "ms";
            fig.classList.add("gf-in");
          }
        }
      });
      if (status) {
        var label =
          (b.childNodes[0] && b.childNodes[0].textContent) || "";
        status.textContent =
          "Showing " +
          n +
          " photos" +
          (f === "all" ? "" : ": " + label.trim());
      }
    });
  }

  onScroll();
})();

/* Click-to-play YouTube (privacy-enhanced embed, loaded only on click). */
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('button[data-yt]');
  if (!b) return;
  var id = b.getAttribute('data-yt');
  if (!/^[\w-]{11}$/.test(id)) return;
  var w = document.createElement('div');
  w.className = 'yt-embed';
  var f = document.createElement('iframe');
  f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
  f.title = b.getAttribute('aria-label') || 'YouTube video';
  f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  f.allowFullscreen = true;
  w.appendChild(f);
  b.replaceWith(w);
  f.focus();
});

/* AFD Night Haul — effects layer, loaded after site.js. Never changes page text. */
(function () {
  "use strict";
  var d = document, W = window;
  var reduce = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* Header: turns solid once the page scrolls, steps aside while reading down,
     comes back on the way up. A truck drives the lane line under it as you read. */
  var hdr = d.querySelector(".site-header"), navEl = d.getElementById("site-nav");
  if (hdr) {
    var road = d.createElement("div");
    road.className = "nh-road";
    road.setAttribute("aria-hidden", "true");
    road.innerHTML = '<div class="nh-road-fill"></div><svg class="nh-road-truck" viewBox="0 0 34 14"><path fill="currentColor" d="M0 3h20v7H0zM21 5h6l4 3v2H21z"/><rect x="24" y="5.6" width="3.2" height="2.2" fill="#08111b"/><circle cx="5" cy="11.5" r="2.2" fill="currentColor" stroke="#08111b" stroke-width="1"/><circle cx="11" cy="11.5" r="2.2" fill="currentColor" stroke="#08111b" stroke-width="1"/><circle cx="27" cy="11.5" r="2.2" fill="currentColor" stroke="#08111b" stroke-width="1"/></svg>';
    hdr.appendChild(road);
    var lastY = W.scrollY || 0, hTick = false;
    var onHdr = function () {
      hTick = false;
      var y = W.scrollY || 0, max = Math.max(1, d.documentElement.scrollHeight - W.innerHeight);
      hdr.classList.toggle("nh-solid", y > 40);
      road.style.setProperty("--nh-p", Math.min(1, y / max).toFixed(4));
      var menuOpen = navEl && navEl.classList.contains("open");
      if (!reduce && !menuOpen && y > 320 && y > lastY + 4) hdr.classList.add("nh-away");
      else if (y < lastY - 4 || y <= 320 || menuOpen) hdr.classList.remove("nh-away");
      lastY = y;
    };
    onHdr();
    W.addEventListener("scroll", function () { if (!hTick) { hTick = true; requestAnimationFrame(onHdr); } }, { passive: true });
    W.addEventListener("resize", onHdr, { passive: true });
  }

  /* Cinematic headers: as you scroll past, the photo pushes in and the headline lifts away */
  var heads = $$(".hero, .page-hero");
  if (heads.length && !reduce) {
    var hsTick = false;
    var onHs = function () {
      hsTick = false;
      heads.forEach(function (h) {
        var r = h.getBoundingClientRect();
        if (r.bottom < 0) return;
        h.style.setProperty("--nh-hs", Math.min(1, Math.max(0, -r.top / r.height)).toFixed(3));
      });
    };
    onHs();
    W.addEventListener("scroll", function () { if (!hsTick) { hsTick = true; requestAnimationFrame(onHs); } }, { passive: true });
  }

  /* Garage-door reveal: photos below the fold roll up into view as they arrive.
     Anything already on screen at load is left alone, so the page is complete at rest. */
  if (!reduce && "IntersectionObserver" in W) {
    var doors = $$(".split-media, .ship-feature-media, .pillar-photo, .photo-row, .photo-grid, .intro-media, .content-photo, .facility-video, .contact-photos");
    var dio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("nh-open");
        dio.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.01 });
    doors.forEach(function (el, i) {
      if (el.getBoundingClientRect().top < W.innerHeight) return;
      el.classList.add("nh-door", "nh-shut");
      el.style.setProperty("--nh-dd", (i % 3) * 90 + "ms");
      requestAnimationFrame(function () { dio.observe(el); });
    });
    // Safety net: never leave a photo closed (e.g. jumping to an anchor far down the page)
    W.addEventListener("load", function () {
      setTimeout(function () {
        $$(".nh-shut").forEach(function (el) { if (el.getBoundingClientRect().bottom < 0) el.classList.add("nh-open"); });
      }, 600);
    });
  }

  /* Home headline: split into lines that slide up (same words, same order) */
  var h1 = d.querySelector(".hero h1");
  if (h1 && !reduce) {
    var parts = [];
    Array.prototype.slice.call(h1.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        n.textContent.split(/\s+/).filter(Boolean).forEach(function (w) { parts.push(d.createTextNode(w)); });
      } else {
        parts.push(n);
      }
    });
    h1.textContent = "";
    parts.forEach(function (p, i) {
      var line = d.createElement("span"), inner = d.createElement("span");
      line.className = "nh-line";
      line.style.setProperty("--i", i);
      inner.appendChild(p);
      line.appendChild(inner);
      h1.appendChild(line);
      if (i < parts.length - 1) h1.appendChild(d.createTextNode(" "));
    });
    $$(".nh-line > span", h1).forEach(function (s, i) { s.style.animationDelay = i * 0.12 + "s"; });
  }

  /* Homepage service panels: their photos are the panels themselves, so load them right away */
  $$(".svc-grid-4 img").forEach(function (img) {
    if (img.loading !== "lazy") return;
    img.loading = "eager";
    if (!img.complete || !img.naturalWidth) { var s = img.src; img.src = ""; img.src = s; }
  });

  /* Step numbers sit upright inside the diamond badges */
  $$(".step-num").forEach(function (n) {
    if (n.querySelector(".nh-num")) return;
    var s = d.createElement("span");
    s.className = "nh-num";
    while (n.firstChild) s.appendChild(n.firstChild);
    n.appendChild(s);
  });

  /* Service-area map: routes radiating from the Conroe pin across the lower 48 */
  $$(".tx-map").forEach(function (svg) {
    var pin = svg.querySelector(".tx-pin");
    if (!pin) return;
    var m = /translate\(([\d.]+)[ ,]+([\d.]+)\)/.exec(pin.getAttribute("transform") || "");
    if (!m) return;
    var hub = [parseFloat(m[1]), parseFloat(m[2])];
    var ends = [[78, 150], [118, 62], [205, 232], [300, 118], [402, 96], [488, 150], [555, 62], [530, 228], [455, 300], [210, 300]];
    var ns = "http://www.w3.org/2000/svg", g = d.createElementNS(ns, "g");
    g.setAttribute("aria-hidden", "true");
    ends.forEach(function (e, i) {
      var mx = (hub[0] + e[0]) / 2, my = (hub[1] + e[1]) / 2 - Math.hypot(e[0] - hub[0], e[1] - hub[1]) * 0.28;
      var p = d.createElementNS(ns, "path");
      p.setAttribute("class", "nh-route");
      p.setAttribute("d", "M" + hub + " Q" + mx + "," + my + " " + e);
      p.style.animationDelay = -i * 0.37 + "s";
      g.appendChild(p);
      [["nh-end-ring", 7], ["nh-end", 3.2]].forEach(function (c) {
        var o = d.createElementNS(ns, "circle");
        o.setAttribute("class", c[0]);
        o.setAttribute("cx", e[0]);
        o.setAttribute("cy", e[1]);
        o.setAttribute("r", c[1]);
        g.appendChild(o);
      });
    });
    svg.insertBefore(g, pin);
  });

  /* Gentle parallax on full-width photo bands */
  var px = $$(".stats-bg img, .freight-bg img, .safety-bg img");
  if (px.length && !reduce) {
    var ticking = false;
    var par = function () {
      ticking = false;
      var vh = W.innerHeight;
      px.forEach(function (img) {
        var r = img.parentNode.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        img.style.transform = "translate3d(0," + ((r.top + r.height / 2 - vh / 2) * -0.16).toFixed(1) + "px,0)";
      });
    };
    W.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(par); } }, { passive: true });
    par();
  }

  /* Gallery: full-screen viewer with previous / next and keyboard support */
  var items = $$(".gallery-grid .gallery-item");
  if (items.length) {
    var lb = d.createElement("div");
    lb.className = "nh-lightbox";
    lb.hidden = true;
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure>' +
      '<button type="button" class="nh-lb-btn nh-lb-close" aria-label="Close">&times;</button>' +
      '<button type="button" class="nh-lb-btn nh-lb-prev" aria-label="Previous photo">&lsaquo;</button>' +
      '<button type="button" class="nh-lb-btn nh-lb-next" aria-label="Next photo">&rsaquo;</button>' +
      '<div class="nh-lb-count" aria-hidden="true"></div>';
    d.body.appendChild(lb);
    var lbImg = lb.querySelector("img"), lbCap = lb.querySelector("figcaption"), lbCount = lb.querySelector(".nh-lb-count"), cur = 0, last = null;
    /* swipe left / right on phones */
    var sx = null;
    lbImg.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lbImg.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      sx = null;
      if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
    });
    var visible = function () { return items.filter(function (f) { return !f.hidden; }); };
    var show = function (i) {
      var v = visible();
      if (!v.length) return;
      cur = (i + v.length) % v.length;
      var img = v[cur].querySelector("img"), cap = v[cur].querySelector("figcaption");
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = cap ? cap.textContent : "";
      lbCount.textContent = cur + 1 + " / " + v.length;
    };
    var close = function () { lb.hidden = true; d.body.style.overflow = ""; if (last) last.focus(); };
    items.forEach(function (f) {
      f.tabIndex = 0;
      var open = function () { last = f; show(visible().indexOf(f)); lb.hidden = false; d.body.style.overflow = "hidden"; lb.querySelector(".nh-lb-close").focus(); };
      f.addEventListener("click", open);
      f.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });
    lb.addEventListener("click", function (e) {
      if (e.target.closest(".nh-lb-close") || e.target === lb) close();
      else if (e.target.closest(".nh-lb-prev")) show(cur - 1);
      else if (e.target.closest(".nh-lb-next")) show(cur + 1);
    });
    d.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(cur - 1);
      if (e.key === "ArrowRight") show(cur + 1);
    });
  }

  /* Phone call bar: reuses the header's own phone link and quote button.
     Pages that hide the main phone (Careers) show only the quote button. */
  var phone = d.querySelector(".site-header .nav-phone"), cta = d.querySelector(".site-header .nav-cta");
  if (cta) {
    var bar = d.createElement("nav");
    bar.className = "nh-callbar" + (phone ? "" : " single");
    bar.setAttribute("aria-label", "Quick actions");
    if (phone) bar.appendChild(phone.cloneNode(true)).className = "nh-cb-phone";
    bar.appendChild(cta.cloneNode(true)).className = "nh-cb-cta";
    d.body.appendChild(bar);
    d.body.classList.add("nh-has-callbar");
  }
})();
