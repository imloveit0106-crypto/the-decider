"use client"

import { useTaskStore } from "@/src/store/taskStore"
import { DraggableTaskCard } from "./draggable-task-card"
import { DropZone } from "./drop-zone"
import { ScrollArea } from "@/src/features/ui/scroll-area"
import { CheckCircle, Inbox } from "lucide-react"
import { AnimatePresence } from "framer-motion"
import confetti from "canvas-confetti"
import { useEffect, useRef } from "react"

export function SelfHandlePanel() {
  const tasks = useTaskStore((state) => state.tasks)
  const completeTask = useTaskStore((state) => state.completeTask)
  const removeTask = useTaskStore((state) => state.removeTask)
  const prevCount = useRef(0)

  const selfHandleTasks = tasks.filter((task) => task.category === "self_handle" && !task.completedAt)
  const completedTasks = tasks.filter((task) => task.category === "self_handle" && task.completedAt)

  useEffect(() => {
    if (selfHandleTasks.length > prevCount.current) {
      confetti({
        particleCount: 30,
        spread: 50,
        origin: { x: 0.15, y: 0.5 },
        colors: ["#3B82F6", "#60A5FA", "#93C5FD"],
        scalar: 0.8,
      })
    }
    prevCount.current = selfHandleTasks.length
  }, [selfHandleTasks.length])

  return (
    <DropZone id="self-handle-zone" className="flex flex-col h-full p-6" activeClassName="bg-blue-50/30">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
          <CheckCircle className="w-5 h-5 text-blue-600" strokeWidth={1.5} />
        </div>
        <div>
          <h2 className="text-lg font-medium tracking-wide text-foreground">Self Handle</h2>
          <p className="text-sm text-muted-foreground">自分で判断するもの</p>
        </div>
      </div>

      {/* Task List */}
      <ScrollArea className="flex-1 -mx-2 px-2">
        {selfHandleTasks.length === 0 && completedTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
            <Inbox className="w-12 h-12 mb-3 opacity-30" strokeWidth={1.5} />
            <p className="text-sm">ここにドロップして判断</p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {selfHandleTasks.map((task) => (
                <DraggableTaskCard
                  key={task.id}
                  task={task}
                  variant="judgment"
                  onComplete={() => completeTask(task.id)}
                  onRemove={() => removeTask(task.id)}
                />
              ))}
            </AnimatePresence>

            {completedTasks.length > 0 && (
              <>
                <div className="flex items-center gap-2 pt-4 pb-2">
                  <div className="h-px flex-1 bg-border/50" />
                  <span className="text-xs text-muted-foreground">完了済み</span>
                  <div className="h-px flex-1 bg-border/50" />
                </div>
                <AnimatePresence mode="popLayout">
                  {completedTasks.map((task) => (
                    <DraggableTaskCard
                      key={task.id}
                      task={task}
                      variant="judgment"
                      onRemove={() => removeTask(task.id)}
                    />
                  ))}
                </AnimatePresence>
              </>
            )}
          </div>
        )}
      </ScrollArea>
    </DropZone>
  )
}
