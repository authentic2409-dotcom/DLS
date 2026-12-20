# DLS v6.4.5 / Editorial Premium × Calm Natural

## デザイン更新
- A案 Editorial Premiumを約70%、D案 Calm Naturalを約30%の比率で統合。
- アプリ全体の基調色をWarm Ivory / Deep Forest / Muted Brassに変更。
- ホームの学習開始エリアをDeep Forestの主役カードにし、到達指標は白い実績カードに分離。
- 学習メニュー、5周回カード、成績履歴を温かい白とセージで整理。
- 学科要点マスターの学習パス、数字カード、章マップ、章別要点カードにセージ色と真鍮色の視覚的手掛かりを追加。
- 問題・選択肢・即時フィードバックは可読性を優先した温色のニュートラル面に統一。
- RMS教材、技能メニュー、モバイルナビ、表、フォーカスリングも同じデザイントークンへ統一。
- reduced-motion設定を尊重。

## 互換性
- v6.4.4の機能・問題データ・問題ID・localStorageキー・Supabase設定を変更していない。
- 5周回／成績保存／模試中の即時解説／最終結果レビュー／35細目監査は既存ロジックを維持。
- Service Workerキャッシュ識別子、PWAテーマカラー、表示バージョンをv6.4.5へ更新。

## QAの範囲
- HTML構造・重複ID・CSS構文・JavaScript構文・JSON・ZIP整合性を検査。
- 実機Safari、GitHub Pages公開後のキャッシュ反映、Supabase実アカウント同期はこのビルド環境では未検証。
