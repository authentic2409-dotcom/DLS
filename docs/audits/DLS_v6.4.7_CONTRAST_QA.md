# DLS v6.4.7 Contrast & Layout QA

## 発見した根本原因
`#overview` と `#admin` のパネル内に配置された `.kon-hero` が、後段の汎用 `.panel h3` / `.panel p` のスタイルに上書きされていた。

修正前のChromium computed styleとコントラスト:
- ルート案内見出し: `#304a3a` on `#244b3c` = 1.01:1
- ルート案内本文: `#58665c` on `#244b3c` = 1.62:1
- 費用目安カードにも同じ上書きが発生。

## 修正後のコントラスト
フォレストグリーン背景の先頭色 `#1d4031` を基準に計算:
- 見出し `#fffdf6`: 11.28:1
- 本文 `#f0f4ec`: 10.30:1
- 小見出し `#f0d9a8`: 8.30:1

静的DOM上の可視テキストをChromium computed styleで走査し、検出対象で4.5:1未満は0件。

## 画面・構造検査
- デスクトップ 1440px: 受験ルート、費用目安、ホーム、要点マスターをレンダリング。
- モバイル 390px: 受験ルート、費用目安、ホーム、要点マスターをレンダリング。
- モバイルの `body.scrollWidth` / `documentElement.scrollWidth`: 390px。横スクロールなし。
- モバイルのセクション折り畳みツールバーは通常フローへ変更し、ホームに重ならないように調整。
- disabledの「続きから再開」ボタンはopacityを1にし、薄いセージ面に濃い文字を表示。

## 静的検査
- HTML ID重複: 0件
- JavaScript inline blocks: 8件、`node --check` エラー0件
- CSS style blocks: 12件、tinycss2 parse error 0件
- ローカル参照ファイル: 9参照、欠落0件
- HTML closing body/html: 各1件
- ZIP整合性: 展開テスト合格

## 未検証
- 実iPad/iPhone Safariでの描画とタッチ操作
- GameSir実機操作
- Supabase実アカウントでの同期
