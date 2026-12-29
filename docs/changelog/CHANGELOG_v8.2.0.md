# v8.2.0 (2026-12-29)

- 図版欠落の71問（本免 SET01〜08）をすべて採点対象に復帰。
  - 14問：同一文面・同一正答のRMS図版を流用（`figureSource: "rms-twin"`）。
  - 57問：Wikimedia Commons の日本の道路標識SVG（パブリックドメイン）から、設問文と正答に整合する標識を選定（`figureSource: "commons-substitute"`）。補助標識4点は `assets/rms/aux_*.svg` として自作。
  - ×問題の代替図は原本と異なる標識の可能性がある。解説は代替図に基づいて書き直し済み。
- 図版の下に出典表示（流用／代替）を追加。
- `safeAsset` が upload.wikimedia.org の SVG を許可。Service Worker がインストール時に外部標識図を事前キャッシュし、オフラインでも表示。
- 採点対象：647 → 718 文章問題＋危険予測40場面。
- データ版 `rms-study-data-1.2`。
