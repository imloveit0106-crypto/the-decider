import { create } from "zustand"
import { persist } from "zustand/middleware"

export type TaskCategory = "PENDING" | "SELF_HANDLE" | "DELEGATE" | "IGNORE"
export type Priority = "A:MEO" | "B:Safety" | "C:FC" | "D:Other"

export interface Task {
  id: string
  content: string
  category: TaskCategory
  priority?: Priority
  deadline?: string
  definitionOfDone?: string
  memo?: string // Added memo field for edit modal
  createdAt: number
  completedAt?: number
}

interface TaskStore {
  tasks: Task[]
  addTask: (task: Task) => void
  updateTaskCategory: (id: string, category: TaskCategory) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  removeTask: (id: string) => void
  completeTask: (id: string) => void
  clearCompleted: () => void
  clearIgnored: () => void
}

export const useTaskStore = create<TaskStore>()(
  persist(
    (set) => ({
      tasks: [],
      addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
      updateTaskCategory: (id, category) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, category } : t)),
        })),
      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),
      removeTask: (id) => set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),
      completeTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, completedAt: Date.now() } : t)),
        })),
      clearCompleted: () =>
        set((state) => ({
          tasks: state.tasks.filter((t) => !t.completedAt),
        })),
      clearIgnored: () =>
        set((state) => ({
          tasks: state.tasks.filter((t) => t.category !== "IGNORE"),
        })),
    }),
    {
      name: "decider-storage",
    },
  ),
)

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
      name: "decider-theme",
    },
  ),
)
