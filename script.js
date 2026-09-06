/* ============================================================
   FLOWERS FOR YOU, DARLING
   ============================================================ */

const STORAGE_KEYS = {
  unlocked: "ffyd_unlocked",
  history: "ffyd_history",   // array of { id, date }
  deck: "ffyd_deck"          // array of flower ids left to draw this cycle
};

const PIN_CODE = "2404";

/* ---------- date helpers ---------- */
function todayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDateLong(isoStr) {
  const [y, m, d] = isoStr.split("-").map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString(undefined, {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  });
}

function formatDateShort(isoStr) {
  const [y, m, d] = isoStr.split("-").map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

/* ---------- storage helpers ---------- */
function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.history)) || [];
  } catch (e) { return []; }
}
function saveHistory(history) {
  localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
}
function getDeck() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.deck)) || [];
  } catch (e) { return []; }
}
function saveDeck(deck) {
  localStorage.setItem(STORAGE_KEYS.deck, JSON.stringify(deck));
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function drawFlower() {
  let deck = getDeck();
  if (!deck.length) {
    deck = shuffle(FLOWERS.map(f => f.id));
  }
  const id = deck.shift();
  saveDeck(deck);
  return FLOWERS.find(f => f.id === id);
}

/* ============================================================
   PIN GATE
   ============================================================ */
const pinGate = document.getElementById("pin-gate");
const pinInput = document.getElementById("pin-input");
const pinSubmit = document.getElementById("pin-submit");
const pinError = document.getElementById("pin-error");
const appEl = document.getElementById("app");

function tryUnlock() {
  const val = pinInput.value.trim();
  if (val === PIN_CODE) {
    localStorage.setItem(STORAGE_KEYS.unlocked, "1");
    openApp();
  } else {
    pinError.textContent = "that's not quite it — try again";
    pinInput.value = "";
    pinInput.focus();
  }
}

pinSubmit.addEventListener("click", tryUnlock);
pinInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") tryUnlock();
});

function openApp() {
  pinGate.classList.add("hidden");
  appEl.classList.remove("hidden");
  initApp();
}

/* ============================================================
   MAIN APP
   ============================================================ */
const todayDateEl = document.getElementById("today-date");
const headerSubEl = document.getElementById("header-sub");
const pickButton = document.getElementById("pick-button");
const budIcon = document.getElementById("bud-icon");
const pickCaption = document.getElementById("pick-caption");
const revealOverlay = document.getElementById("reveal-overlay");
const revealImage = document.getElementById("reveal-image");
const revealName = document.getElementById("reveal-name");
const revealMeaning = document.getElementById("reveal-meaning");
const revealClose = document.getElementById("reveal-close");
const gardenLabel = document.getElementById("garden-label");
const gardenContainer = document.getElementById("garden-container");
const gardenSvg = document.getElementById("garden-path-svg");
const gardenNodes = document.getElementById("garden-nodes");
const gardenEndNote = document.getElementById("garden-end-note");
const detailModal = document.getElementById("detail-modal");
const detailImage = document.getElementById("detail-image");
const detailName = document.getElementById("detail-name");
const detailDate = document.getElementById("detail-date");
const detailMeaning = document.getElementById("detail-meaning");
const detailClose = document.getElementById("detail-close");

let pendingPickedFlower = null;

function initApp() {
  todayDateEl.textContent = formatDateLong(todayStr());

  const history = getHistory();
  const pickedToday = history.length && history[history.length - 1].date === todayStr();

  updatePickZone(pickedToday, history.length);
  renderGarden();
}

function updatePickZone(pickedToday, count) {
  if (pickedToday) {
    pickButton.disabled = true;
    budIcon.textContent = "🌷";
    budIcon.classList.remove("bud-pulse");
    pickCaption.textContent = "today's flower is already resting in the garden — come back tomorrow";
    headerSubEl.textContent = count === 1
      ? "one flower picked so far"
      : `${count} flowers picked so far`;
  } else {
    pickButton.disabled = false;
    budIcon.textContent = "🌱";
    budIcon.classList.add("bud-pulse");
    pickCaption.textContent = count === 0
      ? "tap the little sprout to pick your very first flower"
      : "tap the little sprout to pick today's flower";
    headerSubEl.textContent = count === 0
      ? "a garden waiting to grow"
      : `${count} flower${count === 1 ? "" : "s"} picked so far`;
  }
}

pickButton.addEventListener("click", () => {
  if (pickButton.disabled) return;
  pickButton.disabled = true;

  // brief "growing" beat before the reveal
  setTimeout(() => {
    const flower = drawFlower();
    pendingPickedFlower = flower;
    showReveal(flower);
  }, 700);
});

function showReveal(flower) {
  revealImage.src = flower.image;
  revealImage.alt = flower.name;
  revealName.textContent = flower.name;
  revealMeaning.textContent = flower.meaning;
  revealOverlay.classList.remove("hidden");
}

