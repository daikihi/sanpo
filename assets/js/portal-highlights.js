/* ==========================================================================
   sanpo Portal Highlights & Changelog Interactive Module
   - Mini-Gacha widget showcasing the 8 new Sanpo Quests & 12 Refresh Hints
   - Filterable "アップデート手帖 (Changelog)" timeline backed by updates-data.js
   ========================================================================== */

import {
  CHANGELOG_ENTRIES,
  NEW_QUESTS_PICKUP,
  REFRESH_HINTS,
  TABI_THEMES_PICKUP,
} from "./updates-data.js";

const GACHA_ITEMS = [
  ...TABI_THEMES_PICKUP.map((t) => ({
    kind: "tabi",
    scope: "tabi",
    id: t.id,
    eyebrow: `🧳 Sanpo-tabi 旅カードテーマ • ${t.themeName}`,
    title: `「${t.moodCopy}」`,
    body: t.sceneNote,
    subNote: `質感イメージ：${t.tagline}`,
    chips: [
      { text: t.chips[0], tone: "tabi" },
      { text: t.chips[1], tone: "meta" },
      { text: t.chips[2], tone: "meta" },
    ],
    primaryHref: "https://daikihi.github.io/sanpo-tabi/",
    primaryLabel: "Sanpo-tabi を開く ↗",
    primaryExternal: true,
    secondaryHref: "./tools/tabi/index.html#interactive-demo",
    secondaryLabel: "紹介ページで旅カードを試す",
  })),
  ...NEW_QUESTS_PICKUP.map((q) => ({
    kind: "quests",
    scope: "quests",
    id: q.id,
    eyebrow: `🧭 新クエスト • ${q.categoryLabel}`,
    title: q.title,
    body: q.description,
    subNote: `ヒント：${q.hintTitle}`,
    chips: [
      ...(q.baseBonus > 0
        ? [
            {
              text: q.perOccurrenceBonus
                ? `+${q.baseBonus} pt / 回`
                : `+${q.baseBonus} pt`,
              tone: "bonus",
            },
          ]
        : []),
      ...(q.basePenalty > 0
        ? [{ text: `-${q.basePenalty} pt`, tone: "penalty" }]
        : []),
      { text: q.scoringNote, tone: "meta" },
    ],
    primaryHref: "https://daikihi.github.io/sanpo-quests/",
    primaryLabel: "Sanpo Quests で遊ぶ ↗",
    primaryExternal: true,
    secondaryHref: "./tools/quests/index.html#rule-catalog",
    secondaryLabel: "新クエスト図鑑を見る",
  })),
  ...REFRESH_HINTS.map((h) => ({
    kind: "refresh",
    scope: h.scope,
    id: h.id,
    eyebrow: `🌸 気分転換ヒント • ${h.scopeLabel}`,
    title: `${h.icon} ${h.label}`,
    body: h.prompt,
    subNote:
      h.scope === "home"
        ? "🏡 おうち・まったりパック収録（外に出ない日にもおすすめ）"
        : "🎒 プチ家出・外気浴パック収録（5分だけ気分を変えたい日に）",
    chips: [
      { text: h.scopeLabel, tone: "refresh" },
      { text: "ワンタップでスタンプ可", tone: "meta" },
    ],
    primaryHref: "https://daikihi.github.io/sanpo-refresh-quests/",
    primaryLabel: "さんぽリフレッシュを開く ↗",
    primaryExternal: true,
    secondaryHref: "./tools/refresh/index.html#interactive-demo",
    secondaryLabel: "紹介ページで試す",
  })),
];

