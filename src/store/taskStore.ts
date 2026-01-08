/**
 * Clarus v2.0 - Task Store
 * Zustandによるタスク状態管理
 */

import { create } from "zustand"
import { persist } from "zustand/middleware"
import { v4 as uuidv4 } from "uuid"

/**
 * タスクカテゴリー定義
 */
export type TaskCategory = "inbox" | "self_handle" | "delegate" | "trash"

/**
 * タスク優先度（既存の機能を維持）
 */
export type Priority = "A:MEO" | "B:Safety" | "C:FC" | "D:Other"

/**
 * タスク型定義
 */
export interface Task {
  id: string // uuid v4
  content: string
  category: TaskCategory
  priority?: Priority
  deadline?: string
  definitionOfDone?: string
  memo?: string
  createdAt: Date
  completedAt?: Date
}

/**
 * タスクストアのインターフェース
 */
interface TaskStore {
  tasks: Task[]

  // 基本操作
  addTask: (content: string, category?: TaskCategory) => Task
  updateTask: (id: string, updates: Partial<Omit<Task, "id" | "createdAt">>) => void
  removeTask: (id: string) => void

  // カテゴリー移動
  moveTask: (id: string, category: TaskCategory) => void

  // 特定カテゴリーのクリア
  clearTrash: () => void
  clearCompleted: () => void
  clearCategory: (category: TaskCategory) => void

  // 完了マーク
  completeTask: (id: string) => void

  // 取得系
  getTasksByCategory: (category: TaskCategory) => Task[]
  getTaskById: (id: string) => Task | undefined
}

/**
 * 旧カテゴリーから新カテゴリーへのマッピング
 * 既存データの互換性のため
 */
const mapLegacyCategory = (category: string): TaskCategory => {
  const mapping: Record<string, TaskCategory> = {
    PENDING: "inbox",
    SELF_HANDLE: "self_handle",
    DELEGATE: "delegate",
    IGNORE: "trash",
  }
  return (mapping[category] || category) as TaskCategory
}

/**
 * Zustandストアの作成
 */
export const useTaskStore = create<TaskStore>()(
  persist(
    (set, get) => ({
      tasks: [],

      /**
       * 新しいタスクを追加
       */
      addTask: (content: string, category: TaskCategory = "inbox") => {
        const newTask: Task = {
          id: uuidv4(),
          content,
          category,
          createdAt: new Date(),
        }

        set((state) => ({
          tasks: [...state.tasks, newTask],
        }))

        return newTask
      },

      /**
       * タスクを更新
       */
      updateTask: (id: string, updates: Partial<Omit<Task, "id" | "createdAt">>) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, ...updates } : task
          ),
        }))
      },

      /**
       * タスクを削除
       */
      removeTask: (id: string) => {
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        }))
      },

      /**
       * タスクのカテゴリーを変更
       */
      moveTask: (id: string, category: TaskCategory) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, category } : task
          ),
        }))
      },

      /**
       * ゴミ箱を空にする
       */
      clearTrash: () => {
        set((state) => ({
          tasks: state.tasks.filter((task) => task.category !== "trash"),
        }))
      },

      /**
       * 完了済みタスクをクリア
       */
      clearCompleted: () => {
        set((state) => ({
          tasks: state.tasks.filter((task) => !task.completedAt),
        }))
      },

      /**
       * 特定カテゴリーのタスクをすべて削除
       */
      clearCategory: (category: TaskCategory) => {
        set((state) => ({
          tasks: state.tasks.filter((task) => task.category !== category),
        }))
      },

      /**
       * タスクを完了にする
       */
      completeTask: (id: string) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, completedAt: new Date() } : task
          ),
        }))
      },

      /**
       * カテゴリー別にタスクを取得
       */
      getTasksByCategory: (category: TaskCategory) => {
        return get().tasks.filter((task) => task.category === category)
      },

      /**
       * IDでタスクを取得
       */
      getTaskById: (id: string) => {
        return get().tasks.find((task) => task.id === id)
      },
    }),
    {
      name: "clarus-task-storage",
      version: 2, // バージョン管理

      /**
       * データ移行処理（旧形式からの変換）
       */
      migrate: (persistedState: any, version: number) => {
        if (version === 0 || version === 1) {
          // 旧カテゴリー名を新しい名前に変換
          const migratedTasks = (persistedState.tasks || []).map((task: any) => ({
            ...task,
            category: mapLegacyCategory(task.category),
            createdAt: task.createdAt ? new Date(task.createdAt) : new Date(),
            completedAt: task.completedAt ? new Date(task.completedAt) : undefined,
          }))

          return {
            ...persistedState,
            tasks: migratedTasks,
          }
        }

        return persistedState
      },
    }
  )
)

/**
 * テーマストア（既存機能の維持）
 */
interface ThemeStore {
  isDark: boolean
  toggleTheme: () => void
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      isDark: false,
      toggleTheme: () => set((state) => ({ isDark: !state.isDark })),
    }),
    {
      name: "clarus-theme-storage",
    }
  )
)
