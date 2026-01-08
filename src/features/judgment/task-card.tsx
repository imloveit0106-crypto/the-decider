"use client"

import { Card } from "@/src/features/ui/card"
import { Badge } from "@/src/features/ui/badge"
import { Button } from "@/src/features/ui/button"
import type { Task } from "@/src/store/taskStore"
import { Check, Clock, Target, Trash2 } from "lucide-react"

interface TaskCardProps {
  task: Task
  onComplete?: () => void
  onRemove?: () => void
  variant?: "judgment" | "delegate" | "ignore"
}

const priorityColors: Record<string, string> = {
  "A:MEO": "bg-blue-50 text-blue-700 border-blue-200",
  "B:Safety": "bg-red-50 text-red-700 border-red-200",
  "C:FC": "bg-green-50 text-green-700 border-green-200",
  "D:Other": "bg-gray-100 text-gray-600 border-gray-200",
}

export function TaskCard({ task, onComplete, onRemove, variant = "judgment" }: TaskCardProps) {
  const isCompleted = !!task.completedAt

  return (
    <Card
      className={`
        p-4 rounded-xl shadow-sm border transition-all duration-200
        ${variant === "delegate" ? "bg-amber-50/50 border-amber-200/50" : ""}
        ${variant === "ignore" ? "bg-gray-50/50 border-gray-200/50 opacity-70" : ""}
        ${variant === "judgment" ? "bg-card hover:shadow-md" : ""}
        ${isCompleted ? "opacity-50" : ""}
      `}
    >
      <div className="flex items-start justify-between gap-3">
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
              <Badge variant="outline" className="text-xs rounded-lg bg-purple-50 text-purple-700 border-purple-200">
                <Target className="w-3 h-3 mr-1" strokeWidth={1.5} />
                {task.definitionOfDone}
              </Badge>
            )}
          </div>
        </div>

        <div className="flex gap-1">
          {onComplete && !isCompleted && (
            <Button
              size="icon"
              variant="ghost"
              onClick={onComplete}
              className="h-8 w-8 rounded-lg hover:bg-green-50 hover:text-green-600"
            >
              <Check className="w-4 h-4" strokeWidth={1.5} />
            </Button>
          )}
          {onRemove && (
            <Button
              size="icon"
              variant="ghost"
              onClick={onRemove}
              className="h-8 w-8 rounded-lg hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="w-4 h-4" strokeWidth={1.5} />
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}
