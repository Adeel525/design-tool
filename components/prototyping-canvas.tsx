"use client"

import { useState, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Play, Pause, RotateCcw, MousePointer } from "lucide-react"
import type { DesignElement } from "@/app/page"
import type { ElementState, StateTransition } from "./element-states-manager"

interface PrototypingCanvasProps {
  elements: DesignElement[]
  elementStates: Record<string, ElementState[]>
  transitions: Record<string, StateTransition[]>
  onUpdateElement: (id: string, updates: Partial<DesignElement>) => void
  isActive: boolean
  onToggle: () => void
}

export function PrototypingCanvas({
  elements,
  elementStates,
  transitions,
  onUpdateElement,
  isActive,
  onToggle,
}: PrototypingCanvasProps) {
  const [currentStates, setCurrentStates] = useState<Record<string, string>>({})
  const [isPlaying, setIsPlaying] = useState(false)
  const [interactionLog, setInteractionLog] = useState<
    Array<{
      id: string
      elementId: string
      fromState: string
      toState: string
      trigger: string
      timestamp: number
    }>
  >([])

  // Initialize current states to default for all elements
  useEffect(() => {
    const initialStates: Record<string, string> = {}
    elements.forEach((element) => {
      const states = elementStates[element.id]
      if (states) {
        const defaultState = states.find((s) => s.isDefault) || states[0]
        if (defaultState) {
          initialStates[element.id] = defaultState.id
        }
      }
    })
    setCurrentStates(initialStates)
  }, [elements, elementStates])

  const executeTransition = useCallback(
    (elementId: string, transition: StateTransition) => {
      const states = elementStates[elementId]
      if (!states) return

      const toState = states.find((s) => s.id === transition.toStateId)
      if (!toState) return

      // Log the interaction
      const logEntry = {
        id: `log-${Date.now()}`,
        elementId,
        fromState: transition.fromStateId,
        toState: transition.toStateId,
        trigger: transition.trigger,
        timestamp: Date.now(),
      }
      setInteractionLog((prev) => [...prev.slice(-9), logEntry])

      // Update current state
      setCurrentStates((prev) => ({
        ...prev,
        [elementId]: transition.toStateId,
      }))

      // Apply state properties to element with animation
      if (toState.properties) {
        // Create smooth transition
        const duration = transition.duration || 300
        const startTime = performance.now()

        const element = elements.find((e) => e.id === elementId)
        if (!element) return

        const fromState = states.find((s) => s.id === transition.fromStateId)
        const fromProps = fromState?.properties || {}
        const toProps = toState.properties

        const animate = (currentTime: number) => {
          const elapsed = currentTime - startTime
          const progress = Math.min(elapsed / duration, 1)

          // Apply easing
          const easedProgress = applyEasing(progress, transition.easing)

          // Interpolate properties
          const interpolatedProps: Partial<DesignElement> = {}

          Object.keys(toProps).forEach((key) => {
            const fromValue = (fromProps as any)[key] ?? (element as any)[key]
            const toValue = (toProps as any)[key]

            if (typeof fromValue === "number" && typeof toValue === "number") {
              ;(interpolatedProps as any)[key] = fromValue + (toValue - fromValue) * easedProgress
            } else {
              ;(interpolatedProps as any)[key] = easedProgress < 0.5 ? fromValue : toValue
            }
          })

          onUpdateElement(elementId, interpolatedProps)

          if (progress < 1) {
            requestAnimationFrame(animate)
          }
        }

        requestAnimationFrame(animate)
      }
    },
    [elementStates, elements, onUpdateElement],
  )

  const applyEasing = (t: number, easing: StateTransition["easing"]): number => {
    switch (easing) {
      case "ease-in":
        return t * t
      case "ease-out":
        return 1 - (1 - t) * (1 - t)
      case "ease-in-out":
        return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
      case "spring":
        return 1 - Math.cos(t * Math.PI * 2.5) * Math.exp(-t * 6)
      case "bounce":
        if (t < 1 / 2.75) {
          return 7.5625 * t * t
        } else if (t < 2 / 2.75) {
          return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75
        } else if (t < 2.5 / 2.75) {
          return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375
        } else {
          return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375
        }
      default:
        return t
    }
  }

  const handleElementInteraction = useCallback(
    (elementId: string, trigger: StateTransition["trigger"]) => {
      const elementTransitions = transitions[elementId]
      if (!elementTransitions) return

      const currentStateId = currentStates[elementId]
      if (!currentStateId) return

      const applicableTransition = elementTransitions.find(
        (t) => t.fromStateId === currentStateId && t.trigger === trigger,
      )

      if (applicableTransition) {
        executeTransition(elementId, applicableTransition)
      }
    },
    [transitions, currentStates, executeTransition],
  )

  const resetToDefaults = useCallback(() => {
    const defaultStates: Record<string, string> = {}

    elements.forEach((element) => {
      const states = elementStates[element.id]
      if (states) {
        const defaultState = states.find((s) => s.isDefault) || states[0]
        if (defaultState) {
          defaultStates[element.id] = defaultState.id
          if (defaultState.properties) {
            onUpdateElement(element.id, defaultState.properties)
          }
        }
      }
    })

    setCurrentStates(defaultStates)
    setInteractionLog([])
  }, [elements, elementStates, onUpdateElement])

  if (!isActive) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Prototyping</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center space-y-4">
            <div className="text-muted-foreground">
              <MousePointer className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>Enter prototyping mode to test your element states and transitions</p>
            </div>
            <Button onClick={onToggle}>
              <Play className="w-4 h-4 mr-2" />
              Start Prototyping
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Prototyping Mode
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={resetToDefaults}>
              <RotateCcw className="w-4 h-4 mr-1" />
              Reset
            </Button>
            <Button variant="outline" size="sm" onClick={onToggle}>
              <Pause className="w-4 h-4 mr-1" />
              Exit
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current States */}
        <div>
          <h4 className="font-medium mb-2">Current States</h4>
          <div className="space-y-2">
            {elements.map((element) => {
              const states = elementStates[element.id]
              const currentStateId = currentStates[element.id]
              const currentState = states?.find((s) => s.id === currentStateId)

              if (!states || states.length <= 1) return null

              return (
                <div key={element.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <span className="text-sm font-medium">
                    {element.type} #{element.id.slice(-4)}
                  </span>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {currentState?.name || "Unknown"}
                    </Badge>
                    <div className="flex gap-1">
                      {states.map((state) => (
                        <Button
                          key={state.id}
                          variant={currentStateId === state.id ? "default" : "ghost"}
                          size="sm"
                          onClick={() => {
                            const transition = transitions[element.id]?.find(
                              (t) => t.fromStateId === currentStateId && t.toStateId === state.id,
                            )
                            if (transition) {
                              executeTransition(element.id, transition)
                            } else {
                              // Direct state change if no transition defined
                              setCurrentStates((prev) => ({ ...prev, [element.id]: state.id }))
                              if (state.properties) {
                                onUpdateElement(element.id, state.properties)
                              }
                            }
                          }}
                          className="h-6 px-2 text-xs"
                        >
                          {state.name}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Interaction Triggers */}
        <div>
          <h4 className="font-medium mb-2">Test Interactions</h4>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                elements.forEach((element) => {
                  handleElementInteraction(element.id, "click")
                })
              }}
            >
              <MousePointer className="w-4 h-4 mr-1" />
              Click All
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                elements.forEach((element) => {
                  handleElementInteraction(element.id, "hover")
                })
              }}
            >
              <MousePointer className="w-4 h-4 mr-1" />
              Hover All
            </Button>
          </div>
        </div>

        {/* Interaction Log */}
        {interactionLog.length > 0 && (
          <div>
            <h4 className="font-medium mb-2">Interaction Log</h4>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {interactionLog
                .slice()
                .reverse()
                .map((log) => (
                  <div key={log.id} className="text-xs p-2 bg-gray-50 rounded">
                    <span className="font-medium">#{log.elementId.slice(-4)}</span>{" "}
                    <span className="text-muted-foreground">
                      {log.fromState} → {log.toState}
                    </span>{" "}
                    <Badge variant="secondary" className="text-xs">
                      {log.trigger}
                    </Badge>
                  </div>
                ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
