"use client"

import { useRef, useEffect, useState } from "react"
import { HubPanel, type HubPanelHandle } from "@/src/features/judgment/hub-panel"
import { JudgmentStack } from "@/src/features/judgment/judgment-stack"
import { ExternalLog } from "@/src/features/judgment/external-log"
import { DndContextProvider } from "@/src/features/judgment/dnd-context-provider"
import { CommandPalette } from "@/src/features/judgment/command-palette"
import { MobileView } from "@/src/features/judgment/mobile-view"
import { useThemeStore } from "@/src/store/taskStore"
import { useMediaQuery } from "@/src/hooks/use-media-query"

export default function Home() {
  const hubPanelRef = useRef<HubPanelHandle>(null)
  const { isDark } = useThemeStore()
  const isMobile = useMediaQuery("(max-width: 768px)")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) {
      document.documentElement.classList.toggle("dark", isDark)
    }
  }, [isDark, mounted])

  const handleFocusInput = () => {
    hubPanelRef.current?.focusInput()
  }

  // Prevent hydration mismatch
  if (!mounted) {
    return null
  }

  if (isMobile) {
    return (
      <main className="h-screen w-screen overflow-hidden bg-background">
        <MobileView />
        <CommandPalette onFocusInput={handleFocusInput} />
      </main>
    )
  }

  return (
    <DndContextProvider>
      <main className="h-screen w-screen overflow-hidden">
        <div className="h-full grid grid-cols-1 md:grid-cols-3 divide-x divide-border/50">
          {/* Left: The Hub / Input */}
          <div className="h-full overflow-hidden bg-background">
            <HubPanel ref={hubPanelRef} />
          </div>

          {/* Center: Judgment Stack (pending tasks for drag) */}
          <div className="h-full overflow-hidden">
            <JudgmentStack />
          </div>

          {/* Right: Delegated & Ignored */}
          <div className="h-full overflow-hidden bg-background">
            <ExternalLog />
          </div>
        </div>
      </main>
      <CommandPalette onFocusInput={handleFocusInput} />
    </DndContextProvider>
  )
}
