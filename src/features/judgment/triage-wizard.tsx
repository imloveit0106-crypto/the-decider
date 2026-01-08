"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/src/features/ui/dialog"
import { Button } from "@/src/features/ui/button"
import { Input } from "@/src/features/ui/input"
import { useTaskStore, type Task, type Priority, type TaskCategory } from "@/src/store/taskStore"
import { Brain, Users, Archive, Copy, Check, Sparkles } from "lucide-react"

interface TriageWizardProps {
  open: boolean
  onClose: () => void
  taskContent: string
}

type WizardStep = "Q1" | "Q2" | "PRIORITY" | "DELEGATE_DETAILS" | "IGNORED_MESSAGE"

const priorities: { value: Priority; label: string; color: string }[] = [
  { value: "A:MEO", label: "A: MEO", color: "bg-blue-50 text-blue-700 border-blue-200" },
  { value: "B:Safety", label: "B: Safety", color: "bg-red-50 text-red-700 border-red-200" },
  { value: "C:FC", label: "C: FC", color: "bg-green-50 text-green-700 border-green-200" },
  { value: "D:Other", label: "D: Other", color: "bg-gray-100 text-gray-600 border-gray-200" },
]

export function TriageWizard({ open, onClose, taskContent }: TriageWizardProps) {
  const [step, setStep] = useState<WizardStep>("Q1")
  const [selectedPriority, setSelectedPriority] = useState<Priority | null>(null)
  const [deadline, setDeadline] = useState("")
  const [definitionOfDone, setDefinitionOfDone] = useState("")
  const [copied, setCopied] = useState(false)

  const addTask = useTaskStore((state) => state.addTask)

  const resetAndClose = () => {
    setStep("Q1")
    setSelectedPriority(null)
    setDeadline("")
    setDefinitionOfDone("")
    setCopied(false)
    onClose()
  }

  const createTask = (category: TaskCategory, priority?: Priority) => {
    const task = addTask(taskContent, category)
    // Update with additional fields if needed
    if (priority || deadline || definitionOfDone) {
      const updateTask = useTaskStore.getState().updateTask
      updateTask(task.id, {
        priority,
        deadline: deadline || undefined,
        definitionOfDone: definitionOfDone || undefined,
      })
    }
  }

  const handleQ1Yes = () => {
    setStep("PRIORITY")
  }

  const handleQ1No = () => {
    setStep("Q2")
  }

  const handleQ2Yes = () => {
    setStep("DELEGATE_DETAILS")
  }

  const handleQ2No = () => {
    createTask("trash")
    setStep("IGNORED_MESSAGE")
  }

  const handlePrioritySelect = (priority: Priority) => {
    setSelectedPriority(priority)
    createTask("self_handle", priority)
    resetAndClose()
  }

  const handleDelegateComplete = () => {
    createTask("delegate")
    resetAndClose()
  }

  const copyDelegateMessage = async () => {
    const message = `${deadline}までに、${definitionOfDone}の状態にしてください`
    await navigator.clipboard.writeText(message)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && resetAndClose()}>
      <DialogContent className="sm:max-w-md rounded-xl shadow-sm border-border/50">
        <DialogHeader>
          <DialogTitle className="text-lg font-medium tracking-wide text-foreground flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" strokeWidth={1.5} />
            仕分けウィザード
          </DialogTitle>
          <DialogDescription className="text-muted-foreground leading-relaxed">「{taskContent}」</DialogDescription>
        </DialogHeader>

        {step === "Q1" && (
          <div className="space-y-4 py-4">
            <p className="text-foreground leading-relaxed font-medium">判断・例外対応が必要ですか？</p>
            <div className="flex gap-3">
              <Button
                onClick={handleQ1Yes}
                className="flex-1 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200"
                variant="outline"
              >
                <Brain className="w-4 h-4 mr-2" strokeWidth={1.5} />
                はい、自分で判断する
              </Button>
              <Button onClick={handleQ1No} className="flex-1 rounded-xl bg-transparent" variant="outline">
                いいえ
              </Button>
            </div>
          </div>
        )}

        {step === "Q2" && (
          <div className="space-y-4 py-4">
            <p className="text-foreground leading-relaxed font-medium">放置すると事故りますか？</p>
            <div className="flex gap-3">
              <Button
                onClick={handleQ2Yes}
                className="flex-1 rounded-xl bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200"
                variant="outline"
              >
                <Users className="w-4 h-4 mr-2" strokeWidth={1.5} />
                はい、誰かに委任する
              </Button>
              <Button
                onClick={handleQ2No}
                className="flex-1 rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-200"
                variant="outline"
              >
                <Archive className="w-4 h-4 mr-2" strokeWidth={1.5} />
                いいえ、無視する
              </Button>
            </div>
          </div>
        )}

        {step === "PRIORITY" && (
          <div className="space-y-4 py-4">
            <p className="text-foreground leading-relaxed font-medium">優先度を選択してください</p>
            <div className="grid grid-cols-2 gap-3">
              {priorities.map((priority) => (
                <Button
                  key={priority.value}
                  onClick={() => handlePrioritySelect(priority.value)}
                  className={`rounded-xl border ${priority.color} hover:opacity-80`}
                  variant="outline"
                >
                  {priority.label}
                </Button>
              ))}
            </div>
          </div>
        )}

        {step === "DELEGATE_DETAILS" && (
          <div className="space-y-4 py-4">
            <div className="space-y-3">
              <label className="text-sm font-medium text-foreground">期限 (Deadline)</label>
              <Input
                placeholder="例: 今週金曜日まで"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-3">
              <label className="text-sm font-medium text-foreground">期待値 (Definition of Done)</label>
              <Input
                placeholder="例: レポートが完成している"
                value={definitionOfDone}
                onChange={(e) => setDefinitionOfDone(e.target.value)}
                className="rounded-xl"
              />
            </div>

            {deadline && definitionOfDone && (
              <div className="mt-4 p-4 bg-amber-50 rounded-xl border border-amber-200">
                <p className="text-sm text-amber-800 leading-relaxed mb-3">
                  「{deadline}までに、{definitionOfDone}の状態にしてください」
                </p>
                <Button
                  onClick={copyDelegateMessage}
                  size="sm"
                  className="rounded-lg bg-amber-100 text-amber-700 hover:bg-amber-200 border border-amber-300"
                  variant="outline"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 mr-2" strokeWidth={1.5} />
                      コピーしました
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" strokeWidth={1.5} />
                      コピー
                    </>
                  )}
                </Button>
              </div>
            )}

            <Button
              onClick={handleDelegateComplete}
              className="w-full rounded-xl mt-4"
              disabled={!deadline || !definitionOfDone}
            >
              委任タスクを追加
            </Button>
          </div>
        )}

        {step === "IGNORED_MESSAGE" && (
          <div className="space-y-4 py-6 text-center">
            <div className="w-16 h-16 mx-auto bg-green-50 rounded-full flex items-center justify-center">
              <Check className="w-8 h-8 text-green-600" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-lg font-medium text-foreground">時間を守りました</p>
              <p className="text-sm text-muted-foreground mt-1">このタスクはアーカイブされました</p>
            </div>
            <Button onClick={resetAndClose} className="rounded-xl">
              閉じる
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
