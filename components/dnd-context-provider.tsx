"use client"

import type React from "react"
import { createContext, useContext, useState, useCallback } from "react"
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core"
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable"
import { motion } from "framer-motion"
import confetti from "canvas-confetti"
import { useTaskStore, type Task, type TaskCategory } from "@/lib/store"
import { Card } from "@/components/ui/card"

interface DndContextValue {
  activeTask: Task | null
}

const DndStateContext = createContext<DndContextValue>({ activeTask: null })

export function useDndState() {
  return useContext(DndStateContext)
}

export function DndContextProvider({ children }: { children: React.ReactNode }) {
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const tasks = useTaskStore((state) => state.tasks)
  const updateTaskCategory = useTaskStore((state) => state.updateTaskCategory)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const fireConfetti = useCallback((x: number, y: number) => {
    const rect = document.documentElement.getBoundingClientRect()
    confetti({
      particleCount: 30,
      spread: 50,
      origin: {
        x: x / rect.width,
        y: y / rect.height,
      },
      colors: ["#3B82F6", "#F59E0B", "#10B981", "#8B5CF6"],
      scalar: 0.8,
      gravity: 1.2,
      drift: 0,
      ticks: 100,
    })
  }, [])

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const task = tasks.find((t) => t.id === event.active.id)
      if (task) {
        setActiveTask(task)
      }
    },
    [tasks],
  )

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      setActiveTask(null)

      if (over && active.id !== over.id) {
        const dropZone = over.id as string
        let newCategory: TaskCategory | null = null

        if (dropZone === "self-handle-zone") {
          newCategory = "SELF_HANDLE"
        } else if (dropZone === "delegate-zone") {
          newCategory = "DELEGATE"
        } else if (dropZone === "ignore-zone") {
          newCategory = "IGNORE"
        }

        if (newCategory) {
          updateTaskCategory(active.id as string, newCategory)

          // Fire confetti on successful drop (except for ignore which has vault animation)
          if (newCategory !== "IGNORE" && event.activatorEvent instanceof PointerEvent) {
            const pointerEvent = event.activatorEvent as PointerEvent
            fireConfetti(pointerEvent.clientX, pointerEvent.clientY)
          }
        }
      }
    },
    [updateTaskCategory, fireConfetti],
  )

  return (
    <DndStateContext.Provider value={{ activeTask }}>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        {children}
        <DragOverlay dropAnimation={null}>
          {activeTask ? (
            <motion.div
              initial={{ scale: 1, rotate: 0 }}
              animate={{ scale: 1.05, rotate: 2 }}
              transition={{
                type: "spring",
                stiffness: 400,
                damping: 30,
              }}
            >
              <Card className="p-4 rounded-xl shadow-xl border bg-card cursor-grabbing">
                <p className="text-foreground leading-relaxed">{activeTask.content}</p>
              </Card>
            </motion.div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </DndStateContext.Provider>
  )
}
