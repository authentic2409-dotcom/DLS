# DLS v6.6.1

## 配布パッケージ整理
- 過去バージョンのREADME、QAレポート、更新ガイド、旧CHANGELOGを配布ZIPから除外。
- アプリから直接読み込まれない `rms-data.json` と `rms-data.pretty.json` を除外。教材データ本体 `rms-data.js` は維持。
- `assets/rms/` の402画像はすべて `rms-data.js` から参照されるため保持。
- 現行版のREADME、CHANGELOG、QAレポートのみ同梱。

## アイコン刷新
- オープンブックから上向きの道が伸び、星の目標へ向かうDLS Studyシンボルに刷新。
- PWA 192/512px、Apple Touch 180px、favicon 16/32/48px、ICO、SVGを同一のベクターマスターから生成。
- manifestの名称・色・バージョンを更新し、Service Workerのキャッシュ名も更新。
- アプリ内の古いバージョン表記を更新。
