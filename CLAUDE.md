# ror-debugger

## 概要
ror-debuggerはWebAuthn APIを利用してパスキーの登録と認証をできる検証サイト。
この検証サイトではRelated Origin Requestsを用いてドメインまたぎのパスキーの登録と認証ができる。

プロダクトはこの１リポジトリで管理するが以下のドメインで配信される。
- ror1.kinmemodoki.net
- ror2.kinmemodoki.net
同一コードではあるが、host名を用いてサイト上の色などを変化させてドメインの違いがわかるようなデザインとする。

この検証サイトは以下の機能を持つ。
- 現在のドメインのrpidとしたパスキー登録。user.nameとdisplayNameは登録したときのrpidがわかるようなものとする。また、登録リクエストからAAGUIDを用いて、認証器名も含める。
- 現在のドメインではないもう１つのドメインをrpidとしたパスキー登録。user.nameとdisplayNameは登録したときのrpidがわかるようなものとする。また、登録リクエストからAAGUIDを用いて、認証器名も含める。
- AAGUIDから導出する認証器名は https://github.com/passkeydeveloper/passkey-authenticator-aaguids を利用する。ここに含まれないAAGUIDはUAからOSのみを認証器名とする。
- 登録をしたパスキーはkinmemodoki.netドメインのCookieを用いて保存をする。サイト上では、AAGUIDから判定できる認証器名、登録したパスキーの登録日、displayNameを表示するリストが表示される。
- 現在のドメインのrpidとしたパスキーでの認証。この認証はnavigator.credentials.getを叩いて成功orエラーをページ常に表示するまででよい。サーバの検証は不要。
- 現在のドメインではないもう１つのドメインをrpidとしたパスキーでの認証。この認証はnavigator.credentials.getを叩いて成功orエラーをページ常に表示するまででよい。サーバの検証は不要。
- ror用の/.well-known/webauthnの配信。このファイルはContent-Type:application/jsonで配信すること。
- サイト上にもう一つのドメインへの遷移リンクを用意する。

## システム設計
このプロダクトはTypeScriptを用いる。フレームワークにはNext.jsを利用する。
ホスティングにはVercelを利用する。

### 技術スタック
- **Next.js 15** - App Router使用
- **TypeScript** - 型安全な実装
- **Tailwind CSS** - UIスタイリング
- **Native WebAuthn API** - ライブラリを使用せず直接navigator.credentialsを使用
- **js-cookie** - Cookie管理
- **base64-arraybuffer** - ArrayBuffer⇔Base64変換

### ROR設定
- ror1.kinmemodoki.net の `/.well-known/webauthn` には `["https://ror2.kinmemodoki.net"]` を含める
- ror2.kinmemodoki.net の `/.well-known/webauthn` には `["https://ror1.kinmemodoki.net"]` を含める
- 両ドメインが相互にRP IDとして使用可能
- 参考: https://web.dev/articles/webauthn-related-origin-requests

## UIデザイン
-「ror-debugger」、「ドメイン名」を表示
- 「Create Passkey（Currently Domain）」「Create Passkey（[別のドメイン名]）」でパスキーの登録を行う
- 「Get Passkey（Currently Domain）」「Get Passkey（[別のドメイン名]）」でパスキーの認証を行う
- 「Passkey list」で登録済みパスキー一覧を表示
- 「Logs」でWebAuthn APIを利用したときのデバッグログを出力

## プロジェクト構造

```
/Users/kinmemodoki/workspace/ror-debugger/
├── app/
│   ├── layout.tsx                    # ルートレイアウト
│   ├── page.tsx                      # メインページ（クライアントコンポーネント）
│   ├── globals.css                   # グローバルCSS（Tailwind）
│   ├── api/
│   │   └── passkeys/
│   │       └── route.ts              # Cookie操作用API（デバッグ用）
│   └── .well-known/
│       └── webauthn/
│           └── route.ts              # ROR設定エンドポイント
├── components/
│   ├── DomainInfo.tsx                # ドメイン情報表示コンポーネント
│   ├── PasskeyActions.tsx            # 登録・認証ボタン群
│   ├── PasskeyList.tsx               # 登録済みパスキー一覧
│   └── LogViewer.tsx                 # デバッグログ表示
├── lib/
│   ├── webauthn.ts                   # WebAuthn操作関数（create/get）
│   ├── storage.ts                    # Cookie管理関数
│   ├── aaguid.ts                     # AAGUID→認証器名マッピング
│   └── utils.ts                      # ユーティリティ関数
├── types/
│   └── index.ts                      # TypeScript型定義
├── public/                           # 静的ファイル（現在空）
├── tailwind.config.ts                # Tailwind設定
├── next.config.ts                    # Next.js設定
├── tsconfig.json                     # TypeScript設定
├── vercel.json                       # Vercel設定（Content-Type指定）
├── package.json                      # 依存関係
└── CLAUDE.md                         # このファイル
```

