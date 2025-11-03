"use client"

import { Button } from "@/components/ui/button"
import { ChevronRight, Home, Component } from "lucide-react"

interface ComponentBreadcrumbProps {
  isComponentMode: boolean
  currentComponent: { id: string; name: string } | null
  onExitComponentMode: () => void
}

export function ComponentBreadcrumb({
  isComponentMode,
  currentComponent,
  onExitComponentMode,
}: ComponentBreadcrumbProps) {
  if (!isComponentMode || !currentComponent) return null

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 border-b border-blue-200">
      <Button
        variant="ghost"
        size="sm"
        onClick={onExitComponentMode}
        className="h-8 px-2 text-blue-700 hover:text-blue-900 hover:bg-blue-100"
      >
        <Home className="w-4 h-4 mr-1" />
        Main Canvas
      </Button>

      <ChevronRight className="w-4 h-4 text-blue-400" />

      <div className="flex items-center gap-2 px-2 py-1 bg-blue-100 rounded-md">
        <Component className="w-4 h-4 text-blue-700" />
        <span className="text-sm font-medium text-blue-900">Editing: {currentComponent.name}</span>
      </div>

      <div className="ml-auto">
        <Button
          variant="outline"
          size="sm"
          onClick={onExitComponentMode}
          className="h-8 text-blue-700 border-blue-300 hover:bg-blue-100 bg-transparent"
        >
          Exit Component
        </Button>
      </div>
    </div>
  )
}
