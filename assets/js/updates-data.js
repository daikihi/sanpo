/* ==========================================================================
   sanpo Shared Updates & New Highlights Data
   Single source of truth for What's New cards, Mini-Gacha, and Changelog.
   Synced from git history of sanpo-quests, sanpo-refresh-quests, and sanpo-rewards.
   ========================================================================== */

export const NEW_QUESTS_PICKUP = [
  {
    id: "route-no-map-intuition",
    category: "route",
    categoryLabel: "ルート",
    title: "地図を見ずに直感でゴールへ向かう",
    hintTitle: "ナビ・地図封印の進行チャレンジ",
    description:
      "歩き始めたらルート検索や地図確認を控え、直感だけで目標エリアや駅を目指す。途中で地図を見たら減点、到達できたら加点。",
    baseBonus: 35,
    basePenalty: 15,
    evaluator: "manual",
    perOccurrenceBonus: false,
    scoringNote: "ハイブリッド（到達 +35pt / 確認 -15pt）",
    tags: ["攻め", "直感", "ルート選定"],
  },
  {
    id: "route-alternating-turns",
    category: "route",
    categoryLabel: "ルート",
    title: "交差点で右折と左折を交互に繰り返す",
    hintTitle: "曲がり方のリズム縛り",
    description:
      "曲がれる交差点では右折→左折→右折の順で進む。順番が崩れたり直進が続いたりしたら減点。",
    baseBonus: 0,
    basePenalty: 15,
    evaluator: "counter",
    perOccurrenceBonus: false,
    scoringNote: "counter（順番崩れ -15pt / 回）",
    tags: ["攻め", "リズム", "経路"],
  },
  {
    id: "style-color-motif-hunt",
    category: "pace_style",
    categoryLabel: "ペース・スタイル",
    title: "指定の「色・形」の被写体を3つ見つける",
    hintTitle: "街中の色や形を探す観察お題",
    description:
      "赤色・丸いもの・レトロな文字など、決めたテーマの被写体を見つけたらカウントして1件ごとに加点。",
    baseBonus: 15,
    basePenalty: 0,
    evaluator: "counter",
    perOccurrenceBonus: true,
    scoringNote: "個別加点（+15pt / 件・最大3件）",
    tags: ["日常", "観察", "個別加点"],
  },
  {
    id: "style-distant-license-plate",
    category: "pace_style",
    categoryLabel: "ペース・スタイル",
    title: "超遠方ナンバーの車を見つける",
    hintTitle: "レア車両・遠方ナンバー発見お題",
    description:
      "現在の地方ブロック外（東京なら関東1都6県以外など）のナンバープレートを見かけたら1台ごとに加点。",
    baseBonus: 25,
    basePenalty: 0,
    evaluator: "counter",
    perOccurrenceBonus: true,
    scoringNote: "個別加点（+25pt / 台・最大2台）",
    tags: ["遭遇", "レア発見", "個別加点"],
  },
  {
    id: "style-avoid-ng-visuals",
    category: "pace_style",
    categoryLabel: "ペース・スタイル",
    title: "大手コンビニ看板・カラーコーンを見たら減点",
    hintTitle: "視界に入る特定モチーフの回避縛り",
    description:
      "指定されたNGモチーフが視界に入ったら1回ごとに減点。裏道や公園を選んで視界から外す。",
    baseBonus: 0,
    basePenalty: 10,
    evaluator: "manual",
    perOccurrenceBonus: false,
    scoringNote: "回避縛り（-10pt / 回・最大5回）",
    tags: ["見たら減点", "観察", "回避"],
  },
  {
    id: "waypoint-useful-life-infrastructure",
    category: "waypoint",
    categoryLabel: "立ち寄り",
    title: "AED・公衆トイレ・避難場所など「役立つ設備」を2つ見つける",
    hintTitle: "もしもの時に役立つ街の設備探し",
    description:
      "AED、公衆トイレ、公衆電話、避難場所・給水スポットなど、知っておくと役立つ設備を見つけたら1箇所ごとに加点。",
    baseBonus: 20,
    basePenalty: 0,
    evaluator: "counter",
    perOccurrenceBonus: true,
    scoringNote: "個別加点（+20pt / 箇所・最大2箇所）",
    tags: ["AED", "防災", "生活インフラ"],
  },
  {
    id: "route-infra-railway-river-boundary",
    category: "route",
    categoryLabel: "ルート",
    title: "鉄道横断・河川並走・自治体境界越えを意識して歩く",
    hintTitle: "鉄道・河川・境界のインフラ攻略",
    description:
      "線路を横断しない、川と並走しない、境界線を越えすぎないなど、地形・インフラの境界を意識して完走したら加点。",
    baseBonus: 30,
    basePenalty: 15,
    evaluator: "session_rule",
    perOccurrenceBonus: false,
    scoringNote: "ハイブリッド session_rule（+30pt / -15pt）",
    tags: ["鉄道", "河川", "自治体境界"],
  },
  {
    id: "time-outcome-landing-and-waves",
    category: "time_area",
    categoryLabel: "時間・エリア",
    title: "結果の着地・長時間ウェーブで後半も盛り上げる",
    hintTitle: "着地結果や長時間経過で評価するお題",
    description:
      "想定と違う駅・エリアへの着地や、長時間ウォーク後半の追加クエスト・ゴール達成など「結果的にどうか」で加点。",
    baseBonus: 25,
    basePenalty: 10,
    evaluator: "session_rule",
    perOccurrenceBonus: false,
    scoringNote: "ハイブリッド session_rule（+25pt / -10pt）",
    tags: ["ロングウォーク", "着地", "後半戦"],
  },
];