revealClose.addEventListener("click", () => {
  if (!pendingPickedFlower) return;
  const history = getHistory();
  history.push({ id: pendingPickedFlower.id, date: todayStr() });
  saveHistory(history);
  pendingPickedFlower = null;

  revealOverlay.classList.add("hidden");
  updatePickZone(true, history.length);
  renderGarden(true);
});

/* ============================================================
   GARDEN PATH RENDERING
   ============================================================ */
const SEGMENT_HEIGHT = 190;
const TOP_PADDING = 30;
const NODE_IMG_CENTER_OFFSET = 46; // roughly where the flower "head" sits, for the path line

function renderGarden(justAdded) {
  const history = getHistory();

  if (!history.length) {
    gardenLabel.textContent = "";
    gardenEndNote.textContent = "";
    gardenContainer.style.height = "0px";
    gardenNodes.innerHTML = "";
    gardenSvg.innerHTML = "";
    return;
  }

  gardenLabel.textContent = "her garden path";
  gardenEndNote.textContent = "the path keeps winding — one flower at a time";

  const width = gardenContainer.clientWidth || 320;
  const totalHeight = TOP_PADDING * 2 + (history.length - 1) * SEGMENT_HEIGHT + 150;
  gardenContainer.style.height = totalHeight + "px";

  const xFrac = [0.27, 0.73];
  const points = history.map((entry, i) => {
    const x = width * xFrac[i % 2];
    const y = TOP_PADDING + i * SEGMENT_HEIGHT + NODE_IMG_CENTER_OFFSET;
    return { x, y, entry };
  });

  // ---- draw the winding path line ----
  gardenSvg.setAttribute("viewBox", `0 0 ${width} ${totalHeight}`);
  gardenSvg.setAttribute("width", width);
  gardenSvg.setAttribute("height", totalHeight);

  let d = "";
  points.forEach((p, i) => {
    if (i === 0) {
      d += `M ${p.x} ${p.y} `;
    } else {
      const prev = points[i - 1];
      const midY = (prev.y + p.y) / 2;
      d += `C ${prev.x} ${midY}, ${p.x} ${midY}, ${p.x} ${p.y} `;
    }
  });

  gardenSvg.innerHTML = `
    <path d="${d.trim()}" fill="none" stroke="#B99B72" stroke-width="3.5"
      stroke-dasharray="1 11" stroke-linecap="round" opacity="0.65" />
  `;

  // ---- place the flower nodes ----
  gardenNodes.innerHTML = "";
  points.forEach((p, i) => {
    const flower = FLOWERS.find(f => f.id === p.entry.id);
    if (!flower) return;

    const node = document.createElement("div");
    node.className = "garden-node";
    node.style.left = p.x + "px";
    node.style.top = (p.y - NODE_IMG_CENTER_OFFSET) + "px";
    node.style.transform = "translateX(-50%)";
    node.style.setProperty("--sign-tilt", (i % 2 === 0 ? "-3deg" : "3deg"));

    if (i === points.length - 1 && justAdded) {
      node.style.animationDelay = "0.05s";
    } else {
      node.style.animation = "none";
      node.style.opacity = "1";
      node.style.transform = "translateX(-50%) scale(1)";
    }

    node.innerHTML = `
      <img src="${flower.image}" alt="${flower.name}">
      <div class="wood-sign" data-id="${flower.id}" data-date="${p.entry.date}">
        <span>${flower.name}</span>
      </div>
    `;
    gardenNodes.appendChild(node);
  });

  // scroll newly added flower into view
  if (justAdded) {
    setTimeout(() => {
      gardenContainer.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 150);
  }

  // wire up sign clicks
  gardenNodes.querySelectorAll(".wood-sign").forEach(sign => {
    sign.addEventListener("click", () => {
      const flower = FLOWERS.find(f => f.id === sign.dataset.id);
      openDetail(flower, sign.dataset.date);
    });
  });
}

function openDetail(flower, dateIso) {
  detailImage.src = flower.image;
  detailImage.alt = flower.name;
  detailName.textContent = flower.name;
  detailDate.textContent = formatDateShort(dateIso);
  detailMeaning.textContent = flower.meaning;
  detailModal.classList.remove("hidden");
}
detailClose.addEventListener("click", () => detailModal.classList.add("hidden"));
detailModal.addEventListener("click", (e) => {
  if (e.target === detailModal) detailModal.classList.add("hidden");
});

/* re-render path on resize so it stays lined up */
let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => renderGarden(false), 200);
});

/* ============================================================
   BOOT
   ============================================================ */
if (localStorage.getItem(STORAGE_KEYS.unlocked) === "1") {
  openApp();
} else {
  pinInput.focus();
}
