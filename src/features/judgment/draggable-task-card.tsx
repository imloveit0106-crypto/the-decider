"use client"

import type React from "react"

import { useDraggable } from "@dnd-kit/core"
import { motion, AnimatePresence } from "framer-motion"
import { Card } from "@/src/features/ui/card"
import { Badge } from "@/src/features/ui/badge"
import { Button } from "@/src/features/ui/button"
import type { Task } from "@/src/store/taskStore"
import { Check, Clock, Target, Trash2, GripVertical } from "lucide-react"
import { useState } from "react"

interface DraggableTaskCardProps {
  task: Task
  onComplete?: () => void
  onRemove?: () => void
  onClick?: () => void
  variant?: "pending" | "judgment" | "delegate" | "ignore"
}

const priorityColors: Record<string, string> = {
  "A:MEO": "bg-blue-50 text-blue-700 border-blue-200",
  "B:Safety": "bg-red-50 text-red-700 border-red-200",
  "C:FC": "bg-green-50 text-green-700 border-green-200",
  "D:Other": "bg-gray-100 text-gray-600 border-gray-200",
}

export function DraggableTaskCard({
  task,
  onComplete,
  onRemove,
  onClick,
  variant = "pending",
}: DraggableTaskCardProps) {
  const [isVaulting, setIsVaulting] = useState(false)
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
    disabled: variant !== "pending",
  })

  const isCompleted = !!task.completedAt

  const handleRemoveWithVault = () => {
    if (variant === "ignore") {
      setIsVaulting(true)
      setTimeout(() => {
        onRemove?.()
      }, 400)
    } else {
      onRemove?.()
    }
  }

  const handleClick = (e: React.MouseEvent) => {
    if (!isDragging && onClick) {
      onClick()
    }
  }

  return (
    <AnimatePresence>
      {!isVaulting && (
        <motion.div
          ref={setNodeRef}
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{
            opacity: 0,
            scale: 0.3,
            filter: "blur(8px)",
            transition: { duration: 0.4, ease: "easeInOut" },
          }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 25,
          }}
          style={{
            opacity: isDragging ? 0.5 : 1,
          }}
        >
          <Card
            onClick={handleClick}
            className={`
              p-4 rounded-xl shadow-sm border transition-all duration-200
              ${variant === "pending" ? "bg-card hover:shadow-md cursor-grab active:cursor-grabbing" : ""}
              ${variant === "judgment" ? "bg-card hover:shadow-md cursor-pointer" : ""}
              ${variant === "delegate" ? "bg-amber-50/50 border-amber-200/50 cursor-pointer" : ""}
              ${variant === "ignore" ? "bg-gray-50/50 border-gray-200/50 opacity-70 cursor-pointer" : ""}
              ${isCompleted ? "opacity-50" : ""}
            `}
          >
            <div className="flex items-start justify-between gap-3">
              {variant === "pending" && (
                <div
                  {...attributes}
                  {...listeners}
                  className="flex items-center justify-center w-6 h-6 text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing"
                >
                  <GripVertical className="w-4 h-4" strokeWidth={1.5} />
                </div>
              )}

              <div className="flex-1 min-w-0">
                <p className={`text-foreground leading-relaxed ${isCompleted ? "line-through" : ""}`}>{task.content}</p>

                <div className="flex flex-wrap gap-2 mt-3">
                  {task.priority && (
                    <Badge variant="outline" className={`text-xs rounded-lg ${priorityColors[task.priority]}`}>
                      {task.priority}
                    </Badge>
                  )}

                  {task.deadline && (
                    <Badge variant="outline" className="text-xs rounded-lg bg-amber-50 text-amber-700 border-amber-200">
                      <Clock className="w-3 h-3 mr-1" strokeWidth={1.5} />
                      {task.deadline}
                    </Badge>
                  )}

                  {task.definitionOfDone && (
                    <Badge
                      variant="outline"
                      className="text-xs rounded-lg bg-purple-50 text-purple-700 border-purple-200"
                    >
                      <Target className="w-3 h-3 mr-1" strokeWidth={1.5} />
                      {task.definitionOfDone}
                    </Badge>
                  )}

                  {task.memo && (
                    <Badge variant="outline" className="text-xs rounded-lg bg-gray-50 text-gray-600 border-gray-200">
                      メモあり
                    </Badge>
                  )}
                </div>
              </div>

              <div className="flex gap-1">
                {onComplete && !isCompleted && (
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation()
                      onComplete()
                    }}
                    className="h-8 w-8 rounded-lg hover:bg-green-50 hover:text-green-600"
                  >
                    <Check className="w-4 h-4" strokeWidth={1.5} />
                  </Button>
                )}
                {onRemove && (
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleRemoveWithVault()
                    }}
                    className="h-8 w-8 rounded-lg hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
