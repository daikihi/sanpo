/* ==========================================================================
   Sanpo Quests Interactive Showcase Demo
   Demonstrates the 3 disclosure modes, difficulty score weights,
   live shuffle, and 5-category rule catalog filtering.
   ========================================================================== */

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

const SAMPLE_RULES = [
  {
    id: "route-no-rail-cross",
    category: "route",
    title: "鉄道線路をクロスしない",
    hintTitle: "鉄のラインのこちら側だけで完結",
    description: "スタート地点から見て、鉄道の踏切・高架下・跨線橋で線路の反対側へ渡らずに歩く。",
    baseBonus: 40,
    basePenalty: 25,
    evaluator: "manual",
  },
  {
    id: "waypoint-bakery-stop",
    category: "waypoint",
    title: "パン屋に立ち寄る",
    hintTitle: "焼きたての香りを辿る寄り道",
    description: "散歩の途中で街のパン屋に立ち寄って1品以上チェック（または購入）する。最大2軒まで加点。",
    baseBonus: 25,
    basePenalty: 0,
    evaluator: "manual",
  },
  {
    id: "constraint-max-stops",
    category: "constraint",
    title: "立ち寄りは 3 箇所以内に抑える",
    hintTitle: "寄り道の回数にブレーキをかける",
    description: "店や施設への立ち寄りを上限回数までに抑える。超過するたびに自動で減点カウント。",
    baseBonus: 0,
    basePenalty: 15,
    evaluator: "counter",
  },
  {
    id: "pace-architecture",
    category: "pace_style",
    title: "目線を上げて建物の意匠・看板を 4 件見つける",
    hintTitle: "2階以上にある街のディテール探し",
    description: "普段は素通りしがちな2階以上のレトロ看板・装飾・バルコニーを見つけてカウントする。",
    baseBonus: 30,
    basePenalty: 0,
    evaluator: "counter",
  },
  {
    id: "time-area-away-station",
    category: "time_area",
    title: "よく通る場所・最寄り駅に近づかない",
    hintTitle: "生活圏の重力から抜け出す距離チェック",
    description: "登録した馴染みスポットからの距離をワンショット現在地チェック（Haversine距離）で判定。",
    baseBonus: 25,
    basePenalty: 25,
    evaluator: "location_check",
  },
  {
    id: "route-no-river-parallel",
    category: "route",
    title: "河川・水辺と並走しない",
    hintTitle: "水辺の誘惑を避ける内陸ルート",
    description: "地図上の河川・運河沿いの遊歩道を避け、あえて内陸側の街並みを歩く。",
    baseBonus: 35,
    basePenalty: 20,
    evaluator: "manual",
  },
  {
    id: "waypoint-historic-site",
    category: "waypoint",
    title: "史跡・寺社・記念碑を巡る",
    hintTitle: "土地の記憶に触れるスポット",
    description: "地図や案内板で見つけた史跡・寺社・記念碑に立ち寄って由来を読む。最大3箇所まで加点。",
    baseBonus: 20,
    basePenalty: 0,
    evaluator: "manual",
  },
  {
    id: "pace-theme-color",
    category: "pace_style",
    title: "テーマカラーを決めて街角の被写体を3つ見つける",
    hintTitle: "1つの色だけを追いかける視点変換",
    description: "出発前に1色を選び、看板・花・扉など街角のモチーフを3つ見つける。",
    baseBonus: 25,
    basePenalty: 0,
    evaluator: "manual",
  },
  {
    id: "constraint-convenience-limit",
    category: "constraint",
    title: "コンビニ・自販機利用は 1 回以内",
    hintTitle: "手軽な補給を縛るサバイバル散歩",
    description: "出発前に準備を整え、途中のコンビニ・自販機利用を最小限に抑える。",
    baseBonus: 0,
    basePenalty: 15,
    evaluator: "counter",
  },
  {
    id: "pace-license-plate-regional",
    category: "pace_style",
    title: "近県外ナンバープレートを発見する",
    hintTitle: "少し遠くから来た車を街角で見つける",
    description: "生活圏の隣接都府県よりも遠い地域ナンバーの車を見つける（2段階遠方ナンバーの初級枠）。",
    baseBonus: 15,
    basePenalty: 0,
    evaluator: "manual",
  },
  {
    id: "pace-license-plate-far-island",
    category: "pace_style",
    title: "超遠方・離島ナンバープレートを発見する",
    hintTitle: "はるばる海や山を越えてきた希少ナンバー探し",
    description: "北海道・九州・沖縄・離島など遠隔地の希少ナンバープレートを発見するレア加点枠。",
    baseBonus: 35,
    basePenalty: 0,
    evaluator: "manual",
  },
];

