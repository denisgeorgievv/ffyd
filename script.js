(function () {
  "use strict";

  var PIN_CODE = "2404";
  var NAME = "Nikol";
  var KEY_UNLOCK = "ffyd_unlocked", KEY_HIST = "ffyd_history", KEY_FAVS = "ffyd_favs", KEY_FAVS_AT = "ffyd_favs_at";
  var GROUP_COLORS = { red: "#C9473F", pink: "#E58CA8", white: "#F6F0E4", purple: "#9B7BC6", blue: "#6F8FD6", yellow: "#F2C440", orange: "#F08A4B" };
  var STREAK_MILESTONES = [3, 7, 14, 21, 30, 45, 60, 100, 150, 200, 365];
  var COUNT_MILESTONES = [10, 25, 45, 50, 100, 200, 365];
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.7 4.5c2.2 0 3.7 1.2 4.3 2.6h2c.6-1.4 2.1-2.6 4.3-2.6 3.7 0 5.8 3.8 4.3 7.2C19.5 16.4 12 21 12 21Z"/></svg>';

  var $ = function (id) { return document.getElementById(id); };
  var byId = {};
  FLOWERS.forEach(function (f) { byId[f.id] = f; });

  /* ---------- safe storage ---------- */
  function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- state ---------- */
  function cleanHistory(h) {
    var seen = {}, out = [];
    (Array.isArray(h) ? h : []).forEach(function (r) {
      if (r && byId[r.id] && /^\d{4}-\d{2}-\d{2}$/.test(r.date) && !seen[r.date]) { seen[r.date] = 1; out.push({ id: r.id, date: r.date }); }
    });
    return out.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }
  // "fresh start": when the epoch in firebase-config.js changes, every device forgets old test picks
  (function () {
    var cfg = window.FFYD_FIREBASE || {};
    if (cfg.epoch && load("ffyd_epoch", null) !== cfg.epoch) {
      try { ["ffyd_history", "ffyd_favs", "ffyd_favs_at", "ffyd_deck"].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
      save("ffyd_epoch", cfg.epoch);
    }
  })();
  var S = {
    history: cleanHistory(load(KEY_HIST, [])),
    favs: (load(KEY_FAVS, []) || []).filter(function (id) { return byId[id]; }),
    favsAt: load(KEY_FAVS_AT, 0) || 0
  };
  function persist() { save(KEY_HIST, S.history); save(KEY_FAVS, S.favs); save(KEY_FAVS_AT, S.favsAt); }

  /* ---------- dates ---------- */
  function keyOf(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function todayKey() { return keyOf(new Date()); }
  function parseKey(key) { var p = key.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function dayNum(key) { var p = key.split("-"); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); }
  function niceDate(key) { return parseKey(key).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }); }
  function shortDate(key) { return parseKey(key).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); }

  /* ---------- streak (gentle: resets quietly, best is kept) ---------- */
  function streaks() {
    var days = S.history.map(function (h) { return dayNum(h.date); });
    var best = 0, run = 0, prev = null;
    days.forEach(function (d) { run = prev !== null && d === prev + 1 ? run + 1 : 1; prev = d; if (run > best) best = run; });
    var today = dayNum(todayKey());
    var current = prev !== null && (prev === today || prev === today - 1) ? run : 0;
    return { current: current, best: best, pickedToday: prev === today };
  }

  /* ---------- smart deck, derived from history (so it syncs for free) ---------- */
  function remainingIds() {
    var set = {}, n = 0;
    S.history.forEach(function (h) {
      if (!set[h.id]) { set[h.id] = 1; n++; if (n >= FLOWERS.length) { set = {}; n = 0; } }
    });
    return FLOWERS.filter(function (f) { return !set[f.id]; }).map(function (f) { return f.id; });
  }
  function drawFlower() {
    var hist = S.history;
    var deck = remainingIds();
    var recent = hist.slice(-10).map(function (h) { return h.id; });
    var last = hist.length ? byId[hist[hist.length - 1].id] : null;
    var lastGroups = hist.slice(-2).map(function (h) { return byId[h.id].group; });

    var notRecent = function (f) { return recent.indexOf(f.id) < 0; };
    var diffGroup2 = function (f) { return lastGroups.indexOf(f.group) < 0; };
    var diffGroup1 = function (f) { return !last || f.group !== last.group; };
    var diffKind1 = function (f) { return !last || f.kind !== last.kind; };
    var ladder = [
      function (f) { return notRecent(f) && diffGroup2(f) && diffKind1(f); },
      function (f) { return notRecent(f) && diffGroup1(f) && diffKind1(f); },
      function (f) { return notRecent(f) && diffGroup1(f); },
      function (f) { return notRecent(f) && diffKind1(f); },
      notRecent, diffGroup1, function () { return true; }
    ];
    for (var i = 0; i < ladder.length; i++) {
      var c = deck.filter(function (id) { return ladder[i](byId[id]); });
      if (c.length) return c[Math.floor(Math.random() * c.length)];
    }
    return deck[0];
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
      var s = "", i;
      for (i = 0; i < 42; i++) {
        s += '<circle cx="' + ((i * 173 + 37) % 800) + '" cy="' + ((i * 97 + 11) % 300) + '" r="' + (1 + (i % 3) * 0.6) + '" fill="#fffbe8" opacity="' + (0.5 + (i % 4) * 0.12) + '"/>';
      }
      document.querySelector(".stars").innerHTML = s;
    }
    var greet = name === "night" || name === "gold" ? "Good evening" : (h < 12 ? "Good morning" : "Good afternoon");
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

  /* ---------- hero ---------- */
  function picked() {
    var h = S.history;
    return h.length && h[h.length - 1].date === todayKey() ? h[h.length - 1] : null;
  }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }

  function updateHero() {
    var p = picked(), s = $("sprout"), st = streaks(), n = S.history.length;
    if (!picking) s.classList.remove("grow");
    if (p) {
      s.classList.add("sleep");
      $("sproutLabel").textContent = "See today's flower";
      $("helloSub").textContent = "You picked a " + byId[p.id].name.toLowerCase() + " today. Come back tomorrow for a new surprise.";
      s.setAttribute("aria-label", "Open today's flower");
    } else {
      s.classList.remove("sleep");
      $("sproutLabel").textContent = "Tap me";
      $("helloSub").textContent = n
        ? (st.current >= 2 ? "Pick today's flower to keep your " + st.current + "-day streak growing" : "A new flower is waiting for you")
        : "Your first flower is waiting for you";
      s.setAttribute("aria-label", "Pick today's flower");
    }
    var badge = $("streak");
    if (st.current >= 2) {
      badge.hidden = false;
      badge.innerHTML = '<span class="streak-leaf"></span>' + st.current + " days in a row" + (st.best > st.current ? '<small>best ' + st.best + '</small>' : "");
    } else badge.hidden = true;

    var bits = [];
    if (n) bits.push(plural(n, "flower", "flowers") + " growing here");
    if (st.current >= 2) bits.push(st.current + " days in a row");
    if (st.best > st.current && st.best >= 2) bits.push("best streak " + st.best);
    $("gardenCount").textContent = n ? bits.join(" · ") : "Your first flower will grow right here";
  }

  /* ---------- garden ---------- */
  function isFav(id) { return S.favs.indexOf(id) >= 0; }

  function entryHTML(h, i, total) {
    var f = byId[h.id];
    var H = Math.min(270, 190 * f.ratio), W = H / f.ratio;
    var side = i % 2 === 0 ? "L" : "R"; // by day index, so sides never shift
    return '<button type="button" class="entry ' + side + (isFav(f.id) ? " fav" : "") + '" data-i="' + i + '" style="--d:-' + ((i * 1.7) % 6).toFixed(1) + 's" aria-label="' + f.name + (isFav(f.id) ? ", favourite" : "") + '">' +
      '<span class="pic" style="width:' + W.toFixed(0) + 'px;height:' + H.toFixed(0) + 'px"><img src="' + f.image + '" alt="" loading="lazy" decoding="async"></span>' +
      '<span class="plate"><b>' + f.name + '</b><small>' + shortDate(h.date) + '</small><i class="plate-heart">' + HEART + '</i></span></button>';
  }

  var io;
  function renderGarden(arriveLast) {
    var hist = S.history, box = $("entries");
    var html = "";
    for (var i = hist.length - 1; i >= 0; i--) html += entryHTML(hist[i], i, hist.length);
    box.innerHTML = html;
    $("startSign").hidden = !hist.length;
    $("tomorrow").hidden = !hist.length;
    var els = box.querySelectorAll(".entry");
    if (io) io.disconnect();
    io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -6% 0px" }) : null;
    Array.prototype.forEach.call(els, function (el, k) {
      if (k === 0 && arriveLast) el.classList.add("in", "arrive");
      else if (io) io.observe(el); else el.classList.add("in");
      el.addEventListener("click", function () { openSign(S.history[+el.getAttribute("data-i")], "From your garden"); });
    });
    renderFavs();
    drawPath();
  }

  function renderFavs() {
    var wrap = $("favs"), row = $("favsRow");
    var favs = S.favs.filter(function (id) { return lastPickOf(id); });
    wrap.hidden = !favs.length;
    row.innerHTML = favs.slice().reverse().map(function (id) {
      var f = byId[id];
      return '<button type="button" class="fav-card" data-id="' + id + '"><span class="fav-paper"><img src="' + f.image + '" alt="" loading="lazy"></span><b>' + f.name + '</b></button>';
    }).join("");
    Array.prototype.forEach.call(row.querySelectorAll(".fav-card"), function (b) {
      b.addEventListener("click", function () { openSign(lastPickOf(b.getAttribute("data-id")), "One of your favourites"); });
    });
  }
  function lastPickOf(id) {
    for (var i = S.history.length - 1; i >= 0; i--) if (S.history[i].id === id) return S.history[i];
    return null;
  }

  function drawPath() {
    var box = $("pathBox"), svg = $("pathSvg");
    var w = box.offsetWidth, h = box.offsetHeight;
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    var els = $("entries").querySelectorAll(".entry .pic");
    if (!els.length) { svg.innerHTML = ""; return; }
    var pts = [[w / 2, 30]];
    Array.prototype.forEach.call(els, function (pic) {
      var e = pic.parentElement;
      pts.push([e.offsetLeft + e.offsetWidth / 2, e.offsetTop + $("entries").offsetTop + pic.offsetTop + pic.offsetHeight + 4]);
    });
    pts.push([w / 2, $("startSign").offsetTop + 4]);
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

  function refreshAll() { updateHero(); renderGarden(false); }

  /* ---------- sign ---------- */
  var lastFocus = null, afterClose = null, signFlower = null;
  function setHeart() {
    var on = signFlower && isFav(signFlower);
    $("heart").classList.toggle("on", !!on);
    $("heart").setAttribute("aria-pressed", on ? "true" : "false");
    $("heart").setAttribute("aria-label", on ? "Remove from favourites" : "Add to favourites");
  }
  function openSign(h, kicker, cb) {
    if (!h) return;
    var f = byId[h.id]; if (!f) return;
    lastFocus = document.activeElement; afterClose = cb || null; signFlower = f.id;
    $("signKicker").textContent = kicker;
    $("signImg").src = f.image; $("signImg").alt = f.name + " drawing";
    $("signName").textContent = f.name;
    $("signMeaning").textContent = f.name + " " + f.meaning.charAt(0).toLowerCase() + f.meaning.slice(1);
    $("signDate").textContent = niceDate(h.date);
    setHeart();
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
  $("heart").addEventListener("click", function () {
    if (!signFlower) return;
    var i = S.favs.indexOf(signFlower);
    if (i >= 0) S.favs.splice(i, 1); else S.favs.push(signFlower);
    S.favsAt = Date.now(); persist(); sync.push();
    setHeart();
    var b = $("heart"); b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
    if (!picking) renderGarden(false);
  });

  /* ---------- petals ---------- */
  function burst(group, big, from) {
    var layer = $("burst"), r = (from || $("sprout")).getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height * 0.35;
    var base = GROUP_COLORS[group] || "#E58CA8";
    var cols = [base, base, "#f7d5de", "#ffffff", "#f2c440"];
    var count = big ? 70 : 34;
    for (var i = 0; i < count; i++) {
      var p = document.createElement("i"); p.className = "petal";
      var a = Math.random() * Math.PI * 2, dist = (big ? 140 : 90) + Math.random() * (big ? 260 : 190);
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
    var s = $("sprout");
    s.classList.add("grow");
    // make sure we know about picks made on her other devices before choosing
    sync.ready().then(function () {
      var already = picked();
      if (already) {
        setTimeout(function () {
          openSign(already, "Today's flower", function () { picking = false; refreshAll(); });
        }, 900);
        return;
      }
      var id = drawFlower();
      var rec = { id: id, date: todayKey() };
      S.history.push(rec); persist(); sync.push();
      var st = streaks(), n = S.history.length;
      var kicker = "A flower for you, today", big = false;
      if (n === 1) kicker = "Your very first flower";
      else if (COUNT_MILESTONES.indexOf(n) >= 0) { kicker = "Your " + n + "th flower!"; big = true; }
      else if (STREAK_MILESTONES.indexOf(st.current) >= 0) { kicker = st.current + " days in a row!"; big = true; }
      setTimeout(function () { burst(byId[id].group, big); }, 950);
      setTimeout(function () {
        openSign(rec, kicker, function () {
          picking = false;
          updateHero(); renderGarden(true);
          setTimeout(function () { $("garden").scrollIntoView({ behavior: "smooth", block: "start" }); }, 150);
        });
      }, 1350);
    });
  }

  /* ---------- sync (Firebase Firestore, optional) ---------- */
  var sync = (function () {
    var CFG = window.FFYD_FIREBASE, ref = null, firebaseNS = null, gotFirst = false, waiters = [];
    var enabled = !!(CFG && CFG.config && CFG.gardenId);
    function resolveReady() { gotFirst = true; waiters.splice(0).forEach(function (f) { f(); }); }
    function ready() {
      if (!enabled || gotFirst) return Promise.resolve();
      return new Promise(function (res) { waiters.push(res); setTimeout(res, 3000); });
    }
    function payload() {
      return { history: S.history, favs: S.favs, favsAt: S.favsAt, updatedAt: firebaseNS.firestore.FieldValue.serverTimestamp() };
    }
    function push() {
      if (!ref) return;
      ref.set(payload()).catch(function (e) { console.warn("[ffyd] sync push failed", e); });
    }
    function merge(remote) {
      var before = JSON.stringify([S.history, S.favs]);
      var rh = cleanHistory(remote.history), byDate = {};
      rh.forEach(function (r) { byDate[r.date] = r; });                 // remote wins for the same day
      S.history.forEach(function (r) { if (!byDate[r.date]) byDate[r.date] = r; });
      S.history = cleanHistory(Object.keys(byDate).map(function (k) { return byDate[k]; }));
      if ((remote.favsAt || 0) > S.favsAt) { S.favs = (remote.favs || []).filter(function (id) { return byId[id]; }); S.favsAt = remote.favsAt; }
      persist();
      var changedLocal = JSON.stringify([S.history, S.favs]) !== before;
      var remoteBehind = JSON.stringify([S.history, S.favs]) !== JSON.stringify([rh, remote.favs || []]);
      if (remoteBehind) push();
      return changedLocal;
    }
    function loadScript(src) {
      return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
    }
    function start() {
      if (!enabled) return;
      var v = "10.12.2", base = "https://www.gstatic.com/firebasejs/" + v + "/";
      loadScript(base + "firebase-app-compat.js")
        .then(function () { return loadScript(base + "firebase-firestore-compat.js"); })
        .then(function () {
          firebaseNS = window.firebase;
          firebaseNS.initializeApp(CFG.config);
          ref = firebaseNS.firestore().collection("gardens").doc(CFG.gardenId);
          ref.onSnapshot(function (doc) {
            if (doc.metadata && doc.metadata.hasPendingWrites) return;
            if (!doc.exists) { push(); resolveReady(); return; }
            var changed = merge(doc.data() || {});
            resolveReady();
            if (changed && !picking) refreshAll();
          }, function (e) { console.warn("[ffyd] sync listen failed", e); resolveReady(); });
        })
        .catch(function (e) { console.warn("[ffyd] sync unavailable", e); resolveReady(); });
    }
    return { start: start, push: push, ready: ready };
  })();

  /* ---------- init ---------- */
  var gardenReady = false;
  function initGarden() {
    if (gardenReady) return; gardenReady = true;
    applyPalette();
    refreshAll();
    $("sprout").addEventListener("click", onSprout);
    window.addEventListener("resize", drawPath);
    if ("ResizeObserver" in window) new ResizeObserver(drawPath).observe($("entries"));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawPath);
    // a new day while the page stays open: wake the sprout up again
    document.addEventListener("visibilitychange", function () { if (!document.hidden && !picking) { applyPalette(); updateHero(); } });
    sync.start();
  }

  persist();
  if (load(KEY_UNLOCK, false)) openGate(false);
})();
