"use client"

import type React from "react"
import { useState, useCallback, useRef, useImperativeHandle, forwardRef } from "react"
import { Card } from "@/components/ui/card"
import { useTaskStore } from "@/lib/store"
import { Compass } from "lucide-react"

export interface HubPanelHandle {
  focusInput: () => void
}

export const HubPanel = forwardRef<HubPanelHandle>(function HubPanel(_, ref) {
  const [inputValue, setInputValue] = useState("")
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const addTask = useTaskStore((state) => state.addTask)

  useImperativeHandle(ref, () => ({
    focusInput: () => {
      inputRef.current?.focus()
    },
  }))

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault()
        if (inputValue.trim()) {
          addTask({
            id: crypto.randomUUID(),
            content: inputValue.trim(),
            category: "PENDING",
            createdAt: Date.now(),
          })
          setInputValue("")
        }
      }
    },
    [inputValue, addTask],
  )

  return (
    <div className="flex flex-col h-full p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
            <Compass className="w-5 h-5 text-blue-600" strokeWidth={1.5} />
          </div>
          <h1 className="text-xl font-medium tracking-wide text-foreground">The DECIDER</h1>
        </div>

        <p className="font-serif text-lg text-muted-foreground leading-relaxed italic">
          「自分はハブ。解決せずに判断せよ。」
        </p>
      </div>

      {/* Input Card */}
      <Card className="rounded-xl shadow-sm border-border/50 p-4">
        <textarea
          ref={inputRef}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="今、何が発生しましたか？"
          className="w-full min-h-[120px] bg-transparent resize-none border-none outline-none text-foreground placeholder:text-muted-foreground leading-relaxed"
        />
        <div className="flex justify-between items-center pt-3 border-t border-border/50">
          <p className="text-xs text-muted-foreground">Enter で仕分けウィザードを起動</p>
        </div>
      </Card>

      {/* Tips */}
      <div className="mt-6 space-y-3">
        <div className="flex items-start gap-3 text-sm text-muted-foreground">
          <span className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-medium shrink-0">
            1
          </span>
          <span className="leading-relaxed">判断が必要なら、自分で持つ</span>
        </div>
        <div className="flex items-start gap-3 text-sm text-muted-foreground">
          <span className="w-5 h-5 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center text-xs font-medium shrink-0">
            2
          </span>
          <span className="leading-relaxed">放置できないなら、委任する</span>
        </div>
        <div className="flex items-start gap-3 text-sm text-muted-foreground">
          <span className="w-5 h-5 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center text-xs font-medium shrink-0">
            3
          </span>
          <span className="leading-relaxed">どちらでもないなら、無視する</span>
        </div>
      </div>

      <div className="mt-auto pt-6">
        <p className="text-xs text-muted-foreground text-center">
          <kbd className="px-1.5 py-0.5 rounded bg-secondary text-xs font-mono">⌘K</kbd> でコマンドパレット
        </p>
      </div>
    </div>
  )
})
