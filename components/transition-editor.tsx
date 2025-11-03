"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Play, Trash2, ArrowRight, MousePointer, Timer, Keyboard, ScrollText } from "lucide-react"
import type { StateTransition } from "./element-states-manager"

interface TransitionEditorProps {
  transitions: StateTransition[]
  onUpdateTransition: (transitionId: string, updates: Partial<StateTransition>) => void
  onDeleteTransition: (transitionId: string) => void
  onPreviewTransition: (transition: StateTransition) => void
  elementStates: Array<{ id: string; name: string }>
}

const TRIGGER_OPTIONS = [
  { value: "click", label: "Click", icon: MousePointer },
  { value: "hover", label: "Hover", icon: MousePointer },
  { value: "timer", label: "Timer", icon: Timer },
  { value: "scroll", label: "Scroll", icon: ScrollText },
  { value: "key", label: "Key Press", icon: Keyboard },
]

const EASING_OPTIONS = [
  { value: "ease", label: "Ease" },
  { value: "ease-in", label: "Ease In" },
  { value: "ease-out", label: "Ease Out" },
  { value: "ease-in-out", label: "Ease In Out" },
  { value: "spring", label: "Spring" },
  { value: "bounce", label: "Bounce" },
]

export function TransitionEditor({
  transitions,
  onUpdateTransition,
  onDeleteTransition,
  onPreviewTransition,
  elementStates,
}: TransitionEditorProps) {
  const [selectedTransitionId, setSelectedTransitionId] = useState<string | null>(null)

  const selectedTransition = transitions.find((t) => t.id === selectedTransitionId)

  const getStateName = useCallback(
    (stateId: string) => {
      return elementStates.find((s) => s.id === stateId)?.name || stateId
    },
    [elementStates],
  )

  const updateTransition = useCallback(
    (updates: Partial<StateTransition>) => {
      if (!selectedTransitionId) return
      onUpdateTransition(selectedTransitionId, updates)
    },
    [selectedTransitionId, onUpdateTransition],
  )

  if (transitions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Transitions</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Create element states to add transitions between them</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Transitions ({transitions.length})</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Transitions List */}
        <div className="space-y-2">
          {transitions.map((transition) => {
            const TriggerIcon = TRIGGER_OPTIONS.find((opt) => opt.value === transition.trigger)?.icon || MousePointer
            const isSelected = selectedTransitionId === transition.id

            return (
              <div
                key={transition.id}
                className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-colors ${
                  isSelected ? "border-blue-500 bg-blue-50" : "hover:bg-gray-50"
                }`}
                onClick={() => setSelectedTransitionId(transition.id)}
              >
                <div className="flex items-center gap-2">
                  <TriggerIcon className="w-4 h-4 text-gray-500" />
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium">{getStateName(transition.fromStateId)}</span>
                    <ArrowRight className="w-3 h-3 text-gray-400" />
                    <span className="font-medium">{getStateName(transition.toStateId)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">
                    {transition.trigger}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {transition.duration}ms
                  </Badge>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      onPreviewTransition(transition)
                    }}
                  >
                    <Play className="w-3 h-3" />
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      onDeleteTransition(transition.id)
                    }}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            )
          })}
        </div>

        {/* Transition Editor */}
        {selectedTransition && (
          <div className="space-y-4 p-4 border rounded-lg bg-gray-50">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">
                {getStateName(selectedTransition.fromStateId)} → {getStateName(selectedTransition.toStateId)}
              </h4>
              <Button variant="outline" size="sm" onClick={() => onPreviewTransition(selectedTransition)}>
                <Play className="w-3 h-3 mr-1" />
                Preview
              </Button>
            </div>

            <Tabs defaultValue="timing" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="timing">Timing</TabsTrigger>
                <TabsTrigger value="trigger">Trigger</TabsTrigger>
                <TabsTrigger value="advanced">Advanced</TabsTrigger>
              </TabsList>

              <TabsContent value="timing" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Duration (ms)</Label>
                    <Input
                      type="number"
                      value={selectedTransition.duration}
                      onChange={(e) => updateTransition({ duration: Number(e.target.value) })}
                      min={50}
                      max={2000}
                      step={50}
                    />
                  </div>

                  <div>
                    <Label>Delay (ms)</Label>
                    <Input
                      type="number"
                      value={selectedTransition.delay || 0}
                      onChange={(e) => updateTransition({ delay: Number(e.target.value) })}
                      min={0}
                      max={1000}
                      step={50}
                    />
                  </div>
                </div>

                <div>
                  <Label>Easing</Label>
                  <Select
                    value={selectedTransition.easing}
                    onValueChange={(value: StateTransition["easing"]) => updateTransition({ easing: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EASING_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Easing Preview */}
                <div className="p-3 bg-white rounded border">
                  <Label className="text-xs text-muted-foreground">Easing Preview</Label>
                  <div className="mt-2 h-8 bg-gray-100 rounded relative overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded transition-all duration-1000"
                      style={{
                        width: "20px",
                        transitionTimingFunction:
                          selectedTransition.easing === "spring"
                            ? "cubic-bezier(0.68, -0.55, 0.265, 1.55)"
                            : selectedTransition.easing,
                      }}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="trigger" className="space-y-4">
                <div>
                  <Label>Trigger Type</Label>
                  <Select
                    value={selectedTransition.trigger}
                    onValueChange={(value: StateTransition["trigger"]) => updateTransition({ trigger: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TRIGGER_OPTIONS.map((option) => {
                        const IconComponent = option.icon
                        return (
                          <SelectItem key={option.value} value={option.value}>
                            <div className="flex items-center gap-2">
                              <IconComponent className="w-4 h-4" />
                              {option.label}
                            </div>
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                </div>

                {selectedTransition.trigger === "timer" && (
                  <div>
                    <Label>Timer Duration (ms)</Label>
                    <Input
                      type="number"
                      value={selectedTransition.conditions?.timerDuration || 1000}
                      onChange={(e) =>
                        updateTransition({
                          conditions: {
                            ...selectedTransition.conditions,
                            timerDuration: Number(e.target.value),
                          },
                        })
                      }
                      min={100}
                      max={10000}
                      step={100}
                    />
                  </div>
                )}

                {selectedTransition.trigger === "key" && (
                  <div>
                    <Label>Key</Label>
                    <Input
                      type="text"
                      value={selectedTransition.conditions?.key || ""}
                      onChange={(e) =>
                        updateTransition({
                          conditions: {
                            ...selectedTransition.conditions,
                            key: e.target.value,
                          },
                        })
                      }
                      placeholder="e.g., Enter, Space, Escape"
                    />
                  </div>
                )}
              </TabsContent>

              <TabsContent value="advanced" className="space-y-4">
                <div className="text-sm text-muted-foreground">
                  Advanced transition settings and conditions will be available here.
                </div>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