function pickDistinctCategoryRules(count = 3) {
  const shuffled = [...SAMPLE_RULES].sort(() => Math.random() - 0.5);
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

  let currentMode = "open";
  let currentDiff = "standard";
  let activeRules = SAMPLE_RULES.slice(0, 3);

  const render = () => {
    const weight = DIFFICULTY_WEIGHTS[currentDiff];
    cardsContainer.textContent = "";

    for (const rule of activeRules) {
      const bonus = Math.round(rule.baseBonus * weight.bonus);
      const penalty = Math.round(rule.basePenalty * weight.penalty);

      const card = document.createElement("article");
      card.className = "quest-card";
      if (currentMode === "blind_hint") card.classList.add("quest-card--hint");
      if (currentMode === "blind_secret") card.classList.add("quest-card--secret");

      const top = document.createElement("div");
      top.className = "quest-card-top";

      const catTag = document.createElement("span");
      catTag.className = "quest-cat-tag";
      catTag.textContent =
        currentMode === "blind_secret" ? "カテゴリ非公開" : CATEGORY_LABELS[rule.category];

      const points = document.createElement("div");
      points.className = "quest-points";

      if (currentMode === "open") {
        if (bonus > 0) {
          const b = document.createElement("span");
          b.className = "pt-bonus";
          b.textContent = `+${bonus} pt`;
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

      top.append(catTag, points);

      const title = document.createElement("h3");
      const desc = document.createElement("p");

      if (currentMode === "open") {
        title.textContent = rule.title;
        desc.textContent = rule.description;
      } else if (currentMode === "blind_hint") {
        title.textContent = `ヒント：${rule.hintTitle}`;
        desc.textContent = "具体的な条件と配点は伏せられたまま散歩スタート。ゴール後に答え合わせ！";
      } else {
        title.textContent = "？？？ （シークレット縛り）";
        desc.textContent = "中身は完全に非公開。縛り数と難易度だけを頼りに自由に歩いて、終了時に一括開示します。";
      }

      card.append(top, title, desc);
      cardsContainer.appendChild(card);
    }

    const modeNames = {
      open: "オープン（全公開）",
      blind_hint: "条件秘匿（ヒント表示）",
      blind_secret: "完全シークレット",
    };

    statusEl.textContent = `表示中：${modeNames[currentMode]} ／ 難易度：${weight.label}（加点 ×${weight.bonus}・減点 ×${weight.penalty}）`;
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
    activeRules = pickDistinctCategoryRules(3);
    render();
  });

  render();
}

function initCatalogFilter() {
  const pills = document.querySelectorAll("[data-catalog-filter]");
  const items = document.querySelectorAll("[data-catalog-category]");
  const countEl = document.getElementById("catalog-count");
  if (pills.length === 0 || items.length === 0) return;

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const selected = pill.dataset.catalogFilter;
      pills.forEach((p) => p.setAttribute("aria-pressed", String(p === pill)));

      let shown = 0;
      items.forEach((item) => {
        const match = selected === "all" || item.dataset.catalogCategory === selected;
        item.hidden = !match;
        if (match) shown += 1;
      });

      if (countEl) {
        countEl.textContent = `${shown} 件の代表ルールを表示中`;
      }
    });
  });
}

initQuestsDemo();
initCatalogFilter();
