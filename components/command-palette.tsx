"use client"

import { useEffect, useState, useCallback } from "react"
import { motion } from "framer-motion"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { useTaskStore, useThemeStore } from "@/lib/store"
import { Plus, Trash2, Moon, Sun, Inbox, User, Send, EyeOff } from "lucide-react"

interface CommandPaletteProps {
  onFocusInput?: () => void
}

const categoryIcons = {
  PENDING: Inbox,
  SELF_HANDLE: User,
  DELEGATE: Send,
  IGNORE: EyeOff,
}

export function CommandPalette({ onFocusInput }: CommandPaletteProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const tasks = useTaskStore((state) => state.tasks)
  const clearIgnored = useTaskStore((state) => state.clearIgnored)
  const { isDark, toggleTheme } = useThemeStore()

  // Listen for Cmd+K / Ctrl+K
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((prev) => !prev)
      }
    }
    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [])

  const handleCreateTask = useCallback(() => {
    setOpen(false)
    setTimeout(() => {
      onFocusInput?.()
    }, 100)
  }, [onFocusInput])

  const handleClearTrash = useCallback(() => {
    clearIgnored()
    setOpen(false)
  }, [clearIgnored])

  const handleToggleTheme = useCallback(() => {
    toggleTheme()
    setOpen(false)
  }, [toggleTheme])

  // Filter tasks for search
  const filteredTasks = search ? tasks.filter((t) => t.content.toLowerCase().includes(search.toLowerCase())) : []

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
      >
        <CommandInput
          placeholder="検索またはコマンドを入力..."
          value={search}
          onValueChange={setSearch}
          className="border-none focus:ring-0"
        />
        <CommandList className="max-h-[400px]">
          <CommandEmpty>結果が見つかりません</CommandEmpty>

          {/* Search Results */}
          {filteredTasks.length > 0 && (
            <CommandGroup heading="検索結果">
              {filteredTasks.slice(0, 5).map((task) => {
                const Icon = categoryIcons[task.category]
                return (
                  <CommandItem key={task.id} className="flex items-center gap-3 py-3">
                    <Icon className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                    <span className="flex-1 truncate">{task.content}</span>
                    <span className="text-xs text-muted-foreground">
                      {task.category === "PENDING" && "Inbox"}
                      {task.category === "SELF_HANDLE" && "Self"}
                      {task.category === "DELEGATE" && "委任"}
                      {task.category === "IGNORE" && "無視"}
                    </span>
                  </CommandItem>
                )
              })}
            </CommandGroup>
          )}

          <CommandSeparator />

          {/* Actions */}
          <CommandGroup heading="アクション">
            <CommandItem onSelect={handleCreateTask} className="flex items-center gap-3 py-3">
              <Plus className="w-4 h-4 text-blue-600" strokeWidth={1.5} />
              <span>新規タスク作成</span>
              <span className="ml-auto text-xs text-muted-foreground">Enter</span>
            </CommandItem>
            <CommandItem onSelect={handleClearTrash} className="flex items-center gap-3 py-3">
              <Trash2 className="w-4 h-4 text-red-600" strokeWidth={1.5} />
              <span>無視リストをクリア</span>
            </CommandItem>
            <CommandItem onSelect={handleToggleTheme} className="flex items-center gap-3 py-3">
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-500" strokeWidth={1.5} />
              ) : (
                <Moon className="w-4 h-4 text-indigo-600" strokeWidth={1.5} />
              )}
              <span>{isDark ? "ライトモード" : "ダークモード"}</span>
              <span className="ml-auto text-xs text-muted-foreground">
                {navigator.platform.includes("Mac") ? "⌘" : "Ctrl"}+K
              </span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </motion.div>
    </CommandDialog>
  )
}