export const REFRESH_HINTS = [
  {
    id: "hint-vending-konbini",
    scope: "escape",
    scopeLabel: "🎒 プチ家出",
    icon: "🥤",
    label: "自販機・コンビニへふらっと",
    prompt:
      "温かい飲み物やアイス・おやつを1つ買いに、近くの自販機やコンビニまでふらっと出てみる",
  },
  {
    id: "hint-home-rich-toast",
    scope: "home",
    scopeLabel: "🏡 おうち",
    icon: "🍞",
    label: "ぷちリッチなトースト",
    prompt:
      "バターやジャム、卵やちょっと良いパンで、ぷちリッチなトーストや朝ごはんを味わってみる",
  },
  {
    id: "hint-five-min-air",
    scope: "escape",
    scopeLabel: "🎒 プチ家出",
    icon: "🍃",
    label: "5分だけ外の風にあたる",
    prompt:
      "ベランダや玄関先、近所の道で靴を履いて5分だけ外の風にあたってみる",
  },
  {
    id: "hint-home-fresh-air",
    scope: "home",
    scopeLabel: "🏡 おうち",
    icon: "🫧",
    label: "窓を開けて空気入れ替え",
    prompt:
      "窓を開けて新鮮な空気を入れたり、部屋をちょっとだけ片付けてスッキリさせてみる",
  },
  {
    id: "hint-corner-uturn",
    scope: "escape",
    scopeLabel: "🎒 プチ家出",
    icon: "👟",
    label: "いつもの角までUターン散歩",
    prompt:
      "遠くまで行かなくてOK。いつもの角まで歩いてUターンして戻るだけでも気分転換に",
  },
  {
    id: "hint-home-evening-drink",
    scope: "home",
    scopeLabel: "🏡 おうち",
    icon: "🍷",
    label: "今晩のお酒が美味かった",
    prompt:
      "お気に入りの器やちょっとしたおつまみと合わせて、今晩の晩ごはんやお酒をじっくり味わってみる",
  },
  {
    id: "hint-park-refuge",
    scope: "escape",
    scopeLabel: "🎒 プチ家出",
    icon: "🌳",
    label: "公園・水辺へちょっと避難",
    prompt:
      "近くの公園やベンチ、水辺へちょっと脱出して、空や木を見て5分ぼーっとしてみる",
  },
  {
    id: "hint-home-easy-meal",
    scope: "home",
    scopeLabel: "🏡 おうち",
    icon: "🍱",
    label: "作らず気楽にホッとした",
    prompt:
      "今日は作るのをお休みして、買ってきたものやデリバリーで気楽に済ませてホッとしてみる",
  },
  {
    id: "hint-quiet-path",
    scope: "escape",
    scopeLabel: "🎒 プチ家出",
    icon: "🌤️",
    label: "静かな道へふらっと抜ける",
    prompt:
      "家の空気から少し離れて、誰もいない静かな道へふらっと抜けて深呼吸してみる",
  },
  {
    id: "hint-home-cozy-relax",
    scope: "home",
    scopeLabel: "🏡 おうち",
    icon: "🕯️",
    label: "音・照明・香りでくつろぐ",
    prompt:
      "照明を少し落として、好きな音楽・ラジオやブランケット、香りものでのんびりしてみる",
  },
  {
    id: "hint-third-place",
    scope: "escape",
    scopeLabel: "🎒 プチ家出",
    icon: "♨️",
    label: "図書館・カフェ・銭湯へ避難",
    prompt:
      "家から離れて1時間だけ、図書館・本屋・カフェ・銭湯など別の空間に身を置いてみる",
  },
  {
    id: "hint-home-phone-rest",
    scope: "home",
    scopeLabel: "🏡 おうち",
    icon: "🛏️",
    label: "スマホを置いてひと休み",
    prompt:
      "少しだけスマホを置いて、ぼーっと深呼吸したり、いつもより早く布団に入ってみる",
  },
];

