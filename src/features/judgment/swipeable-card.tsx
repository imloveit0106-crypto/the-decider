"use client"

import { useState, useRef } from "react"
import { motion, useMotionValue, useTransform, AnimatePresence, type PanInfo } from "framer-motion"
import { Card } from "@/src/features/ui/card"
import { Badge } from "@/src/features/ui/badge"
import type { Task } from "@/src/store/taskStore"
import { Clock, Target, User, Send, EyeOff } from "lucide-react"
import confetti from "canvas-confetti"

interface SwipeableCardProps {
  task: Task
  onSwipe: (direction: "left" | "right" | "down") => void
  onClick?: () => void
}

const priorityColors: Record<string, string> = {
  "A:MEO": "bg-blue-50 text-blue-700 border-blue-200",
  "B:Safety": "bg-red-50 text-red-700 border-red-200",
  "C:FC": "bg-green-50 text-green-700 border-green-200",
  "D:Other": "bg-gray-100 text-gray-600 border-gray-200",
}

export function SwipeableCard({ task, onSwipe, onClick }: SwipeableCardProps) {
  const [isExiting, setIsExiting] = useState(false)
  const [exitDirection, setExitDirection] = useState<"left" | "right" | "down" | null>(null)
  const constraintsRef = useRef(null)

  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const rotate = useTransform(x, [-200, 200], [-15, 15])
  const leftIndicatorOpacity = useTransform(x, [-150, -50], [1, 0])
  const rightIndicatorOpacity = useTransform(x, [50, 150], [0, 1])
  const downIndicatorOpacity = useTransform(y, [50, 150], [0, 1])

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 100
    const { offset, velocity } = info

    if (Math.abs(offset.x) > threshold || Math.abs(velocity.x) > 500) {
      const direction = offset.x > 0 ? "right" : "left"
      setExitDirection(direction)
      setIsExiting(true)

      // Fire confetti
      confetti({
        particleCount: 25,
        spread: 40,
        origin: { x: direction === "right" ? 0.7 : 0.3, y: 0.5 },
        colors: direction === "right" ? ["#F59E0B", "#FBBF24"] : ["#10B981", "#34D399"],
        scalar: 0.7,
      })

      setTimeout(() => onSwipe(direction), 200)
    } else if (offset.y > threshold || velocity.y > 500) {
      setExitDirection("down")
      setIsExiting(true)
      setTimeout(() => onSwipe("down"), 200)
    }
  }

  return (
    <AnimatePresence>
      {!isExiting && (
        <motion.div
          ref={constraintsRef}
          style={{ x, y, rotate }}
          drag
          dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
          dragElastic={0.9}
          onDragEnd={handleDragEnd}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{
            x: exitDirection === "left" ? -300 : exitDirection === "right" ? 300 : 0,
            y: exitDirection === "down" ? 200 : 0,
            opacity: 0,
            scale: exitDirection === "down" ? 0.5 : 1,
            filter: exitDirection === "down" ? "blur(8px)" : "blur(0px)",
          }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="relative touch-none"
          onClick={onClick}
        >
          {/* Swipe Indicators */}
          <motion.div
            style={{ opacity: leftIndicatorOpacity }}
            className="absolute -left-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-green-500 flex items-center justify-center text-white shadow-lg"
          >
            <User className="w-5 h-5" strokeWidth={2} />
          </motion.div>
          <motion.div
            style={{ opacity: rightIndicatorOpacity }}
            className="absolute -right-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center text-white shadow-lg"
          >
            <Send className="w-5 h-5" strokeWidth={2} />
          </motion.div>
          <motion.div
            style={{ opacity: downIndicatorOpacity }}
            className="absolute left-1/2 -bottom-2 -translate-x-1/2 z-10 w-10 h-10 rounded-full bg-gray-400 flex items-center justify-center text-white shadow-lg"
          >
            <EyeOff className="w-5 h-5" strokeWidth={2} />
          </motion.div>

          <Card className="p-5 rounded-2xl shadow-md border bg-card cursor-grab active:cursor-grabbing">
            <p className="text-foreground leading-relaxed text-base mb-3">{task.content}</p>

            <div className="flex flex-wrap gap-2">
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
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
