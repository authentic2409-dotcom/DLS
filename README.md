# DLS | 普通免許 AT一発試験・鴻巣ルート学習アプリ

埼玉県・鴻巣で普通車ATの一発試験を受ける人向けの学習アプリです。学科演習、模擬試験、解説、学習履歴、技能試験準備、取得ロードマップをまとめています。

## 公開・起動

GitHub Pages は従来どおりリポジトリのルートを公開対象にします。アプリの参照パスを保つ必要があるため、実行ファイルやPWAアイコンをサブフォルダへ移動しないでください。

主要ファイル:
- `index.html`: アプリ本体
- `rms-app.js`, `rms-ui.css`: RMS学習セクション
- `rms-data.js`: アプリから読み込むRMS学習データ
- `sw.js`, `manifest.webmanifest`: オフライン/PWA設定
- `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `favicon.*`: アイコン
- `supabase/license_device_progress.sql`: Supabase用テーブル定義

## リポジトリ構成

```
/
  index.html
  rms-app.js
  rms-ui.css
  rms-data.js
  sw.js
  manifest.webmanifest
  icon-*.png / apple-touch-icon.png / favicon.*
  README.md
  .gitignore
  /supabase/
  /docs/
    README.md
    /changelog/
    /audits/
    /archive/
      /readmes/
      /release-guides/
```

## 更新ルール

1. 公開ルートと、HTML/JS/CSS/manifest/Service Worker間の相対参照を維持する。
2. 旧版の説明書・更新履歴・監査資料は `docs/` に保管する。過去の記録はGit履歴にも残す。
3. 変更は作業ブランチで行い、差分と動作確認後にPull Requestで `main` へ統合する。
4. 学習履歴キー、問題ID、Supabase接続設定、RMS画像の相対パスを無断で変更しない。
5. 現行のHTML表示バージョンは v8.3.1 です（UIは dls-ui.css）。RMS学習画像は400点（v8.1.0で分割図版2組を結合）＋補助標識SVG 4点＋Wikimedia Commonsの標準標識図37点（パブリックドメイン、Service Workerがキャッシュ）。

## 教材データと権利

`rms-data.js` はRMS教材由来の問題文・解答・図版参照を含みます。公開利用に必要な許諾は取得済みです。

## 現在確認されている未解決事項

- 公開環境でPWAの初回読み込み、Service Workerの更新、RMS画像の表示を最終確認してください。
- 原本で図版が欠落していた71問は v8.2.0 で全問復帰。14問は同一設問のRMS図版を流用、57問は設問文と正答に合う標準標識図で代替（画面に「代替」と表示、docs/audits/AUDIT_v8.1.0_rms-data.md）。

## 単体HTML

`python3 tools/build_standalone.py` で、図版を内蔵した `exports/DLS_v8.3.1.html` を生成します。

詳しい整理履歴は [docs/README.md](docs/README.md) を参照してください。
