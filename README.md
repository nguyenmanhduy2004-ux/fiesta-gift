# プレゼント支援アプリ / Fiesta 体験版

チームのモックアップ v0.1 と要件定義書 v0.4 を参考にした別の UI 試作です。チームの正式実装ではありません。元の Fiesta テンプレートに関するライセンスは LICENSE-Fiesta.txt を参照してください。チーム由来のコードはそのライセンスの対象外です。

[デモを開く](https://nguyenmanhduy2004-ux.github.io/fiesta-gift/)

## 起動方法
index.html を開きます。Google Maps の動作確認には、VS Code の Live Server などでこのフォルダを localhost から配信してください。ビルドは不要です。公開デモのログイン・登録画面は固定のデモ用パスワードを使います。

- ホームで公開中の共有記念日を選び、欲しいものを予約すると予約一覧に表示されます。予約はアプリ内の目印です。購入や実店舗の予約は行いません。
- 記念日登録では個人・共同の記念日を登録し、商品やヒントを追加できます。公開切り替え、ログイン、共有、招待、アカウントは体験用です。別の利用者や端末とは同期されません。
- もらった物では、過去の受取記録を絞り込めます。設定で表示名を変更できます。
- ギフトを選ぶ → マイプランのメモと、共有された欲しいものの予約は別々に保存されます。
- データはブラウザ内のみです。別の URL、単体ファイル、元の Fiesta との間で自動移行されません。サンプルの名前や日付を使用しています。実際のパスワードや個人情報は入力しないでください。

## Google Maps
- キーなしの場合は「お店を探す」で郵便番号・駅名・キーワードを入力し、Google マップに移動して検索します。
- Google Cloud で使用を許可されたプロジェクトに課金設定を行い、Maps JavaScript API、Places API (New)、Geocoding API、Routes API を有効にします。API の利用には料金が発生する場合があります。ブラウザ用キーに HTTP リファラー制限（例 http://localhost:5500/* または http://127.0.0.1:5500/*）と API 制限を設定します。自分のサーバーに合わせてください。
- 設定 → 地図の設定でキーを入力します。sessionStorage のみに保存し、共有ファイルには含めません。API キーをコードや Git に書き込まないでください。地図の動作確認には DEMO_MAP_ID を使用しています。
- 初期の出発地点は大阪駅です。エリア・現在地の変更後はその地点を出発地点にします。キーワード検索の結果から半径 1km 以内のお店を表示し、店舗名で詳細、徒歩ボタンで経路を表示します。
- https://developers.google.com/maps/documentation/javascript/load-maps-js-api
- https://developers.google.com/maps/documentation/javascript/place-search
- https://developers.google.com/maps/documentation/javascript/routes/get-a-route