function initMiniGacha() {
  const stage = document.getElementById("portal-gacha-stage");
  if (!stage) return;

  const filterButtons = stage.querySelectorAll("[data-gacha-scope]");
  const drawBtn = document.getElementById("portal-gacha-draw");
  const cardEl = document.getElementById("portal-gacha-card");
  const statusEl = document.getElementById("portal-gacha-status");

  let currentScope = "all";
  let lastId = null;

  const getPool = () => {
    if (currentScope === "all") return GACHA_ITEMS;
    return GACHA_ITEMS.filter((item) => item.scope === currentScope);
  };

  const pickNext = () => {
    const pool = getPool();
    if (pool.length === 0) return null;
    if (pool.length === 1) return pool[0];
    const candidates = pool.filter((item) => item.id !== lastId);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    lastId = chosen.id;
    return chosen;
  };

  const renderItem = (item, announced = false) => {
    if (!item || !cardEl) return;

    cardEl.classList.remove(
      "gacha-card--quests",
      "gacha-card--refresh",
      "gacha-card--tabi",
      "is-pop"
    );
    cardEl.classList.add(`gacha-card--${item.kind}`);

    cardEl.textContent = "";

    const top = document.createElement("div");
    top.className = "gacha-card-top";

    const eyebrow = document.createElement("span");
    eyebrow.className = `badge badge--${item.kind}`;
    eyebrow.textContent = item.eyebrow;

    const newBadge = document.createElement("span");
    newBadge.className = "badge-new";
    newBadge.textContent = "NEW";

    top.append(eyebrow, newBadge);

    const title = document.createElement("h3");
    title.className = "gacha-card-title";
    title.textContent = item.title;

    const body = document.createElement("p");
    body.className = "gacha-card-body";
    body.textContent = item.body;

    const sub = document.createElement("p");
    sub.className = "gacha-card-sub";
    sub.textContent = item.subNote;

    const chipsWrap = document.createElement("div");
    chipsWrap.className = "gacha-card-chips";
    for (const chip of item.chips) {
      const span = document.createElement("span");
      if (chip.tone === "bonus") span.className = "pt-bonus";
      else if (chip.tone === "penalty") span.className = "pt-penalty";
      else if (chip.tone === "refresh") span.className = "badge badge--refresh";
      else if (chip.tone === "tabi") span.className = "badge badge--tabi";
      else span.className = "quest-cat-tag";
      span.textContent = chip.text;
      chipsWrap.appendChild(span);
    }

    const actions = document.createElement("div");
    actions.className = "gacha-card-actions";

    const primary = document.createElement("a");
    primary.className = `btn btn-${item.kind}`;
    primary.href = item.primaryHref;
    if (item.primaryExternal) {
      primary.target = "_blank";
      primary.rel = "noopener noreferrer";
    }
    primary.textContent = item.primaryLabel;

    const secondary = document.createElement("a");
    secondary.className = "btn btn-secondary";
    secondary.href = item.secondaryHref;
    secondary.textContent = item.secondaryLabel;

    actions.append(primary, secondary);

    cardEl.append(top, title, body, sub, chipsWrap, actions);

    // Subtle entrance pulse when reduced motion is not requested
    if (announced && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      void cardEl.offsetWidth;
      cardEl.classList.add("is-pop");
    }

    if (statusEl) {
      const pool = getPool();
      const scopeLabels = {
        all: "Sanpo-tabiテーマ5種＋新クエスト8件＋気分転換ヒント12種（計25件）",
        tabi: "Sanpo-tabi 旅カードテーマ＆ムードコピー5種",
        quests: "Sanpo Quests 新規クエスト8件",
        escape: "プチ家出・外気浴ヒント6種",
        home: "おうち・まったりヒント6種",
      };
      statusEl.textContent = announced
        ? `「${item.title}」を引きました（対象：${scopeLabels[currentScope]}）`
        : `対象：${scopeLabels[currentScope]}（全 ${pool.length} 件からランダム表示）`;
    }
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentScope = btn.dataset.gachaScope || "all";
      filterButtons.forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn))
      );
      lastId = null;
      renderItem(pickNext(), true);
    });
  });

  drawBtn?.addEventListener("click", () => {
    renderItem(pickNext(), true);
  });

  // Initial pick: highlight a new quest first so visitors immediately see it
  lastId = GACHA_ITEMS[0].id;
  renderItem(GACHA_ITEMS[0], false);
}

function initChangelog() {
  const listEl = document.getElementById("portal-changelog-list");
  const filterBtns = document.querySelectorAll("[data-changelog-filter]");
  const countEl = document.getElementById("portal-changelog-count");
  if (!listEl) return;

  let currentTool = "all";

  const render = () => {
    const filtered =
      currentTool === "all"
        ? CHANGELOG_ENTRIES
        : CHANGELOG_ENTRIES.filter((entry) => entry.tool === currentTool);

    listEl.textContent = "";

    for (const entry of filtered) {
      const li = document.createElement("li");
      li.className = `changelog-item changelog-item--${entry.tool}`;

      const meta = document.createElement("div");
      meta.className = "changelog-meta";

      const time = document.createElement("time");
      time.className = "changelog-date";
      time.dateTime = entry.date;
      time.textContent = entry.date.replaceAll("-", ".");

      const toolBadge = document.createElement("span");
      toolBadge.className = `badge badge--${entry.tool}`;
      toolBadge.textContent = entry.toolLabel;

      const kindBadge = document.createElement("span");
      kindBadge.className = "badge badge--neutral";
      kindBadge.textContent = entry.badge;

      meta.append(time, toolBadge, kindBadge);

      const content = document.createElement("div");
      content.className = "changelog-content";

      const title = document.createElement("h3");
      title.textContent = entry.title;

      const summary = document.createElement("p");
      summary.textContent = entry.summary;

      const pointsList = document.createElement("ul");
      pointsList.className = "changelog-points";
      for (const pt of entry.points) {
        const ptLi = document.createElement("li");
        ptLi.textContent = pt;
        pointsList.appendChild(ptLi);
      }

      const link = document.createElement("a");
      link.className = "changelog-link";
      link.href = entry.href;
      link.textContent = `${entry.linkLabel} →`;

      content.append(title, summary, pointsList, link);
      li.append(meta, content);
      listEl.appendChild(li);
    }

    if (countEl) {
      countEl.textContent = `${filtered.length} 件のアップデートを表示中`;
    }
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentTool = btn.dataset.changelogFilter || "all";
      filterBtns.forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn))
      );
      render();
    });
  });

  render();
}

initMiniGacha();
initChangelog();
