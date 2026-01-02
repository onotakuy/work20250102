# 座席予約システム - 映画館

Next.js AppRouterを使用した映画館の座席予約システムです。

## 技術スタック

- **フレームワーク**: Next.js 16 (AppRouter)
- **データベース**: Supabase (PostgreSQL)
- **認証**: Better Auth (後で実装)
- **ストレージ**: Cloudflare R2 (後で実装)
- **決済**: Polar (後で実装)
- **スタイリング**: Tailwind CSS

## 機能

### ユーザー機能
- 上映スケジュールの閲覧（1週間先まで）
- 座席選択と予約（最大5席まで）
- 予約保持（30分間）
- 決済処理（Polar統合予定）

### 管理者機能
- 映画管理（追加・編集・削除）
- スクリーン管理（座席レイアウト設定）
- 上映スケジュール管理
- 予約管理（確認・キャンセル）
- レポート（売上・予約統計）

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env.local`ファイルを作成し、以下の環境変数を設定してください：

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Cloudflare R2 (後で実装)
R2_ACCOUNT_ID=your_r2_account_id
R2_ACCESS_KEY_ID=your_r2_access_key_id
R2_SECRET_ACCESS_KEY=your_r2_secret_access_key
R2_BUCKET_NAME=your_r2_bucket_name
R2_PUBLIC_URL=your_r2_public_url

# Polar (後で実装)
POLAR_API_KEY=your_polar_api_key
POLAR_WEBHOOK_SECRET=your_polar_webhook_secret
```

### 3. Supabaseデータベースのセットアップ

1. Supabaseプロジェクトを作成
2. SQL Editorで`supabase/migrations/001_initial_schema.sql`を実行
3. 必要に応じてRLS（Row Level Security）ポリシーを設定

### 4. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開いてください。

## データベーススキーマ

### テーブル

- **movies**: 映画情報
- **screens**: スクリーン情報（座席レイアウト含む）
- **showings**: 上映スケジュール
- **reservations**: 予約情報
- **reservation_seats**: 予約座席詳細

### 関数

- `cancel_expired_reservations()`: 期限切れ予約の自動キャンセル
- `calculate_available_seats(showing_uuid)`: 利用可能座席数の計算

## 定期実行タスク

期限切れ予約の自動キャンセルを実行するには、以下のAPIエンドポイントを定期実行してください：

```bash
POST /api/reservations/cleanup
```

CronジョブやVercel Cronなどで5分ごとに実行することを推奨します。

## プロジェクト構造

```
app/
  ├── admin/              # 管理者ページ
  │   ├── movies/         # 映画管理
  │   ├── screens/        # スクリーン管理
  │   ├── showings/       # 上映スケジュール管理
  │   ├── reservations/  # 予約管理
  │   └── reports/        # レポート
  ├── reserve/            # 座席予約ページ
  ├── payment/            # 決済ページ
  └── reservation/        # 予約完了ページ
components/
  ├── admin/              # 管理者用コンポーネント
  ├── SeatSelection.tsx   # 座席選択コンポーネント
  └── PaymentForm.tsx     # 決済フォーム
lib/
  └── supabase/           # Supabaseクライアント
supabase/
  └── migrations/         # データベースマイグレーション
types/
  └── database.ts         # 型定義
```

## 今後の実装予定

- [ ] Better Authによる認証機能
- [ ] Cloudflare R2による画像アップロード機能
- [ ] Polarによる決済統合
- [ ] 予約保持期限切れの自動キャンセル（Cron設定）
- [ ] キャンセル機能（1日前まで可能、30%返金）

## ライセンス

MIT
