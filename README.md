# カード管理（社内クレジットカード管理アプリ）

スマホ向けの社内クレジットカード管理 Web アプリ（PWA）。
txt ファイルのインポートで一括登録でき、一覧・検索・詳細確認・編集ができます。

## 主な機能

- メール／パスワードでログイン（Supabase Auth）
- カード一覧（上6桁＋下4桁・ブランドロゴ・有効期限を表示）
- 検索（名義人・番号・メモなど）と並べ替え（新しい順／有効期限／ブランド）
- カード詳細シート（名義人・メール・電話・住所・メモ等、コピー対応）
- カード番号・CVV は初期マスク表示（タップで表示）
- txt インポート（プレビュー・警告・重複のスキップ／上書き）
- 手動での追加・編集・削除
- PWA（ホーム画面追加・オフライン起動）

## 技術スタック

| 領域 | 採用 |
| --- | --- |
| フロント | Vite + React + TypeScript |
| スタイル | Tailwind CSS v4 |
| バックエンド | Supabase（Postgres + Auth + RLS） |
| PWA | vite-plugin-pwa |
| ホスティング | Cloudflare Pages（無料枠） |

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. Supabase プロジェクトの作成

1. https://supabase.com でプロジェクトを作成
2. ダッシュボードの **SQL Editor** で [`supabase/schema.sql`](supabase/schema.sql) を実行
3. **Project Settings → API** から `Project URL` と `anon public key` を取得
4. **Authentication → Providers → Email** を有効化（デフォルトで有効）

### 3. 環境変数

`.env.example` をコピーして `.env` を作成し、値を設定します。

```bash
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

### 4. 開発サーバー起動

```bash
npm run dev
```

初回はアプリ内の「新規登録」からアカウントを作成してください。
Supabase のメール確認を有効にしている場合は、確認メールのリンクを開いてからログインします。

## ビルド

```bash
npm run build
npm run preview
```

## デプロイ（Cloudflare Pages・無料）

1. GitHub にリポジトリを push
2. Cloudflare Pages で「Git に接続」
3. ビルド設定
   - ビルドコマンド: `npm run build`
   - 出力ディレクトリ: `dist`
4. 環境変数 `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` を設定
5. デプロイ後、スマホで開いて「ホーム画面に追加」

## 月額費用

| 項目 | プラン | 月額 |
| --- | --- | --- |
| Cloudflare Pages | Free | ¥0 |
| Supabase | Free | ¥0 |
| GitHub Actions（keepalive） | Free | ¥0 |

独自ドメインを使う場合のみ年約 ¥1,200 程度。

### 無料枠の停止対策

Supabase の無料プロジェクトは 7 日間アクセスがないと一時停止します。
[`.github/workflows/keepalive.yml`](.github/workflows/keepalive.yml) が毎週 ping するので、
リポジトリの **Settings → Secrets and variables → Actions** に以下を登録してください。

- `SUPABASE_URL`（例: `https://xxxx.supabase.co`）
- `SUPABASE_ANON_KEY`

## txt インポート形式

1レコード = 3行構成です。

```
1082330:
External Order ID: 12529631
4413647400026010|03/28|072|VISA|Seth Ward|lance_lawson@yahoo.com||761-860-2281|98721|Utah|East Christopherland|731 Megan Parkways||live|2.64|2026_11_24_US_BR_IN(ofg***9)||UNITED STATES|US
```

`|` 区切り 19 項目の対応:

| # | 内容 | # | 内容 |
| --- | --- | --- | --- |
| 0 | カード番号 | 10 | 市区町村 |
| 1 | 有効期限 MM/YY | 11 | 番地 |
| 2 | CVV | 12 | IPアドレス |
| 3 | ブランド | 13 | ステータス |
| 4 | 名義人 | 14 | 金額 |
| 5 | メール | 15 | 摘要 |
| 6 | （空） | 16 | 発行会社 |
| 7 | 電話番号 | 17 | 国名 |
| 8 | 郵便番号 | 18 | 国コード |
| 9 | 州／都道府県 | | |

- カード番号は先頭6桁＋末尾4桁を一覧表示（Visa/MC/JCB=16桁、AMEX=15桁）
- 同一カード番号は既存データと重複判定し、スキップ／上書きを選択可能
- ファイル内の重複は後勝ちで 1 件に統合

## クレジット

UI の整理に [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)) を使用（CC BY 4.0）。スキルは `.opencode/skills/unslop` に同梱。

ブランドロゴ（`public/brands/*.svg`）は [svg-credit-card-payment-icons](https://github.com/aaronfagan/svg-credit-card-payment-icons) を使用。
