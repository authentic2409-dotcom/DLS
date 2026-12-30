# DLS 普通免許マスター

普通免許（AT限定）を、指定教習所に通わず埼玉県・鴻巣の運転免許センターで直接受験して取るための独学教材。

- 公開ページ：https://authentic2409-dotcom.github.io/DLS/
- ねこ数独（別アプリ）：`nekodoku/`

## 構成（v9.0.0〜）

| ファイル | 内容 |
| --- | --- |
| `index.html` / `app.css` / `app.js` | 画面と学習ロジック |
| `sync.js` | Supabase による端末間同期（表 `license_device_progress`、v8 と共通） |
| `sw.js` | オフライン対応。本体は通信優先、図版は保存優先 |
| `content/lessons-1.js` `lessons-2.js` | 教科書 34単元 |
| `content/bank.js` | 学科問題（自動生成。1行1問） |
| `content/questions-new.js` | v9で追加した実戦問題（bank.js の元） |
| `content/signs.js` `figures.js` | 標識図鑑・標示・解説図 |
| `content/numbers.js` | 数字カード |
| `content/skills.js` | 技能（手順・減点表・判断ドリル） |
| `content/roadmap.js` | 手続き・費用・持ち物・出典 |
| `assets/rms/` | 問題の図版 |
| `tools/build_bank.js` | `rms-data.js`・v8の問題・`questions-new.js` から `bank.js` を作る |

`rms-app.js` `rms-ui.css` `dls-ui.css` は v8 のファイルで、v9 では読み込まない。

## 記録の保存

localStorage の `license_at_study_v3` に保存する。v8 の記録は初回起動時に `v9` 以下へ変換し、元のデータも残す。同期は設問・単元・チェック項目ごとに新しいほうを採用する。明るさと文字サイズは端末ごと（`dls_theme` / `dls_size`）。

途中の学習：1問でも解いた演習・模試は、中断しても別の学習を始めても残る（`v9.ps`、最大6件）。模試は残り時間も保存する。教科書は読んでいた見出しを覚える（`v9.rd`）。どちらも同期され、別の端末から再開できる。

## 内容の基準

- 学科：警察庁「交通の方法に関する教則」2026年11月版、2026年9月1日施行の法定速度の改正。v9.2.0で教則の本文と全単元を照合し、抜けていた項目の説明と問題を追加した
- 出題割合：警察庁の学科試験出題基準（仮免50問・本免95問）
- 手続き：埼玉県警（2026年7月1日・6月22日更新）

RMS教材の問題と図版は第三者の著作物を含む。公開範囲は権利者の許諾に従うこと。標識画像は Wikimedia Commons（パブリックドメイン）。
