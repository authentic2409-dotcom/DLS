普通免許 一発試験 学科マスター v4.2.1 アプリアイコン／PWA導入ガイド

同梱ファイル
- index.html                 アプリ本体（GitHub Pagesではこの名前で配置）
- manifest.webmanifest       ホーム画面追加・PWA設定
- sw.js                      オフライン時の教材シェル表示と更新管理
- license_device_progress.sql  初回だけ必要なSupabaseテーブル作成SQL（v3.2で作成済みなら不要）
- favicon.ico                PCブラウザ用タブアイコン
- favicon-16.png / favicon-32.png
- icon-192.png / icon-512.png Android・PWA用アイコン
- apple-touch-icon.png       iPhone/iPadホーム画面用アイコン

GitHubへのアップロード
1. GitHubで免許教材専用リポジトリを開く（CBAリポジトリは使わない）。
2. Codeタブ → Add file → Upload files。
3. ZIPを解凍し、上記ファイルをすべてドラッグ＆ドロップする。
4. index.htmlなど全ファイルをリポジトリ直下（root）に置く。別フォルダの中に入れない。
5. Commit changes。
6. Settings → Pages → Deploy from a branch → main → /(root) → Save。
7. 数分後、https://ユーザー名.github.io/リポジトリ名/ を開く。

PCブラウザのタブアイコン
- favicon.ico / favicon-16.png / favicon-32.pngを使います。
- 変更直後に古いアイコンが残る場合は、ハード再読み込みまたはタブを閉じて再度開いてください。faviconはブラウザに強くキャッシュされる場合があります。

iPhone / iPad
1. Safariで公開URLを開く。
2. 共有ボタン（四角から上向き矢印）を押す。
3. 「ホーム画面に追加」を選ぶ。
4. 必要に応じて「Web Appとして開く」を有効にし、「追加」。
5. ホーム画面にapple-touch-icon.pngのアイコンが表示されます。

Android（Chrome）
1. Chromeで公開URLを開く。
2. 右上の ⋮ メニューから「アプリをインストール」または「ホーム画面に追加」。
3. 画面の案内に従います。

PC（Chrome / Edge）
- 対応ブラウザではアドレスバーのインストールアイコン、またはブラウザメニューから「アプリとしてインストール」を選べます。

注意
- PWAのインストール・Service WorkerはHTTPS公開（GitHub Pages等）で利用します。file://でHTMLを直接開いた場合、ホーム画面インストールやService Workerは動作しません。
- アイコン・manifest・sw.jsはindex.htmlと同じリポジトリ直下に置いてください。
- 今回のService Workerは同一サイト内のHTMLとアイコンのみをキャッシュし、Supabase/CDNへの通信は横取りしません。ログイン／クラウド同期にはインターネット接続が必要です。
- 既にGitHub Pagesで公開中の場合、index.htmlを置き換え、追加ファイル一式を同じ場所にアップロードしてください。Pages設定と公開URLは通常そのままです。
