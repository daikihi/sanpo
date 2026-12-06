/* ==========================================================================
   Sanpo-tabi Interactive Demo Module
   - C -> A route reordering (fixed Start/Goal, manual up/down with moveBefore
     + View Transitions, plus arterial shortest re-sort)
   - Per-leg transport override & distance-only estimation (no speed modeling)
   - Auto-detected v1 vs draft "ズレ" drift badges + optional detour toggle
   - Live Travel Card preview: 5 themes, 4 fonts, 4:5 / 1:1, Index / Day 1,
     and live mood-copy editing
   ========================================================================== */

const TRANSPORTS = {
  rental_car: { label: "🚗 レンタカー", short: "🚗 車", factor: 1.28 },
  bicycle: { label: "🚲 自転車", short: "🚲 自転車", factor: 1.22 },
  walk: { label: "🚶 徒歩", short: "🚶 徒歩", factor: 1.18 },
  transit: { label: "🚃 電車・バス", short: "🚃 公共交通", factor: 1.25 },
};

const CARD_THEMES = {
  linen: {
    name: "リネン旅ノート",
    bg: "#f7f4ec",
    bgEnd: "#efe9dc",
    panel: "#ffffff",
    ink: "#2d2a26",
    muted: "#686259",
    accent: "#4a6b5d",
    accentSoft: "#e7f0eb",
    accentInk: "#ffffff",
    border: "#ddd4c5",
    badgeBg: "#f2ece0",
    badgeInk: "#574d3f",
  },
  film: {
    name: "フィルム写真",
    bg: "#f3eee6",
    bgEnd: "#e4dac9",
    panel: "#fcfaf5",
    ink: "#2c2623",
    muted: "#74685e",
    accent: "#b26345",
    accentSoft: "#f6e5dc",
    accentInk: "#ffffff",
    border: "#d8cbb8",
    badgeBg: "#efe1d6",
    badgeInk: "#7a3e28",
  },
  craft: {
    name: "クラフト栞",
    bg: "#ece2d0",
    bgEnd: "#dfd0b7",
    panel: "#f7f1e5",
    ink: "#34271c",
    muted: "#735f4d",
    accent: "#8a5a2b",
    accentSoft: "#ebd9c2",
    accentInk: "#ffffff",
    border: "#ccb99e",
    badgeBg: "#e3d1b7",
    badgeInk: "#523519",
  },
  night: {
    name: "ナイトドライブ",
    bg: "#18202c",
    bgEnd: "#223044",
    panel: "#243143",
    ink: "#f3f1eb",
    muted: "#b6c2d1",
    accent: "#e5b869",
    accentSoft: "#344257",
    accentInk: "#18202c",
    border: "#3b4c63",
    badgeBg: "#2e3d52",
    badgeInk: "#f4d69c",
  },
  mint: {
    name: "海風ミント",
    bg: "#edf6f4",
    bgEnd: "#dceee9",
    panel: "#ffffff",
    ink: "#1e3330",
    muted: "#53706b",
    accent: "#2d7c74",
    accentSoft: "#daf0ec",
    accentInk: "#ffffff",
    border: "#c4dfda",
    badgeBg: "#e2f2ef",
    badgeInk: "#215a54",
  },
};

const CARD_FONTS = {
  rounded:
    '"Hiragino Maru Gothic ProN", "Zen Maru Gothic", "Rounded Mplus 1c", ui-rounded, sans-serif',
  serif:
    '"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif JP", Georgia, serif',
  sans: '"Hiragino Kaku Gothic ProN", "Noto Sans JP", system-ui, sans-serif',
  mono: '"SF Mono", ui-monospace, "Hiragino Kaku Gothic ProN", monospace',
};

