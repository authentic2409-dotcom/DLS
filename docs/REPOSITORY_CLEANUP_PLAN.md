# DLS repository cleanup plan

対象: `authentic2409-dotcom/DLS`
作成日: 2026-12-20
対象ブランチ: `maintenance/repo-cleanup-plan`
基準ブランチ: `main`

## 調査結果

- 公開リポジトリ、既定ブランチは `main`。
- ディレクトリを含む全体ツリーは70エントリ。
- 実行の中心は `index.html`, `rms-app.js`, `rms-ui.css`, `rms-data.js`, `sw.js`, `manifest.webmanifest`。
- `index.html` は `rms-data.js` を読み込み、`rms-ui.css` と `rms-app.js` を参照。
- `sw.js` は上記ファイルと6種のアイコンをキャッシュ対象に指定。
- `assets/rms/` は教材画像として参照されるため、パス変更・削除をしない。
- ルートに旧版 CHANGELOG / README / QA / UPDATE GUIDE が多数混在。
- `rms-data.js` と `rms-data.json` はほぼ同サイズ、`rms-data.pretty.json` はさらに大きい重複候補。現状のHTMLは `rms-data.js` を読むため、残り2つは実行経路では参照されていない。ただし、削除せずに履歴保持・調査後に扱う。
- 現在のHTML / Service Workerの版表示は v6.4.9。最近の配布ZIP v6.6.xと一致しない。ZIPとGitHub mainは同じソースではないため、ZIPをそのまま上書きしてはならない。
- `README_GITHUB_UPDATE.txt` にRMS原本教材の再配布・公開GitHubへの転載について権利確認が必要との注意がある。公開リポジトリに教材データ・図版が含まれるため、権利者の許諾範囲を確認すること。

## 推奨構造

```
/
  index.html
  manifest.webmanifest
  sw.js
  favicon.ico
  favicon-16.png
  favicon-32.png
  apple-touch-icon.png
  icon-192.png
  icon-512.png
  rms-app.js
  rms-ui.css
  rms-data.js
  README.md
  .gitignore
  /assets/rms/               # 現行パスを維持
  /data/                     # 将来分離する場合は参照更新と同時に実施
  /docs/
    CHANGELOG.md
    archive/
    audits/
    guides/
    REPOSITORY_CLEANUP_PLAN.md
  /supabase/
    license_device_progress.sql
```

## 作業方針

1. GitHub Pagesの公開ルートを変えない。アプリ本体と相対参照資産は現行パスを維持。
2. 旧版文書はGit履歴を保ったまま `docs/archive/`, `docs/audits/`, `docs/guides/` へ移動する。
3. ルートの `README.md` は現行版の唯一の入口とし、古いREADME複数を入口にしない。
4. `rms-data.js` は現行の読み込み対象として維持。
5. JSON重複候補は利用者向け公開領域から分離する前に、JSとのデータ同一性・後方参照・Supabaseや運用スクリプトによる参照を確認する。
6. RMS教材の公開権利が未確認の間は、削除や移動で問題を隠すのではなく、公開範囲を確認して適切に非公開化する方針を優先する。Git履歴からも除去する場合は履歴書き換えが必要になり、既存クローン・ブランチに影響するため別途計画する。
7. 大規模ファイル移動・削除をいきなり `main` に反映しない。レビュー用ブランチで差分と動作検証を行い、PRで統合する。

## 今回実施したこと

- `maintenance/repo-cleanup-plan` を `main` から作成。
- この調査・整理計画を追加。
- アプリ本体、教材データ、PWAアイコン、Service Worker、Supabaseスキーマのファイル参照を確認。

## 未実施

- ファイルの移動・削除。
- RMS素材の公開権利確認。
- v6.6.1配布ZIPとmainソースの統合。
- GitHub Pages本番環境のブラウザ実機テスト。
