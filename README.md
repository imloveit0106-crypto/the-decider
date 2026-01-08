# The DECIDER - 意思決定外部化エンジン

> 「自分はハブ。解決せずに判断せよ。」

判断リソースを最適化する意思決定支援ツール。タスクを「自分でやる」「人に任せる」「無視する」の3択で瞬時に仕分けます。

![Version](https://img.shields.io/badge/version-2.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Next.js](https://img.shields.io/badge/Next.js-16.0-black)

## 🎯 コンセプト

現代人は1日に約35,000回の意思決定をしていると言われています。The DECIDERは、この認知負荷を軽減するために設計された意思決定支援ツールです。

### 核心的な問いかけ

1. **これは私が判断すべきことか？** → YES → 自分で持つ
2. **放置できないことか？** → YES → 委任する
3. **どちらでもない？** → 無視する

## ✨ 特徴

- **🧠 認知負荷の最小化**: 複雑な判断を3択に単純化
- **⚡ 摩擦のない入力**: Enterキー一発でタスク追加
- **🎨 美しいUI**: v0で作成された洗練されたデザイン
- **📱 モバイル対応**: スワイプで直感的に仕分け
- **🌙 ダークモード**: 目に優しい配色
- **💾 ローカル保存**: データは全てブラウザに保存

## 🏗️ アーキテクチャ

### Clarus v2.0 "Soul Injection"

v2.0では、AIの「魂」を注入し、ドメイン駆動設計(DDD)に基づいた堅牢なアーキテクチャを実現しました。

```
src/
├── features/
│   ├── judgment/          # タスク判断・仕分けロジック
│   │   ├── hub-panel.tsx          # メイン入力パネル
│   │   ├── judgment-stack.tsx     # 判断待ちスタック
│   │   ├── triage-wizard.tsx      # 仕分けウィザード
│   │   ├── task-card.tsx          # タスクカード
│   │   └── ...
│   ├── soul/              # AI人格・憲法
│   │   └── config.ts              # 憲法・対話ロジック
│   └── ui/                # 汎用UIコンポーネント
│       ├── button.tsx
│       ├── card.tsx
│       └── ...
├── store/                 # 状態管理
│   └── taskStore.ts              # Zustandストア
├── hooks/                 # カスタムフック
└── lib/                   # ユーティリティ
```

## 🚀 セットアップ

### 必要要件

- Node.js 18.17以上
- npm または pnpm

### インストール

```bash
# リポジトリをクローン
git clone https://github.com/imloveit0106-crypto/the-decider.git
cd the-decider

# 依存関係をインストール
npm install

# 開発サーバーを起動
npm run dev
```

http://localhost:3000 でアプリケーションが起動します。

### ビルド

```bash
# プロダクションビルド
npm run build

# ビルドを実行
npm start
```

## 📖 使い方

### 基本操作

1. **タスクを入力**: メイン画面のテキストエリアにタスクを入力
2. **Enter で送信**: Enterキーで仕分けウィザードが起動
3. **2つの質問に答える**:
   - Q1: これは私が判断すべきことか？
   - Q2: 放置できないことか？
4. **自動的に仕分け**: 回答に応じて適切なカテゴリに振り分け

### カテゴリ

| カテゴリ | 説明 | アイコン |
|---------|------|---------|
| **Inbox** | 判断待ちのタスク | 📥 |
| **Self Handle** | 自分で対処するタスク | 👤 |
| **Delegate** | 他人に委任するタスク | 📤 |
| **Trash** | 無視するタスク | 🗑️ |

### キーボードショートカット

- `⌘K` / `Ctrl+K`: コマンドパレットを開く
- `Enter`: タスクを送信
- `Shift+Enter`: 改行

### モバイル操作

- **左スワイプ**: Self Handle に移動
- **右スワイプ**: Delegate に移動
- **下スワイプ**: Trash に移動

## 🧬 The Soul (魂の設定)

v2.0では、AIの行動原則「憲法」を定義しています。

### 3つの原則

1. **ユーザーの認知負荷低減を最優先とする**
   - 複雑な情報を分かりやすく整理
   - 選択肢は3つ以内に絞る

2. **否定する前に共感する**
   - 「それは無理です」ではなく「その気持ち分かります」

3. **「正論」よりも「納得感」を優先する**
   - 理屈で正しくても、腹落ちしなければ意味がない

### ユーザーモデル

- **ストレス反応**: 事務的・淡々と処理
- **コミュニケーション**: 結論ファースト
- **意思決定**: 選択肢が多いと動けない（最大3つまで）

## 🛠️ 技術スタック

### フロントエンド

- **Next.js 16.0** - React フレームワーク
- **React 19.2** - UIライブラリ
- **TypeScript** - 型安全性
- **Tailwind CSS 4.1** - スタイリング
- **Framer Motion** - アニメーション

### 状態管理

- **Zustand 5.0** - 軽量な状態管理
  - LocalStorage永続化
  - データマイグレーション対応

### UI コンポーネント

- **Radix UI** - アクセシブルなプリミティブ
- **Lucide React** - アイコン
- **canvas-confetti** - 祝福エフェクト

### DnD (ドラッグ&ドロップ)

- **@dnd-kit/core** - モダンなドラッグ&ドロップ

## 🔧 開発

### スクリプト

```bash
# 開発サーバー
npm run dev

# ビルド
npm run build

# 本番環境で実行
npm start

# Lint
npm run lint
```

### プロジェクト構造

詳細なアーキテクチャ情報は [TECHNICAL_SPEC.md](./TECHNICAL_SPEC.md) を参照してください。

## 📊 データモデル

### Task

```typescript
interface Task {
  id: string                    // UUID v4
  content: string               // タスク内容
  category: TaskCategory        // カテゴリ
  priority?: Priority           // 優先度 (A:MEO, B:Safety, C:FC, D:Other)
  deadline?: string             // 期限
  definitionOfDone?: string     // 完了の定義
  memo?: string                 // メモ
  createdAt: Date               // 作成日時
  completedAt?: Date            // 完了日時
}

type TaskCategory = 'inbox' | 'self_handle' | 'delegate' | 'trash'
```

## 🎨 デザイン原則

- **ミニマリズム**: 必要最小限の要素のみを表示
- **視覚的階層**: 重要度に応じた視覚的な重み付け
- **一貫性**: 全体を通して統一されたデザイン言語
- **レスポンシブ**: デスクトップ・タブレット・モバイルに対応

## 📝 ライセンス

MIT License

## 🤝 コントリビューション

プルリクエストを歓迎します！

1. このリポジトリをフォーク
2. フィーチャーブランチを作成 (`git checkout -b feature/amazing-feature`)
3. 変更をコミット (`git commit -m 'feat: Add amazing feature'`)
4. ブランチをプッシュ (`git push origin feature/amazing-feature`)
5. プルリクエストを作成

## 📮 お問い合わせ

Issue を作成するか、Twitter で [@your_handle](https://twitter.com/your_handle) までご連絡ください。

---

Made with ❤️ by [imloveit0106-crypto](https://github.com/imloveit0106-crypto)
