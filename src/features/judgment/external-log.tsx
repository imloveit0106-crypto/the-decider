"use client"

import { useTaskStore, type Task } from "@/src/store/taskStore"
import { DraggableTaskCard } from "./draggable-task-card"
import { DropZone } from "./drop-zone"
import { ScrollArea } from "@/src/features/ui/scroll-area"
import { Users, Archive, Send, EyeOff } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"
import confetti from "canvas-confetti"
import { useEffect, useRef, useState } from "react"
import { TaskEditModal } from "./task-edit-modal"

export function ExternalLog() {
  const tasks = useTaskStore((state) => state.tasks)
  const completeTask = useTaskStore((state) => state.completeTask)
  const removeTask = useTaskStore((state) => state.removeTask)
  const prevDelegatedCount = useRef(0)
  const prevIgnoredCount = useRef(0)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  const delegatedTasks = tasks.filter((task) => task.category === "delegate")
  const ignoredTasks = tasks.filter((task) => task.category === "trash")

  useEffect(() => {
    if (delegatedTasks.length > prevDelegatedCount.current) {
      confetti({
        particleCount: 25,
        spread: 40,
        origin: { x: 0.85, y: 0.3 },
        colors: ["#F59E0B", "#FBBF24", "#FCD34D"],
        scalar: 0.7,
      })
    }
    prevDelegatedCount.current = delegatedTasks.length
  }, [delegatedTasks.length])

  useEffect(() => {
    if (ignoredTasks.length > prevIgnoredCount.current) {
      confetti({
        particleCount: 15,
        spread: 30,
        origin: { x: 0.85, y: 0.7 },
        colors: ["#9CA3AF", "#D1D5DB", "#E5E7EB"],
        scalar: 0.5,
        gravity: 1.5,
      })
    }
    prevIgnoredCount.current = ignoredTasks.length
  }, [ignoredTasks.length])

  return (
    <div className="flex flex-col h-full">
      {/* Delegated Section */}
      <DropZone id="delegate-zone" className="flex-1 p-6 border-b border-border/50" activeClassName="bg-amber-50/30">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
            <Send className="w-4 h-4 text-amber-600" strokeWidth={1.5} />
          </div>
          <div>
            <h3 className="font-medium tracking-wide text-foreground">Delegated</h3>
            <p className="text-xs text-muted-foreground">委任済み</p>
          </div>
        </div>

        <ScrollArea className="h-[calc(100%-60px)]">
          {delegatedTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-24 text-muted-foreground">
              <Users className="w-8 h-8 mb-2 opacity-30" strokeWidth={1.5} />
              <p className="text-xs">委任タスクなし</p>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {delegatedTasks.map((task) => (
                  <DraggableTaskCard
                    key={task.id}
                    task={task}
                    variant="delegate"
                    onComplete={() => completeTask(task.id)}
                    onRemove={() => removeTask(task.id)}
                    onClick={() => setEditingTask(task)}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </ScrollArea>
      </DropZone>

      {/* Ignored Section */}
      <DropZone id="ignore-zone" className="flex-1 p-6 bg-muted/30" activeClassName="bg-gray-100/50">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
            <EyeOff className="w-4 h-4 text-gray-500" strokeWidth={1.5} />
          </div>
          <div>
            <h3 className="font-medium tracking-wide text-foreground">Ignored</h3>
            <p className="text-xs text-muted-foreground">やらないと決めたもの</p>
          </div>
        </div>

        <ScrollArea className="h-[calc(100%-60px)]">
          {ignoredTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-24 text-muted-foreground">
              <Archive className="w-8 h-8 mb-2 opacity-30" strokeWidth={1.5} />
              <p className="text-xs">無視タスクなし</p>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {ignoredTasks.map((task) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, scale: 0.8, filter: "blur(4px)" }}
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    transition={{
                      type: "spring",
                      stiffness: 300,
                      damping: 25,
                    }}
                  >
                    <DraggableTaskCard
                      task={task}
                      variant="ignore"
                      onRemove={() => removeTask(task.id)}
                      onClick={() => setEditingTask(task)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </ScrollArea>
      </DropZone>

      <TaskEditModal task={editingTask} open={!!editingTask} onOpenChange={(open) => !open && setEditingTask(null)} />
    </div>
  )
}
