/* ==========================================================================
   Sanpo Quests Interactive Showcase Demo
   Demonstrates the 3 disclosure modes, difficulty score weights,
   live shuffle (including new 8 quests), and 5-category + NEW catalog filtering.
   ========================================================================== */

import { NEW_QUESTS_PICKUP } from "./updates-data.js";

const DIFFICULTY_WEIGHTS = {
  light: { label: "ライト", bonus: 0.8, penalty: 0.6 },
  standard: { label: "スタンダード", bonus: 1.0, penalty: 1.0 },
  hard: { label: "ハード", bonus: 1.4, penalty: 1.5 },
};

const CATEGORY_LABELS = {
  route: "ルート",
  waypoint: "立ち寄り",
  constraint: "制約",
  pace_style: "ペース・スタイル",
  time_area: "時間・エリア",
};

const BASE_SAMPLE_RULES = [
  {
    id: "route-no-rail-cross",
    category: "route",
    title: "鉄道線路をクロスしない",
    hintTitle: "鉄のラインのこちら側だけで完結",
    description:
      "スタート地点から見て、鉄道の踏切・高架下・跨線橋で線路の反対側へ渡らずに歩く。",
    baseBonus: 40,
    basePenalty: 25,
    evaluator: "manual",
    perOccurrenceBonus: false,
    isNew: false,
  },
  {
    id: "waypoint-bakery-stop",
    category: "waypoint",
    title: "パン屋に立ち寄る",
    hintTitle: "焼きたての香りを辿る寄り道",
    description:
      "散歩の途中で街のパン屋に立ち寄って1品以上チェック（または購入）する。最大2軒まで加点。",
    baseBonus: 25,
    basePenalty: 0,
    evaluator: "manual",
    perOccurrenceBonus: false,
    isNew: false,
  },
  {
    id: "constraint-max-stops",
    category: "constraint",
    title: "立ち寄りは 3 箇所以内に抑える",
    hintTitle: "寄り道の回数にブレーキをかける",
    description:
      "店や施設への立ち寄りを上限回数までに抑える。超過するたびに自動で減点カウント。",
    baseBonus: 0,
    basePenalty: 15,
    evaluator: "counter",
    perOccurrenceBonus: false,
    isNew: false,
  },
  {
    id: "pace-architecture",
    category: "pace_style",
    title: "目線を上げて建物の意匠・看板を 4 件見つける",
    hintTitle: "2階以上にある街のディテール探し",
    description:
      "普段は素通りしがちな2階以上のレトロ看板・装飾・バルコニーを見つけてカウントする。",
    baseBonus: 30,
    basePenalty: 0,
    evaluator: "counter",
    perOccurrenceBonus: false,
    isNew: false,
  },
  {
    id: "time-area-away-station",
    category: "time_area",
    title: "よく通る場所・最寄り駅に近づかない",
    hintTitle: "生活圏の重力から抜け出す距離チェック",
    description:
      "登録した馴染みスポットからの距離をワンショット現在地チェック（Haversine距離）で判定。",
    baseBonus: 25,
    basePenalty: 25,
    evaluator: "location_check",
    perOccurrenceBonus: false,
    isNew: false,
  },
  {
    id: "route-no-river-parallel",
    category: "route",
    title: "河川・水辺と並走しない",
    hintTitle: "水辺の誘惑を避ける内陸ルート",
    description:
      "地図上の河川・運河沿いの遊歩道を避け、あえて内陸側の街並みを歩く。",
    baseBonus: 35,
    basePenalty: 20,
    evaluator: "manual",
    perOccurrenceBonus: false,
    isNew: false,
  },
  {
    id: "waypoint-historic-site",
    category: "waypoint",
    title: "史跡・寺社・記念碑を巡る",
    hintTitle: "土地の記憶に触れるスポット",
    description:
      "地図や案内板で見つけた史跡・寺社・記念碑に立ち寄って由来を読む。最大3箇所まで加点。",
    baseBonus: 20,
    basePenalty: 0,
    evaluator: "manual",
    perOccurrenceBonus: false,
    isNew: false,
  },
  {
    id: "constraint-convenience-limit",
    category: "constraint",
    title: "コンビニ・自販機利用は 1 回以内",
    hintTitle: "手軽な補給を縛るサバイバル散歩",
    description:
      "出発前に準備を整え、途中のコンビニ・自販機利用を最小限に抑える。",
    baseBonus: 0,
    basePenalty: 15,
    evaluator: "counter",
    perOccurrenceBonus: false,
    isNew: false,
  },
];

const NEW_SAMPLE_RULES = NEW_QUESTS_PICKUP.map((r) => ({
  ...r,
  isNew: true,
}));

const SAMPLE_RULES = [...NEW_SAMPLE_RULES, ...BASE_SAMPLE_RULES];

function pickDistinctCategoryRules(pool, count = 3) {
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const picked = [];
  const usedCategories = new Set();

  for (const rule of shuffled) {
    if (!usedCategories.has(rule.category)) {
      picked.push(rule);
      usedCategories.add(rule.category);
    }
    if (picked.length === count) break;
  }
  return picked;
}

