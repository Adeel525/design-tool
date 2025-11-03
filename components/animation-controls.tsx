"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Play, Pause, Plus, Trash2, Copy } from "lucide-react"
import type { DesignElement, Animation, Keyframe } from "@/types"

interface AnimationControlsProps {
  selectedElements: DesignElement[]
  onUpdateElement: (id: string, updates: Partial<DesignElement>) => void
  onAddAnimation: (elementId: string, animation: Animation) => void
  onPlayAnimation: (animation: Animation, elementId: string) => void
  isPlaying: boolean
  playbackTime: number
}

interface AnimationState {
  startPosition: { x: number; y: number }
  endPosition: { x: number; y: number }
  startSize: { width: number; height: number }
  endSize: { width: number; height: number }
  startOpacity: number
  endOpacity: number
  startRotation: number
  endRotation: number
  startScale: number
  endScale: number
}

const ANIMATION_PRESETS = [
  { id: "fade-in", name: "Fade In", description: "Element fades in from transparent" },
  { id: "fade-out", name: "Fade Out", description: "Element fades out to transparent" },
  { id: "slide-in-left", name: "Slide In Left", description: "Element slides in from the left" },
  { id: "slide-in-right", name: "Slide In Right", description: "Element slides in from the right" },
  { id: "slide-in-up", name: "Slide In Up", description: "Element slides in from above" },
  { id: "slide-in-down", name: "Slide In Down", description: "Element slides in from below" },
  { id: "scale-in", name: "Scale In", description: "Element scales up from small" },
  { id: "scale-out", name: "Scale Out", description: "Element scales down to small" },
  { id: "rotate-in", name: "Rotate In", description: "Element rotates in with scale" },
  { id: "bounce-in", name: "Bounce In", description: "Element bounces in with spring effect" },
  { id: "custom", name: "Custom", description: "Create your own animation" },
]

const EASING_OPTIONS = [
  { value: "linear", label: "Linear" },
  { value: "ease", label: "Ease" },
  { value: "ease-in", label: "Ease In" },
  { value: "ease-out", label: "Ease Out" },
  { value: "ease-in-out", label: "Ease In Out" },
  { value: "spring", label: "Spring" },
  { value: "bounce", label: "Bounce" },
]

