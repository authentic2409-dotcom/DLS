普通免許 AT一発試験マスター v5.0.1 / 埼玉・鴻巣専用
GitHub Pages 更新パッケージ

■ GitHubへの反映
1. このZIPを展開します。
2. GitHubの authentic2409-dotcom/DLS リポジトリを開きます。
3. 展開したフォルダの中身を、リポジトリ直下（main / root）へアップロードします。
4. 次の9ファイルをすべて追加・置換して Commit changes します。
   - index.html
   - sw.js
   - manifest.webmanifest
   - favicon.ico
   - favicon-16.png
   - favicon-32.png
   - apple-touch-icon.png
   - icon-192.png
   - icon-512.png
5. GitHub Pagesの公開先は main / (root) のままにします。
6. https://authentic2409-dotcom.github.io/DLS/ を開き、再読み込みします。
   古い表示が残る場合は、タブを閉じて再度開いてください。

重要：ZIPファイル自体をGitHubへアップロードするのではなく、展開した9ファイルをリポジトリ直下へアップロードしてください。

■ v5.0.1で行った修正
- HTMLが参照するfavicon-32.png、apple-touch-icon.png、icon-192.png、icon-512.pngを同梱。
- 元画像のWebPを、HTML・manifest・Service Workerの参照と一致するPNGに変換。
- manifest.webmanifestのアイコン形式をPNGに統一。
- Service Workerのキャッシュ名をv5.0.1に更新し、旧v5.0.0キャッシュを切り替え。
- 画面上のアプリバージョン表記をv5.0.1に統一。
- アプリの学習機能、問題データ、保存形式、Supabase接続設定は変更していません。

■ 既存データ・同期設定
- localStorageキー license_at_study_v3 は維持。
- Supabase URL、Publishable key、license_device_progressテーブル設定は維持。
- SQL再実行は不要です。
- CBA MasterGuide側のデータには触れません。

■ 公開後の確認
- トップ画面のアプリアイコンが表示されること。
- ブラウザのService Worker登録エラーが出ないこと。
- 既存アカウントでログインでき、学習履歴が表示されること。
- 別端末でも同じアカウントで同期できること。

※ローカルでファイル参照、manifest JSON、JavaScript構文、ZIP整合性を検査しています。GitHub Pages実環境、Supabaseの実ログイン・双方向同期、iOSホーム画面への実機インストールはこのパッケージ作成時点では実地検証していません。
