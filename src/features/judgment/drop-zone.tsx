"use client"

import type React from "react"
import { useDroppable } from "@dnd-kit/core"
import { motion } from "framer-motion"

interface DropZoneProps {
  id: string
  children: React.ReactNode
  className?: string
  activeClassName?: string
}

export function DropZone({ id, children, className = "", activeClassName = "" }: DropZoneProps) {
  const { isOver, setNodeRef } = useDroppable({
    id,
  })

  return (
    <motion.div
      ref={setNodeRef}
      animate={{
        scale: isOver ? 1.02 : 1,
        borderColor: isOver ? "rgba(59, 130, 246, 0.5)" : "transparent",
      }}
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 30,
      }}
      className={`
        ${className}
        ${isOver ? activeClassName : ""}
        transition-colors duration-200
        border-2 border-dashed border-transparent rounded-xl
      `}
    >
      {children}
    </motion.div>
  )
}