export function AnimationControls({
  selectedElements,
  onUpdateElement,
  onAddAnimation,
  onPlayAnimation,
  isPlaying,
  playbackTime,
}: AnimationControlsProps) {
  const [selectedPreset, setSelectedPreset] = useState<string>("fade-in")
  const [duration, setDuration] = useState(500)
  const [easing, setEasing] = useState<Animation["easing"]>("ease-out")
  const [delay, setDelay] = useState(0)
  const [iterations, setIterations] = useState(1)

  const [animationState, setAnimationState] = useState<AnimationState>(() => {
    const firstElement = selectedElements[0]
    return {
      startPosition: { x: firstElement?.x || 0, y: firstElement?.y || 0 },
      endPosition: { x: firstElement?.x || 0, y: firstElement?.y || 0 },
      startSize: { width: firstElement?.width || 100, height: firstElement?.height || 100 },
      endSize: { width: firstElement?.width || 100, height: firstElement?.height || 100 },
      startOpacity: firstElement?.opacity || 1,
      endOpacity: firstElement?.opacity || 1,
      startRotation: firstElement?.rotation || 0,
      endRotation: firstElement?.rotation || 0,
      startScale: 1,
      endScale: 1,
    }
  })

  const [customKeyframes, setCustomKeyframes] = useState<Keyframe[]>([])

  const updateAnimationStateFromElement = useCallback(() => {
    const element = selectedElements[0]
    if (element) {
      setAnimationState({
        startPosition: { x: element.x, y: element.y },
        endPosition: { x: element.x, y: element.y },
        startSize: { width: element.width, height: element.height },
        endSize: { width: element.width, height: element.height },
        startOpacity: element.opacity || 1,
        endOpacity: element.opacity || 1,
        startRotation: element.rotation || 0,
        endRotation: element.rotation || 0,
        startScale: 1,
        endScale: 1,
      })
    }
  }, [selectedElements])

  const generateAnimation = useCallback((): Animation => {
    const element = selectedElements[0]
    if (!element) throw new Error("No element selected")

    let keyframes: Keyframe[] = []

    switch (selectedPreset) {
      case "fade-in":
        keyframes = [
          {
            id: "start",
            time: 0,
            properties: { ...element, opacity: 0 },
          },
          {
            id: "end",
            time: 100,
            properties: { ...element, opacity: animationState.endOpacity },
          },
        ]
        break

      case "fade-out":
        keyframes = [
          {
            id: "start",
            time: 0,
            properties: { ...element, opacity: animationState.startOpacity },
          },
          {
            id: "end",
            time: 100,
            properties: { ...element, opacity: 0 },
          },
        ]
        break

      case "slide-in-left":
        keyframes = [
          {
            id: "start",
            time: 0,
            properties: { ...element, x: animationState.startPosition.x - 200, opacity: 0 },
          },
          {
            id: "end",
            time: 100,
            properties: { ...element, x: animationState.endPosition.x, opacity: animationState.endOpacity },
          },
        ]
        break

      case "slide-in-right":
        keyframes = [
          {
            id: "start",
            time: 0,
            properties: { ...element, x: animationState.startPosition.x + 200, opacity: 0 },
          },
          {
            id: "end",
            time: 100,
            properties: { ...element, x: animationState.endPosition.x, opacity: animationState.endOpacity },
          },
        ]
        break

      case "slide-in-up":
        keyframes = [
          {
            id: "start",
            time: 0,
            properties: { ...element, y: animationState.startPosition.y - 200, opacity: 0 },
          },
          {
            id: "end",
            time: 100,
            properties: { ...element, y: animationState.endPosition.y, opacity: animationState.endOpacity },
          },
        ]
        break

      case "slide-in-down":
        keyframes = [
          {
            id: "start",
            time: 0,
            properties: { ...element, y: animationState.startPosition.y + 200, opacity: 0 },
          },
          {
            id: "end",
            time: 100,
            properties: { ...element, y: animationState.endPosition.y, opacity: animationState.endOpacity },
          },
        ]
        break

      case "scale-in":
        keyframes = [
          {
            id: "start",
            time: 0,
            properties: {
              ...element,
              width: element.width * 0.1,
              height: element.height * 0.1,
              opacity: 0,
              x: element.x + element.width * 0.45,
              y: element.y + element.height * 0.45,
            },
          },
          {
            id: "end",
            time: 100,
            properties: {
              ...element,
              width: animationState.endSize.width,
              height: animationState.endSize.height,
              opacity: animationState.endOpacity,
              x: animationState.endPosition.x,
              y: animationState.endPosition.y,
            },
          },
        ]
        break

      case "scale-out":
        keyframes = [
          {
            id: "start",
            time: 0,
            properties: { ...element },
          },
          {
            id: "end",
            time: 100,
            properties: {
              ...element,
              width: element.width * 0.1,
              height: element.height * 0.1,
              opacity: 0,
              x: element.x + element.width * 0.45,
              y: element.y + element.height * 0.45,
            },
          },
        ]
        break

      case "rotate-in":
        keyframes = [
          {
            id: "start",
            time: 0,
            properties: {
              ...element,
              rotation: animationState.startRotation - 180,
              width: element.width * 0.5,
              height: element.height * 0.5,
              opacity: 0,
              x: element.x + element.width * 0.25,
              y: element.y + element.height * 0.25,
            },
          },
          {
            id: "end",
            time: 100,
            properties: {
              ...element,
              rotation: animationState.endRotation,
              opacity: animationState.endOpacity,
            },
          },
        ]
        break

      case "bounce-in":
        keyframes = [
          {
            id: "start",
            time: 0,
            properties: {
              ...element,
              width: element.width * 0.3,
              height: element.height * 0.3,
              opacity: 0,
              x: element.x + element.width * 0.35,
              y: element.y + element.height * 0.35,
            },
          },
          {
            id: "bounce",
            time: 60,
            properties: {
              ...element,
              width: element.width * 1.1,
              height: element.height * 1.1,
              opacity: 1,
              x: element.x - element.width * 0.05,
              y: element.y - element.height * 0.05,
            },
          },
          {
            id: "end",
            time: 100,
            properties: { ...element, opacity: animationState.endOpacity },
          },
        ]
        break

      case "custom":
        keyframes =
          customKeyframes.length > 0
            ? customKeyframes
            : [
                {
                  id: "start",
                  time: 0,
                  properties: {
                    ...element,
                    x: animationState.startPosition.x,
                    y: animationState.startPosition.y,
                    width: animationState.startSize.width,
                    height: animationState.startSize.height,
                    opacity: animationState.startOpacity,
                    rotation: animationState.startRotation,
                  },
                },
                {
                  id: "end",
                  time: 100,
                  properties: {
                    ...element,
                    x: animationState.endPosition.x,
                    y: animationState.endPosition.y,
                    width: animationState.endSize.width,
                    height: animationState.endSize.height,
                    opacity: animationState.endOpacity,
                    rotation: animationState.endRotation,
                  },
                },
              ]
        break

      default:
        keyframes = [
          { id: "start", time: 0, properties: { ...element } },
          { id: "end", time: 100, properties: { ...element } },
        ]
    }

    return {
      id: `animation-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: ANIMATION_PRESETS.find((p) => p.id === selectedPreset)?.name || "Custom Animation",
      duration,
      easing,
      delay,
      iterations: iterations === 0 ? "infinite" : iterations,
      keyframes,
      fillMode: "forwards",
    }
  }, [selectedPreset, duration, easing, delay, iterations, animationState, customKeyframes, selectedElements])

  const addKeyframe = useCallback(() => {
    const element = selectedElements[0]
    if (!element) return

    const newKeyframe: Keyframe = {
      id: `keyframe-${Date.now()}`,
      time: 50,
      properties: { ...element },
    }

    setCustomKeyframes((prev) => [...prev, newKeyframe].sort((a, b) => a.time - b.time))
  }, [selectedElements])

  const updateKeyframe = useCallback((keyframeId: string, updates: Partial<Keyframe>) => {
    setCustomKeyframes((prev) =>
      prev.map((kf) => (kf.id === keyframeId ? { ...kf, ...updates } : kf)).sort((a, b) => a.time - b.time),
    )
  }, [])

  const removeKeyframe = useCallback((keyframeId: string) => {
    setCustomKeyframes((prev) => prev.filter((kf) => kf.id !== keyframeId))
  }, [])

  const handleCreateAnimation = useCallback(() => {
    if (selectedElements.length === 0) return

    try {
      const animation = generateAnimation()
      onAddAnimation(selectedElements[0].id, animation)
    } catch (error) {
      console.error("Failed to create animation:", error)
    }
  }, [selectedElements, generateAnimation, onAddAnimation])

  const handlePreviewAnimation = useCallback(() => {
    if (selectedElements.length === 0) return

    try {
      const animation = generateAnimation()
      onPlayAnimation(animation, selectedElements[0].id)
    } catch (error) {
      console.error("Failed to preview animation:", error)
    }
  }, [selectedElements, generateAnimation, onPlayAnimation])

  if (selectedElements.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Animation Controls</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Select an element to create animations</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Animation Controls</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs defaultValue="presets" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="presets">Presets</TabsTrigger>
            <TabsTrigger value="custom">Custom</TabsTrigger>
          </TabsList>

          <TabsContent value="presets" className="space-y-4">
            <div>
              <Label>Animation Type</Label>
              <Select value={selectedPreset} onValueChange={setSelectedPreset}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ANIMATION_PRESETS.filter((p) => p.id !== "custom").map((preset) => (
                    <SelectItem key={preset.id} value={preset.id}>
                      <div>
                        <div className="font-medium">{preset.name}</div>
                        <div className="text-xs text-muted-foreground">{preset.description}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </TabsContent>

          <TabsContent value="custom" className="space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Start Position</Label>
                <Button size="sm" variant="outline" onClick={updateAnimationStateFromElement}>
                  <Copy className="w-3 h-3 mr-1" />
                  From Current
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs">X</Label>
                  <Input
                    type="number"
                    value={animationState.startPosition.x}
                    onChange={(e) =>
                      setAnimationState((prev) => ({
                        ...prev,
                        startPosition: { ...prev.startPosition, x: Number(e.target.value) },
                      }))
                    }
                  />
                </div>
                <div>
                  <Label className="text-xs">Y</Label>
                  <Input
                    type="number"
                    value={animationState.startPosition.y}
                    onChange={(e) =>
                      setAnimationState((prev) => ({
                        ...prev,
                        startPosition: { ...prev.startPosition, y: Number(e.target.value) },
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <Label>End Position</Label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label className="text-xs">X</Label>
                    <Input
                      type="number"
                      value={animationState.endPosition.x}
                      onChange={(e) =>
                        setAnimationState((prev) => ({
                          ...prev,
                          endPosition: { ...prev.endPosition, x: Number(e.target.value) },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Y</Label>
                    <Input
                      type="number"
                      value={animationState.endPosition.y}
                      onChange={(e) =>
                        setAnimationState((prev) => ({
                          ...prev,
                          endPosition: { ...prev.endPosition, y: Number(e.target.value) },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              <div>
                <Label>Opacity</Label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label className="text-xs">Start</Label>
                    <Slider
                      value={[animationState.startOpacity]}
                      onValueChange={([value]) =>
                        setAnimationState((prev) => ({
                          ...prev,
                          startOpacity: value,
                        }))
                      }
                      max={1}
                      min={0}
                      step={0.1}
                    />
                  </div>
                  <div>
                    <Label className="text-xs">End</Label>
                    <Slider
                      value={[animationState.endOpacity]}
                      onValueChange={([value]) =>
                        setAnimationState((prev) => ({
                          ...prev,
                          endOpacity: value,
                        }))
                      }
                      max={1}
                      min={0}
                      step={0.1}
                    />
                  </div>
                </div>
              </div>

              <div>
                <Label>Rotation</Label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label className="text-xs">Start (°)</Label>
                    <Input
                      type="number"
                      value={animationState.startRotation}
                      onChange={(e) =>
                        setAnimationState((prev) => ({
                          ...prev,
                          startRotation: Number(e.target.value),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label className="text-xs">End (°)</Label>
                    <Input
                      type="number"
                      value={animationState.endRotation}
                      onChange={(e) =>
                        setAnimationState((prev) => ({
                          ...prev,
                          endRotation: Number(e.target.value),
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              {customKeyframes.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>Keyframes</Label>
                    <Button size="sm" variant="outline" onClick={addKeyframe}>
                      <Plus className="w-3 h-3 mr-1" />
                      Add
                    </Button>
                  </div>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {customKeyframes.map((keyframe) => (
                      <div key={keyframe.id} className="flex items-center gap-2 p-2 border rounded">
                        <Input
                          type="number"
                          value={keyframe.time}
                          onChange={(e) => updateKeyframe(keyframe.id, { time: Number(e.target.value) })}
                          className="w-16"
                          min={0}
                          max={100}
                        />
                        <span className="text-xs">%</span>
                        <Button size="sm" variant="ghost" onClick={() => removeKeyframe(keyframe.id)}>
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Button variant="outline" onClick={addKeyframe} className="w-full bg-transparent">
                <Plus className="w-4 h-4 mr-2" />
                Add Keyframe
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Duration (ms)</Label>
            <Input
              type="number"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              min={100}
              max={5000}
              step={100}
            />
          </div>
          <div>
            <Label>Delay (ms)</Label>
            <Input
              type="number"
              value={delay}
              onChange={(e) => setDelay(Number(e.target.value))}
              min={0}
              max={2000}
              step={100}
            />
          </div>
        </div>

        <div>
          <Label>Easing</Label>
          <Select value={easing} onValueChange={(value: Animation["easing"]) => setEasing(value)}>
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

        <div>
          <Label>Iterations</Label>
          <div className="flex gap-2">
            <Input
              type="number"
              value={iterations}
              onChange={(e) => setIterations(Number(e.target.value))}
              min={1}
              max={10}
              className="flex-1"
            />
            <Button
              variant={iterations === 0 ? "default" : "outline"}
              onClick={() => setIterations(iterations === 0 ? 1 : 0)}
            >
              ∞
            </Button>
          </div>
        </div>

        <div className="flex gap-2">
          <Button onClick={handlePreviewAnimation} disabled={isPlaying} className="flex-1">
            {isPlaying ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
            Preview
          </Button>
          <Button onClick={handleCreateAnimation} variant="outline" className="flex-1 bg-transparent">
            Create Animation
          </Button>
        </div>

        {selectedElements[0]?.animations && selectedElements[0].animations.length > 0 && (
          <div>
            <Label>Existing Animations</Label>
            <div className="space-y-2">
              {selectedElements[0].animations.map((animation) => (
                <div key={animation.id} className="flex items-center justify-between p-2 border rounded">
                  <div>
                    <div className="font-medium text-sm">{animation.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {animation.duration}ms • {animation.easing}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onPlayAnimation(animation, selectedElements[0].id)}
                    disabled={isPlaying}
                  >
                    <Play className="w-3 h-3" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
