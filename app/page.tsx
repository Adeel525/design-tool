"use client"

import { useState, useRef, useCallback } from "react"
import type {
  Group,
  FramePreset,
  ResponsiveState,
  DesignElement,
  Component,
  Transition,
  ScrollInteraction,
  Animation,
  BreakpointFrame,
  ResponsiveBreakpoint,
} from "@/types"
import { useSmartAnimate } from "@/components/smart-animate"
import type { Asset } from "@/components/asset-manager"
import Canvas from "@/components/canvas"
import { ToolsPanel } from "@/components/tools-panel"
import { LayersPanel } from "@/components/layers-panel"
import { BreakpointToolbar } from "@/components/breakpoint-toolbar"
import { ComponentBreadcrumb } from "@/components/component-breadcrumb"
import { ComponentManager } from "@/components/component-manager"
import { PropertiesPanel } from "@/components/properties-panel"
import { AssetManager } from "@/components/asset-manager"
import type { ElementState, StateTransition } from "@/components/element-states-manager"

export default function DesignTool() {
  const [elements, setElements] = useState<DesignElement[]>([])
  const [groups, setGroups] = useState<Group[]>([])
  const [components, setComponents] = useState<Component[]>([])
  const [isComponentMode, setIsComponentMode] = useState(false)
  const [currentComponent, setCurrentComponent] = useState<Component | null>(null)
  const [componentLibraryOpen, setComponentLibraryOpen] = useState(false)
  const [mainCanvasElements, setMainCanvasElements] = useState<DesignElement[]>([])

  const [transitions, setTransitions] = useState<Transition[]>([])
  const [scrollInteractions, setScrollInteractions] = useState<ScrollInteraction[]>([])
  const [isPrototypeMode, setIsPrototypeMode] = useState(false)
  const [currentFrame, setCurrentFrame] = useState<DesignElement | null>(null)
  const [overlayStack, setOverlayStack] = useState<string[]>([])
  const [animationTimeline, setAnimationTimeline] = useState<Animation[]>([])
  const [isPlaying, setIsPlaying] = useState(false)
  const [playbackTime, setPlaybackTime] = useState(0)

  // Added state management for element states and transitions
  const [elementStates, setElementStates] = useState<Record<string, ElementState[]>>({})
  const [stateTransitions, setStateTransitions] = useState<Record<string, StateTransition[]>>({})
  const [isPrototypingMode, setIsPrototypingMode] = useState(false)

  const { createSmartTransition, executeSmartTransition, engine: smartAnimateEngine } = useSmartAnimate()

  const [selectedElementIds, setSelectedElementIds] = useState<string[]>([])
  const [selectedTool, setSelectedTool] = useState<string>("select")
  const [selectedFramePreset, setSelectedFramePreset] = useState<FramePreset | null>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null)
  const [leftPanelOpen, setLeftPanelOpen] = useState(true)
  const [rightPanelOpen, setRightPanelOpen] = useState(true)
  const [leftPanelWidth, setLeftPanelWidth] = useState(280)
  const [rightPanelWidth, setRightPanelWidth] = useState(320)
  const [isResizingLeft, setIsResizingLeft] = useState(false)
  const [isResizingRight, setIsResizingRight] = useState(false)
  const [history, setHistory] = useState<DesignElement[][]>([[]])
  const [historyIndex, setHistoryIndex] = useState(0)
  const [clipboard, setClipboard] = useState<DesignElement[]>([])
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const [showAssetManager, setShowAssetManager] = useState(false)
  const [projectAssets, setProjectAssets] = useState<Asset[]>([])

  const [responsiveState, setResponsiveState] = useState<ResponsiveState>({
    breakpoints: [
      { id: "mobile", name: "Mobile", width: 375, height: 667, isDefault: true, icon: "smartphone" },
      { id: "tablet", name: "Tablet", width: 768, height: 1024, icon: "tablet" },
      { id: "desktop", name: "Desktop", width: 1200, height: 800, icon: "monitor" },
    ],
    activeBreakpoint: "desktop",
    showBreakpointOverlay: true,
    breakpointFrames: [],
    activeFrameId: null,
  })

  const [selectedFrameId, setSelectedFrameId] = useState<string | null>(null)
  const [isFrameMode, setIsFrameMode] = useState(false)
  const [mainCanvasElementsForFrame, setMainCanvasElementsForFrame] = useState<DesignElement[]>([])

  const handleBreakpointChange = useCallback(
    (breakpointId: string) => {
      setResponsiveState((prev) => {
        const framesForBreakpoint = prev.breakpointFrames.filter((f) => f.breakpointId === breakpointId)
        const activeFrame = framesForBreakpoint.length > 0 ? framesForBreakpoint[0] : null

        return {
          ...prev,
          activeBreakpoint: breakpointId,
          activeFrameId: activeFrame?.id || null,
        }
      })

      // No longer switch elements when changing breakpoints
    },
    [responsiveState.breakpointFrames],
  )

  const handleCreateBreakpoint = useCallback(
    (sourceFrameId: string, targetBreakpoint: ResponsiveBreakpoint) => {
      console.log("[v0] Creating breakpoint for frame:", sourceFrameId, "target:", targetBreakpoint.id)

      let sourceFrame = elements.find((el) => el.id === sourceFrameId && el.type === "frame")
      let sourceElements: DesignElement[] = []

      if (sourceFrame) {
        // Source is a regular frame element - get all elements inside it
        console.log("[v0] Found source frame in elements:", sourceFrame)
        sourceElements = elements.filter(
          (el) =>
            el.id !== sourceFrameId && // Don't include the frame itself
            el.x >= sourceFrame!.x &&
            el.y >= sourceFrame!.y &&
            el.x + el.width <= sourceFrame!.x + sourceFrame!.width &&
            el.y + el.height <= sourceFrame!.y + sourceFrame!.height,
        )
      } else {
        // Check if it's an existing breakpoint frame
        const existingBreakpointFrame = responsiveState.breakpointFrames.find((f) => f.id === sourceFrameId)
        if (!existingBreakpointFrame) {
          console.log("[v0] No source frame found for ID:", sourceFrameId)
          return
        }
        sourceElements = existingBreakpointFrame.elements.slice(1) // Skip the frame itself
        sourceFrame = existingBreakpointFrame.elements[0] // First element should be the frame
      }

      if (!sourceFrame) {
        console.log("[v0] No source frame found")
        return
      }

      const newFrameId = `frame-${Date.now()}`
      const newFrameElement: DesignElement = {
        ...sourceFrame,
        id: newFrameId,
        width: targetBreakpoint.width,
        height: targetBreakpoint.height || sourceFrame.height,
        x: sourceFrame.x + 150, // Offset new frame to the right
        y: sourceFrame.y,
        isFrame: true,
        fill: "rgba(255, 255, 255, 0.05)", // Subtle background to show frame bounds
        stroke: "#3b82f6",
        strokeWidth: 2,
        strokeStyle: "solid",
      }

      // Create duplicated child elements
      const newChildElements: DesignElement[] = sourceElements.map((el) => ({
        ...el,
        id: `${el.id}-${targetBreakpoint.id}-${Date.now()}`,
        // Adjust positions relative to new frame
        x: el.x - sourceFrame.x + newFrameElement.x,
        y: el.y - sourceFrame.y + newFrameElement.y,
        parentFrameId: newFrameId,
      }))

      // Create breakpoint frame record for tracking
      const newFrame: BreakpointFrame = {
        id: newFrameId,
        name: `${targetBreakpoint.name} Frame`,
        breakpointId: targetBreakpoint.id,
        elements: [newFrameElement, ...newChildElements],
        width: targetBreakpoint.width,
        height: targetBreakpoint.height || sourceFrame.height,
        x: newFrameElement.x,
        y: newFrameElement.y,
        createdAt: new Date(),
        parentFrameId: sourceFrameId,
      }

      console.log("[v0] Created new breakpoint frame:", newFrame)

      setResponsiveState((prev) => ({
        ...prev,
        breakpointFrames: [...prev.breakpointFrames, newFrame],
        activeBreakpoint: targetBreakpoint.id,
        activeFrameId: newFrame.id,
      }))

      setElements((prev) => [...prev, newFrameElement, ...newChildElements])
      setSelectedElementIds([newFrameId])

      console.log("[v0] Added duplicated frame and elements to canvas")
    },
    [elements, responsiveState.breakpointFrames],
  )

  const exitComponentMode = useCallback(() => {
    if (!currentComponent || !isComponentMode) return

    const updatedComponent: Component = {
      ...currentComponent,
      elements: elements.map((el) => ({ ...el })), // Save current edited elements
      updatedAt: new Date(),
    }

    // Update the component in the components array
    setComponents((prev) => prev.map((c) => (c.id === currentComponent.id ? updatedComponent : c)))

    const updatedMainElements = mainCanvasElements.map((el) => {
      if (el.isComponentInstance && el.componentId === currentComponent.id) {
        return {
          ...el,
          componentElements: elements.map((childEl) => ({
            ...childEl,
            // Keep relative positioning for component elements
            x: childEl.x,
            y: childEl.y,
          })),
        }
      }
      return el
    })

    setIsComponentMode(false)
    setCurrentComponent(null)
    setElements(updatedMainElements)
    setMainCanvasElements([]) // Clear the backup since we've restored
  }, [currentComponent, isComponentMode, elements, mainCanvasElements])

  const handleDoubleClickElement = useCallback(
    (elementId: string) => {
      const element = elements.find((el) => el.id === elementId)
      if (element?.type === "component") {
        const component = components.find((c) => c.id === element.componentId)
        if (component) {
          enterComponentMode(component)
        }
      } else if (element?.type === "frame") {
        enterFrameMode(element)
      }
    },
    [elements, components],
  )

  const enterComponentMode = useCallback(
    (component: Component) => {
      setMainCanvasElements(elements)
      setCurrentComponent(component)
      setIsComponentMode(true)
      setElements(component.elements)
      setSelectedElementIds([])
    },
    [elements],
  )

  const createComponent = useCallback(
    (name: string, category: string, selectedElements: DesignElement[]) => {
      const minX = Math.min(...selectedElements.map((el) => el.x))
      const minY = Math.min(...selectedElements.map((el) => el.y))
      const maxX = Math.max(...selectedElements.map((el) => el.x + el.width))
      const maxY = Math.max(...selectedElements.map((el) => el.y + el.height))

      // Calculate actual content bounds (excluding empty space)
      const contentElements = selectedElements.map((el) => ({
        ...el,
        x: el.x - minX,
        y: el.y - minY,
      }))

      const contentMinX = Math.min(...contentElements.map((el) => el.x))
      const contentMinY = Math.min(...contentElements.map((el) => el.y))
      const contentMaxX = Math.max(...contentElements.map((el) => el.x + el.width))
      const contentMaxY = Math.max(...contentElements.map((el) => el.y + el.height))

      const newComponent: Component = {
        id: `component-${Date.now()}`,
        name,
        category,
        elements: selectedElements.map((el) => ({ ...el, id: `${el.id}-copy` })),
        thumbnail: "",
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      setComponents((prev) => [...prev, newComponent])

      const componentInstance: DesignElement = {
        id: `instance-${Date.now()}`,
        type: "component",
        componentId: newComponent.id,
        x: minX,
        y: minY,
        width: contentMaxX - contentMinX,
        height: contentMaxY - contentMinY,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        fill: "transparent",
        stroke: "#3b82f6",
        strokeWidth: 1,
        strokeStyle: "dashed",
        isComponentInstance: true,
        // Store component elements for rendering with adjusted positions
        componentElements: contentElements.map((el) => ({
          ...el,
          // Position relative to content bounds, not full bounding box
          x: el.x - contentMinX,
          y: el.y - contentMinY,
        })),
      }

      setElements((prev) => [...prev.filter((el) => !selectedElementIds.includes(el.id)), componentInstance])
      setSelectedElementIds([componentInstance.id])
    },
    [elements, selectedElementIds],
  )

  const deleteComponent = useCallback((componentId: string) => {
    setComponents((prev) => prev.filter((c) => c.id !== componentId))
  }, [])

  const duplicateComponent = useCallback(
    (componentId: string) => {
      const component = components.find((c) => c.id === componentId)
      if (component) {
        const duplicate = {
          ...component,
          id: `component-${Date.now()}`,
          name: `${component.name} Copy`,
          updatedAt: new Date(),
        }
        setComponents((prev) => [...prev, duplicate])
      }
    },
    [components],
  )

  const deleteElements = useCallback((elementIds: string[]) => {
    setElements((prev) => prev.filter((el) => !elementIds.includes(el.id)))
  }, [])

  const addElement = useCallback((newElement: DesignElement) => {
    setElements((prev) => [...prev, newElement])
  }, [])

  const moveElements = useCallback((elementIds: string[], deltaX: number, deltaY: number) => {
    setElements((prev) =>
      prev.map((el) => (elementIds.includes(el.id) ? { ...el, x: el.x + deltaX, y: el.y + deltaY } : el)),
    )
  }, [])

  const updateElement = useCallback((elementId: string, updates: Partial<DesignElement>) => {
    setElements((prev) => prev.map((el) => (el.id === elementId ? { ...el, ...updates } : el)))
  }, [])

  const updateElements = useCallback((updates: Partial<DesignElement>[]) => {
    setElements((prev) =>
      prev.map((el) => {
        const update = updates.find((u) => u.id === el.id)
        return update ? { ...el, ...update } : el
      }),
    )
  }, [])

  const updateGroupBounds = useCallback(
    (groupId: string, bounds: { x: number; y: number; width: number; height: number }) => {
      setGroups((prev) => prev.map((g) => (g.id === groupId ? { ...g, ...bounds } : g)))
    },
    [],
  )

  const executeInteraction = useCallback((interaction: any) => {
    // Implementation for executing interactions
  }, [])

  const handleGroupSelection = useCallback((groupId: string) => {
    // Implementation for handling group selection
  }, [])

  const createGroup = useCallback((groupName: string, selectedElementIds: string[]) => {
    const newGroup: Group = {
      id: `group-${Date.now()}`,
      name: groupName,
      elementIds: selectedElementIds,
      x: 0,
      y: 0,
      width: 100,
      height: 100,
    }
    setGroups((prev) => [...prev, newGroup])
  }, [])

  const ungroupSelectedElements = useCallback((elementIds: string[]) => {
    setElements((prev) => prev.map((el) => (elementIds.includes(el.id) ? { ...el, groupId: null } : el)))
  }, [])

  const handleFramePresetSelect = useCallback((preset: FramePreset) => {
    setSelectedFramePreset(preset)
  }, [])

  const handleAddImage = useCallback(
    (imageUrl: string) => {
      const newElement: DesignElement = {
        id: `image-${Date.now()}`,
        type: "image",
        x: 0,
        y: 0,
        width: 100,
        height: 100,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        fill: "transparent",
        stroke: "#3b82f6",
        strokeWidth: 2,
        strokeStyle: "dashed",
        imageUrl: imageUrl,
      }
      addElement(newElement)
    },
    [addElement],
  )


    

  const handleAddBreakpoint = useCallback(() => {
    // Implementation for adding a breakpoint
    console.log("Add breakpoint")
  }, [])

  const handleEditBreakpoints = useCallback(() => {
    // Implementation for editing breakpoints
    console.log("Edit breakpoints")
  }, [])

  const handleToggleBreakpointOverlay = useCallback(() => {
    setResponsiveState((prev) => ({
      ...prev,
      showBreakpointOverlay: !prev.showBreakpointOverlay,
    }))
  }, [])

  const handleSelectionChange = useCallback((newSelectedElementIds: string[]) => {
    setSelectedElementIds(newSelectedElementIds)
  }, [])

  const enterFrameMode = useCallback(
    (frame: DesignElement) => {
      setMainCanvasElementsForFrame(elements)
      setCurrentFrame(frame)
      setIsFrameMode(true)

      const frameChildren = elements.filter(
        (el) =>
          el.id !== frame.id && // Don't include the frame itself
          el.x >= frame.x &&
          el.y >= frame.y &&
          el.x + el.width <= frame.x + frame.width &&
          el.y + el.height <= frame.y + frame.height,
      )

      const adjustedChildren = frameChildren.map((el) => ({
        ...el,
        x: el.x - frame.x,
        y: el.y - frame.y,
      }))

      setElements(adjustedChildren)
      setSelectedElementIds([])
    },
    [elements],
  )

  const exitFrameMode = useCallback(() => {
    if (!currentFrame || !isFrameMode) return

    const adjustedChildren = elements.map((el) => ({
      ...el,
      x: el.x + currentFrame.x,
      y: el.y + currentFrame.y,
    }))

    const updatedMainElements = mainCanvasElementsForFrame.map((el) => {
      const updatedChild = adjustedChildren.find((child) => child.id === el.id)
      return updatedChild || el
    })

    setIsFrameMode(false)
    setCurrentFrame(null)
    setElements(updatedMainElements)
  }, [elements, currentFrame, isFrameMode, mainCanvasElementsForFrame])

  const handleAddAnimation = useCallback((elementId: string, animation: Animation) => {
    setElements((prev) =>
      prev.map((el) => (el.id === elementId ? { ...el, animations: [...(el.animations || []), animation] } : el)),
    )
  }, [])

  const handlePlayAnimation = useCallback((animation: Animation, elementId: string) => {
    // Set playing state
    setIsPlaying(true)
    setPlaybackTime(0)

    // Add to animation timeline
    setAnimationTimeline((prev) => [...prev, animation])

    // Reset playing state after animation duration
    setTimeout(
      () => {
        setIsPlaying(false)
        setPlaybackTime(0)
      },
      animation.duration + (animation.delay || 0),
    )
  }, [])

  return (
    <div className="h-screen bg-gray-900 text-white overflow-hidden">
      <div className="flex h-full flex-col">
        <BreakpointToolbar
          breakpoints={responsiveState.breakpoints}
          breakpointFrames={responsiveState.breakpointFrames}
          activeBreakpoint={responsiveState.activeBreakpoint}
          activeFrameId={responsiveState.activeFrameId}
          selectedFrameId={selectedFrameId}
          onBreakpointChange={handleBreakpointChange}
          onCreateBreakpoint={handleCreateBreakpoint}
          onAddBreakpoint={handleAddBreakpoint}
          onEditBreakpoints={handleEditBreakpoints}
          showOverlay={responsiveState.showBreakpointOverlay}
          onToggleOverlay={handleToggleBreakpointOverlay}
        />

        <ComponentBreadcrumb
          isComponentMode={isComponentMode || isFrameMode}
          currentComponent={
            currentFrame
              ? {
                  id: currentFrame.id,
                  name: `Frame: ${currentFrame.id}`,
                  category: "frame",
                  elements: [],
                  thumbnail: "",
                  createdAt: new Date(),
                  updatedAt: new Date(),
                }
              : currentComponent
          }
          onExitComponentMode={isFrameMode ? exitFrameMode : exitComponentMode}
        />

        <div className="flex h-full">
          {leftPanelOpen && (
            <div className="flex-shrink-0" style={{ width: leftPanelWidth }}>
              <div className="h-full flex flex-col">
                <LayersPanel
                  elements={elements}
                  groups={groups}
                  selectedElementIds={selectedElementIds}
                  onSelectionChange={handleSelectionChange}
                  onElementsReorder={setElements}
                  onDeleteElements={deleteElements}
                  onGroupSelection={handleGroupSelection}
                  width={leftPanelWidth}
                />

                {!isComponentMode && (
                  <ComponentManager
                    components={components}
                    selectedElements={elements.filter((el) => selectedElementIds.includes(el.id))}
                    onCreateComponent={createComponent}
                    onEditComponent={enterComponentMode}
                    onDeleteComponent={(componentId) => deleteComponent(componentId)}
                    onDuplicateComponent={(component) => duplicateComponent(component.id)}
                  />
                )}
              </div>
            </div>
          )}

          <div className="flex-1 flex flex-col relative min-w-0">
            <Canvas
              ref={canvasRef}
              elements={elements}
              selectedElementIds={selectedElementIds}
              selectedTool={selectedTool}
              selectedFramePreset={selectedFramePreset}
              isDrawing={isDrawing}
              dragStart={dragStart}
              onSelectionChange={handleSelectionChange}
              onElementsChange={setElements}
              onAddElement={addElement}
              onMoveElements={moveElements}
              onUpdateGroupBounds={(groupId) => updateGroupBounds(groupId, { x: 0, y: 0, width: 100, height: 100 })}
              onToolSelect={setSelectedTool}
              onUpdateElement={updateElement}
              onDrawingChange={setIsDrawing}
              onDragStartChange={setDragStart}
              groups={groups}
              responsiveState={responsiveState}
              onDoubleClickElement={(element) => handleDoubleClickElement(element.id)}
              isComponentMode={isComponentMode || isFrameMode}
            />

            <ToolsPanel
              selectedTool={selectedTool}
              onToolSelect={setSelectedTool}
              onCreateGroup={() => createGroup("Group", selectedElementIds)}
              onUngroup={() => ungroupSelectedElements(selectedElementIds)}
              canGroup={selectedElementIds.length >= 2}
              canUngroup={selectedElementIds.some((id) => elements.find((el) => el.id === id)?.groupId)}
              onDeleteElements={() => deleteElements(selectedElementIds)}
              hasSelection={selectedElementIds.length > 0}
              selectedFramePreset={selectedFramePreset}
              onFramePresetSelect={(preset) => handleFramePresetSelect(preset as FramePreset)}
              onAddImage={handleAddImage}
              onCreateComponent={() => {
                if (selectedElementIds.length > 0) {
                  const selectedElements = elements.filter((el) => selectedElementIds.includes(el.id))
                  createComponent(`Component ${components.length + 1}`, "ui", selectedElements)
                }
              }}
              canCreateComponent={selectedElementIds.length > 0}
              onToggleComponentLibrary={() => setComponentLibraryOpen(!componentLibraryOpen)}
            />
          </div>

          {rightPanelOpen && (
            <div className="flex-shrink-0" style={{ width: rightPanelWidth }}>
              <PropertiesPanel
                selectedElements={elements.filter((el) => selectedElementIds.includes(el.id))}
                onUpdateElement={updateElement}
                projectAssets={projectAssets}
                onShowAssetManager={() => setShowAssetManager(true)}
                responsiveState={responsiveState}
                elementStates={elementStates}
                stateTransitions={stateTransitions}
                onAddAnimation={handleAddAnimation}
                onPlayAnimation={handlePlayAnimation}
                onCreateElementState={(elementId, state) => {
                  setElementStates((prev) => ({
                    ...prev,
                    [elementId]: [...(prev[elementId] || []), state],
                  }))
                }}
                onUpdateElementState={(elementId, stateId, updates) => {
                  setElementStates((prev) => ({
                    ...prev,
                    [elementId]: (prev[elementId] || []).map((s) => (s.id === stateId ? { ...s, ...updates } : s)),
                  }))
                }}
                onDeleteElementState={(elementId, stateId) => {
                  setElementStates((prev) => ({
                    ...prev,
                    [elementId]: (prev[elementId] || []).filter((s) => s.id !== stateId),
                  }))
                }}
                onCreateStateTransition={(elementId, transition) => {
                  setStateTransitions((prev) => ({
                    ...prev,
                    [elementId]: [...(prev[elementId] || []), transition],
                  }))
                }}
                onUpdateStateTransition={(elementId, transitionId, updates) => {
                  setStateTransitions((prev) => ({
                    ...prev,
                    [elementId]: (prev[elementId] || []).map((t) => (t.id === transitionId ? { ...t, ...updates } : t)),
                  }))
                }}
                onDeleteStateTransition={(elementId, transitionId) => {
                  setStateTransitions((prev) => ({
                    ...prev,
                    [elementId]: (prev[elementId] || []).filter((t) => t.id !== transitionId),
                  }))
                }}
                onPreviewStateTransition={(elementId, transition) => {
                  const states = elementStates[elementId]
                  if (!states) return

                  const fromState = states.find((s) => s.id === transition.fromStateId)
                  const toState = states.find((s) => s.id === transition.toStateId)

                  if (!fromState || !toState) return

                  // Apply from state first
                  if (fromState.properties) {
                    updateElement(elementId, fromState.properties)
                  }

                  // Then animate to target state
                  setTimeout(() => {
                    if (toState.properties) {
                      updateElement(elementId, toState.properties)
                    }
                  }, 100)
                }}
                isPrototypingMode={isPrototypingMode}
              />
            </div>
          )}
        </div>
      </div>

      {showAssetManager && (
        <AssetManager
          open={showAssetManager}
          onOpenChange={setShowAssetManager}
          onAssetSelect={(asset) => {
            if (asset.type === "image") {
              handleAddImage(asset.url)
            }
          }}
          onAssetUpload={async (files) => {
            // Mock implementation
            return []
          }}
        />
      )}

      {componentLibraryOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-96 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Component Library</h3>
              <button onClick={() => setComponentLibraryOpen(false)} className="text-gray-400 hover:text-white">
                ×
              </button>
            </div>
            <ComponentManager
              components={components}
              selectedElements={[]}
              onCreateComponent={createComponent}
              onEditComponent={enterComponentMode}
              onDeleteComponent={(componentId) => deleteComponent(componentId)}
              onDuplicateComponent={(component) => duplicateComponent(component.id)}
            />
          </div>
        </div>
      )}
    </div>
  )
}
