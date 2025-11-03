"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Edit, Trash2, Play, MousePointer, Zap } from "lucide-react"
import type { DesignElement } from "@/app/page"

export interface ElementState {
  id: string
  name: string
  isDefault: boolean
  properties: Partial<DesignElement>
  trigger?: "default" | "hover" | "pressed" | "focused" | "disabled" | "custom"
}

export interface StateTransition {
  id: string
  fromStateId: string
  toStateId: string
  trigger: "click" | "hover" | "timer" | "scroll" | "key"
  duration: number
  easing: "ease" | "ease-in" | "ease-out" | "ease-in-out" | "spring" | "bounce"
  delay?: number
  conditions?: Record<string, any>
}

interface ElementStatesManagerProps {
  selectedElement: DesignElement | null
  onUpdateElement: (id: string, updates: Partial<DesignElement>) => void
  onCreateTransition: (transition: StateTransition) => void
}

const DEFAULT_STATES: Omit<ElementState, "properties">[] = [
  { id: "default", name: "Default", isDefault: true, trigger: "default" },
  { id: "hover", name: "Hover", isDefault: false, trigger: "hover" },
  { id: "pressed", name: "Pressed", isDefault: false, trigger: "pressed" },
  { id: "focused", name: "Focused", isDefault: false, trigger: "focused" },
  { id: "disabled", name: "Disabled", isDefault: false, trigger: "disabled" },
]

const TRIGGER_ICONS = {
  default: MousePointer,
  hover: MousePointer,
  pressed: MousePointer,
  focused: MousePointer,
  disabled: MousePointer,
  custom: Zap,
}