## 実装の詳細

### 1. WebAuthn登録（navigator.credentials.create）
- **現在のドメイン**: `rpId` に現在のドメイン（実際のhostname）を指定
- **別のドメイン（ROR）**: `rpId` に別のドメインを指定
- **AAGUID抽出**: `response.getAuthenticatorData()` から16バイトのAAGUIDを抽出
- **認証器名取得**: AAGUIDをGitHubの `aaguid.json` と照合（初回アクセス時にfetch）
- **フォールバック**: AAGUIDが見つからない場合はUser AgentからOS名を取得
- **Cookie保存**: 認証器名、AAGUID、登録日、displayNameをCookieに保存

### 2. WebAuthn認証（navigator.credentials.get）
- `rpId` を指定してパスキー取得
- 成功/エラーをログに表示（サーバ検証なし）

### 3. Cookie管理
- **Cookie名**: `passkeys`
- **ドメイン**: `.kinmemodoki.net`（ror1, ror2で共有）
- **有効期限**: 365日
- **内容**: PasskeyData[]（JSON配列）

### 4. ROR設定（/.well-known/webauthn）
- `app/.well-known/webauthn/route.ts` でエンドポイント実装
- `headers().get('host')` でドメインを判定し、相手ドメインを返す
- `Content-Type: application/json` を必ず設定

### 5. ドメイン判定とテーマ
- `lib/utils.ts` の `getDomainConfig()` でドメイン判定
- Current Domainには実際のhostname（`window.location.hostname`）を使用
- ror1を含むドメイン: 青系カラーリング
- ror2を含むドメイン: 緑系カラーリング
- localhost: 青系カラーリング、Current Domainは "localhost"

## 開発・デプロイ手順

### 開発環境セットアップ
```bash
# 依存関係インストール
npm install

# 開発サーバー起動
npm run dev
```

### ビルド
```bash
npm run build
```

### Vercelデプロイ手順
1. GitHubリポジトリにコードをpush
2. Vercelでプロジェクトをインポート
3. カスタムドメイン設定:
   - ror1.kinmemodoki.net
   - ror2.kinmemodoki.net
4. 環境変数は不要（すべて静的設定）

## 実装時の注意点

### 1. HTTPS必須
WebAuthn APIはHTTPSでのみ動作します（localhostは例外）。
本格的なテストはVercelデプロイ後に実施してください。

### 2. ArrayBuffer型変換
TypeScriptの型チェックが厳密なため、以下のように変換が必要：
```typescript
challenge: challenge.buffer as ArrayBuffer
```

### 3. AAGUIDデータのロード
AAGUIDデータはGitHubから動的に取得：
- URL: `https://raw.githubusercontent.com/passkeydeveloper/passkey-authenticator-aaguids/main/aaguid.json`
- リポジトリにコミットしない（ライセンス不明、いつ消えるかわからない）
- 初回アクセス時に取得し、メモリにキャッシュ
- データが空オブジェクト`{}`の場合は警告を表示（データが廃止された場合）

### 4. Cookie設定の注意
- 本番環境: `domain: '.kinmemodoki.net'` で設定
- localhost: ドメイン指定なし（自動的に現在のホスト）

### 5. ブラウザサポート
- Chrome 133+
- Edge 133+
- Firefox 135+
- Safari 17.4+

## トラブルシューティング

### WebAuthnが動作しない
- HTTPSで動作しているか確認
- ブラウザのバージョンを確認
- DevToolsのコンソールでエラーを確認

### RORが動作しない
- `/.well-known/webauthn` が正しく配信されているか確認
- Content-Typeが `application/json` になっているか確認
- 両ドメインが相互に設定されているか確認

### Cookieが共有されない
- ドメイン設定が `.kinmemodoki.net` になっているか確認
- 両ドメインが同じ親ドメインを持っているか確認

