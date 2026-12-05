/* ==========================================================================
   Sanpo Refresh Quests Interactive 2D Botanical Mood Map Demo
   Matches the core 2D valence/arousal mood resolver from sanpo-refresh-quests,
   supporting pointer drag, arrow-key adjustment, mood presets, and live stamping.
   ========================================================================== */

import { REFRESH_HINTS } from "./updates-data.js";

const MOOD_ZONES = {
  irritated: {
    label: "イライラ・焦り",
    shortLabel: "イライラ",
    icon: "⚡",
    accent: "#b8766d",
    border: "#d8b4ae",
  },
  gloomy: {
    label: "憂鬱・ぐったり",
    shortLabel: "憂鬱",
    icon: "🌧️",
    accent: "#6e869e",
    border: "#b3c2d1",
  },
  neutral: {
    label: "ふつう",
    shortLabel: "ふつう",
    icon: "⛅",
    accent: "#8e8476",
    border: "#cfc6b8",
  },
  calm: {
    label: "ほっと・穏やか",
    shortLabel: "ほっと",
    icon: "🌿",
    accent: "#52826c",
    border: "#a9c7b8",
  },
  bright: {
    label: "すっきり・軽やか",
    shortLabel: "すっきり",
    icon: "☀️",
    accent: "#c08949",
    border: "#dbbe97",
  },
};

const MOOD_PRESET_POINTS = {
  irritated: { valence: -0.68, arousal: 0.65 },
  gloomy: { valence: -0.68, arousal: -0.62 },
  neutral: { valence: 0, arousal: 0 },
  calm: { valence: 0.66, arousal: -0.58 },
  bright: { valence: 0.72, arousal: 0.64 },
};

const INITIAL_EVENTS = [
  {
    icon: "🚪",
    label: "とりあえず外に出た",
    time: "09:15",
    mood: { valence: -0.64, arousal: -0.54 },
  },
  {
    icon: "🌿",
    label: "木漏れ日がきれい",
    time: "09:42",
    mood: { valence: 0.6, arousal: -0.45 },
  },
];

function clampAxis(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.max(-1, Math.min(1, Math.round(n * 100) / 100));
}

function resolveMoodDescriptor(mood) {
  const v = clampAxis(mood.valence);
  const a = clampAxis(mood.arousal);
  const dist = Math.hypot(v, a);

  let zone = "bright";
  if (dist < 0.28) zone = "neutral";
  else if (v < 0 && a >= 0) zone = "irritated";
  else if (v < 0 && a < 0) zone = "gloomy";
  else if (v >= 0 && a < 0) zone = "calm";

  const base = MOOD_ZONES[zone];
  const isSparkle = zone === "bright" && v >= 0.75 && a >= 0.55;

  return {
    zone,
    label: isSparkle ? "とびきり・わくわく" : base.label,
    shortLabel: isSparkle ? "とびきり" : base.shortLabel,
    icon: isSparkle ? "✨" : base.icon,
    accent: base.accent,
    border: base.border,
  };
}

function moodToPercent(point) {
  const x = ((clampAxis(point.valence) + 1) / 2) * 100;
  const y = ((1 - clampAxis(point.arousal)) / 2) * 100;
  return {
    x: Math.max(7, Math.min(93, x)),
    y: Math.max(9, Math.min(91, y)),
  };
}

function buildRibbonGradient(events) {
  if (events.length === 0) {
    return "linear-gradient(90deg, #eae5dc 0%, #e4ece7 50%, #efe8dc 100%)";
  }
  if (events.length === 1) {
    const desc = resolveMoodDescriptor(events[0].mood);
    return `linear-gradient(90deg, ${desc.border} 0%, ${desc.accent} 100%)`;
  }
  const stops = events.slice(-8).map((evt, idx, arr) => {
    const desc = resolveMoodDescriptor(evt.mood);
    const pct = Math.round((idx / (arr.length - 1)) * 100);
    return `${desc.accent} ${pct}%`;
  });
  return `linear-gradient(90deg, ${stops.join(", ")})`;
}