const BASE_SPOTS = [
  {
    id: "d1-start",
    name: "藤沢駅南口 レンタカー拠点",
    icon: "🚉",
    role: "start",
    stayMinutes: 20,
    memo: "自宅露出を防ぐ駅起点",
    lat: 35.3388,
    lng: 139.4877,
  },
  {
    id: "d1-enoshima",
    name: "片瀬江ノ島 弁天橋",
    icon: "🌊",
    role: "mid",
    stayMinutes: 55,
    memo: "海風と富士山の気配を眺める",
    lat: 35.3046,
    lng: 139.4822,
  },
  {
    id: "d1-cafe",
    name: "七里ヶ浜 海辺の焙煎所",
    icon: "☕",
    role: "mid",
    stayMinutes: 50,
    memo: "ここで自転車に乗り換え",
    lat: 35.3065,
    lng: 139.5094,
  },
  {
    id: "d1-kamakura",
    name: "長谷 古民家ブックス",
    icon: "🛍️",
    role: "mid",
    stayMinutes: 45,
    memo: "旅先で読む文庫本を1冊選ぶ",
    lat: 35.3119,
    lng: 139.5356,
  },
  {
    id: "d1-goal",
    name: "逗子海岸 小さな宿",
    icon: "🏡",
    role: "goal",
    stayMinutes: 30,
    memo: "日没前にチェックイン",
    lat: 35.2932,
    lng: 139.5734,
  },
];

const DETOUR_SPOT = {
  id: "d1-detour-gelato",
  name: "稲村ヶ崎 夕焼けジェラート",
  icon: "🍨",
  role: "mid",
  isDetour: true,
  stayMinutes: 30,
  memo: "通りすがりに見つけて急きょ寄り道！",
  lat: 35.3029,
  lng: 139.5256,
};

const BASE_V1_ORDER = BASE_SPOTS.map((s) => s.id);
const BASE_V1_TRANSPORTS = {
  "d1-enoshima->d1-cafe": "bicycle",
};

function haversineKm(a, b) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(Math.max(0, 1 - h)));
}

function estimateLegKm(a, b, mode) {
  const factor = TRANSPORTS[mode]?.factor ?? 1.28;
  return Number((haversineKm(a, b) * factor).toFixed(1));
}

function legKey(fromId, toId) {
  return `${fromId}->${toId}`;
}

function reorderDomNodes(container, orderedNodes) {
  const canMoveBefore = typeof container.moveBefore === "function";
  for (const node of orderedNodes) {
    if (canMoveBefore && node.parentNode === container) {
      container.moveBefore(node, null);
    } else {
      container.append(node);
    }
  }
}

function runWithTransition(listEl, updateFn) {
  const allowMotion = matchMedia("(prefers-reduced-motion: no-preference)").matches;
  if (!allowMotion) {
    updateFn();
    return;
  }
  let vt = null;
  if (typeof listEl.startViewTransition === "function") {
    vt = listEl.startViewTransition(updateFn);
  } else if (typeof document.startViewTransition === "function") {
    vt = document.startViewTransition(updateFn);
  } else {
    updateFn();
    return;
  }
  // Ignore expected AbortError/InvalidStateError when rapid clicks skip an in-flight transition
  vt?.ready?.catch(() => {});
  vt?.finished?.catch(() => {});
}