export function ElementStatesManager({
  selectedElement,
  onUpdateElement,
  onCreateTransition,
}: ElementStatesManagerProps) {
  const [elementStates, setElementStates] = useState<ElementState[]>(() => {
    if (!selectedElement) return []

    return DEFAULT_STATES.map((state) => ({
      ...state,
      properties: state.isDefault
        ? {
            x: selectedElement.x,
            y: selectedElement.y,
            width: selectedElement.width,
            height: selectedElement.height,
            opacity: selectedElement.opacity,
            fill: selectedElement.fill,
            stroke: selectedElement.stroke,
            rotation: selectedElement.rotation,
          }
        : {},
    }))
  })

  const [activeStateId, setActiveStateId] = useState("default")
  const [isCreateStateOpen, setIsCreateStateOpen] = useState(false)
  const [newStateName, setNewStateName] = useState("")
  const [transitions, setTransitions] = useState<StateTransition[]>([])
  const [isPrototyping, setIsPrototyping] = useState(false)

  const activeState = elementStates.find((state) => state.id === activeStateId)

  const createState = useCallback(() => {
    if (!newStateName.trim() || !selectedElement) return

    const newState: ElementState = {
      id: `state-${Date.now()}`,
      name: newStateName.trim(),
      isDefault: false,
      trigger: "custom",
      properties: {
        x: selectedElement.x,
        y: selectedElement.y,
        width: selectedElement.width,
        height: selectedElement.height,
        opacity: selectedElement.opacity,
        fill: selectedElement.fill,
        stroke: selectedElement.stroke,
        rotation: selectedElement.rotation,
      },
    }

    setElementStates((prev) => [...prev, newState])
    setNewStateName("")
    setIsCreateStateOpen(false)
    setActiveStateId(newState.id)
  }, [newStateName, selectedElement])

  const updateStateProperties = useCallback((stateId: string, properties: Partial<DesignElement>) => {
    setElementStates((prev) =>
      prev.map((state) =>
        state.id === stateId ? { ...state, properties: { ...state.properties, ...properties } } : state,
      ),
    )
  }, [])

  const deleteState = useCallback(
    (stateId: string) => {
      if (stateId === "default") return // Can't delete default state

      setElementStates((prev) => prev.filter((state) => state.id !== stateId))
      setTransitions((prev) => prev.filter((t) => t.fromStateId !== stateId && t.toStateId !== stateId))

      if (activeStateId === stateId) {
        setActiveStateId("default")
      }
    },
    [activeStateId],
  )

  const applyStateToElement = useCallback(
    (stateId: string) => {
      if (!selectedElement) return

      const state = elementStates.find((s) => s.id === stateId)
      if (!state) return

      onUpdateElement(selectedElement.id, state.properties)
      setActiveStateId(stateId)
    },
    [selectedElement, elementStates, onUpdateElement],
  )

  const createTransition = useCallback(
    (fromStateId: string, toStateId: string) => {
      const newTransition: StateTransition = {
        id: `transition-${Date.now()}`,
        fromStateId,
        toStateId,
        trigger: "click",
        duration: 300,
        easing: "ease-out",
      }

      setTransitions((prev) => [...prev, newTransition])
      onCreateTransition(newTransition)
    },
    [onCreateTransition],
  )

  const captureCurrentState = useCallback(() => {
    if (!selectedElement || !activeState) return

    const currentProperties = {
      x: selectedElement.x,
      y: selectedElement.y,
      width: selectedElement.width,
      height: selectedElement.height,
      opacity: selectedElement.opacity,
      fill: selectedElement.fill,
      stroke: selectedElement.stroke,
      rotation: selectedElement.rotation,
    }

    updateStateProperties(activeStateId, currentProperties)
  }, [selectedElement, activeState, activeStateId, updateStateProperties])

  if (!selectedElement) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Element States</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Select an element to manage its states</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Element States
          <div className="flex items-center gap-2">
            <Button
              variant={isPrototyping ? "default" : "outline"}
              size="sm"
              onClick={() => setIsPrototyping(!isPrototyping)}
            >
              <Play className="w-4 h-4 mr-1" />
              {isPrototyping ? "Exit" : "Preview"}
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* States List */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>States</Label>
            <Dialog open={isCreateStateOpen} onOpenChange={setIsCreateStateOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Plus className="w-4 h-4 mr-1" />
                  Add State
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New State</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="state-name">State Name</Label>
                    <Input
                      id="state-name"
                      value={newStateName}
                      onChange={(e) => setNewStateName(e.target.value)}
                      placeholder="e.g., Loading, Success, Error"
                      className="mt-1"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsCreateStateOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={createState} disabled={!newStateName.trim()}>
                      Create State
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {elementStates.map((state) => {
              const TriggerIcon = TRIGGER_ICONS[state.trigger || "custom"]
              const isActive = activeStateId === state.id

              return (
                <div
                  key={state.id}
                  className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-colors ${
                    isActive ? "border-blue-500 bg-blue-50" : "hover:bg-gray-50"
                  }`}
                  onClick={() => applyStateToElement(state.id)}
                >
                  <div className="flex items-center gap-2">
                    <TriggerIcon className="w-4 h-4 text-gray-500" />
                    <div>
                      <div className="font-medium text-sm">{state.name}</div>
                      {state.isDefault && (
                        <Badge variant="secondary" className="text-xs">
                          Default
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {isActive && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          captureCurrentState()
                        }}
                        title="Capture current element state"
                      >
                        <Edit className="w-3 h-3" />
                      </Button>
                    )}

                    {!state.isDefault && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          deleteState(state.id)
                        }}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Current State Properties */}
        {activeState && (
          <div className="space-y-2">
            <Label>Current State: {activeState.name}</Label>
            <div className="p-3 bg-gray-50 rounded-lg space-y-2">
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>X: {activeState.properties.x || 0}</div>
                <div>Y: {activeState.properties.y || 0}</div>
                <div>W: {activeState.properties.width || 0}</div>
                <div>H: {activeState.properties.height || 0}</div>
                <div>Opacity: {(activeState.properties.opacity || 1).toFixed(2)}</div>
                <div>Rotation: {activeState.properties.rotation || 0}°</div>
              </div>
              <Button variant="outline" size="sm" onClick={captureCurrentState} className="w-full bg-transparent">
                Update from Current Element
              </Button>
            </div>
          </div>
        )}

        {/* Transitions */}
        <div className="space-y-2">
          <Label>Transitions ({transitions.length})</Label>

          {elementStates.length > 1 && (
            <div className="space-y-2">
              {elementStates.map((fromState) => (
                <div key={fromState.id} className="space-y-1">
                  {elementStates
                    .filter((toState) => toState.id !== fromState.id)
                    .map((toState) => {
                      const existingTransition = transitions.find(
                        (t) => t.fromStateId === fromState.id && t.toStateId === toState.id,
                      )

                      return (
                        <div
                          key={`${fromState.id}-${toState.id}`}
                          className="flex items-center justify-between p-2 border rounded text-sm"
                        >
                          <span>
                            {fromState.name} → {toState.name}
                          </span>

                          {existingTransition ? (
                            <Badge variant="default" className="text-xs">
                              {existingTransition.trigger} • {existingTransition.duration}ms
                            </Badge>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => createTransition(fromState.id, toState.id)}
                            >
                              <Plus className="w-3 h-3" />
                            </Button>
                          )}
                        </div>
                      )
                    })}
                </div>
              ))}
            </div>
          )}

          {elementStates.length <= 1 && (
            <p className="text-xs text-muted-foreground">Create more states to add transitions between them</p>
          )}
        </div>

        {/* Prototyping Mode */}
        {isPrototyping && (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Play className="w-4 h-4 text-blue-600" />
              <span className="font-medium text-blue-900">Prototyping Mode</span>
            </div>
            <p className="text-sm text-blue-700 mb-3">Click on states above to see transitions in real-time</p>
            <div className="flex gap-2">
              {elementStates.map((state) => (
                <Button
                  key={state.id}
                  variant={activeStateId === state.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => applyStateToElement(state.id)}
                >
                  {state.name}
                </Button>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
