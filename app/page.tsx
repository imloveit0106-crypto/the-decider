"use client"

import { useRef, useEffect, useState } from "react"
import { HubPanel, type HubPanelHandle } from "@/components/hub-panel"
import { JudgmentStack } from "@/components/judgment-stack"
import { ExternalLog } from "@/components/external-log"
import { DndContextProvider } from "@/components/dnd-context-provider"
import { CommandPalette } from "@/components/command-palette"
import { MobileView } from "@/components/mobile-view"
import { useThemeStore } from "@/lib/store"
import { useMediaQuery } from "@/hooks/use-media-query"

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