function initQuestsDemo() {
  const stage = document.getElementById("quests-demo-stage");
  if (!stage) return;

  const cardsContainer = document.getElementById("quests-demo-cards");
  const statusEl = document.getElementById("quests-demo-status");
  const modeButtons = stage.querySelectorAll("[data-demo-mode]");
  const diffButtons = stage.querySelectorAll("[data-demo-diff]");
  const shuffleBtn = document.getElementById("quests-demo-shuffle");
  const shuffleNewBtn = document.getElementById("quests-demo-shuffle-new");

  let currentMode = "open";
  let currentDiff = "standard";
  // Initial showcase: feature 2 new quests + 1 classic quest
  let activeRules = [
    NEW_SAMPLE_RULES[0],
    NEW_SAMPLE_RULES[2],
    NEW_SAMPLE_RULES[5],
  ];

  const render = (extraNote = "") => {
    const weight = DIFFICULTY_WEIGHTS[currentDiff];
    cardsContainer.textContent = "";

    for (const rule of activeRules) {
      const bonus = Math.round(rule.baseBonus * weight.bonus);
      const penalty = Math.round(rule.basePenalty * weight.penalty);

      const card = document.createElement("article");
      card.className = "quest-card";
      if (rule.isNew && currentMode === "open") card.classList.add("quest-card--new");
      if (currentMode === "blind_hint") card.classList.add("quest-card--hint");
      if (currentMode === "blind_secret") card.classList.add("quest-card--secret");

      const top = document.createElement("div");
      top.className = "quest-card-top";

      const tagGroup = document.createElement("div");
      tagGroup.style.display = "inline-flex";
      tagGroup.style.alignItems = "center";
      tagGroup.style.gap = "0.35rem";
      tagGroup.style.flexWrap = "wrap";

      const catTag = document.createElement("span");
      catTag.className = "quest-cat-tag";
      catTag.textContent =
        currentMode === "blind_secret"
          ? "カテゴリ非公開"
          : CATEGORY_LABELS[rule.category];
      tagGroup.appendChild(catTag);

      if (rule.isNew) {
        const newTag = document.createElement("span");
        newTag.className = "badge-new";
        newTag.textContent = "NEW";
        tagGroup.appendChild(newTag);
      }

      const points = document.createElement("div");
      points.className = "quest-points";

      if (currentMode === "open") {
        if (bonus > 0) {
          const b = document.createElement("span");
          b.className = "pt-bonus";
          b.textContent = rule.perOccurrenceBonus
            ? `+${bonus} pt/回`
            : `+${bonus} pt`;
          points.appendChild(b);
        }
        if (penalty > 0) {
          const p = document.createElement("span");
          p.className = "pt-penalty";
          p.textContent = `-${penalty} pt`;
          points.appendChild(p);
        }
      } else {
        const masked = document.createElement("span");
        masked.className = "pt-masked";
        masked.textContent = "配点は終了時に開示";
        points.appendChild(masked);
      }

      top.append(tagGroup, points);

      const title = document.createElement("h3");
      const desc = document.createElement("p");

      if (currentMode === "open") {
        title.textContent = rule.title;
        desc.textContent = rule.description;
      } else if (currentMode === "blind_hint") {
        title.textContent = `ヒント：${rule.hintTitle}`;
        desc.textContent =
          "具体的な条件と配点は伏せられたまま散歩スタート。ゴール後に答え合わせ！";
      } else {
        title.textContent = "？？？ （シークレット縛り）";
        desc.textContent =
          "中身は完全に非公開。縛り数と難易度だけを頼りに自由に歩いて、終了時に一括開示します。";
      }

      card.append(top, title, desc);
      cardsContainer.appendChild(card);
    }

    const modeNames = {
      open: "オープン（全公開）",
      blind_hint: "条件秘匿（ヒント表示）",
      blind_secret: "完全シークレット",
    };

    const baseText = `表示中：${modeNames[currentMode]} ／ 難易度：${weight.label}（加点 ×${weight.bonus}・減点 ×${weight.penalty}）`;
    statusEl.textContent = extraNote ? `${extraNote} — ${baseText}` : baseText;
  };

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentMode = btn.dataset.demoMode;
      modeButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      render();
    });
  });

  diffButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentDiff = btn.dataset.demoDiff;
      diffButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      render();
    });
  });

  shuffleBtn?.addEventListener("click", () => {
    activeRules = pickDistinctCategoryRules(SAMPLE_RULES, 3);
    render("全ピックアップから3枠をシャッフルしました");
  });

  shuffleNewBtn?.addEventListener("click", () => {
    activeRules = pickDistinctCategoryRules(NEW_SAMPLE_RULES, 3);
    render("新着クエスト8件から3枠をシャッフルしました");
  });

  render();
}

function initCatalogFilter() {
  const pills = document.querySelectorAll("[data-catalog-filter]");
  const items = document.querySelectorAll("[data-catalog-category]");
  const countEl = document.getElementById("catalog-count");
  if (pills.length === 0 || items.length === 0) return;

  const applyFilter = (selected) => {
    pills.forEach((p) =>
      p.setAttribute("aria-pressed", String(p.dataset.catalogFilter === selected))
    );

    let shown = 0;
    items.forEach((item) => {
      const match =
        selected === "all" ||
        (selected === "new"
          ? item.dataset.catalogNew === "true"
          : item.dataset.catalogCategory === selected);
      item.hidden = !match;
      if (match) shown += 1;
    });

    if (countEl) {
      countEl.textContent =
        selected === "new"
          ? `新規追加 ${shown} 件を表示中`
          : `${shown} 件の代表ルールを表示中`;
    }
  };

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      applyFilter(pill.dataset.catalogFilter);
    });
  });
}

initQuestsDemo();
initCatalogFilter();