function formatDemoTime(index) {
  const baseMinutes = 9 * 60 + 15 + index * 22;
  const hh = String(Math.floor(baseMinutes / 60) % 24).padStart(2, "0");
  const mm = String(baseMinutes % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

function initRefreshDemo() {
  const stage = document.getElementById("refresh-demo-stage");
  if (!stage) return;

  const pad = document.getElementById("refresh-mood-pad");
  const thumb = document.getElementById("refresh-mood-thumb");
  const trajPath = document.getElementById("refresh-traj-path");
  const trajNodes = document.getElementById("refresh-traj-nodes");
  const currentTitle = document.getElementById("refresh-current-title");
  const currentCoords = document.getElementById("refresh-current-coords");
  const presetBtns = stage.querySelectorAll("[data-mood-preset]");
  const stampBtns = stage.querySelectorAll("[data-stamp-label]");
  const resetBtn = document.getElementById("refresh-demo-reset");
  const ribbonEl = document.getElementById("refresh-demo-ribbon");
  const journeySummaryEl = document.getElementById("refresh-journey-summary");
  const timelineList = document.getElementById("refresh-demo-timeline");
  const statusEl = document.getElementById("refresh-demo-status");

  // Refresh Hints (NEW: escape & home)
  const hintScopeBtns = stage.querySelectorAll("[data-hint-scope]");
  const hintBadgeEl = document.getElementById("refresh-hint-badge");
  const hintIconEl = document.getElementById("refresh-hint-icon");
  const hintLabelEl = document.getElementById("refresh-hint-label");
  const hintPromptEl = document.getElementById("refresh-hint-prompt");
  const hintNextBtn = document.getElementById("refresh-hint-next");
  const hintStampBtn = document.getElementById("refresh-hint-stamp");

  let currentMood = { valence: 0.72, arousal: 0.58 };
  let events = INITIAL_EVENTS.map((e) => ({ ...e, mood: { ...e.mood } }));
  let isDragging = false;
  let hintScope = "all";
  let hintIndex = 0;

  const getScopedHints = () =>
    hintScope === "all"
      ? REFRESH_HINTS
      : REFRESH_HINTS.filter((h) => h.scope === hintScope);

  const renderHint = () => {
    const pool = getScopedHints();
    if (pool.length === 0 || !hintLabelEl || !hintPromptEl) return;
    const active = pool[hintIndex % pool.length];
    if (hintBadgeEl) hintBadgeEl.textContent = active.scopeLabel;
    if (hintIconEl) hintIconEl.textContent = active.icon;
    hintLabelEl.textContent = active.label;
    hintPromptEl.textContent = active.prompt;
  };

  const addStampEvent = (icon, label) => {
    const desc = resolveMoodDescriptor(currentMood);
    if (events.length >= 6) {
      events = events.slice(1);
    }
    events.push({
      icon,
      label,
      time: formatDemoTime(events.length),
      mood: { ...currentMood },
    });
    render(`${icon}「${label}」（${desc.icon} ${desc.shortLabel}）をタイムラインに追加しました！`);
  };

  const render = (announcement = "") => {
    const desc = resolveMoodDescriptor(currentMood);
    const pos = moodToPercent(currentMood);

    thumb.style.left = `${pos.x}%`;
    thumb.style.top = `${pos.y}%`;
    thumb.style.borderColor = desc.accent;
    thumb.textContent = desc.icon;

    pad.setAttribute(
      "aria-label",
      `2Dボタニカル気分マップ：現在 ${desc.label}。クリック、ドラッグ、または矢印キーで位置を調整できます`
    );

    currentTitle.textContent = `${desc.icon} ${desc.label}`;
    currentCoords.textContent = `ここちよさ ${currentMood.valence >= 0 ? "+" : ""}${currentMood.valence.toFixed(2)} / エネルギー ${currentMood.arousal >= 0 ? "+" : ""}${currentMood.arousal.toFixed(2)}`;

    presetBtns.forEach((btn) => {
      const zone = btn.dataset.moodPreset;
      const active = desc.zone === zone;
      btn.setAttribute("aria-pressed", String(active));
    });

    // Trajectory SVG path & numbered pins
    const pts = events.map((evt) => ({
      pos: moodToPercent(evt.mood),
      desc: resolveMoodDescriptor(evt.mood),
    }));

    if (pts.length >= 2) {
      const d = pts
        .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.pos.x.toFixed(1)} ${pt.pos.y.toFixed(1)}`)
        .join(" ");
      trajPath.setAttribute("d", d);
    } else {
      trajPath.setAttribute("d", "");
    }

    trajNodes.textContent = "";
    pts.forEach((pt, idx) => {
      const node = document.createElement("span");
      node.className = "mood-trajectory-node";
      node.style.left = `${pt.pos.x}%`;
      node.style.top = `${pt.pos.y}%`;
      node.style.borderColor = pt.desc.accent;
      node.textContent = String(idx + 1);
      trajNodes.appendChild(node);
    });

    // Ribbon & timeline
    ribbonEl.style.backgroundImage = buildRibbonGradient(events);

    if (events.length >= 2) {
      const first = resolveMoodDescriptor(events[0].mood);
      const last = resolveMoodDescriptor(events[events.length - 1].mood);
      journeySummaryEl.textContent = `気分のうつりかわり：${first.icon} ${first.shortLabel} → ${last.icon} ${last.shortLabel}（全 ${events.length} 件）`;
    } else if (events.length === 1) {
      const only = resolveMoodDescriptor(events[0].mood);
      journeySummaryEl.textContent = `現在の記録：${only.icon} ${only.shortLabel}（1 件）`;
    } else {
      journeySummaryEl.textContent = "スタンプを押して1日の気分を記録してみましょう";
    }

    timelineList.textContent = "";
    events.forEach((evt) => {
      const eDesc = resolveMoodDescriptor(evt.mood);
      const li = document.createElement("li");
      li.className = "mood-timeline-item";
      li.style.borderInlineStartColor = eDesc.accent;

      const main = document.createElement("span");
      main.className = "mood-timeline-main";
      main.textContent = `${evt.icon} ${evt.label}`;

      const meta = document.createElement("span");
      meta.className = "mood-timeline-meta";
      meta.textContent = `${evt.time} ・ ${eDesc.icon} ${eDesc.shortLabel}`;

      li.append(main, meta);
      timelineList.appendChild(li);
    });

    if (announcement) {
      statusEl.textContent = announcement;
    } else {
      statusEl.textContent = `選択中の気分：${desc.icon} ${desc.label} — 下のスタンプを押すと軌跡に追加されます`;
    }
  };

  const updateFromPointer = (clientX, clientY) => {
    const rect = pad.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const relX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const relY = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    currentMood = {
      valence: clampAxis(relX * 2 - 1),
      arousal: clampAxis(1 - relY * 2),
    };
    render();
  };

  pad.addEventListener("pointerdown", (e) => {
    isDragging = true;
    pad.setPointerCapture(e.pointerId);
    updateFromPointer(e.clientX, e.clientY);
  });

  pad.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    updateFromPointer(e.clientX, e.clientY);
  });

  const endDrag = (e) => {
    if (!isDragging) return;
    isDragging = false;
    if (pad.hasPointerCapture(e.pointerId)) {
      pad.releasePointerCapture(e.pointerId);
    }
  };
  pad.addEventListener("pointerup", endDrag);
  pad.addEventListener("pointercancel", endDrag);

  pad.addEventListener("keydown", (e) => {
    const step = 0.2;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      currentMood = { ...currentMood, valence: clampAxis(currentMood.valence + step) };
      render();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      currentMood = { ...currentMood, valence: clampAxis(currentMood.valence - step) };
      render();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      currentMood = { ...currentMood, arousal: clampAxis(currentMood.arousal + step) };
      render();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      currentMood = { ...currentMood, arousal: clampAxis(currentMood.arousal - step) };
      render();
    }
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const pt = MOOD_PRESET_POINTS[btn.dataset.moodPreset];
      if (!pt) return;
      currentMood = { ...pt };
      render();
    });
  });

  stampBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const label = btn.dataset.stampLabel;
      const icon = btn.dataset.stampIcon || "✨";
      addStampEvent(icon, label);
    });
  });

  hintScopeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      hintScope = btn.dataset.hintScope || "all";
      hintIndex = 0;
      hintScopeBtns.forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn))
      );
      renderHint();
    });
  });

  hintNextBtn?.addEventListener("click", () => {
    const pool = getScopedHints();
    if (pool.length <= 1) return;
    hintIndex = (hintIndex + 1) % pool.length;
    renderHint();
  });

  hintStampBtn?.addEventListener("click", () => {
    const pool = getScopedHints();
    if (pool.length === 0) return;
    const active = pool[hintIndex % pool.length];
    addStampEvent(active.icon, active.label);
  });

  resetBtn?.addEventListener("click", () => {
    events = INITIAL_EVENTS.map((e) => ({ ...e, mood: { ...e.mood } }));
    currentMood = { valence: 0.72, arousal: 0.58 };
    render("サンプルの初期タイムラインへリセットしました");
  });

  renderHint();
  render();
}

initRefreshDemo();
