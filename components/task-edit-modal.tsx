"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { useTaskStore, type Task, type TaskCategory } from "@/lib/store"
import { Inbox, User, Send, EyeOff, Calendar } from "lucide-react"
import confetti from "canvas-confetti"

interface TaskEditModalProps {
  task: Task | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

const categoryConfig = {
  PENDING: { label: "Inbox", icon: Inbox, color: "bg-blue-50 text-blue-600 border-blue-200" },
  SELF_HANDLE: { label: "Self", icon: User, color: "bg-green-50 text-green-600 border-green-200" },
  DELEGATE: { label: "Delegate", icon: Send, color: "bg-amber-50 text-amber-600 border-amber-200" },
  IGNORE: { label: "Ignore", icon: EyeOff, color: "bg-gray-100 text-gray-600 border-gray-200" },
}

export function TaskEditModal({ task, open, onOpenChange }: TaskEditModalProps) {
  const updateTask = useTaskStore((state) => state.updateTask)
  const updateTaskCategory = useTaskStore((state) => state.updateTaskCategory)

  const [content, setContent] = useState("")
  const [deadline, setDeadline] = useState("")
  const [memo, setMemo] = useState("")

  useEffect(() => {
    if (task) {
      setContent(task.content)
      setDeadline(task.deadline || "")
      setMemo(task.memo || "")
    }
  }, [task])

  if (!task) return null

  const handleSave = () => {
    updateTask(task.id, {
      content,
      deadline: deadline || undefined,
      memo: memo || undefined,
    })
    onOpenChange(false)
  }

  const handleCategoryChange = (newCategory: TaskCategory) => {
    if (newCategory !== task.category) {
      // Save first
      updateTask(task.id, {
        content,
        deadline: deadline || undefined,
        memo: memo || undefined,
      })
      // Then change category
      updateTaskCategory(task.id, newCategory)

      // Fire confetti for non-ignore transitions
      if (newCategory !== "IGNORE") {
        confetti({
          particleCount: 25,
          spread: 40,
          origin: { x: 0.5, y: 0.5 },
          colors: ["#3B82F6", "#F59E0B", "#10B981"],
          scalar: 0.7,
        })
      }

      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] rounded-2xl border-border/50 p-0 overflow-hidden backdrop-blur-sm bg-card/95">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="p-6"
        >
          <DialogHeader className="mb-6">
            <DialogTitle className="text-lg font-medium">タスクを編集</DialogTitle>
          </DialogHeader>

          <div className="space-y-5">
            {/* Task Content */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">タスク名</Label>
              <Input
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="rounded-xl border-border/50 bg-secondary/30"
                placeholder="タスク内容..."
              />
            </div>

            {/* Deadline */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">期限</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="rounded-xl border-border/50 bg-secondary/30 pl-10"
                />
              </div>
            </div>

            {/* Memo */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">メモ</Label>
              <Textarea
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                className="rounded-xl border-border/50 bg-secondary/30 min-h-[80px] resize-none"
                placeholder="メモを追加..."
              />
            </div>

            {/* Status Switcher */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">ステータス</Label>
              <div className="grid grid-cols-4 gap-2">
                {(Object.keys(categoryConfig) as TaskCategory[]).map((cat) => {
                  const config = categoryConfig[cat]
                  const Icon = config.icon
                  const isActive = task.category === cat
                  return (
                    <motion.button
                      key={cat}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      onClick={() => handleCategoryChange(cat)}
                      className={`
                        flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-colors
                        ${isActive ? config.color + " border-current" : "bg-secondary/30 border-transparent hover:bg-secondary/50"}
                      `}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.5} />
                      <span className="text-xs font-medium">{config.label}</span>
                    </motion.button>
                  )
                })}
              </div>
            </div>

            {/* Save Button */}
            <Button
              onClick={handleSave}
              className="w-full rounded-xl bg-foreground text-background hover:bg-foreground/90"
            >
              保存
            </Button>
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  )
}