function initTabiDemo() {
  const stage = document.getElementById("tabi-demo-stage");
  if (!stage) return;

  const listEl = document.getElementById("tabi-spot-list");
  const orderModePill = document.getElementById("tabi-order-mode-pill");
  const totalKmEl = document.getElementById("tabi-total-km");
  const totalStayEl = document.getElementById("tabi-total-stay");
  const driftWrapEl = document.getElementById("tabi-drift-badges");
  const statusEl = document.getElementById("tabi-demo-status");

  const resortBtn = document.getElementById("tabi-btn-resort");
  const detourBtn = document.getElementById("tabi-btn-detour");
  const resetBtn = document.getElementById("tabi-btn-reset");

  const themeBtns = stage.querySelectorAll("[data-tabi-theme]");
  const fontSelect = document.getElementById("tabi-card-font");
  const ratioBtns = stage.querySelectorAll("[data-tabi-ratio]");
  const slideBtns = stage.querySelectorAll("[data-tabi-slide]");
  const moodInput = document.getElementById("tabi-mood-input");
  const moodChips = stage.querySelectorAll("[data-mood-preset]");

  const cardPreview = document.getElementById("tabi-card-preview");
  const cardVersionTag = document.getElementById("tabi-card-version");
  const cardPageBadge = document.getElementById("tabi-card-page");
  const cardTitleEl = document.getElementById("tabi-card-title");
  const cardSubEl = document.getElementById("tabi-card-sub");
  const cardMoodEl = document.getElementById("tabi-card-mood");
  const cardStopsEl = document.getElementById("tabi-card-stops");
  const cardDriftEl = document.getElementById("tabi-card-drifts");
  const cardFooterLeft = document.getElementById("tabi-card-footer-left");
  const cardFooterRight = document.getElementById("tabi-card-footer-right");

  const state = {
    spots: [
      BASE_SPOTS[0],
      BASE_SPOTS[1],
      BASE_SPOTS[2],
      DETOUR_SPOT,
      BASE_SPOTS[3],
      BASE_SPOTS[4],
    ],
    orderMode: "manual",
    legOverrides: {
      "d1-enoshima->d1-cafe": "bicycle",
      "d1-cafe->d1-detour-gelato": "bicycle",
    },
    themeId: "linen",
    fontId: "rounded",
    aspectRatio: "4:5",
    slideView: "day1",
    moodCopy: "ジェラートの寄り道と海沿い自転車。予定のズレがいちばん楽しかった。",
  };

  // Persistent DOM elements keyed by spot id so moveBefore preserves identity & focus
  const nodeMap = new Map();

  function getLegTransport(fromId, toId) {
    return state.legOverrides[legKey(fromId, toId)] ?? "rental_car";
  }

  function buildSpotNode(spot) {
    const li = document.createElement("li");
    li.className = "tabi-spot-entry";
    li.dataset.spotId = spot.id;

    const row = document.createElement("div");
    row.className = "tabi-spot-row";
    if (spot.role === "start" || spot.role === "goal") {
      row.classList.add("tabi-spot-row--endpoint");
    } else if (spot.isDetour) {
      row.classList.add("tabi-spot-row--detour");
    }

    const badge = document.createElement("span");
    badge.className = "tabi-spot-badge";
    if (spot.role === "start") badge.classList.add("tabi-spot-badge--start");
    if (spot.role === "goal") badge.classList.add("tabi-spot-badge--goal");

    const info = document.createElement("div");
    info.className = "tabi-spot-info";
    const nameEl = document.createElement("span");
    nameEl.className = "tabi-spot-name";
    nameEl.textContent = `${spot.icon} ${spot.name}`;
    const metaEl = document.createElement("span");
    metaEl.className = "tabi-spot-meta";
    metaEl.textContent = `滞在 ${spot.stayMinutes}分 · ${spot.memo}`;
    info.append(nameEl, metaEl);

    const controls = document.createElement("div");
    controls.className = "tabi-reorder-controls";

    if (spot.role === "mid") {
      const upBtn = document.createElement("button");
      upBtn.type = "button";
      upBtn.className = "tabi-move-btn";
      upBtn.dataset.moveDir = "up";
      upBtn.textContent = "↑";
      upBtn.setAttribute("aria-label", `${spot.name}をひとつ上へ移動`);
      upBtn.addEventListener("click", () => moveSpot(spot.id, -1));

      const downBtn = document.createElement("button");
      downBtn.type = "button";
      downBtn.className = "tabi-move-btn";
      downBtn.dataset.moveDir = "down";
      downBtn.textContent = "↓";
      downBtn.setAttribute("aria-label", `${spot.name}をひとつ下へ移動`);
      downBtn.addEventListener("click", () => moveSpot(spot.id, 1));

      controls.append(upBtn, downBtn);
    } else {
      const lockLabel = document.createElement("span");
      lockLabel.className = "quest-cat-tag";
      lockLabel.textContent = "固定";
      controls.append(lockLabel);
    }

    row.append(badge, info, controls);

    const legBar = document.createElement("div");
    legBar.className = "tabi-leg-bar";

    const legDist = document.createElement("span");
    legDist.className = "tabi-leg-dist";

    const selectId = `tabi-leg-${spot.id}`;
    const legLabel = document.createElement("label");
    legLabel.className = "visually-hidden";
    legLabel.setAttribute("for", selectId);

    const legSelect = document.createElement("select");
    legSelect.id = selectId;
    legSelect.className = "tabi-leg-select";
    for (const [modeId, meta] of Object.entries(TRANSPORTS)) {
      const opt = document.createElement("option");
      opt.value = modeId;
      opt.textContent = meta.label;
      legSelect.appendChild(opt);
    }
    legSelect.addEventListener("change", () => {
      const idx = state.spots.findIndex((s) => s.id === spot.id);
      if (idx < 0 || idx >= state.spots.length - 1) return;
      const nextSpot = state.spots[idx + 1];
      const key = legKey(spot.id, nextSpot.id);
      if (legSelect.value === "rental_car") {
        delete state.legOverrides[key];
      } else {
        state.legOverrides[key] = legSelect.value;
      }
      syncUI(
        `「${spot.name} → ${nextSpot.name}」の移動手段を ${TRANSPORTS[legSelect.value].label} へ変更しました。`
      );
    });

    legBar.append(legDist, legLabel, legSelect);
    li.append(row, legBar);

    nodeMap.set(spot.id, { li, badge, legBar, legDist, legLabel, legSelect });
    return li;
  }

  for (const spot of [...BASE_SPOTS, DETOUR_SPOT]) {
    buildSpotNode(spot);
  }

  function computeDriftBadges() {
    const badges = [];
    const hasDetour = state.spots.some((s) => s.id === DETOUR_SPOT.id);
    if (hasDetour) {
      badges.push({ text: "+ 「稲村ヶ崎 夕焼けジェラート」に寄り道", tone: "drift" });
    }

    const baseMidIds = BASE_V1_ORDER.slice(1, -1);
    const currentMidBaseIds = state.spots
      .map((s) => s.id)
      .filter((id) => baseMidIds.includes(id));

    if (currentMidBaseIds.join(",") !== baseMidIds.join(",")) {
      badges.push({ text: "🔀 途中スポットの順番を手動入れ替え", tone: "drift" });
    }

    let transportDiff = false;
    for (let i = 0; i < state.spots.length - 1; i++) {
      const k = legKey(state.spots[i].id, state.spots[i + 1].id);
      const currentMode = getLegTransport(state.spots[i].id, state.spots[i + 1].id);
      const v1Mode = BASE_V1_TRANSPORTS[k] ?? "rental_car";
      if (currentMode !== v1Mode) {
        transportDiff = true;
        break;
      }
    }
    if (transportDiff) {
      badges.push({ text: "🚲 区間の移動手段をアレンジ", tone: "drift" });
    }

    if (badges.length === 0) {
      badges.push({ text: "✓ 予定（v1）どおりのルート", tone: "clean" });
    }
    return badges;
  }

  function computeTotals() {
    let km = 0;
    let stay = 0;
    for (let i = 0; i < state.spots.length; i++) {
      stay += state.spots[i].stayMinutes;
      if (i < state.spots.length - 1) {
        const mode = getLegTransport(state.spots[i].id, state.spots[i + 1].id);
        km += estimateLegKm(state.spots[i], state.spots[i + 1], mode);
      }
    }
    return { km: Number(km.toFixed(1)), stay };
  }

  function moveSpot(spotId, delta) {
    const idx = state.spots.findIndex((s) => s.id === spotId);
    const targetIdx = idx + delta;
    if (idx <= 0 || idx >= state.spots.length - 1) return;
    if (targetIdx <= 0 || targetIdx >= state.spots.length - 1) return;

    const next = [...state.spots];
    const [moved] = next.splice(idx, 1);
    next.splice(targetIdx, 0, moved);
    state.spots = next;
    state.orderMode = "manual";

    syncUI(
      `「${moved.name}」を ${targetIdx} 番目へ移動し、手動カスタム順 (A) として保持しました。`,
      true
    );
  }

  function sortByShortestArterial() {
    if (state.spots.length <= 3) return;
    const start = state.spots[0];
    const goal = state.spots[state.spots.length - 1];
    const mids = state.spots.slice(1, -1);

    // Exact minimum arterial-distance permutation for small intermediate lists
    let bestOrder = mids;
    let bestDist = Infinity;

    const permute = (arr, chosen = []) => {
      if (arr.length === 0) {
        const route = [start, ...chosen, goal];
        let dist = 0;
        for (let i = 0; i < route.length - 1; i++) {
          const mode = getLegTransport(route[i].id, route[i + 1].id);
          dist += estimateLegKm(route[i], route[i + 1], mode);
        }
        if (dist < bestDist) {
          bestDist = dist;
          bestOrder = chosen;
        }
        return;
      }
      for (let i = 0; i < arr.length; i++) {
        permute(
          [...arr.slice(0, i), ...arr.slice(i + 1)],
          [...chosen, arr[i]]
        );
      }
    };

    permute(mids);

    state.spots = [start, ...bestOrder, goal];
    state.orderMode = "auto_arterial";
    syncUI(
      "起点・終点を固定したまま、幹線道路ベース最短目安順 (C) で並べ直しました。",
      true
    );
  }

  function toggleDetour() {
    const exists = state.spots.some((s) => s.id === DETOUR_SPOT.id);
    if (exists) {
      state.spots = state.spots.filter((s) => s.id !== DETOUR_SPOT.id);
      syncUI("寄り道スポット「稲村ヶ崎 夕焼けジェラート」を外しました。", true);
    } else {
      const insertAt = Math.min(3, state.spots.length - 1);
      const next = [...state.spots];
      next.splice(insertAt, 0, DETOUR_SPOT);
      state.spots = next;
      state.orderMode = "manual";
      state.legOverrides["d1-cafe->d1-detour-gelato"] = "bicycle";
      syncUI("寄り道スポット「稲村ヶ崎 夕焼けジェラート」を追加しました。", true);
    }
  }

  function resetDemo() {
    state.spots = [
      BASE_SPOTS[0],
      BASE_SPOTS[1],
      BASE_SPOTS[2],
      DETOUR_SPOT,
      BASE_SPOTS[3],
      BASE_SPOTS[4],
    ];
    state.orderMode = "manual";
    state.legOverrides = {
      "d1-enoshima->d1-cafe": "bicycle",
      "d1-cafe->d1-detour-gelato": "bicycle",
    };
    state.themeId = "linen";
    state.fontId = "rounded";
    state.aspectRatio = "4:5";
    state.slideView = "day1";
    state.moodCopy =
      "ジェラートの寄り道と海沿い自転車。予定のズレがいちばん楽しかった。";
    if (moodInput) moodInput.value = state.moodCopy;
    if (fontSelect) fontSelect.value = state.fontId;
    syncUI("初期サンプル（湘南・葉山 2日旅 Day 1）へリセットしました。", true);
  }

  function renderSpotList(animate = false) {
    const activeNodes = state.spots.map((spot) => nodeMap.get(spot.id).li);
    const activeIds = new Set(state.spots.map((s) => s.id));

    const updateList = () => {
      // Detach inactive spot node (e.g. detour removed)
      for (const [id, entry] of nodeMap.entries()) {
        if (!activeIds.has(id) && entry.li.parentNode === listEl) {
          entry.li.remove();
        }
      }
      reorderDomNodes(listEl, activeNodes);

      state.spots.forEach((spot, index) => {
        const entry = nodeMap.get(spot.id);
        if (spot.role === "start") {
          entry.badge.textContent = "起点";
        } else if (spot.role === "goal") {
          entry.badge.textContent = "終点";
        } else {
          entry.badge.textContent = `#${index}`;
        }

        const upBtn = entry.li.querySelector('[data-move-dir="up"]');
        const downBtn = entry.li.querySelector('[data-move-dir="down"]');
        if (upBtn) {
          const disabled = index <= 1;
          upBtn.setAttribute("aria-disabled", String(disabled));
        }
        if (downBtn) {
          const disabled = index >= state.spots.length - 2;
          downBtn.setAttribute("aria-disabled", String(disabled));
        }

        if (index < state.spots.length - 1) {
          const nextSpot = state.spots[index + 1];
          const mode = getLegTransport(spot.id, nextSpot.id);
          const km = estimateLegKm(spot, nextSpot, mode);
          entry.legBar.hidden = false;
          entry.legDist.textContent = `↓ 幹線道路目安 約 ${km.toFixed(1)} km`;
          entry.legLabel.textContent = `${spot.name}から${nextSpot.name}の移動手段`;
          entry.legSelect.value = mode;
        } else {
          entry.legBar.hidden = true;
        }
      });
    };

    if (animate) {
      runWithTransition(listEl, updateList);
    } else {
      updateList();
    }
  }

  function renderCardPreview(totals, driftBadges) {
    if (!cardPreview) return;
    const theme = CARD_THEMES[state.themeId] ?? CARD_THEMES.linen;
    const fontFamily = CARD_FONTS[state.fontId] ?? CARD_FONTS.rounded;

    cardPreview.dataset.ratio = state.aspectRatio;
    cardPreview.style.setProperty("--tc-bg", theme.bg);
    cardPreview.style.setProperty("--tc-bg-end", theme.bgEnd);
    cardPreview.style.setProperty("--tc-panel", theme.panel);
    cardPreview.style.setProperty("--tc-ink", theme.ink);
    cardPreview.style.setProperty("--tc-muted", theme.muted);
    cardPreview.style.setProperty("--tc-accent", theme.accent);
    cardPreview.style.setProperty("--tc-accent-soft", theme.accentSoft);
    cardPreview.style.setProperty("--tc-accent-ink", theme.accentInk);
    cardPreview.style.setProperty("--tc-border", theme.border);
    cardPreview.style.setProperty("--tc-badge-bg", theme.badgeBg);
    cardPreview.style.setProperty("--tc-badge-ink", theme.badgeInk);
    cardPreview.style.setProperty("--tc-font", fontFamily);

    const hasDrift = driftBadges.some((b) => b.tone === "drift");
    if (cardVersionTag) {
      cardVersionTag.textContent = hasDrift
        ? "Sanpo-tabi · v2 下書き"
        : "Sanpo-tabi · v1 確定";
    }

    const totalSlides = 3; // Index + Day 1 + Day 2 (hybrid n+1 when spots <= 6)
    if (cardPageBadge) {
      cardPageBadge.textContent =
        state.slideView === "index"
          ? `Index (1/${totalSlides})`
          : `Day 1 (2/${totalSlides})`;
    }

    if (cardTitleEl) {
      cardTitleEl.textContent =
        state.slideView === "index"
          ? "湘南・葉山 ゆるい2日旅"
          : "Day 1 · 湘南の海沿いと古い書店";
    }

    if (cardSubEl) {
      cardSubEl.textContent =
        state.slideView === "index"
          ? `2日間 · 合計目安 ${(totals.km + 14.2).toFixed(1)} km · ハイブリッド ${totalSlides} 枚組`
          : `${state.spots.length}箇所 · 目安 ${totals.km.toFixed(1)} km · 滞在 ${totals.stay}分`;
    }

    if (cardMoodEl) {
      cardMoodEl.textContent = `“${state.moodCopy.trim() || "予定のズレも、旅のいい余白。"}”`;
    }

    if (cardStopsEl) {
      cardStopsEl.textContent = "";
      if (state.slideView === "index") {
        const indexRows = [
          {
            left: "Day 1 · 湘南の海沿いと古い書店",
            right: `${state.spots.length}箇所 · ${totals.km.toFixed(1)}km`,
          },
          {
            left: "Day 2 · 葉山の朝市と帰路の寄り道",
            right: "5箇所 · 14.2km",
          },
          {
            left: "基本移動：🚗 レンタカー（区間ごとに🚲/🚶/🚃切替）",
            right: "速度非考慮",
          },
          {
            left: "プライバシー起点：藤沢駅南口 ⇄ 逗子海岸",
            right: "自宅非露出",
          },
        ];
        for (const item of indexRows) {
          const li = document.createElement("li");
          const s1 = document.createElement("span");
          s1.className = "tabi-card-stop-name";
          s1.textContent = item.left;
          const s2 = document.createElement("span");
          s2.className = "tabi-card-stop-meta";
          s2.textContent = item.right;
          li.append(s1, s2);
          cardStopsEl.appendChild(li);
        }
      } else {
        state.spots.forEach((spot, i) => {
          const li = document.createElement("li");
          const s1 = document.createElement("span");
          s1.className = "tabi-card-stop-name";
          s1.textContent = `${i + 1}. ${spot.icon} ${spot.name}`;
          const s2 = document.createElement("span");
          s2.className = "tabi-card-stop-meta";
          if (i < state.spots.length - 1) {
            const mode = getLegTransport(spot.id, state.spots[i + 1].id);
            s2.textContent = `→ ${TRANSPORTS[mode].short}`;
          } else {
            s2.textContent = "Goal";
          }
          li.append(s1, s2);
          cardStopsEl.appendChild(li);
        });
      }
    }

    if (cardDriftEl) {
      cardDriftEl.textContent = "";
      for (const b of driftBadges.slice(0, 3)) {
        const chip = document.createElement("span");
        chip.className = "tabi-card-drift-chip";
        chip.textContent = b.text;
        cardDriftEl.appendChild(chip);
      }
    }

    if (cardFooterLeft) {
      cardFooterLeft.textContent = `Theme: ${theme.name}`;
    }
    if (cardFooterRight) {
      cardFooterRight.textContent = `${state.aspectRatio} · PNG出力対応`;
    }
  }

  function syncUI(announceText = "", animateList = false) {
    renderSpotList(animateList);

    const totals = computeTotals();
    const driftBadges = computeDriftBadges();

    if (orderModePill) {
      if (state.orderMode === "manual") {
        orderModePill.className = "tabi-order-pill tabi-order-pill--manual";
        orderModePill.textContent = "✋ 手動カスタム順 (A) 保持中";
      } else {
        orderModePill.className = "tabi-order-pill tabi-order-pill--auto";
        orderModePill.textContent = "🧭 幹線道路ベース自動目安 (C)";
      }
    }

    if (totalKmEl) {
      totalKmEl.textContent = `Day 1 目安距離：約 ${totals.km.toFixed(1)} km（速度非考慮）`;
    }
    if (totalStayEl) {
      totalStayEl.textContent = `立ち寄り ${state.spots.length} 箇所 · 滞在計 ${totals.stay} 分`;
    }

    if (detourBtn) {
      const hasDetour = state.spots.some((s) => s.id === DETOUR_SPOT.id);
      detourBtn.textContent = hasDetour
        ? "🍨 ジェラート寄り道を外す"
        : "＋ 🍨 ジェラート寄り道を追加";
      detourBtn.setAttribute("aria-pressed", String(hasDetour));
    }

    if (driftWrapEl) {
      driftWrapEl.textContent = "";
      for (const b of driftBadges) {
        const span = document.createElement("span");
        span.className =
          b.tone === "clean"
            ? "tabi-drift-pill tabi-drift-pill--clean"
            : "tabi-drift-pill";
        span.textContent = b.text;
        driftWrapEl.appendChild(span);
      }
    }

    themeBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.tabiTheme === state.themeId));
    });
    ratioBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.tabiRatio === state.aspectRatio));
    });
    slideBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.tabiSlide === state.slideView));
    });

    renderCardPreview(totals, driftBadges);

    if (statusEl && announceText) {
      statusEl.textContent = announceText;
    }
  }

  resortBtn?.addEventListener("click", sortByShortestArterial);
  detourBtn?.addEventListener("click", toggleDetour);
  resetBtn?.addEventListener("click", resetDemo);

  themeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.tabiTheme;
      if (!next || !CARD_THEMES[next]) return;
      state.themeId = next;
      syncUI(`旅カードのテーマを「${CARD_THEMES[next].name}」へ切り替えました。`);
    });
  });

  fontSelect?.addEventListener("change", () => {
    state.fontId = fontSelect.value;
    syncUI("旅カードのフォントを切り替えました。");
  });

  ratioBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.aspectRatio = btn.dataset.tabiRatio || "4:5";
      syncUI(`旅カードの比率を ${state.aspectRatio} に切り替えました。`);
    });
  });

  slideBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.slideView = btn.dataset.tabiSlide || "day1";
      syncUI(
        state.slideView === "index"
          ? "旅カード Index（表紙）プレビューを表示しました。"
          : "旅カード Day 1 プレビューを表示しました。"
      );
    });
  });

  moodInput?.addEventListener("input", () => {
    state.moodCopy = moodInput.value;
    const totals = computeTotals();
    const driftBadges = computeDriftBadges();
    renderCardPreview(totals, driftBadges);
  });

  moodChips.forEach((btn) => {
    btn.addEventListener("click", () => {
      const text = btn.dataset.moodPreset || "";
      state.moodCopy = text;
      if (moodInput) moodInput.value = text;
      syncUI("旅のひとこと（ムードコピー）を反映しました。");
    });
  });

  if (moodInput) moodInput.value = state.moodCopy;
  syncUI(
    "スポットの上下移動・移動手段切替・旅カードのテーマ変更をその場で試せます。",
    false
  );
}

initTabiDemo();
