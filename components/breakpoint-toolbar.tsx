"use client"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Smartphone, Tablet, Monitor, Plus, Settings, Copy } from "lucide-react"
import type { ResponsiveBreakpoint, BreakpointFrame } from "@/types"

interface BreakpointToolbarProps {
  breakpoints: ResponsiveBreakpoint[]
  breakpointFrames: BreakpointFrame[]
  activeBreakpoint: string
  activeFrameId: string | null
  selectedFrameId: string | null
  onBreakpointChange: (breakpointId: string) => void
  onCreateBreakpoint: (sourceFrameId: string, targetBreakpoint: ResponsiveBreakpoint) => void
  onAddBreakpoint: () => void
  onEditBreakpoints: () => void
  showOverlay: boolean
  onToggleOverlay: (show: boolean) => void
}

const breakpointIcons = {
  mobile: Smartphone,
  tablet: Tablet,
  desktop: Monitor,
}

export function BreakpointToolbar({
  breakpoints,
  breakpointFrames,
  activeBreakpoint,
  activeFrameId,
  selectedFrameId,
  onBreakpointChange,
  onCreateBreakpoint,
  onAddBreakpoint,
  onEditBreakpoints,
  showOverlay,
  onToggleOverlay,
}: BreakpointToolbarProps) {
  const activeBreakpointData = breakpoints.find((bp) => bp.id === activeBreakpoint)
  const activeFrame = breakpointFrames.find((frame) => frame.id === activeFrameId)

  const handleCreateBreakpoint = (targetBreakpointId: string) => {
    if (!selectedFrameId) return

    const targetBreakpoint = breakpoints.find((bp) => bp.id === targetBreakpointId)
    if (targetBreakpoint) {
      onCreateBreakpoint(selectedFrameId, targetBreakpoint)
    }
  }

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-background border-b">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-muted-foreground">Breakpoint:</span>
        <Select value={activeBreakpoint} onValueChange={onBreakpointChange}>
          <SelectTrigger className="w-[140px] h-8">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {breakpoints.map((breakpoint) => {
              const IconComponent = breakpointIcons[breakpoint.id as keyof typeof breakpointIcons] || Monitor
              const frameCount = breakpointFrames.filter((f) => f.breakpointId === breakpoint.id).length
              return (
                <SelectItem key={breakpoint.id} value={breakpoint.id}>
                  <div className="flex items-center gap-2">
                    <IconComponent className="w-4 h-4" />
                    <span>{breakpoint.name}</span>
                    <Badge variant="secondary" className="text-xs">
                      {breakpoint.width}px
                    </Badge>
                    {frameCount > 0 && (
                      <Badge variant="outline" className="text-xs">
                        {frameCount} frame{frameCount > 1 ? "s" : ""}
                      </Badge>
                    )}
                  </div>
                </SelectItem>
              )
            })}
          </SelectContent>
        </Select>
      </div>

      <Separator orientation="vertical" className="h-6" />

      {selectedFrameId && (
        <>
          <div className="flex items-center gap-1">
            <span className="text-sm text-muted-foreground">Create:</span>
            <Select onValueChange={handleCreateBreakpoint}>
              <SelectTrigger className="w-[120px] h-8">
                <SelectValue placeholder="Breakpoint" />
              </SelectTrigger>
              <SelectContent>
                {breakpoints
                  .filter(
                    (bp) =>
                      !breakpointFrames.some((f) => f.breakpointId === bp.id && f.parentFrameId === selectedFrameId),
                  )
                  .map((breakpoint) => {
                    const IconComponent = breakpointIcons[breakpoint.id as keyof typeof breakpointIcons] || Monitor
                    return (
                      <SelectItem key={breakpoint.id} value={breakpoint.id}>
                        <div className="flex items-center gap-2">
                          <Copy className="w-3 h-3" />
                          <IconComponent className="w-4 h-4" />
                          <span>{breakpoint.name}</span>
                        </div>
                      </SelectItem>
                    )
                  })}
              </SelectContent>
            </Select>
          </div>
          <Separator orientation="vertical" className="h-6" />
        </>
      )}

      <div className="flex items-center gap-1">
        <Button
          variant={showOverlay ? "default" : "ghost"}
          size="sm"
          onClick={() => onToggleOverlay(!showOverlay)}
          className="h-8"
        >
          Show Bounds
        </Button>

        <Button variant="ghost" size="sm" onClick={onAddBreakpoint} className="h-8">
          <Plus className="w-4 h-4" />
        </Button>

        <Button variant="ghost" size="sm" onClick={onEditBreakpoints} className="h-8">
          <Settings className="w-4 h-4" />
        </Button>
      </div>

      {activeFrame && (
        <div className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
          <span>{activeFrame.name}</span>
          <span>•</span>
          <span>{activeFrame.width}px</span>
          {activeFrame.height && (
            <>
              <span>×</span>
              <span>{activeFrame.height}px</span>
            </>
          )}
        </div>
      )}
    </div>
  )
}