export const CHANGELOG_ENTRIES = [
  {
    date: "2026-12-05",
    tool: "refresh",
    toolLabel: "さんぽリフレッシュ",
    badge: "NEW PACKS & HINTS",
    title: "「プチ家出・外気浴」「おうち・まったり」2パック＆気分転換ヒント12種を追加",
    summary:
      "定番パックを4種→6種（全35スタンプ）へ拡充。ちょっと外に出るだけのプチ家出からおうち時間までカバーし、ワンタップで押せる「気分転換ヒント」カードとマイリフレッシュ保存チェックを追加しました。",
    points: [
      "🎒 プチ家出・外気浴パック（5種）＆ 🏡 おうち・まったりパック（7種）を新設",
      "「ぜんぶ／プチ家出／おうち」で切り替えられる気分転換ヒント 12 種を追加",
      "クイック入力からそのまま「マイリフレッシュにも残す」に対応",
    ],
    href: "./tools/refresh/index.html#interactive-demo",
    linkLabel: "リフレッシュ紹介ページで試す",
  },
  {
    date: "2026-12-05",
    tool: "quests",
    toolLabel: "Sanpo Quests",
    badge: "+8 NEW QUESTS",
    title: "新規クエスト 8 件を追加（計47件）＆ 個別加点・ハイブリッド判定に対応",
    summary:
      "地図封印の直感チャレンジ、右折・左折交互ターン、コンビニ看板／カラーコーン回避、AEDなど役立つ設備探しなど、攻め・観察・防災の8クエストが仲間入りしました。",
    points: [
      "内蔵ルールが 39 件 → 47 件へ拡充（ルート12・立ち寄り9・制約7・ペース/スタイル12・時間/エリア7）",
      "カウント型クエストの個別加点（見つけるたびに +pt）に対応",
      "完走加点と違反減点を両立するハイブリッド session_rule に対応",
    ],
    href: "./tools/quests/index.html#rule-catalog",
    linkLabel: "新クエスト図鑑を見る",
  },
  {
    date: "2026-12-04",
    tool: "rewards",
    toolLabel: "ご褒美シミュレータ",
    badge: "MOBILE UX",
    title: "モバイルファーストのナビ・ご褒美残余枠ヒーロー・モーダル UI へ刷新",
    summary:
      "スマホ片手の散歩中でも迷わず操作できるよう、ナビゲーションとご褒美残余枠（Budget Hero）を再設計。散歩追加と設定をすっきりしたモーダルへ整理しました。",
    points: [
      "ご褒美残余枠がひと目でわかる Budget Hero とモバイルナビゲーションへ刷新",
      "散歩記録の追加（WalkAddDialog）と設定（SettingsDialog）を専用モーダル化",
      "ボタン表記・導線文言を歩きながら読みやすくブラッシュアップ",
    ],
    href: "./tools/rewards/index.html",
    linkLabel: "ご褒美シミュレータを見る",
  },
  {
    date: "2026-12-03",
    tool: "quests",
    toolLabel: "Sanpo Quests",
    badge: "HISTORY UX",
    title: "散歩履歴の個別削除・全履歴消去に確認モーダルを追加",
    summary:
      "履歴管理を安全に行えるよう、個別削除および全消去時の確認モーダルを実装しました。",
    points: [
      "誤操作を防ぎながら不要なテスト散歩や過去ログを整理可能に",
    ],
    href: "./tools/quests/index.html",
    linkLabel: "Quests 紹介ページを見る",
  },
  {
    date: "2026-12-03",
    tool: "rewards",
    toolLabel: "ご褒美シミュレータ",
    badge: "QUESTS SYNC",
    title: "距離ベース想定運賃の自動計算 ＆ Quests ワンタップ取り込み連携",
    summary:
      "Sanpo Quests の徒歩距離・移動軌跡を自動検出し、想定運賃とご褒美枠へ即時反映できるようになりました。",
    points: [
      "歩行距離から想定運賃（65円/km 調整可）を編集・取り込み時に自動同期",
      "取り込みフィードバックバナー・重複検知・後からのコスト編集に対応",
    ],
    href: "./tools/rewards/index.html#interactive-demo",
    linkLabel: "試算デモを触ってみる",
  },
];
