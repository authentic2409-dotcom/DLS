# DLS v6.4.6 Section UI / QA Checklist

## 実装確認
- [x] ホームに学習状況に応じた推奨アクション領域を追加
- [x] 途中保存の再開を最優先する分岐
- [x] 学科対策クイックハブの4導線
- [x] 仮免・本免の5周回履歴から直近5回の正答率バー
- [x] 模試履歴から直近5回の正答率バー
- [x] 新規成績履歴へfineIdを保存
- [x] 35細目の教材問題数と本人の定着度を分離して可視化
- [x] 細目マップのすべて / 未学習 / 復習優先 / 定着フィルター
- [x] 既存履歴は問題IDで細目を復元するフォールバック
- [x] 要点カードを見出し・補足に分割し、ルール種類をタグ表示
- [x] 数字・手順のビジュアルカード追加
- [x] RMS教材選択フローガイド追加
- [x] 技能チェックリストと路上練習日数の進捗表示
- [x] レスポンシブCSS追加

## 検査対象
HTML / CSS / JavaScript構文、既存DOM ID、周回処理、既存保存キー、ZIP内参照ファイル

## 未検証として残すもの
実iPad Safari / iPhone Safari表示、GameSir X5 Lite実機操作、Supabase実アカウント同期、GitHub Pages公開後のService Worker更新

## 2026-12-19 build verification
- Inline JavaScript: 11 blocks parsed with `node --check`, 0 syntax errors.
- External JavaScript: `rms-app.js` and `sw.js` parsed with `node --check`, 0 syntax errors.
- Inline CSS: 11 style blocks parsed with tinycss2, 0 top-level parse errors.
- HTML IDs: 0 duplicate IDs.
- Local `src` / `href` references in HTML: 0 missing paths.
- Service Worker precache: 414 entries, 0 missing local files.
- Manifest: valid JSON; name/version updated to v6.4.6.
- Data mapping: 35 official fine-item definitions; provisional bank 297 source items / 293 in-scope items; main bank 551 items; 0 unassigned or unknown fine IDs in the in-scope banks.
- Internal minimum coverage check (6 items per applicable fine item): provisional 17/17; main 35/35.
- The academic quick hub routes directly to knowledge master, provisional study, main study, and study analytics. Recommended weak-drill route explicitly sets the selected exam before invoking the weak-drill function.

## Not verified in this build environment
- Live browser rendering and end-to-end pointer/touch interaction: browser automation navigations are blocked by the environment policy, so no claim of browser-level validation is made.
- iPad/iPhone Safari, GameSir hardware behavior, GitHub Pages deployment, and real Supabase account-to-account synchronization remain unverified.
