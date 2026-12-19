# DLS v6.4.8 / コントラスト・低刺激配色 QA

## 変更点
- 冒頭の「普通免許 AT一発試験・鴻巣専用アプリ v6.4.8」を、暗いフォレストグリーンのヒーロー上で明るいアイボリーに変更。文字を14〜15px相当へ調整し、ウェイト・行間・軽いテキストシャドウを追加。
- ページ背景を明るい青白いグラデーションから、ストーングレー／グレージュ系の低刺激な背景へ変更。
- 主要パネルはアイボリー、内側カードは落ち着いたグレージュ、入力面は少し明るいアイボリーとして階層を維持。
- ホーム、学科要点マスター、周回・成績、模試、RMS、技能、設定、同期ダイアログへ同じトーンを適用。
- 正誤・注意の意味色は維持しつつ、背景の明度と彩度を低減。

## コントラスト計算
WCAG相対輝度方式による代表色の計算値:
- ヒーローのアプリ名 #F2EFE5 on フォレスト #244B3C: 8.50:1
- 本文 #2C392F on ページ背景 #E5E2D9: 9.35:1
- 本文 #2C392F on パネル #EFEDE5: 10.34:1
- 補助文字 #59665B on カード #E9E7DD: 4.87:1

## 自動検査
- HTML title / ヘッダー表示 / フッターのバージョン: v6.4.8
- HTML ID重複: 0
- CSS style block parse error: 0
- Inline JavaScript syntax error: 0 (8ブロック)
- Web manifest JSON: valid
- Service Worker cache: license-study-shell-v6.4.8
- ZIP内相対パスとファイル数: パッケージ作成後に検査

## 未検証
- iPad Safari / iOS実機での色温度・True Tone・明るさ設定別の見え方
- 実際のGitHub Pages配信後のService Worker更新
- Supabase実アカウント同期

Chromiumのheadless描画はこの実行環境で正常終了しなかったため、実ブラウザの見た目を検査済みとはしていない。代表色のコントラスト計算とHTML/CSS/JavaScript/manifestの静的検査を実施。
