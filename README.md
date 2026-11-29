# sanpo — 週末ウォークをもっと楽しむ小さなツール群

**sanpo** は、週末の街歩きに「小さな冒険」と「罪悪感ゼロのご褒美」を添える、散歩ミニツール・コレクションです。  
このリポジトリは、`sanpo` プロジェクト全体の **公式メインポータル** および **各ツールのリッチ紹介ページ** を管理しています。

- **ポータルサイト（公開予定 URL）**: `https://daikihi.github.io/sanpo/`
- **ライセンス**: [MIT License](./LICENSE)

---

## 公開ツール一覧

| ツール | 概要 | 紹介ページ | 公開アプリ | リポジトリ |
| :--- | :--- | :--- | :--- | :--- |
| **Sanpo Quests** | ランダムな縛りルールと加点・減点スコアメイクで街歩きにゲーム性を添える SPA / PWA | [`tools/quests/`](./tools/quests/index.html) | [daikihi.github.io/sanpo-quests/](https://daikihi.github.io/sanpo-quests/) | [daikihi/sanpo-quests](https://github.com/daikihi/sanpo-quests) |
| **さんぽご褒美シミュレータ**<br>*(Sanpo Rewards)* | 浮いた交通費と歩行距離をご褒美枠へ自動換算。補給コスト（水分・飴・グミ等）は別枠扱い | [`tools/rewards/`](./tools/rewards/index.html) | [daikihi.github.io/sanpo-rewards/](https://daikihi.github.io/sanpo-rewards/) | [daikihi/sanpo-rewards](https://github.com/daikihi/sanpo-rewards) |

---

## 各ツールのハイライト

### 1. Sanpo Quests — 週末ウォーク縛りルールジェネレータ

- **条件設定 & ランダム抽選**: 縛り数（`1〜8`個）、難易度（`light` / `standard` / `hard`）、同行形態（`solo` / `pair`）、除外カテゴリを指定可能。同一カテゴリ重複防止・排他制御（`excludes`）・ピン留め＆個別リロールに対応。
- **3 種の公開モード**:
  - **オープン (`open`)**: 条件・配点を見ながらリアルタイム採点
  - **条件秘匿 (`blind_hint`)**: 抽象ヒントだけを頼りに歩き、終了時に詳細開示
  - **完全シークレット (`blind_secret`)**: `？？？` で完全非公開のまま歩き、ゴール時に一括開示＋振り返り採点
- **5 カテゴリ・37 件の内蔵ルール + カスタムルール追加**: ルート・立ち寄り・制約・ペース/スタイル・時間/エリアの37件に加え、オリジナルルールを `localStorage` に追加可能。
- **4 種の純粋関数判定機 (Evaluator)**: `manual`（達成/違反＋Undo）、`counter`（目標加点・超過自動減点）、`location_check`（Haversine 距離によるワンショット判定）、`session_rule`（経過時間・完走）。
- **無料ベクター地図（MapLibre GL JS + OpenFreeMap）**: API キー不要で鉄道網と河川・水辺を強調表示。進行方向アイコン切替にも対応。
- **連携 & PWA**: 散歩メモテキスト出力、他ツール連携用 JSON（`handoffHint` 含む）入出力、ホーム画面追加・オフライン動作対応。
- **安心の端末内完結設計**: サーバーと通信して現在地や散歩履歴を収集・保存することはありません。位置情報チェックも端末内でのワンショット距離計算のみで行い、すべての記録はブラウザ内（`localStorage`）で完結します。

### 2. さんぽご褒美シミュレータ（Sanpo Rewards）

- **「補給コスト別枠」の安心設計**: 水分・飴・グミなどの道中補給は「減額対象外」として独立集計。健康的に水分補給をしても、ご褒美枠が1円も減りません。
- **3 パターン・4 ルールの自動換算**:
  - **即席ご褒美**: 500円単位（切り捨て）／ 1,000円基準（小数表示）
  - **ためる・積立**: 1,000円ごとに 1 口カウント
  - **距離連動**: 5.0km ごとに 1 回分（運賃差額が小さい日の手応え軸）
- **歩数 × お金の「おさんぽグラフ」**: 歩いた日だけを時系列に並べ、歩数折れ線と浮いた運賃・補給代・ご褒美支出の棒グラフを同時可視化。クリックで該当日の単発表示へ切り替え可能。
- **単発／累積切替 & 10 件のサンプル体験**: 自分の記録に影響を与えずにサンプルデータ10件で動作を試せます。
- **歩数自動推定 & 寄り道 +1**: 距離から `1km ≈ 1,400歩` で歩数を自動推定（手動補正・リセット対応）。ログ一覧からワンタップで寄り道数を加算できます。
- **安心の端末内完結設計**: 位置情報の取得や記録のサーバー送信は一切行わず、入力データはすべてブラウザ内（`localStorage`）のみで完結します。

---

## ポータルサイトの構成と特徴

このリポジトリの Web サイトは **ビルド不要・依存パッケージゼロの静的マルチページ構成（HTML / CSS / ES Modules）** で構築されています。

- **インタラクティブ体験付きの紹介ページ**:
  - `Sanpo Quests` 紹介ページでは、**公開モード切替・難易度ウェイト再計算・3枠シャッフル抽選・カテゴリ別ルール図鑑絞り込み** をその場で試せます。
  - `さんぽご褒美シミュレータ` 紹介ページでは、**想定運賃・実支払運賃・距離・補給コストのスライダー試算** により、「補給代を増やしてもご褒美残余枠が減らない仕組み」と 4 種の換算進捗バーをリアルタイム体験できます。
- **モダン Web プラットフォーム準拠 & アクセシビリティ**:
  - OS のライト／ダークモードへ自動追従（`color-scheme: light dark` + `light-dark()` + `prefers-color-scheme` フォールバック）
  - Cross-Document View Transitions（`@view-transition`）による滑らかなページ遷移
  - Scroll-Driven Animations（`scroll()` / `view()` + JS フォールバック）と `prefers-reduced-motion` 対応
  - Popover API + CSS Anchor Positioning + `ResizeObserver` によるレスポンシブナビゲーション
  - スキップリンク、セマンティックランドマーク、キーボード操作・高コントラストモード（`forced-colors`）対応

---

## ディレクトリ構成

```text
sanpo/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Pages 自動デプロイワークフロー
├── assets/
│   ├── favicon.svg             # sanpo プロジェクト共通アイコン
│   ├── css/
│   │   ├── tokens.css          # ライト／ダーク両対応デザイントークン
│   │   ├── base.css            # ナビゲーション・カード・モーション・基本スタイル
│   │   └── pages.css           # ヒーロー・インタラクティブデモ・ページ専用レイアウト
│   └── js/
│       ├── site.js             # レスポンシブナビ＆モダンCSSフォールバック
│       ├── quests-demo.js      # Sanpo Quests 紹介ページ用ライブ体験デモ
│       └── rewards-demo.js     # さんぽご褒美シミュレータ紹介ページ用ミニ試算デモ
├── tools/
│   ├── quests/
│   │   └── index.html          # Sanpo Quests リッチ紹介ページ
│   └── rewards/
│       └── index.html          # さんぽご褒美シミュレータ リッチ紹介ページ
├── index.html                  # sanpo メインポータルページ
├── LICENSE
└── README.md
```

---

## ローカルプレビュー方法

ビルドステップ不要で、任意の静的 HTTP サーバーからすぐに確認できます。

```bash
# Python 3 を使う場合
python3 -m http.server 8000

# Node.js (npx serve) を使う場合
npx serve .
```

ブラウザで `http://localhost:8000/` を開くと、メインポータルおよび各ツール紹介ページを閲覧できます。

---

## GitHub Pages への公開手順

`.github/workflows/deploy.yml` を同梱しています。`main` ブランチへプッシュすると自動でデプロイが走ります。

1. GitHub リポジトリ（`daikihi/sanpo`）の **Settings → Pages** を開く
2. **Build and deployment → Source** を **GitHub Actions** に設定する
3. `main` ブランチへ変更をプッシュ（または Actions タブから手動実行）する
4. 完了後、`https://daikihi.github.io/sanpo/` でポータルサイトが公開されます

---

## sanpo プロジェクトの考え方

1. **いつもの道に、新しい視点を** — 見慣れた生活圏や週末の街歩きに、縛りルールやご褒美換算などの遊び心を添えて新鮮な体験に変えます。
2. **思い立ったらすぐ歩ける軽やかさ** — 複雑な初期設定を避け、開いてすぐ散歩へ出かけられるシンプルな体験を大切にします。
3. **小さく作って、ゆるくつなぐ** — ツールごとに責務を分離しつつ、散歩メモや JSON（`handoffHint` 等）でゆるやかに連携できるエコシステムを目指しています。

---

## ライセンス

[MIT License](./LICENSE)
