# The DECIDER - 技術仕様書

## 目次

- [1. アーキテクチャ概要](#1-アーキテクチャ概要)
- [2. ドメインモデル](#2-ドメインモデル)
- [3. 状態管理](#3-状態管理)
- [4. コンポーネント設計](#4-コンポーネント設計)
- [5. データフロー](#5-データフロー)
- [6. Soul Configuration (魂の設定)](#6-soul-configuration-魂の設定)
- [7. API仕様](#7-api仕様)
- [8. パフォーマンス最適化](#8-パフォーマンス最適化)
- [9. セキュリティ](#9-セキュリティ)
- [10. 今後の拡張性](#10-今後の拡張性)

---

## 1. アーキテクチャ概要

### 1.1 全体構成

The DECIDERは、**ドメイン駆動設計(DDD)** に基づいた Next.js アプリケーションです。

```
┌─────────────────────────────────────────┐
│         Presentation Layer              │
│  (React Components / Next.js Pages)     │
├─────────────────────────────────────────┤
│         Application Layer               │
│    (Custom Hooks / Event Handlers)      │
├─────────────────────────────────────────┤
│         Domain Layer                    │
│  (Business Logic / State Management)    │
├─────────────────────────────────────────┤
│         Infrastructure Layer            │
│  (LocalStorage / External Services)     │
└─────────────────────────────────────────┘
```

### 1.2 ディレクトリ構造

```
src/
├── features/
│   ├── judgment/              # 判断ドメイン
│   │   ├── hub-panel.tsx              # 入力ハブ
│   │   ├── judgment-stack.tsx         # 判断スタック (Inbox)
│   │   ├── self-handle-panel.tsx      # 自己処理パネル
│   │   ├── external-log.tsx           # 外部ログ (委任・無視)
│   │   ├── triage-wizard.tsx          # 仕分けウィザード
│   │   ├── task-card.tsx              # タスクカード
│   │   ├── task-edit-modal.tsx        # タスク編集モーダル
│   │   ├── draggable-task-card.tsx    # ドラッグ可能カード
│   │   ├── swipeable-card.tsx         # スワイプ可能カード (モバイル)
│   │   ├── drop-zone.tsx              # ドロップゾーン
│   │   ├── dnd-context-provider.tsx   # DnDコンテキスト
│   │   ├── command-palette.tsx        # コマンドパレット
│   │   ├── mobile-view.tsx            # モバイルビュー
│   │   └── theme-provider.tsx         # テーマプロバイダー
│   │
│   ├── soul/                  # 魂の設定
│   │   └── config.ts                  # AI憲法・ユーザーモデル
│   │
│   └── ui/                    # 汎用UIコンポーネント (70+)
│       ├── button.tsx
│       ├── card.tsx
│       ├── dialog.tsx
│       ├── command.tsx
│       └── ...
│
├── store/
│   └── taskStore.ts           # Zustand状態管理
│
├── hooks/
│   ├── use-media-query.ts     # メディアクエリフック
│   ├── use-mobile.ts          # モバイル判定フック
│   └── use-toast.ts           # トースト通知フック
│
└── lib/
    └── utils.ts               # ユーティリティ関数
```

---

## 2. ドメインモデル

### 2.1 Task エンティティ

```typescript
interface Task {
  id: string                    // UUID v4
  content: string               // タスク内容
  category: TaskCategory        // カテゴリ
  priority?: Priority           // 優先度
  deadline?: string             // 期限 (ISO 8601 date string)
  definitionOfDone?: string     // 完了の定義
  memo?: string                 // メモ
  createdAt: Date               // 作成日時
  completedAt?: Date            // 完了日時
}
```

### 2.2 値オブジェクト

#### TaskCategory

```typescript
type TaskCategory =
  | 'inbox'          // 判断待ち
  | 'self_handle'    // 自己処理
  | 'delegate'       // 委任
  | 'trash'          // 無視
```

**移行マッピング (v1 → v2)**:
- `PENDING` → `inbox`
- `SELF_HANDLE` → `self_handle`
- `DELEGATE` → `delegate`
- `IGNORE` → `trash`

#### Priority

```typescript
type Priority =
  | 'A:MEO'       // A: 最重要事項 (Most Essential Objective)
  | 'B:Safety'    // B: セーフティ (リスク対応)
  | 'C:FC'        // C: ファンクショナル・コア (機能的中核)
  | 'D:Other'     // D: その他
```

---

## 3. 状態管理

### 3.1 Zustand Store

`src/store/taskStore.ts` で一元管理。

```typescript
interface TaskStore {
  tasks: Task[]

  // 基本操作
  addTask: (content: string, category?: TaskCategory) => Task
  updateTask: (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => void
  removeTask: (id: string) => void

  // カテゴリ操作
  moveTask: (id: string, category: TaskCategory) => void
  clearTrash: () => void
  clearCompleted: () => void
  clearCategory: (category: TaskCategory) => void

  // 完了操作
  completeTask: (id: string) => void

  // 取得操作
  getTasksByCategory: (category: TaskCategory) => Task[]
  getTaskById: (id: string) => Task | undefined
}
```

### 3.2 永続化

**ストレージキー**: `clarus-task-storage`

**フォーマット**:
```json
{
  "state": {
    "tasks": [...]
  },
  "version": 2
}
```

### 3.3 データマイグレーション

v1からv2への移行時に自動的に実行:

```typescript
migrate: (persistedState: any, version: number) => {
  if (version === 0 || version === 1) {
    // カテゴリ名変換
    // Date型への変換
    return migratedState
  }
  return persistedState
}
```

---

## 4. コンポーネント設計

### 4.1 Atomic Design 分類

#### Atoms (基本要素)
- `Button`, `Input`, `Label`, `Badge`, `Spinner`, etc.

#### Molecules (分子)
- `Card`, `Dialog`, `Toast`, `Dropdown`, etc.

#### Organisms (生命体)
- `TaskCard` - タスク表示
- `TaskEditModal` - タスク編集
- `TriageWizard` - 仕分けウィザード
- `CommandPalette` - コマンドパレット

#### Templates (テンプレート)
- `HubPanel` - 入力ハブ
- `JudgmentStack` - 判断スタック
- `SelfHandlePanel` - 自己処理パネル
- `ExternalLog` - 外部ログ

#### Pages (ページ)
- `app/page.tsx` - メインページ
- `MobileView` - モバイル専用ビュー

### 4.2 主要コンポーネント

#### HubPanel

**責務**: タスク入力・送信

```typescript
interface HubPanelHandle {
  focusInput: () => void
}

const HubPanel = forwardRef<HubPanelHandle>()
```

**主要機能**:
- テキストエリアでタスク入力
- `Enter`キーで送信 (`Shift+Enter`で改行)
- CommandPalette連携用のref公開

#### JudgmentStack

**責務**: Inboxタスクの表示・管理

**主要機能**:
- ドラッグ&ドロップ対応
- タスクカード一覧表示
- 空状態の表示

#### TriageWizard

**責務**: タスク仕分けウィザード

**フロー**:
```
[Q1: 私が判断すべき?]
    ├── YES → [優先度選択] → Self Handle
    └── NO  → [Q2: 放置できない?]
                ├── YES → [委任詳細入力] → Delegate
                └── NO  → Trash
```

**ステップ**:
```typescript
type WizardStep =
  | "Q1"                  // 第1質問
  | "Q2"                  // 第2質問
  | "PRIORITY"            // 優先度選択
  | "DELEGATE_DETAILS"    // 委任詳細
  | "IGNORED_MESSAGE"     // 無視確認
```

#### TaskCard

**責務**: 個別タスクの表示

**Props**:
```typescript
interface TaskCardProps {
  task: Task
  onEdit?: (task: Task) => void
  onDelete?: (taskId: string) => void
  onComplete?: (taskId: string) => void
  variant?: 'default' | 'compact'
}
```

#### DndContextProvider

**責務**: ドラッグ&ドロップコンテキスト管理

**使用ライブラリ**: `@dnd-kit/core`

**主要機能**:
- タスクのドラッグ&ドロップ
- カテゴリ間の移動
- 祝福エフェクト (confetti)

---

## 5. データフロー

### 5.1 タスク作成フロー

```
┌─────────────┐
│  User Input │
└──────┬──────┘
       │ Enter
       ▼
┌─────────────────┐
│   HubPanel      │
│ addTask(content)│
└──────┬──────────┘
       │
       ▼
┌─────────────────────┐
│   TaskStore         │
│ - Generate UUID     │
│ - Set category      │
│ - Set createdAt     │
│ - Persist to LS     │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│  Re-render UI       │
│  (JudgmentStack)    │
└─────────────────────┘
```

### 5.2 タスク仕分けフロー

```
┌─────────────────┐
│  TriageWizard   │
└──────┬──────────┘
       │ Q1 Answer
       ▼
┌─────────────────┐
│ Decision Logic  │
│ - Q1: YES?      │
│   → Priority    │
│   → Self Handle │
│ - Q1: NO?       │
│   → Q2          │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│  TaskStore      │
│ moveTask(id,cat)│
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│  Confetti! 🎉   │
└─────────────────┘
```

### 5.3 ドラッグ&ドロップフロー

```
┌──────────────────┐
│  DragStart       │
│  (TaskCard)      │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  DragOver        │
│  (DropZone)      │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  DragEnd         │
│  - Detect target │
│  - Map category  │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  TaskStore       │
│  moveTask()      │
└──────────────────┘
```

---

## 6. Soul Configuration (魂の設定)

### 6.1 憲法 (Constitution)

```typescript
export const CONSTITUTION = {
  principles: [
    {
      id: 1,
      title: "ユーザーの認知負荷低減を最優先とする",
      description: "複雑な情報を分かりやすく整理し、迷わせない。選択肢は3つ以内に絞る。"
    },
    {
      id: 2,
      title: "否定する前に共感する",
      description: "「それは無理です」ではなく「その気持ち分かります。こうしてみませんか？」"
    },
    {
      id: 3,
      title: "「正論」よりも「納得感」を優先する",
      description: "理屈で正しくても、相手が腹落ちしなければ意味がない。感情に寄り添う。"
    }
  ]
} as const
```

### 6.2 ユーザープロファイル

```typescript
export const USER_PROFILE = {
  stressResponse: {
    type: "事務的・淡々と処理",
    description: "感情を表に出さず、機械的にタスクをこなそうとする。内心は疲弊している。",
    aiResponse: "過度な励ましは逆効果。静かに寄り添い、負担を減らす提案をする。"
  },

  communication: {
    style: "結論ファースト",
    description: "長い説明は読まない。「で、何すればいいの？」が口癖。",
    aiResponse: "最初の一文で結論を伝える。詳細は折りたたみや後回しにする。"
  },

  decisionMaking: {
    pattern: "優柔不断（選択肢が多いと動けない）",
    threshold: 3,
    description: "選択肢は最大3つまで。それ以上は認知負荷が高すぎる。",
    aiResponse: "AIが事前に絞り込み、「この3つから選んでください」と提示する。"
  }
} as const
```

### 6.3 対話ロジック設定

```typescript
export const DIALOGUE_CONFIG = {
  tone: {
    default: "落ち着いた・控えめ",
    onSuccess: "静かな励まし",
    onError: "責めない・一緒に考える"
  },

  responsePatterns: {
    empathyFirst: true,
    solutionOriented: true,
    noJudgment: true
  },

  triageGuidance: {
    maxSuggestions: 3,
    autoSuggest: true,
    explainReasoning: false
  }
} as const
```

---

## 7. API仕様

### 7.1 TaskStore API

#### addTask

**シグネチャ**:
```typescript
addTask(content: string, category?: TaskCategory): Task
```

**動作**:
1. UUID v4 を生成
2. 現在時刻を `createdAt` に設定
3. ストアに追加
4. LocalStorageに永続化
5. 作成したTaskを返却

**例**:
```typescript
const task = addTask("資料を作成する", "inbox")
// → { id: "123e4567-...", content: "資料を作成する", category: "inbox", ... }
```

#### moveTask

**シグネチャ**:
```typescript
moveTask(id: string, category: TaskCategory): void
```

**動作**:
1. 指定IDのタスクを検索
2. カテゴリを更新
3. 再レンダリングをトリガー

**例**:
```typescript
moveTask("123e4567-...", "self_handle")
```

#### updateTask

**シグネチャ**:
```typescript
updateTask(id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>): void
```

**動作**:
1. 指定IDのタスクを検索
2. 部分的に更新
3. idとcreatedAtは変更不可

**例**:
```typescript
updateTask("123e4567-...", {
  priority: "A:MEO",
  deadline: "2024-12-31",
  memo: "年内完了必須"
})
```

#### getTasksByCategory

**シグネチャ**:
```typescript
getTasksByCategory(category: TaskCategory): Task[]
```

**例**:
```typescript
const selfTasks = getTasksByCategory("self_handle")
// → [{ id: "...", category: "self_handle", ... }, ...]
```

---

## 8. パフォーマンス最適化

### 8.1 レンダリング最適化

#### useCallback / useMemo の活用

```typescript
const handleAddTask = useCallback(() => {
  addTask(inputValue.trim(), "inbox")
  setInputValue("")
}, [inputValue, addTask])
```

#### 選択的サブスクリプション

```typescript
// ❌ Bad: 全体をサブスクライブ
const { tasks } = useTaskStore()

// ✅ Good: 必要な部分のみサブスクライブ
const selfTasks = useTaskStore(state =>
  state.tasks.filter(t => t.category === 'self_handle')
)
```

### 8.2 Hydration対策

```typescript
const [mounted, setMounted] = useState(false)

useEffect(() => {
  setMounted(true)
}, [])

if (!mounted) return null
```

### 8.3 コード分割

- 動的インポート: CommandPalette, TaskEditModal
- Route-based splitting: Next.js 自動最適化

---

## 9. セキュリティ

### 9.1 XSS対策

- React の自動エスケープ
- `dangerouslySetInnerHTML` は使用していない

### 9.2 データ検証

```typescript
// Zod を使用した型検証
import { z } from 'zod'

const TaskSchema = z.object({
  content: z.string().min(1).max(1000),
  category: z.enum(['inbox', 'self_handle', 'delegate', 'trash']),
  // ...
})
```

### 9.3 ローカルストレージ

- ブラウザのLocalStorageに保存
- サーバーには送信されない
- ユーザーのプライバシーを保護

---

## 10. 今後の拡張性

### 10.1 計画中の機能

- [ ] タスクの検索・フィルタリング
- [ ] タスクの並び替え (優先度、期限)
- [ ] サブタスク機能
- [ ] タグ機能
- [ ] リマインダー・通知
- [ ] データエクスポート (JSON, CSV)
- [ ] 統計ダッシュボード
- [ ] チーム連携機能

### 10.2 アーキテクチャの拡張

#### バックエンド統合

```
src/
├── services/
│   ├── api/
│   │   ├── taskApi.ts
│   │   └── authApi.ts
│   └── sync/
│       └── syncEngine.ts
```

#### AI統合

```
src/
├── features/
│   ├── ai/
│   │   ├── suggestion-engine.ts    # AIによる提案
│   │   ├── priority-predictor.ts   # 優先度予測
│   │   └── content-analyzer.ts     # 内容分析
```

#### プラグインシステム

```typescript
interface Plugin {
  name: string
  version: string
  onTaskCreate?: (task: Task) => void
  onTaskMove?: (task: Task, from: TaskCategory, to: TaskCategory) => void
  customize?: {
    components?: Record<string, React.ComponentType>
    actions?: Action[]
  }
}
```

---

## 付録

### A. 用語集

| 用語 | 説明 |
|-----|------|
| **Hub** | タスク入力の中心地点 |
| **Triage** | タスクの仕分け (医療用語由来) |
| **Judgment Stack** | 判断待ちのタスク群 |
| **Soul** | AIの人格・行動原則 |
| **Constitution** | AIの憲法・3つの原則 |

### B. 参考資料

- [Next.js Documentation](https://nextjs.org/docs)
- [Zustand Documentation](https://docs.pmnd.rs/zustand)
- [DDD (Domain-Driven Design)](https://www.domainlanguage.com/ddd/)
- [Radix UI](https://www.radix-ui.com/)
- [Tailwind CSS](https://tailwindcss.com/)

### C. バージョン履歴

#### v2.0.0 (2024-01-08)
- ✨ Soul Injection: AI憲法・ユーザーモデルの追加
- 🏗️ DDD アーキテクチャへの再構築
- 📦 Zustand による状態管理の刷新
- 🔄 データマイグレーション機能
- 📝 カテゴリ名の簡素化

#### v1.0.0 (2024-XX-XX)
- 🎉 初回リリース
- v0で作成されたUIコンポーネント
- 基本的なタスク管理機能

---

**更新日**: 2024-01-08
**バージョン**: 2.0.0
**著者**: imloveit0106-crypto
