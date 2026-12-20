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
5. 現行のHTML表示バージョンは v6.4.9 です。別途作成された v6.6.x 配布ZIPは、現時点でこのリポジトリの `main` に統合済みではありません。

## 教材データと権利

`rms-data.js` はRMS教材由来の問題文・解答・図版参照を含み、ファイル内にも個人学習用途と再配布許諾に関する注意があります。権利者の明示的な公開許諾が確認できるまでは、公開リポジトリやGitHub Pagesでの教材データ・図版の配布を続けてよいと判断しないでください。必要に応じてリポジトリをPrivateに変更するか、許諾済みのデータだけを公開対象に分けてください。

## 現在確認されている未解決事項

- GitHubの現行ツリーに `assets/rms/` がありません。一方、`rms-data.js` は同フォルダ配下の画像を参照し、`sw.js` は一部をキャッシュ対象に指定しています。RMS画像の表示とService Workerのインストールを本番環境で確認し、欠落資産を復元する必要があります。
- 公開リポジトリにRMS由来データが含まれています。公開権利の確認が必要です。
- v6.6.x配布ZIPとGitHub `main` のコードは一致していません。統合時はソース差分、画像参照、Service Worker、データ構造を検査してから行ってください。

詳しい整理履歴は [docs/README.md](docs/README.md) を参照してください。
