(function () {
  "use strict";

  var PIN_CODE = "2404";
  var NAME = "Nikol";
  var KEY_UNLOCK = "ffyd_unlocked", KEY_HIST = "ffyd_history", KEY_DECK = "ffyd_deck";
  var GROUP_COLORS = { red: "#C9473F", pink: "#E58CA8", white: "#F6F0E4", purple: "#9B7BC6", blue: "#6F8FD6", yellow: "#F2C440", orange: "#F08A4B" };

  var $ = function (id) { return document.getElementById(id); };
  var byId = {};
  FLOWERS.forEach(function (f) { byId[f.id] = f; });

  /* ---------- safe storage ---------- */
  function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- dates ---------- */
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function niceDate(key) {
    var p = key.split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }
  function shortDate(key) {
    var p = key.split("-");
    return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }

  /* ---------- smart deck ---------- */
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function syncDeck(deck, hist) {
    deck = (deck || []).filter(function (id) { return byId[id]; });
    // brand-new flowers that were never seen and are not in the deck yet slip in at random spots
    var seen = {}; hist.forEach(function (h) { seen[h.id] = 1; });
    var inDeck = {}; deck.forEach(function (id) { inDeck[id] = 1; });
    FLOWERS.forEach(function (f) {
      if (!inDeck[f.id] && !seen[f.id]) deck.splice(Math.floor(Math.random() * (deck.length + 1)), 0, f.id);
    });
    return deck;
  }
  function refill(hist) {
    return shuffle(FLOWERS.map(function (f) { return f.id; }));
  }
  function drawFlower() {
    var hist = load(KEY_HIST, []);
    var deck = syncDeck(load(KEY_DECK, null), hist);
    if (!deck.length) deck = refill(hist);

    var recent = hist.slice(-10).map(function (h) { return h.id; });
    var last = hist.length ? byId[hist[hist.length - 1].id] : null;
    var last2 = hist.slice(-2).map(function (h) { return byId[h.id]; }).filter(Boolean);
    var lastGroups = last2.map(function (f) { return f.group; });
    var lastKinds = last2.map(function (f) { return f.kind; });

    function pick(filters) {
      for (var i = 0; i < filters.length; i++) {
        var c = deck.filter(function (id) { return filters[i](byId[id]); });
        if (c.length) return c[Math.floor(Math.random() * c.length)];
      }
      return deck[0];
    }
    var notRecent = function (f) { return recent.indexOf(f.id) < 0; };
    var diffGroup2 = function (f) { return lastGroups.indexOf(f.group) < 0; };
    var diffGroup1 = function (f) { return !last || f.group !== last.group; };
    var diffKind1 = function (f) { return !last || f.kind !== last.kind; };
    var id = pick([
      function (f) { return notRecent(f) && diffGroup2(f) && diffKind1(f); },
      function (f) { return notRecent(f) && diffGroup1(f) && diffKind1(f); },
      function (f) { return notRecent(f) && diffGroup1(f); },
      function (f) { return notRecent(f) && diffKind1(f); },
      notRecent,
      diffGroup1,
      function () { return true; }
    ]);
    deck.splice(deck.indexOf(id), 1);
    save(KEY_DECK, deck);
    return id;
  }

  /* ---------- time-of-day palette ---------- */
  var PALETTES = {
    dawn:  { sky1: "#f4c9c0", sky2: "#fbe3cf", sky3: "#f3ead6", sun: "#ffd7a0", hill1: "#a9c489", hill2: "#bfd09a", hill3: "#d2dbae", tree: "#86ae72", sunX: 600, sunY: 330 },
    day:   { sky1: "#bfe0ee", sky2: "#e1f0e7", sky3: "#f3ead6", sun: "#fbe28a", hill1: "#9fc47c", hill2: "#b5d08c", hill3: "#c7dc9f", tree: "#7fae6a", sunX: 600, sunY: 150 },
    gold:  { sky1: "#f6c98d", sky2: "#fbe0b4", sky3: "#f3ead6", sun: "#ffc36b", hill1: "#a4b878", hill2: "#bdc487", hill3: "#d3d49b", tree: "#7e9f5c", sunX: 190, sunY: 320 },
    night: { sky1: "#34406f", sky2: "#6c6fa3", sky3: "#cfc3c9", sun: "#f3efd2", hill1: "#58795f", hill2: "#6e8a6e", hill3: "#8a9c86", tree: "#4b6b57", sunX: 640, sunY: 130 }
  };
  function applyPalette() {
    var h = new Date().getHours();
    var name = h >= 5 && h < 8 ? "dawn" : h < 17 && h >= 8 ? "day" : h >= 17 && h < 20 ? "gold" : "night";
    var p = PALETTES[name], r = document.documentElement.style;
    ["sky1", "sky2", "sky3", "sun", "hill1", "hill2", "hill3", "tree"].forEach(function (k) { r.setProperty("--" + k, p[k]); });
    $("sunG").setAttribute("transform", "translate(" + p.sunX + "," + p.sunY + ")");
    document.body.classList.toggle("is-night", name === "night");
    if (name === "night") {
      var s = "", i, x, y;
      for (i = 0; i < 42; i++) {
        x = (i * 173 + 37) % 800; y = (i * 97 + 11) % 300;
        s += '<circle cx="' + x + '" cy="' + y + '" r="' + (1 + (i % 3) * 0.6) + '" fill="#fffbe8" opacity="' + (0.5 + (i % 4) * 0.12) + '"/>';
      }
      document.querySelector(".stars").innerHTML = s;
    }
    var greet = name === "night" ? "Good evening" : name === "gold" ? "Good evening" : name === "dawn" ? "Good morning" : (h < 12 ? "Good morning" : "Good afternoon");
    $("hello").textContent = greet + ", " + NAME;
  }

  /* ---------- gate ---------- */
  var entered = "";
  function setDots() {
    var d = $("dots").children;
    for (var i = 0; i < 4; i++) d[i].classList.toggle("on", i < entered.length);
  }
  function wrongPin() {
    var dots = $("dots");
    dots.classList.remove("shake"); void dots.offsetWidth; dots.classList.add("shake");
    $("gateHint").textContent = "Hmm, not quite. Try again, my love";
    entered = ""; setTimeout(setDots, 350);
  }
  function openGate(animate) {
    $("app").hidden = false;
    initGarden();
    requestAnimationFrame(function () { $("app").classList.add("show"); });
    if (animate) {
      $("gate").classList.add("open");
      setTimeout(function () { $("gate").hidden = true; document.body.classList.remove("locked"); }, 900);
    } else {
      $("gate").hidden = true; document.body.classList.remove("locked");
    }
  }
  $("pad").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var k = b.getAttribute("data-k");
    $("gateHint").innerHTML = "&nbsp;";
    if (k === "back") entered = entered.slice(0, -1);
    else if (entered.length < 4) entered += k;
    setDots();
    if (entered.length === 4) {
      if (entered === PIN_CODE) { save(KEY_UNLOCK, true); setTimeout(function () { openGate(true); }, 250); }
      else setTimeout(wrongPin, 180);
    }
  });
  document.addEventListener("keydown", function (e) {
    if ($("gate").hidden) return;
    if (/^[0-9]$/.test(e.key)) $("pad").querySelector('[data-k="' + e.key + '"]').click();
    else if (e.key === "Backspace") $("pad").querySelector('[data-k="back"]').click();
  });

  /* ---------- garden ---------- */
  var gardenReady = false, newestArrive = false;

  function picked() {
    var h = load(KEY_HIST, []);
    return h.length && h[h.length - 1].date === todayKey() ? h[h.length - 1] : null;
  }

  function updateHero() {
    var p = picked(), s = $("sprout");
    var hist = load(KEY_HIST, []);
    s.classList.remove("grow");
    if (p) {
      s.classList.add("sleep");
      $("sproutLabel").textContent = "See today's flower";
      $("helloSub").textContent = "You picked a " + byId[p.id].name.toLowerCase() + " today. Come back tomorrow for a new surprise.";
      s.setAttribute("aria-label", "Open today's flower");
    } else {
      s.classList.remove("sleep");
      $("sproutLabel").textContent = "Tap me";
      $("helloSub").textContent = hist.length ? "A new flower is waiting for you" : "Your first flower is waiting for you";
      s.setAttribute("aria-label", "Pick today's flower");
    }
    $("gardenCount").textContent = hist.length
      ? hist.length + (hist.length === 1 ? " flower" : " flowers") + " growing here, " + (FLOWERS.length - hist.length > 0 ? "and more on the way" : "the whole garden is in bloom")
      : "Your first flower will grow right here";
  }

  function entryHTML(h, i, hist) {
    var f = byId[h.id]; if (!f) return "";
    var H = Math.min(270, 190 * f.ratio), W = H / f.ratio;
    var side = (hist.length - 1 - i) % 2 === 0 ? "L" : "R"; // by day index so sides never shift
    return '<button type="button" class="entry ' + side + '" data-i="' + i + '" style="--d:-' + ((i * 1.7) % 6).toFixed(1) + 's" aria-label="' + f.name + '">' +
      '<span class="pic" style="width:' + W.toFixed(0) + 'px;height:' + H.toFixed(0) + 'px"><img src="' + f.image + '" alt="" loading="lazy" decoding="async"></span>' +
      '<span class="plate"><b>' + f.name + '</b><small>' + shortDate(h.date) + '</small></span></button>';
  }

  var io;
  function renderGarden(arriveLast) {
    var hist = load(KEY_HIST, []);
    var list = hist.slice().reverse(); // newest first
    var box = $("entries");
    box.innerHTML = list.map(function (h, k) { return entryHTML(h, hist.length - 1 - k, hist); }).join("");
    $("startSign").hidden = !hist.length;
    $("tomorrow").hidden = !hist.length;
    var els = box.querySelectorAll(".entry");
    if (io) io.disconnect();
    io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -6% 0px" }) : null;
    Array.prototype.forEach.call(els, function (el, k) {
      if (k === 0 && arriveLast) { el.classList.add("in", "arrive"); }
      else if (io) io.observe(el); else el.classList.add("in");
    });
    Array.prototype.forEach.call(els, function (el) {
      el.addEventListener("click", function () {
        var h = hist[+el.getAttribute("data-i")];
        openSign(h, "From your garden");
      });
    });
    drawPath();
  }

  function drawPath() {
    var box = $("pathBox"), svg = $("pathSvg");
    var br = box.getBoundingClientRect();
    var w = box.offsetWidth, h = box.offsetHeight;
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    var pts = [];
    function center(el, fromBottom) {
      var r = el.getBoundingClientRect();
      return [r.left - br.left + r.width / 2, r.top - br.top + (fromBottom ? r.height : r.height * 0.5)];
    }
    var els = $("entries").querySelectorAll(".entry .pic");
    if (!els.length) { svg.innerHTML = ""; return; }
    // layout positions ignore the pending slide-in transform, so read offsets, not rects
    pts.push([w / 2, 30]);
    Array.prototype.forEach.call(els, function (pic) {
      var e = pic.parentElement;
      var x = e.offsetLeft + e.offsetWidth / 2;
      var y = e.offsetTop + $("entries").offsetTop + pic.offsetTop + pic.offsetHeight + 4;
      pts.push([x, y]);
    });
    var s = $("startSign");
    pts.push([w / 2, s.offsetTop + 4]);
    var d = "M" + pts[0][0] + "," + pts[0][1];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2, t = 0.2;
      d += " C" + (p1[0] + (p2[0] - p0[0]) * t) + "," + (p1[1] + (p2[1] - p0[1]) * t) + " " + (p2[0] - (p3[0] - p1[0]) * t) + "," + (p2[1] - (p3[1] - p1[1]) * t) + " " + p2[0] + "," + p2[1];
    }
    svg.innerHTML =
      '<path d="' + d + '" fill="none" stroke="#d8b678" stroke-width="40" stroke-linecap="round" stroke-linejoin="round" opacity=".75" filter="url(#wcpath)"/>' +
      '<path d="' + d + '" fill="none" stroke="#c99f5c" stroke-width="30" stroke-linecap="round" opacity=".35" filter="url(#wcpath)"/>' +
      '<path d="' + d + '" fill="none" stroke="#f6e7bf" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 15" opacity=".9"/>';
  }

  /* ---------- sign ---------- */
  var lastFocus = null, afterClose = null;
  function openSign(h, kicker, cb) {
    var f = byId[h.id]; if (!f) return;
    lastFocus = document.activeElement; afterClose = cb || null;
    $("signKicker").textContent = kicker;
    $("signImg").src = f.image; $("signImg").alt = f.name + " drawing";
    $("signName").textContent = f.name;
    $("signMeaning").textContent = f.name + " " + f.meaning.charAt(0).toLowerCase() + f.meaning.slice(1);
    $("signDate").textContent = niceDate(h.date);
    var sh = $("sheet"); sh.classList.remove("closing"); sh.hidden = false;
    document.body.classList.add("locked");
    $("signClose").focus({ preventScroll: true });
  }
  function closeSign() {
    var sh = $("sheet"); if (sh.hidden || sh.classList.contains("closing")) return;
    sh.classList.add("closing");
    setTimeout(function () {
      sh.hidden = true; sh.classList.remove("closing");
      document.body.classList.remove("locked");
      if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
      var cb = afterClose; afterClose = null; if (cb) cb();
    }, 340);
  }
  $("signClose").addEventListener("click", closeSign);
  $("sheetBack").addEventListener("click", closeSign);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSign(); });

  /* ---------- petals ---------- */
  function burst(group) {
    var layer = $("burst"), r = $("sprout").getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height * 0.35;
    var base = GROUP_COLORS[group] || "#E58CA8";
    var cols = [base, base, "#f7d5de", "#ffffff", "#f2c440"];
    for (var i = 0; i < 34; i++) {
      var p = document.createElement("i"); p.className = "petal";
      var a = Math.random() * Math.PI * 2, dist = 90 + Math.random() * 190;
      p.style.cssText = "left:" + cx + "px;top:" + cy + "px;--s:" + (9 + Math.random() * 10).toFixed(0) + "px;--c:" + cols[i % cols.length] +
        ";--x:" + (Math.cos(a) * dist).toFixed(0) + "px;--y:" + (Math.sin(a) * dist * 0.8 - 40 + 120 * Math.random()).toFixed(0) + "px;--r:" + ((Math.random() * 720 - 360) | 0) + "deg;--t:" + (1.5 + Math.random() * 1.1).toFixed(2) + "s";
      layer.appendChild(p);
      (function (el) { setTimeout(function () { el.remove(); }, 2800); })(p);
    }
  }

  /* ---------- pick ---------- */
  var picking = false;
  function onSprout() {
    if (picking) return;
    var p = picked();
    if (p) { openSign(p, "Today's flower"); return; }
    picking = true;
    var id = drawFlower();
    var hist = load(KEY_HIST, []);
    var rec = { id: id, date: todayKey() };
    hist.push(rec); save(KEY_HIST, hist);
    var s = $("sprout");
    s.classList.add("grow");
    setTimeout(function () { burst(byId[id].group); }, 950);
    setTimeout(function () {
      openSign(rec, "A flower for you, today", function () {
        updateHero(); renderGarden(true);
        picking = false;
        setTimeout(function () { $("garden").scrollIntoView({ behavior: "smooth", block: "start" }); }, 150);
      });
    }, 1350);
  }

  function initGarden() {
    if (gardenReady) return; gardenReady = true;
    applyPalette();
    updateHero(); renderGarden(false);
    $("sprout").addEventListener("click", onSprout);
    window.addEventListener("resize", drawPath);
    if ("ResizeObserver" in window) new ResizeObserver(drawPath).observe($("entries"));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawPath);
  }

  /* ---------- start ---------- */
  if (load(KEY_UNLOCK, false)) openGate(false);
})();
