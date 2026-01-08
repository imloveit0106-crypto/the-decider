"use client"

import type React from "react"

import { useState, useRef, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useTaskStore, type Task, type TaskCategory } from "@/lib/store"
import { SwipeableCard } from "./swipeable-card"
import { TaskEditModal } from "./task-edit-modal"
import { Inbox, Brain, Archive, Compass, Users, EyeOff, Send, User, Trash2 } from "lucide-react"

export function MobileView() {
  const [activeTab, setActiveTab] = useState("inbox")
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [inputValue, setInputValue] = useState("")
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const tasks = useTaskStore((state) => state.tasks)
  const addTask = useTaskStore((state) => state.addTask)
  const updateTaskCategory = useTaskStore((state) => state.updateTaskCategory)
  const removeTask = useTaskStore((state) => state.removeTask)
  const completeTask = useTaskStore((state) => state.completeTask)

  const pendingTasks = tasks.filter((t) => t.category === "PENDING")
  const selfTasks = tasks.filter((t) => t.category === "SELF_HANDLE")
  const delegatedTasks = tasks.filter((t) => t.category === "DELEGATE")
  const ignoredTasks = tasks.filter((t) => t.category === "IGNORE")

  const handleSwipe = useCallback(
    (taskId: string, direction: "left" | "right" | "down") => {
      const categoryMap: Record<string, TaskCategory> = {
        left: "SELF_HANDLE",
        right: "DELEGATE",
        down: "IGNORE",
      }
      updateTaskCategory(taskId, categoryMap[direction])
    },
    [updateTaskCategory],
  )

  const handleAddTask = useCallback(() => {
    if (inputValue.trim()) {
      addTask({
        id: crypto.randomUUID(),
        content: inputValue.trim(),
        category: "PENDING",
        createdAt: Date.now(),
      })
      setInputValue("")
    }
  }, [inputValue, addTask])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleAddTask()
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
            <Compass className="w-4 h-4 text-blue-600" strokeWidth={1.5} />
          </div>
          <h1 className="text-lg font-medium tracking-wide text-foreground">The DECIDER</h1>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="grid grid-cols-3 mx-4 mt-4 rounded-xl bg-secondary/50 p-1">
          <TabsTrigger value="inbox" className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <Inbox className="w-4 h-4 mr-1.5" strokeWidth={1.5} />
            Inbox
            {pendingTasks.length > 0 && (
              <Badge className="ml-1.5 h-5 min-w-5 px-1.5 rounded-full bg-blue-500 text-white text-xs">
                {pendingTasks.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="stack" className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <Brain className="w-4 h-4 mr-1.5" strokeWidth={1.5} />
            My Stack
          </TabsTrigger>
          <TabsTrigger value="log" className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <Archive className="w-4 h-4 mr-1.5" strokeWidth={1.5} />
            Log
          </TabsTrigger>
        </TabsList>

        {/* Inbox Tab - Swipe Cards */}
        <TabsContent value="inbox" className="flex-1 flex flex-col p-4 mt-0">
          {/* Input */}
          <Card className="rounded-xl shadow-sm border-border/50 p-3 mb-4">
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="今、何が発生しましたか？"
              className="w-full min-h-[80px] bg-transparent resize-none border-none outline-none text-foreground placeholder:text-muted-foreground leading-relaxed text-sm"
            />
            <div className="flex justify-between items-center pt-2 border-t border-border/50">
              <p className="text-xs text-muted-foreground">Enter で追加</p>
              <Button size="sm" onClick={handleAddTask} className="rounded-lg h-8">
                追加
              </Button>
            </div>
          </Card>

          {/* Swipe Area */}
          <div className="flex-1 flex flex-col items-center justify-center">
            {pendingTasks.length === 0 ? (
              <div className="flex flex-col items-center text-muted-foreground">
                <Inbox className="w-12 h-12 mb-3 opacity-30" strokeWidth={1.5} />
                <p className="text-sm">判断待ちのタスクはありません</p>
              </div>
            ) : (
              <div className="relative w-full max-w-sm">
                {/* Swipe hints */}
                <div className="absolute -left-4 top-1/2 -translate-y-1/2 flex items-center gap-1 text-xs text-green-600">
                  <User className="w-3 h-3" />
                  <span>Self</span>
                </div>
                <div className="absolute -right-4 top-1/2 -translate-y-1/2 flex items-center gap-1 text-xs text-amber-600">
                  <span>委任</span>
                  <Send className="w-3 h-3" />
                </div>
                <div className="absolute left-1/2 -bottom-8 -translate-x-1/2 flex items-center gap-1 text-xs text-gray-500">
                  <EyeOff className="w-3 h-3" />
                  <span>無視</span>
                </div>

                <AnimatePresence mode="popLayout">
                  {pendingTasks.slice(0, 3).map((task, index) => (
                    <motion.div
                      key={task.id}
                      style={{
                        position: index === 0 ? "relative" : "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        zIndex: pendingTasks.length - index,
                        scale: 1 - index * 0.03,
                        opacity: 1 - index * 0.2,
                        y: index * 8,
                      }}
                    >
                      <SwipeableCard
                        task={task}
                        onSwipe={(dir) => handleSwipe(task.id, dir)}
                        onClick={() => index === 0 && setEditingTask(task)}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </TabsContent>

        {/* My Stack Tab */}
        <TabsContent value="stack" className="flex-1 p-4 mt-0">
          <ScrollArea className="h-full">
            {selfTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                <Brain className="w-12 h-12 mb-3 opacity-30" strokeWidth={1.5} />
                <p className="text-sm">自分で処理するタスクはありません</p>
              </div>
            ) : (
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {selfTasks.map((task) => (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    >
                      <Card
                        className="p-4 rounded-xl shadow-sm border bg-green-50/30 border-green-200/50 cursor-pointer"
                        onClick={() => setEditingTask(task)}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <p className="text-foreground leading-relaxed">{task.content}</p>
                            {task.deadline && (
                              <p className="text-xs text-muted-foreground mt-2">期限: {task.deadline}</p>
                            )}
                          </div>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation()
                              completeTask(task.id)
                            }}
                            className="h-8 w-8 rounded-lg hover:bg-green-100"
                          >
                            <User className="w-4 h-4 text-green-600" strokeWidth={1.5} />
                          </Button>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </ScrollArea>
        </TabsContent>

        {/* Log Tab */}
        <TabsContent value="log" className="flex-1 p-4 mt-0">
          <ScrollArea className="h-full">
            {/* Delegated */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Send className="w-4 h-4 text-amber-600" strokeWidth={1.5} />
                <h3 className="font-medium text-sm">Delegated</h3>
                <Badge variant="outline" className="ml-auto text-xs">
                  {delegatedTasks.length}
                </Badge>
              </div>
              {delegatedTasks.length === 0 ? (
                <div className="flex items-center justify-center h-16 text-muted-foreground text-sm">
                  <Users className="w-5 h-5 mr-2 opacity-50" />
                  委任タスクなし
                </div>
              ) : (
                <div className="space-y-2">
                  {delegatedTasks.map((task) => (
                    <Card
                      key={task.id}
                      className="p-3 rounded-xl shadow-sm bg-amber-50/30 border-amber-200/50 cursor-pointer"
                      onClick={() => setEditingTask(task)}
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm truncate flex-1">{task.content}</p>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation()
                            removeTask(task.id)
                          }}
                          className="h-7 w-7 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Ignored */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <EyeOff className="w-4 h-4 text-gray-500" strokeWidth={1.5} />
                <h3 className="font-medium text-sm">Ignored</h3>
                <Badge variant="outline" className="ml-auto text-xs">
                  {ignoredTasks.length}
                </Badge>
              </div>
              {ignoredTasks.length === 0 ? (
                <div className="flex items-center justify-center h-16 text-muted-foreground text-sm">
                  <Archive className="w-5 h-5 mr-2 opacity-50" />
                  無視タスクなし
                </div>
              ) : (
                <div className="space-y-2">
                  {ignoredTasks.map((task) => (
                    <Card
                      key={task.id}
                      className="p-3 rounded-xl shadow-sm bg-gray-50/50 border-gray-200/50 opacity-70 cursor-pointer"
                      onClick={() => setEditingTask(task)}
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm truncate flex-1">{task.content}</p>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation()
                            removeTask(task.id)
                          }}
                          className="h-7 w-7 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>

      {/* Edit Modal */}
      <TaskEditModal task={editingTask} open={!!editingTask} onOpenChange={(open) => !open && setEditingTask(null)} />
    </div>
  )
}
