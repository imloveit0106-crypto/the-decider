"use client"

import { useTaskStore, type Task } from "@/src/store/taskStore"
import { DraggableTaskCard } from "./draggable-task-card"
import { ScrollArea } from "@/src/features/ui/scroll-area"
import { Brain, Inbox } from "lucide-react"
import { AnimatePresence } from "framer-motion"
import { useState } from "react"
import { TaskEditModal } from "./task-edit-modal"

export function JudgmentStack() {
  const tasks = useTaskStore((state) => state.tasks)
  const removeTask = useTaskStore((state) => state.removeTask)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  const pendingTasks = tasks.filter((task) => task.category === "inbox")

  return (
    <div className="flex flex-col h-full p-6 bg-secondary/30">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
          <Brain className="w-5 h-5 text-blue-600" strokeWidth={1.5} />
        </div>
        <div>
          <h2 className="text-lg font-medium tracking-wide text-foreground">Judgment Stack</h2>
          <p className="text-sm text-muted-foreground">自分の持ち分</p>
        </div>
      </div>

      {/* Task List */}
      <ScrollArea className="flex-1 -mx-2 px-2">
        {pendingTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
            <Inbox className="w-12 h-12 mb-3 opacity-30" strokeWidth={1.5} />
            <p className="text-sm">判断待ちのタスクはありません</p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {pendingTasks.map((task) => (
                <DraggableTaskCard
                  key={task.id}
                  task={task}
                  variant="pending"
                  onRemove={() => removeTask(task.id)}
                  onClick={() => setEditingTask(task)}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </ScrollArea>

      <TaskEditModal task={editingTask} open={!!editingTask} onOpenChange={(open) => !open && setEditingTask(null)} />
    </div>
  )
}
