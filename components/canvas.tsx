"use client"

import type React from "react"

import { forwardRef, useCallback, useEffect, useRef, useState, useImperativeHandle } from "react"
import { type DesignElement, type Group, distanceToLine } from "./utils"
import * as LucideIcons from "lucide-react"
import * as ReactIcons from "react-icons/fa"
import * as MaterialIcons from "react-icons/md"
import * as AntIcons from "react-icons/ai"
import * as BootstrapIcons from "react-icons/bs"
import * as FeatherIcons from "react-icons/fi"
import * as HeroIcons from "react-icons/hi"
import * as IonicIcons from "react-icons/io5"

interface CanvasProps {
  elements: DesignElement[]
  groups: Group[]
  selectedElementIds: string[]
  selectedTool: string
  selectedFramePreset: any
  onElementsChange: (elements: DesignElement[]) => void
  onSelectionChange: (ids: string[]) => void
  onAddElement: (element: DesignElement) => void
  isDrawing: boolean
  onDrawingChange: (drawing: boolean) => void
  dragStart: { x: number; y: number } | null
  onDragStartChange: (pos: { x: number; y: number } | null) => void
  onMoveElements: (elementIds: string[], deltaX: number, deltaY: number) => void
  onUpdateGroupBounds: (groupId: string) => void
  onToolSelect: (tool: string) => void
  onUpdateElement: (id: string, updates: Partial<DesignElement>) => void
  responsiveState?: {
    activeBreakpoint: string
    showBreakpointOverlay: boolean
    breakpoints: ResponsiveBreakpoint[]
  }
  onDoubleClickElement?: (element: DesignElement) => void
  isComponentMode?: boolean
}

interface ResponsiveBreakpoint {
  id: string
  name: string
  width: number
  height?: number
  isDefault?: boolean
  icon?: string
}

const Canvas = forwardRef<HTMLCanvasElement, CanvasProps>(
  (
    {
      elements,
      groups,
      selectedElementIds,
      selectedTool,
      selectedFramePreset,
      onElementsChange,
      onSelectionChange,
      onAddElement,
      isDrawing,
      onDrawingChange,
      dragStart,
      onDragStartChange,
      onMoveElements,
      onUpdateGroupBounds,
      onToolSelect,
      onUpdateElement,
      responsiveState,
      onDoubleClickElement,
      isComponentMode = false,
    },
    ref,
  ) => {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)
    const textInputRef = useRef<HTMLInputElement>(null)
    const [isDragging, setIsDragging] = useState(false)
    const [isResizing, setIsResizing] = useState(false)
    const [resizeHandle, setResizeHandle] = useState<string>("")
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
    const [zoom, setZoom] = useState(1)
    const [pan, setPan] = useState({ x: 0, y: 0 })
    const [isPanning, setIsPanning] = useState(false)
    const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 })
    const [isSpacePressed, setIsSpacePressed] = useState(false)
    const [editingTextId, setEditingTextId] = useState<string | null>(null)
    const [editingText, setEditingText] = useState("")
    const [textInputPosition, setTextInputPosition] = useState({ x: 0, y: 0 })
    const [showIconPicker, setShowIconPicker] = useState(false)
    const [iconPickerPosition, setIconPickerPosition] = useState({ x: 0, y: 0 })
    const [iconSearch, setIconSearch] = useState("")
    const [selectedIconCategory, setSelectedIconCategory] = useState("all")
    const imageCache = useRef<Map<string, HTMLImageElement>>(new Map())

    const [currentPath, setCurrentPath] = useState<Array<{ x: number; y: number; type?: "move" | "line" | "curve" }>>(
      [],
    )
    const [isEditingNodes, setIsEditingNodes] = useState(false)
    const [selectedNodeIndex, setSelectedNodeIndex] = useState<number | null>(null)
    const [pathPreview, setPathPreview] = useState<string>("")

    const [breakpoints] = useState<ResponsiveBreakpoint[]>([
      { id: "mobile", name: "Mobile", width: 375, height: 667, isDefault: true, icon: "smartphone" },
      { id: "tablet", name: "Tablet", width: 768, height: 1024, icon: "tablet" },
      { id: "desktop", name: "Desktop", width: 1200, height: 800, icon: "monitor" },
    ])
    const [activeBreakpoint, setActiveBreakpoint] = useState("mobile")
    const [showBreakpointOverlay, setShowBreakpointOverlay] = useState(true)

    useImperativeHandle(ref, () => canvasRef.current!)

    const finishPath = useCallback(() => {
      if (currentPath.length < 2) return

      console.log("[v0] Finishing path with points:", currentPath)

      const minX = Math.min(...currentPath.map((p) => p.x))
      const maxX = Math.max(...currentPath.map((p) => p.x))
      const minY = Math.min(...currentPath.map((p) => p.y))
      const maxY = Math.max(...currentPath.map((p) => p.y))

      const newPathElement: DesignElement = {
        id: `${selectedTool}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type: selectedTool as "path" | "bezier",
        x: minX,
        y: minY,
        width: maxX - minX,
        height: maxY - minY,
        fill: "transparent",
        stroke: "#000000",
        strokeWidth: 2,
        opacity: 1,
        visible: true,
        points: [...currentPath],
        closed: false,
      }

      console.log("[v0] Created path element:", newPathElement)
      onAddElement(newPathElement)
      setCurrentPath([])
      onToolSelect("select")
    }, [currentPath, selectedTool, onAddElement, onToolSelect])

    useEffect(() => {
      const canvas = canvasRef.current
      if (!canvas) return

      setPan({
        x: canvas.width / 2,
        y: canvas.height / 2,
      })
    }, [])

    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.code === "Space" && !isSpacePressed) {
          e.preventDefault()
          setIsSpacePressed(true)
        }
        if (e.key.toLowerCase() === "h" && !e.repeat) {
          e.preventDefault()
          onToolSelect("hand")
        }
        if (e.key.toLowerCase() === "i" && !e.repeat) {
          e.preventDefault()
          onToolSelect("icon")
        }
        if (e.key.toLowerCase() === "p" && !e.repeat) {
          e.preventDefault()
          onToolSelect("pen")
        }
        if (e.key.toLowerCase() === "b" && !e.repeat) {
          e.preventDefault()
          onToolSelect("bezier")
        }
        if (e.key.toLowerCase() === "a" && !e.repeat) {
          e.preventDefault()
          onToolSelect("node-edit")
        }
        if (
          (e.key === "Enter" || e.key === "Escape") &&
          (selectedTool === "pen" || selectedTool === "bezier") &&
          currentPath.length > 0
        ) {
          e.preventDefault()
          finishPath()
        }
      }

      const handleKeyUp = (e: KeyboardEvent) => {
        if (e.code === "Space") {
          e.preventDefault()
          setIsSpacePressed(false)
          setIsPanning(false)
        }
      }

      window.addEventListener("keydown", handleKeyDown)
      window.addEventListener("keyup", handleKeyUp)

      return () => {
        window.removeEventListener("keydown", handleKeyDown)
        window.removeEventListener("keyup", handleKeyUp)
      }
    }, [isSpacePressed, onToolSelect, selectedTool, currentPath])

    const screenToCanvas = useCallback(
      (screenX: number, screenY: number) => {
        const rect = canvasRef.current?.getBoundingClientRect()
        if (!rect) return { x: 0, y: 0 }

        return {
          x: (screenX - rect.left - pan.x) / zoom,
          y: (screenY - rect.top - pan.y) / zoom,
        }
      },
      [zoom, pan],
    )

    const isPointInElement = useCallback((x: number, y: number, element: DesignElement): boolean => {
      if (!element.visible) return false

      switch (element.type) {
        case "rectangle":
        case "text":
        case "frame":
        case "icon":
        case "image":
        case "component":
        case "button":
        case "input":
        case "textarea":
        case "select":
        case "checkbox":
        case "radio":
        case "switch":
        case "card":
        case "badge":
        case "alert":
        case "progress":
        case "avatar":
        case "separator":
        case "tabs":
        case "accordion":
        case "dialog":
        case "tooltip":
          return x >= element.x && x <= element.x + element.width && y >= element.y && y <= element.y + element.height
        case "circle":
          const centerX = element.x + element.width / 2
          const centerY = element.y + element.height / 2
          const radius = Math.min(element.width, element.height) / 2
          const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2)
          return distance <= radius
        case "line":
          const lineThreshold = Math.max(element.strokeWidth || 1, 5)
          const lineDistance = distanceToLine(
            x,
            y,
            element.x,
            element.y,
            element.x + element.width,
            element.y + element.height,
          )
          return lineDistance <= lineThreshold
        case "path":
        case "bezier":
          if (element.points && element.points.length > 0) {
            const threshold = Math.max(element.strokeWidth || 1, 5)
            for (let i = 0; i < element.points.length - 1; i++) {
              const p1 = element.points[i]
              const p2 = element.points[i + 1]
              const distance = distanceToLine(x, y, p1.x, p1.y, p2.x, p2.y)
              if (distance <= threshold) return true
            }
          }
          return false
        default:
          return false
      }
    }, [])

    const getElementAt = useCallback(
      (x: number, y: number): DesignElement | null => {
        for (let i = elements.length - 1; i >= 0; i--) {
          const element = elements[i]
          if (isPointInElement(x, y, element)) {
            return element
          }
        }
        return null
      },
      [elements, isPointInElement],
    )

    const drawElements = useCallback(() => {
      const canvas = canvasRef.current
      if (!canvas) return

      const ctx = canvas.getContext("2d")
      if (!ctx) return
      


      // Polyfill for roundRect if not available
      if (!ctx.roundRect) {
        ctx.roundRect = function(x: number, y: number, width: number, height: number, radius: number) {
          if (width < 2 * radius) radius = width / 2
          if (height < 2 * radius) radius = height / 2
          this.beginPath()
          this.moveTo(x + radius, y)
          this.arcTo(x + width, y, x + width, y + height, radius)
          this.arcTo(x + width, y + height, x, y + height, radius)
          this.arcTo(x, y + height, x, y, radius)
          this.arcTo(x, y, x + width, y, radius)
          this.closePath()
        }
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      ctx.save()
      ctx.translate(pan.x, pan.y)
      ctx.scale(zoom, zoom)

      ctx.strokeStyle = "#2a2a2a"
      ctx.lineWidth = 0.5 / zoom
      const gridSize = 20
      const startX = Math.floor(-pan.x / zoom / gridSize) * gridSize
      const endX = Math.ceil((canvas.width - pan.x) / zoom / gridSize) * gridSize
      const startY = Math.floor(-pan.y / zoom / gridSize) * gridSize
      const endY = Math.ceil((canvas.height - pan.y) / zoom / gridSize) * gridSize

      for (let x = startX; x <= endX; x += gridSize) {
        ctx.beginPath()
        ctx.moveTo(x, startY)
        ctx.lineTo(x, endY)
        ctx.stroke()
      }
      for (let y = startY; y <= endY; y += gridSize) {
        ctx.beginPath()
        ctx.moveTo(startX, y)
        ctx.lineTo(endX, y)
        ctx.stroke()
      }

      elements.forEach((element) => {
        if (!element.visible) return
        


        ctx.save()
        ctx.globalAlpha = element.opacity || 1

        if (element.isComponentInstance) {
          // First render the child elements if they exist
          if (element.componentElements && element.componentElements.length > 0) {
            element.componentElements.forEach((childElement) => {
              if (!childElement.visible) return

              ctx.save()
              ctx.globalAlpha = (childElement.opacity || 1) * (element.opacity || 1)

              // Adjust child element position relative to component instance
              const adjustedChild = {
                ...childElement,
                x: element.x + childElement.x,
                y: element.y + childElement.y,
              }

              // Render child element based on its type
              switch (adjustedChild.type) {
                case "rectangle":
                case "frame":
                  ctx.fillStyle = adjustedChild.fill || "#ffffff"
                  ctx.strokeStyle = adjustedChild.stroke || "#000000"
                  ctx.lineWidth = adjustedChild.strokeWidth || 1

                  if (adjustedChild.borderRadius) {
                    ctx.beginPath()
                    ctx.roundRect(
                      adjustedChild.x,
                      adjustedChild.y,
                      adjustedChild.width,
                      adjustedChild.height,
                      adjustedChild.borderRadius,
                    )
                    ctx.fill()
                    ctx.stroke()
                  } else {
                    ctx.fillRect(adjustedChild.x, adjustedChild.y, adjustedChild.width, adjustedChild.height)
                    ctx.strokeRect(adjustedChild.x, adjustedChild.y, adjustedChild.width, adjustedChild.height)
                  }
                  break

                case "circle":
                  ctx.fillStyle = adjustedChild.fill || "#ffffff"
                  ctx.strokeStyle = adjustedChild.stroke || "#000000"
                  ctx.lineWidth = adjustedChild.strokeWidth || 1

                  const centerX = adjustedChild.x + adjustedChild.width / 2
                  const centerY = adjustedChild.y + adjustedChild.height / 2
                  const radius = Math.min(adjustedChild.width, adjustedChild.height) / 2

                  ctx.beginPath()
                  ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI)
                  ctx.fill()
                  ctx.stroke()
                  break

                case "text":
                  ctx.fillStyle = adjustedChild.fill || "#000000"
                  const fontSize = adjustedChild.fontSize || 16
                  const fontWeight = adjustedChild.fontWeight || "400"
                  const fontFamily = adjustedChild.fontFamily || "Arial"
                  const textAlign = adjustedChild.textAlign || "left"

                  ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`
                  ctx.textAlign = textAlign as CanvasTextAlign

                  let textX = adjustedChild.x
                  if (textAlign === "center") {
                    textX = adjustedChild.x + adjustedChild.width / 2
                  } else if (textAlign === "right") {
                    textX = adjustedChild.x + adjustedChild.width
                  }

                  const textY = adjustedChild.y + fontSize
                  ctx.fillText(adjustedChild.text || "", textX, textY)
                  break

                case "image":
                  if (adjustedChild.src) {
                    let img = imageCache.current.get(adjustedChild.src)
                    if (!img) {
                      img = new Image()
                      img.crossOrigin = "anonymous"
                      img.onload = () => drawElements()
                      img.src = adjustedChild.src
                      imageCache.current.set(adjustedChild.src, img)
                    }

                    if (img.complete && img.naturalWidth > 0) {
                      ctx.drawImage(img, adjustedChild.x, adjustedChild.y, adjustedChild.width, adjustedChild.height)
                    } else {
                      ctx.fillStyle = "#f0f0f0"
                      ctx.fillRect(adjustedChild.x, adjustedChild.y, adjustedChild.width, adjustedChild.height)
                      ctx.strokeStyle = "#ddd"
                      ctx.strokeRect(adjustedChild.x, adjustedChild.y, adjustedChild.width, adjustedChild.height)
                    }
                  }
                  break
              }

              ctx.restore()
            })
          }

          if (selectedElementIds.includes(element.id)) {
            ctx.strokeStyle = element.stroke || "#3b82f6"
            ctx.lineWidth = element.strokeWidth || 1
            ctx.setLineDash([4, 4])
            ctx.strokeRect(element.x, element.y, element.width, element.height)
            ctx.setLineDash([])

            ctx.fillStyle = "#3b82f6"
            ctx.font = "12px Arial"
            ctx.textAlign = "left"
            ctx.fillText("Component", element.x + 4, element.y - 4)
          } else {
            ctx.strokeStyle = "rgba(59, 130, 246, 0.3)"
            ctx.lineWidth = 1
            ctx.setLineDash([2, 2])
            ctx.strokeRect(element.x, element.y, element.width, element.height)
            ctx.setLineDash([])
          }
        } else {
          switch (element.type) {
            case "rectangle":
            case "frame":
              ctx.fillStyle = element.fill || "#ffffff"
              ctx.strokeStyle = element.stroke || "#000000"
              ctx.lineWidth = element.strokeWidth || 1

              if (element.type === "frame") {
                ctx.fillStyle = element.fill || "rgba(255, 255, 255, 0.05)"
                ctx.strokeStyle = "#3b82f6"
                ctx.lineWidth = 2

                // Add double-click hint for selected frames
                if (selectedElementIds.includes(element.id)) {
                  ctx.setLineDash([])
                  ctx.fillStyle = "#3b82f6"
                  ctx.font = "10px Inter, sans-serif"
                  ctx.textAlign = "center"
                  ctx.fillText("Double-click to edit", element.x + element.width / 2, element.y - 8)
                  ctx.fillStyle = element.fill || "rgba(255, 255, 255, 0.05)"
                }
              }

              if (element.borderRadius) {
                ctx.beginPath()
                ctx.roundRect(element.x, element.y, element.width, element.height, element.borderRadius)
                ctx.fill()
                ctx.stroke()
              } else {
                ctx.fillRect(element.x, element.y, element.width, element.height)
                ctx.strokeRect(element.x, element.y, element.width, element.height)
              }
              break

            case "circle":
              ctx.fillStyle = element.fill || "#ffffff"
              ctx.strokeStyle = element.stroke || "#000000"
              ctx.lineWidth = element.strokeWidth || 1

              const centerX = element.x + element.width / 2
              const centerY = element.y + element.height / 2
              const radius = Math.min(element.width, element.height) / 2

              ctx.beginPath()
              ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI)
              ctx.fill()
              ctx.stroke()
              break

            case "line":
              ctx.strokeStyle = element.stroke || "#000000"
              ctx.lineWidth = element.strokeWidth || 1

              ctx.beginPath()
              ctx.moveTo(element.x, element.y)
              ctx.lineTo(element.x + element.width, element.y + element.height)
              ctx.stroke()
              break

            case "path":
              ctx.strokeStyle = element.stroke || "#000000"
              ctx.fillStyle = element.fill || "transparent"
              ctx.lineWidth = element.strokeWidth || 1

              if (element.pathData) {
                // Use SVG path data
                const path = new Path2D(element.pathData)
                if (element.fill && element.fill !== "transparent") {
                  ctx.fill(path)
                }
                ctx.stroke(path)
              } else if (element.points && element.points.length > 0) {
                // Use points array
                ctx.beginPath()
                const firstPoint = element.points[0]
                ctx.moveTo(firstPoint.x, firstPoint.y)

                for (let i = 1; i < element.points.length; i++) {
                  const point = element.points[i]
                  ctx.lineTo(point.x, point.y)
                }

                if (element.closed) {
                  ctx.closePath()
                }

                if (element.fill && element.fill !== "transparent") {
                  ctx.fill()
                }
                ctx.stroke()
              }
              break

            case "bezier":
              ctx.strokeStyle = element.stroke || "#000000"
              ctx.fillStyle = element.fill || "transparent"
              ctx.lineWidth = element.strokeWidth || 1

              if (element.points && element.points.length >= 2) {
                ctx.beginPath()
                const firstPoint = element.points[0]
                ctx.moveTo(firstPoint.x, firstPoint.y)

                // Simple bezier curve implementation
                for (let i = 1; i < element.points.length; i++) {
                  const point = element.points[i]
                  if (point.type === "curve" && element.controlPoints && element.controlPoints[i - 1]) {
                    const cp = element.controlPoints[i - 1]
                    ctx.quadraticCurveTo(cp.x, cp.y, point.x, point.y)
                  } else {
                    ctx.lineTo(point.x, point.y)
                  }
                }

                if (element.closed) {
                  ctx.closePath()
                }

                if (element.fill && element.fill !== "transparent") {
                  ctx.fill()
                }
                ctx.stroke()
              }
              break

            case "text":
              ctx.fillStyle = element.fill || "#000000"
              const fontSize = element.fontSize || 16
              const fontWeight = element.fontWeight || "400"
              const fontFamily = element.fontFamily || "Arial"
              const textAlign = element.textAlign || "left"
              const lineHeight = element.lineHeight || 1.2
              const letterSpacing = element.letterSpacing || 0
              const fontStyle = element.fontStyle || "normal"
              const textTransform = element.textTransform || "none"
              const textDecoration = element.textDecoration || "none"
              const wordSpacing = element.wordSpacing || 0
              const textIndent = element.textIndent || 0

              ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px ${fontFamily}`
              ctx.textAlign = textAlign as CanvasTextAlign
              ctx.letterSpacing = `${letterSpacing}px`

              if (
                element.textShadow &&
                (element.textShadow.offsetX !== 0 ||
                  element.textShadow.offsetY !== 0 ||
                  element.textShadow.blurRadius !== 0)
              ) {
                ctx.shadowOffsetX = element.textShadow.offsetX
                ctx.shadowOffsetY = element.textShadow.offsetY
                ctx.shadowBlur = element.textShadow.blurRadius
                ctx.shadowColor = element.textShadow.color
              }

              if (element.textStroke && element.textStroke.width > 0) {
                ctx.strokeStyle = element.textStroke.color
                ctx.lineWidth = element.textStroke.width
              }

              let displayText = element.text || ""

              switch (textTransform) {
                case "uppercase":
                  displayText = displayText.toUpperCase()
                  break
                case "lowercase":
                  displayText = displayText.toLowerCase()
                  break
                case "capitalize":
                  displayText = displayText.replace(/\b\w/g, (l) => l.toUpperCase())
                  break
              }

              const lines = displayText.split("\n")
              const lineHeightPx = fontSize * lineHeight

              lines.forEach((line, index) => {
                let textX = element.x
                if (textAlign === "center") {
                  textX = element.x + element.width / 2
                } else if (textAlign === "right") {
                  textX = element.x + element.width
                }

                if (index === 0 && textIndent > 0) {
                  textX += textIndent
                }

                const textY = element.y + fontSize + index * lineHeightPx

                if (element.textStroke && element.textStroke.width > 0) {
                  ctx.strokeText(line, textX, textY)
                }

                ctx.fillText(line, textX, textY)

                if (textDecoration !== "none") {
                  const textWidth = ctx.measureText(line).width
                  let decorationY = textY

                  switch (textDecoration) {
                    case "underline":
                      decorationY = textY + fontSize * 0.1
                      break
                    case "overline":
                      decorationY = textY - fontSize * 0.8
                      break
                    case "line-through":
                      decorationY = textY - fontSize * 0.3
                      break
                  }

                  ctx.beginPath()
                  ctx.moveTo(
                    textX - (textAlign === "center" ? textWidth / 2 : textAlign === "right" ? textWidth : 0),
                    decorationY,
                  )
                  ctx.lineTo(
                    textX + (textAlign === "center" ? textWidth / 2 : textAlign === "right" ? 0 : textWidth),
                    decorationY,
                  )
                  ctx.strokeStyle = element.fill || "#000000"
                  ctx.lineWidth = Math.max(1, fontSize * 0.05)
                  ctx.stroke()
                }
              })

              ctx.shadowOffsetX = 0
              ctx.shadowOffsetY = 0
              ctx.shadowBlur = 0
              ctx.shadowColor = "transparent"
              break





            // shadcn/ui Components
            case "button":
              // Draw shadcn button as a simple rectangle with text
              ctx.fillStyle = element.fill || "#3b82f6"
              ctx.strokeStyle = element.stroke || "#2563eb"
              ctx.lineWidth = element.strokeWidth || 1
              const buttonRadius = element.borderRadius || 6

              // Draw button background
              ctx.beginPath()
              ctx.roundRect(element.x, element.y, element.width, element.height, buttonRadius)
              ctx.fill()
              if (element.strokeWidth && element.strokeWidth > 0) {
                ctx.stroke()
              }

              // Draw button text
              ctx.fillStyle = "#ffffff"
              const buttonFontSize = element.fontSize || 14
              const buttonFontWeight = element.fontWeight || "500"
              const buttonFontFamily = element.fontFamily || "Inter, system-ui, sans-serif"

              ctx.font = `${buttonFontWeight} ${buttonFontSize}px ${buttonFontFamily}`
              ctx.textAlign = "center"
              ctx.fillText(element.text || "Button", element.x + element.width / 2, element.y + element.height / 2 + buttonFontSize / 3)
              
              // Add a small indicator that this is a shadcn component
              ctx.fillStyle = "#10b981"
              ctx.font = "10px Arial"
              ctx.textAlign = "right"
              ctx.fillText("shadcn", element.x + element.width - 4, element.y + element.height - 4)
              break

            case "input":
              // Draw shadcn input
              ctx.fillStyle = element.fill || "#ffffff"
              ctx.strokeStyle = element.stroke || "#d1d5db"
              ctx.lineWidth = element.strokeWidth || 1
              const inputRadius = element.borderRadius || 6

              ctx.beginPath()
              ctx.roundRect(element.x, element.y, element.width, element.height, inputRadius)
              ctx.fill()
              ctx.stroke()

              // Draw placeholder text
              if (element.placeholder) {
                ctx.fillStyle = "#9ca3af"
                const inputFontSize = element.fontSize || 14
                ctx.font = `${inputFontSize}px Inter, system-ui, sans-serif`
                ctx.textAlign = "left"
                ctx.fillText(element.placeholder, element.x + 8, element.y + element.height / 2 + inputFontSize / 3)
              }
              break

            case "textarea":
              // Draw shadcn textarea
              ctx.fillStyle = element.fill || "#ffffff"
              ctx.strokeStyle = element.stroke || "#d1d5db"
              ctx.lineWidth = element.strokeWidth || 1
              const textareaRadius = element.borderRadius || 6

              ctx.beginPath()
              ctx.roundRect(element.x, element.y, element.width, element.height, textareaRadius)
              ctx.fill()
              ctx.stroke()

              // Draw placeholder text
              if (element.placeholder) {
                ctx.fillStyle = "#9ca3af"
                const textareaFontSize = element.fontSize || 14
                ctx.font = `${textareaFontSize}px Inter, system-ui, sans-serif`
                ctx.textAlign = "left"
                ctx.fillText(element.placeholder, element.x + 8, element.y + 20)
              }
              break

            case "select":
              // Draw shadcn select
              ctx.fillStyle = element.fill || "#ffffff"
              ctx.strokeStyle = element.stroke || "#d1d5db"
              ctx.lineWidth = element.strokeWidth || 1
              const selectRadius = element.borderRadius || 6

              ctx.beginPath()
              ctx.roundRect(element.x, element.y, element.width, element.height, selectRadius)
              ctx.fill()
              ctx.stroke()

              // Draw select text
              ctx.fillStyle = "#374151"
              const selectFontSize = element.fontSize || 14
              ctx.font = `${selectFontSize}px Inter, system-ui, sans-serif`
              ctx.textAlign = "left"
              ctx.fillText(element.placeholder || "Select option...", element.x + 8, element.y + element.height / 2 + selectFontSize / 3)

              // Draw dropdown arrow
              ctx.fillStyle = "#6b7280"
              ctx.beginPath()
              ctx.moveTo(element.x + element.width - 20, element.y + element.height / 2 - 4)
              ctx.lineTo(element.x + element.width - 12, element.y + element.height / 2 + 4)
              ctx.lineTo(element.x + element.width - 28, element.y + element.height / 2 + 4)
              ctx.closePath()
              ctx.fill()
              break

            case "checkbox":
              // Draw shadcn checkbox
              ctx.fillStyle = element.fill || "#ffffff"
              ctx.strokeStyle = element.stroke || "#d1d5db"
              ctx.lineWidth = element.strokeWidth || 1
              const checkboxSize = element.checkboxSize || 16
              const checkboxY = element.y + (element.height - checkboxSize) / 2

              ctx.beginPath()
              ctx.roundRect(element.x, checkboxY, checkboxSize, checkboxSize, 4)
              ctx.fill()
              ctx.stroke()

              // Draw label
              ctx.fillStyle = "#374151"
              const checkboxFontSize = element.fontSize || 14
              ctx.font = `${checkboxFontSize}px Inter, system-ui, sans-serif`
              ctx.textAlign = "left"
              ctx.fillText(element.text || "Checkbox", element.x + checkboxSize + 8, element.y + element.height / 2 + checkboxFontSize / 3)
              break

            case "radio":
              // Draw shadcn radio button
              ctx.fillStyle = element.fill || "#ffffff"
              ctx.strokeStyle = element.stroke || "#d1d5db"
              ctx.lineWidth = element.strokeWidth || 1
              const radioSize = element.radioSize || 16
              const radioY = element.y + (element.height - radioSize) / 2

              ctx.beginPath()
              ctx.arc(element.x + radioSize / 2, radioY + radioSize / 2, radioSize / 2, 0, 2 * Math.PI)
              ctx.fill()
              ctx.stroke()

              // Draw label
              ctx.fillStyle = "#374151"
              const radioFontSize = element.fontSize || 14
              ctx.font = `${radioFontSize}px Inter, system-ui, sans-serif`
              ctx.textAlign = "left"
              ctx.fillText(element.text || "Radio", element.x + radioSize + 8, element.y + element.height / 2 + radioFontSize / 3)
              break

            case "switch":
              // Draw shadcn switch
              const switchWidth = element.switchWidth || 44
              const switchHeight = element.switchHeight || 24
              const switchY = element.y + (element.height - switchHeight) / 2
              
              // Draw switch track
              ctx.fillStyle = element.fill || "#d1d5db"
              ctx.beginPath()
              ctx.roundRect(element.x, switchY, switchWidth, switchHeight, switchHeight / 2)
              ctx.fill()

              // Draw switch thumb
              const thumbSize = switchHeight - 4
              const thumbX = element.checked ? element.x + switchWidth - thumbSize - 2 : element.x + 2
              ctx.fillStyle = "#ffffff"
              ctx.beginPath()
              ctx.arc(thumbX + thumbSize / 2, switchY + switchHeight / 2, thumbSize / 2, 0, 2 * Math.PI)
              ctx.fill()

              // Draw label
              ctx.fillStyle = "#374151"
              const switchFontSize = element.fontSize || 14
              ctx.font = `${switchFontSize}px Inter, system-ui, sans-serif`
              ctx.textAlign = "left"
              ctx.fillText(element.text || "Switch", element.x + switchWidth + 8, element.y + element.height / 2 + switchFontSize / 3)
              break

            case "card":
              // Draw shadcn card
              ctx.fillStyle = element.fill || "#ffffff"
              ctx.strokeStyle = element.stroke || "#e5e7eb"
              ctx.lineWidth = element.strokeWidth || 1
              const cardRadius = element.borderRadius || 8

              ctx.beginPath()
              ctx.roundRect(element.x, element.y, element.width, element.height, cardRadius)
              ctx.fill()
              if (element.strokeWidth && element.strokeWidth > 0) {
                ctx.stroke()
              }

              // Draw card title
              ctx.fillStyle = "#374151"
              const cardFontSize = element.fontSize || 18
              ctx.font = `600 ${cardFontSize}px Inter, system-ui, sans-serif`
              ctx.textAlign = "left"
              ctx.fillText(element.text || "Card Title", element.x + 16, element.y + 24)

              // Draw card content
              if (element.cardContent) {
                ctx.fillStyle = "#6b7280"
                const contentFontSize = 14
                ctx.font = `${contentFontSize}px Inter, system-ui, sans-serif`
                ctx.fillText(element.cardContent, element.x + 16, element.y + 50)
              }
              break

            case "badge":
              // Draw shadcn badge
              ctx.fillStyle = element.fill || "#3b82f6"
              ctx.strokeStyle = element.stroke || "#2563eb"
              ctx.lineWidth = element.strokeWidth || 0
              const badgeRadius = element.borderRadius || 12

              ctx.beginPath()
              ctx.roundRect(element.x, element.y, element.width, element.height, badgeRadius)
              ctx.fill()
              if (element.strokeWidth && element.strokeWidth > 0) {
                ctx.stroke()
              }

              // Draw badge text
              ctx.fillStyle = "#ffffff"
              const badgeFontSize = element.fontSize || 12
              ctx.font = `500 ${badgeFontSize}px Inter, system-ui, sans-serif`
              ctx.textAlign = "center"
              ctx.fillText(element.text || "Badge", element.x + element.width / 2, element.y + element.height / 2 + badgeFontSize / 3)
              break

            case "alert":
              // Draw shadcn alert
              ctx.fillStyle = element.fill || "#f0f9ff"
              ctx.strokeStyle = element.stroke || "#0ea5e9"
              ctx.lineWidth = element.strokeWidth || 1
              const alertRadius = element.borderRadius || 6

              ctx.beginPath()
              ctx.roundRect(element.x, element.y, element.width, element.height, alertRadius)
              ctx.fill()
              ctx.stroke()

              // Draw alert title
              ctx.fillStyle = "#0c4a6e"
              const alertFontSize = element.fontSize || 16
              ctx.font = `600 ${alertFontSize}px Inter, system-ui, sans-serif`
              ctx.textAlign = "left"
              ctx.fillText(element.text || "Alert Title", element.x + 16, element.y + 24)

              // Draw alert description
              if (element.alertDescription) {
                ctx.fillStyle = "#0c4a6e"
                const descFontSize = 14
                ctx.font = `${descFontSize}px Inter, system-ui, sans-serif`
                ctx.fillText(element.alertDescription, element.x + 16, element.y + 44)
              }
              break

            case "progress":
              // Draw shadcn progress
              ctx.fillStyle = element.fill || "#e5e7eb"
              ctx.strokeStyle = element.stroke || "#d1d5db"
              ctx.lineWidth = element.strokeWidth || 0
              const progressRadius = element.borderRadius || 6

              // Draw progress track
              ctx.beginPath()
              ctx.roundRect(element.x, element.y, element.width, element.height, progressRadius)
              ctx.fill()

              // Draw progress bar
              const progressWidth = element.progressBarWidth || (element.width * 50) / 100
              ctx.fillStyle = "#3b82f6"
              ctx.beginPath()
              ctx.roundRect(element.x, element.y, progressWidth, element.height, progressRadius)
              ctx.fill()
              break

            case "avatar":
              // Draw shadcn avatar
              ctx.fillStyle = element.fill || "#3b82f6"
              ctx.strokeStyle = element.stroke || "#2563eb"
              ctx.lineWidth = element.strokeWidth || 0
              const avatarRadius = element.width / 2

              ctx.beginPath()
              ctx.arc(element.x + element.width / 2, element.y + element.height / 2, avatarRadius, 0, 2 * Math.PI)
              ctx.fill()
              if (element.strokeWidth && element.strokeWidth > 0) {
                ctx.stroke()
              }

              // Draw avatar text
              ctx.fillStyle = "#ffffff"
              const avatarFontSize = element.fontSize || 14
              ctx.font = `600 ${avatarFontSize}px Inter, system-ui, sans-serif`
              ctx.textAlign = "center"
              ctx.fillText(element.text || "JD", element.x + element.width / 2, element.y + element.height / 2 + avatarFontSize / 3)
              break

            case "separator":
              // Draw shadcn separator
              ctx.fillStyle = element.fill || "#e5e7eb"
              ctx.strokeStyle = element.stroke || "#d1d5db"
              ctx.lineWidth = element.strokeWidth || 0

              if (element.separatorOrientation === "vertical") {
                ctx.fillRect(element.x, element.y, element.width, element.height)
              } else {
                ctx.fillRect(element.x, element.y, element.width, element.height)
              }
              break

            case "tabs":
              // Draw shadcn tabs
              ctx.fillStyle = element.fill || "#ffffff"
              ctx.strokeStyle = element.stroke || "#e5e7eb"
              ctx.lineWidth = element.strokeWidth || 1
              const tabsRadius = element.borderRadius || 6

              ctx.beginPath()
              ctx.roundRect(element.x, element.y, element.width, element.height, tabsRadius)
              ctx.fill()
              ctx.stroke()

              // Draw tab labels
              if (element.tabsList) {
                const tabWidth = element.width / element.tabsList.length
                element.tabsList.forEach((tab, index) => {
                  const tabX = element.x + index * tabWidth
                  const isActive = index === (element.activeTab || 0)
                  
                  if (isActive) {
                    ctx.fillStyle = "#f3f4f6"
                    ctx.beginPath()
                    ctx.roundRect(tabX, element.y, tabWidth, element.height, tabsRadius)
                    ctx.fill()
                  }

                  ctx.fillStyle = isActive ? "#374151" : "#6b7280"
                  const tabFontSize = element.fontSize || 14
                  ctx.font = `${tabFontSize}px Inter, system-ui, sans-serif`
                  ctx.textAlign = "center"
                  ctx.fillText(tab, tabX + tabWidth / 2, element.y + element.height / 2 + tabFontSize / 3)
                })
              }
              break

            case "accordion":
              // Draw shadcn accordion
              ctx.fillStyle = element.fill || "#ffffff"
              ctx.strokeStyle = element.stroke || "#e5e7eb"
              ctx.lineWidth = element.strokeWidth || 1
              const accordionRadius = element.borderRadius || 6

              ctx.beginPath()
              ctx.roundRect(element.x, element.y, element.width, element.height, accordionRadius)
              ctx.fill()
              ctx.stroke()

              // Draw accordion items
              if (element.accordionItems) {
                element.accordionItems.forEach((item, index) => {
                  const itemY = element.y + 16 + index * 40
                  
                  // Draw item title
                  ctx.fillStyle = "#374151"
                  const itemFontSize = 14
                  ctx.font = `600 ${itemFontSize}px Inter, system-ui, sans-serif`
                  ctx.textAlign = "left"
                  ctx.fillText(item.title, element.x + 16, itemY)

                  // Draw chevron
                  ctx.fillStyle = "#6b7280"
                  ctx.beginPath()
                  ctx.moveTo(element.x + element.width - 20, itemY - 4)
                  ctx.lineTo(element.x + element.width - 12, itemY + 4)
                  ctx.lineTo(element.x + element.width - 28, itemY + 4)
                  ctx.closePath()
                  ctx.fill()
                })
              }
              break

            case "dialog":
              // Draw shadcn dialog
              ctx.fillStyle = element.fill || "#ffffff"
              ctx.strokeStyle = element.stroke || "#e5e7eb"
              ctx.lineWidth = element.strokeWidth || 1
              const dialogRadius = element.borderRadius || 8

              ctx.beginPath()
              ctx.roundRect(element.x, element.y, element.width, element.height, dialogRadius)
              ctx.fill()
              ctx.stroke()

              // Draw dialog title
              ctx.fillStyle = "#374151"
              const dialogFontSize = element.fontSize || 16
              ctx.font = `600 ${dialogFontSize}px Inter, system-ui, sans-serif`
              ctx.textAlign = "left"
              ctx.fillText(element.text || "Dialog Title", element.x + 16, element.y + 24)

              // Draw dialog description
              if (element.dialogDescription) {
                ctx.fillStyle = "#6b7280"
                const descFontSize = 14
                ctx.font = `${descFontSize}px Inter, system-ui, sans-serif`
                ctx.fillText(element.dialogDescription, element.x + 16, element.y + 50)
              }
              break

            case "tooltip":
              // Draw shadcn tooltip
              ctx.fillStyle = element.fill || "#374151"
              ctx.strokeStyle = element.stroke || "#1f2937"
              ctx.lineWidth = element.strokeWidth || 0
              const tooltipRadius = element.borderRadius || 6

              ctx.beginPath()
              ctx.roundRect(element.x, element.y, element.width, element.height, tooltipRadius)
              ctx.fill()
              if (element.strokeWidth && element.strokeWidth > 0) {
                ctx.stroke()
              }

              // Draw tooltip text
              ctx.fillStyle = "#ffffff"
              const tooltipFontSize = element.fontSize || 14
              ctx.font = `${tooltipFontSize}px Inter, system-ui, sans-serif`
              ctx.textAlign = "center"
              ctx.fillText(element.text || "Tooltip", element.x + element.width / 2, element.y + element.height / 2 + tooltipFontSize / 3)
              break

            case "image":
              if (element.src) {
                console.log("[v0] Rendering image at:", element.x, element.y, element.width, element.height)

                let img = imageCache.current.get(element.src)
                if (!img) {
                  img = new Image()
                  img.crossOrigin = "anonymous"
                  img.onload = () => drawElements()
                  img.src = element.src
                  imageCache.current.set(element.src, img)

                  ctx.fillStyle = "#f0f0f0"
                  ctx.fillRect(element.x, element.y, element.width, element.height)
                  ctx.strokeStyle = "#ddd"
                  ctx.strokeRect(element.x, element.y, element.width, element.height)
                  ctx.fillStyle = "#999"
                  ctx.font = "14px Arial"
                  ctx.textAlign = "center"
                  ctx.fillText("Loading...", element.x + element.width / 2, element.y + element.height / 2)
                }

                if (img.complete && img.naturalWidth > 0) {
                  ctx.save()

                  ctx.beginPath()
                  ctx.rect(element.x, element.y, element.width, element.height)
                  ctx.clip()

                  if (element.borderRadius && element.borderRadius > 0) {
                    ctx.beginPath()
                    const radius = Math.min(element.borderRadius, element.width / 2, element.height / 2)
                    ctx.roundRect(element.x, element.y, element.width, element.height, radius)
                    ctx.clip()
                  }

                  let drawX = element.x
                  let drawY = element.y
                  let drawWidth = element.width
                  let drawHeight = element.height

                  if (element.objectFit === "cover") {
                    const scaleX = element.width / img.naturalWidth
                    const scaleY = element.height / img.naturalHeight
                    const scale = Math.max(scaleX, scaleY)

                    drawWidth = img.naturalWidth * scale
                    drawHeight = img.naturalHeight * scale

                    drawX = element.x + (element.width - drawWidth) / 2
                    drawY = element.y + (element.height - drawHeight) / 2
                  } else if (element.objectFit === "contain") {
                    const scaleX = element.width / img.naturalWidth
                    const scaleY = element.height / img.naturalHeight
                    const scale = Math.min(scaleX, scaleY)

                    drawWidth = img.naturalWidth * scale
                    drawHeight = img.naturalHeight * scale

                    drawX = element.x + (element.width - drawWidth) / 2
                    drawY = element.y + (element.height - drawHeight) / 2
                  }

                  ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight)

                  if (element.filter) {
                    ctx.filter = element.filter
                  }

                  ctx.restore()
                } else {
                  ctx.fillStyle = "#f0f0f0"
                  ctx.fillRect(element.x, element.y, element.width, element.height)
                  ctx.strokeStyle = "#ddd"
                  ctx.strokeRect(element.x, element.y, element.width, element.height)
                  ctx.fillStyle = "#999"
                  ctx.font = "14px Arial"
                  ctx.textAlign = "center"
                  ctx.fillText("Image failed to load", element.x + element.width / 2, element.y + element.height / 2)
                }
              } else {
                ctx.fillStyle = "#f8f9fa"
                ctx.fillRect(element.x, element.y, element.width, element.height)
                ctx.strokeStyle = "#dee2e6"
                ctx.lineWidth = 2
                ctx.setLineDash([5, 5])
                ctx.strokeRect(element.x, element.y, element.width, element.height)
                ctx.setLineDash([])

                ctx.fillStyle = "#6c757d"
                ctx.font = "14px Arial"
                ctx.textAlign = "center"
                ctx.fillText("Image", element.x + element.width / 2, element.y + element.height / 2)
              }
              break

            case "icon":
              if (element.iconName && element.iconLibrary) {
                try {
                  // Draw a simple icon representation instead of complex React rendering
                  const iconSize = Math.min(element.width, element.height)
                  const centerX = element.x + element.width / 2
                  const centerY = element.y + element.height / 2

                  // Draw icon background
                  ctx.fillStyle = element.fill || "#000000"
                  ctx.fillRect(element.x, element.y, element.width, element.height)

                  // Draw icon symbol based on icon name
                  ctx.fillStyle = "#ffffff"
                  ctx.font = `${iconSize * 0.6}px Arial`
                  ctx.textAlign = "center"
                  ctx.textBaseline = "middle"

                  // Simple icon mapping for common icons
                  let iconSymbol = "⚫"
                  if (element.iconName.toLowerCase().includes("home")) iconSymbol = "🏠"
                  else if (element.iconName.toLowerCase().includes("user")) iconSymbol = "👤"
                  else if (element.iconName.toLowerCase().includes("search")) iconSymbol = "🔍"
                  else if (element.iconName.toLowerCase().includes("heart")) iconSymbol = "❤️"
                  else if (element.iconName.toLowerCase().includes("star")) iconSymbol = "⭐"
                  else if (element.iconName.toLowerCase().includes("mail")) iconSymbol = "✉️"
                  else if (element.iconName.toLowerCase().includes("phone")) iconSymbol = "📞"
                  else if (element.iconName.toLowerCase().includes("settings")) iconSymbol = "⚙️"
                  else if (element.iconName.toLowerCase().includes("menu")) iconSymbol = "☰"
                  else if (element.iconName.toLowerCase().includes("close")) iconSymbol = "✕"
                  else if (element.iconName.toLowerCase().includes("check")) iconSymbol = "✓"
                  else if (element.iconName.toLowerCase().includes("arrow")) iconSymbol = "→"
                  else if (element.iconName.toLowerCase().includes("plus")) iconSymbol = "+"
                  else if (element.iconName.toLowerCase().includes("minus")) iconSymbol = "-"
                  else if (element.iconName.toLowerCase().includes("edit")) iconSymbol = "✏️"
                  else if (element.iconName.toLowerCase().includes("delete")) iconSymbol = "🗑️"
                  else if (element.iconName.toLowerCase().includes("download")) iconSymbol = "⬇️"
                  else if (element.iconName.toLowerCase().includes("upload")) iconSymbol = "⬆️"
                  else if (element.iconName.toLowerCase().includes("align")) iconSymbol = "≡"

                  ctx.fillText(iconSymbol, centerX, centerY)

                  // Draw icon name below if there's space
                  if (element.height > 30) {
                    ctx.font = "8px Arial"
                    ctx.fillStyle = "#666666"
                    ctx.fillText(
                      element.iconName.substring(0, 8) + (element.iconName.length > 8 ? "..." : ""),
                      centerX,
                      element.y + element.height - 4,
                    )
                  }
                } catch (error) {
                  console.error("Error rendering icon:", error)
                  // Draw error state
                  ctx.fillStyle = "#f8d7da"
                  ctx.fillRect(element.x, element.y, element.width, element.height)
                  ctx.strokeStyle = "#dc3545"
                  ctx.lineWidth = 1
                  ctx.strokeRect(element.x, element.y, element.width, element.height)

                  ctx.fillStyle = "#721c24"
                  ctx.font = "8px Arial"
                  ctx.textAlign = "center"
                  ctx.textBaseline = "middle"
                  ctx.fillText("Error", element.x + element.width / 2, element.y + element.height / 2)
                }
              } else {
                // No icon data - draw placeholder
                ctx.fillStyle = "#f8f9fa"
                ctx.fillRect(element.x, element.y, element.width, element.height)
                ctx.strokeStyle = "#dee2e6"
                ctx.lineWidth = 2
                ctx.setLineDash([5, 5])
                ctx.strokeRect(element.x, element.y, element.width, element.height)
                ctx.setLineDash([])

                ctx.fillStyle = "#6c757d"
                ctx.font = "14px Arial"
                ctx.textAlign = "center"
                ctx.textBaseline = "middle"
                ctx.fillText("Icon", element.x + element.width / 2, element.y + element.height / 2)
              }
              break
          }
        }

        if (selectedElementIds.includes(element.id)) {
          ctx.strokeStyle = "#007bff"
          ctx.lineWidth = 2
          ctx.setLineDash([5, 5])

          if (element.type === "path" || element.type === "bezier") {
            if (element.points && element.points.length > 0) {
              const minX = Math.min(...element.points.map((p) => p.x))
              const maxX = Math.max(...element.points.map((p) => p.x))
              const minY = Math.min(...element.points.map((p) => p.y))
              const maxY = Math.max(...element.points.map((p) => p.y))
              ctx.strokeRect(minX - 2, minY - 2, maxX - minX + 4, maxY - minY + 4)

              if (element.isEditingNodes) {
                ctx.setLineDash([])
                ctx.fillStyle = "#007bff"
                element.points.forEach((point, index) => {
                  ctx.beginPath()
                  ctx.arc(point.x, point.y, 4, 0, 2 * Math.PI)
                  ctx.fill()
                  ctx.stroke()

                  if (selectedNodeIndex === index) {
                    ctx.strokeStyle = "#ff6b35"
                    ctx.lineWidth = 3
                    ctx.stroke()
                    ctx.strokeStyle = "#007bff"
                    ctx.lineWidth = 2
                  }
                })
              }
            }
          } else {
            ctx.strokeRect(element.x - 2, element.y - 2, element.width + 4, element.height + 4)
          }
          ctx.setLineDash([])
        }

        ctx.restore()
      })

      if ((selectedTool === "pen" || selectedTool === "bezier") && currentPath.length > 0) {
        ctx.strokeStyle = "#007acc"
        ctx.lineWidth = 2
        ctx.setLineDash([5, 5])

        ctx.beginPath()
        const firstPoint = currentPath[0]
        ctx.moveTo(firstPoint.x, firstPoint.y)

        for (let i = 1; i < currentPath.length; i++) {
          const point = currentPath[i]
          ctx.lineTo(point.x, point.y)
        }

        ctx.stroke()
        ctx.setLineDash([])

        ctx.fillStyle = "#007acc"
        currentPath.forEach((point) => {
          ctx.beginPath()
          ctx.arc(point.x, point.y, 3, 0, 2 * Math.PI)
          ctx.fill()
        })
      }

      ctx.restore()
    }, [elements, selectedElementIds, zoom, pan, selectedTool, currentPath, selectedNodeIndex])

    const drawGrid = useCallback(() => {
      const canvas = canvasRef.current
      if (!canvas) return

      const ctx = canvas.getContext("2d")
      if (!ctx) return

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      ctx.save()
      ctx.translate(pan.x, pan.y)
      ctx.scale(zoom, zoom)

      // Draw grid
      ctx.strokeStyle = "#2a2a2a"
      ctx.lineWidth = 0.5 / zoom
      const gridSize = 20
      const startX = Math.floor(-pan.x / zoom / gridSize) * gridSize
      const endX = Math.ceil((canvas.width - pan.x) / zoom / gridSize) * gridSize
      const startY = Math.floor(-pan.y / zoom / gridSize) * gridSize
      const endY = Math.ceil((canvas.height - pan.y) / zoom / gridSize) * gridSize

      for (let x = startX; x <= endX; x += gridSize) {
        ctx.beginPath()
        ctx.moveTo(x, startY)
        ctx.lineTo(x, endY)
        ctx.stroke()
      }

      for (let y = startY; y <= endY; y += gridSize) {
        ctx.beginPath()
        ctx.moveTo(startX, y)
        ctx.lineTo(endX, y)
        ctx.stroke()
      }

      if (responsiveState?.showBreakpointOverlay) {
        const activeBreakpointData = responsiveState.breakpoints.find(
          (bp) => bp.id === responsiveState.activeBreakpoint,
        )
        if (activeBreakpointData) {
          ctx.strokeStyle = "#3b82f6"
          ctx.lineWidth = 2 / zoom
          ctx.setLineDash([10 / zoom, 5 / zoom])

          const centerX = 0
          const centerY = 0
          const width = activeBreakpointData.width
          const height = activeBreakpointData.height || 600

          ctx.strokeRect(centerX - width / 2, centerY - height / 2, width, height)

          // Draw breakpoint label
          ctx.setLineDash([])
          ctx.fillStyle = "#3b82f6"
          ctx.font = `${12 / zoom}px Inter, sans-serif`
          ctx.fillText(
            `${activeBreakpointData.name} (${width}px)`,
            centerX - width / 2 + 10 / zoom,
            centerY - height / 2 - 10 / zoom,
          )
        }
      }

      ctx.restore()
    }, [pan, zoom, responsiveState])

    const handleWheel = useCallback(
      (e: React.WheelEvent) => {
        e.preventDefault()

        const rect = canvasRef.current?.getBoundingClientRect()
        if (!rect) return

        const mouseX = e.clientX - rect.left
        const mouseY = e.clientY - rect.top

        const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1
        const newZoom = Math.max(0.1, Math.min(5, zoom * zoomFactor))

        const zoomRatio = newZoom / zoom
        setPan((prevPan) => ({
          x: mouseX - (mouseX - prevPan.x) * zoomRatio,
          y: mouseY - (mouseY - prevPan.y) * zoomRatio,
        }))

        setZoom(newZoom)
      },
      [zoom],
    )

    const handleMouseDown = useCallback(
      (e: React.MouseEvent) => {
        const canvasPos = screenToCanvas(e.clientX, e.clientY)
        const elementAtPos = getElementAt(canvasPos.x, canvasPos.y)

        console.log("[v0] Mouse down at canvas position:", canvasPos)
        console.log("[v0] Element found at position:", elementAtPos?.id, elementAtPos?.type)
        console.log("[v0] Current selected elements:", selectedElementIds)

        if (
          isSpacePressed ||
          e.button === 1 ||
          selectedTool === "hand" ||
          (e.button === 0 && !elementAtPos && selectedTool === "select")
        ) {
          e.preventDefault()
          setIsPanning(true)
          setLastMousePos({ x: e.clientX, y: e.clientY })
          return
        }

        if (selectedTool === "pen") {
          console.log("[v0] Pen tool click at:", canvasPos)

          const newPoint = { x: canvasPos.x, y: canvasPos.y, type: "line" as const }
          setCurrentPath((prev) => [...prev, newPoint])

          if (e.detail === 2 && currentPath.length > 0) {
            finishPath()
          }
          return
        }

        if (selectedTool === "bezier") {
          console.log("[v0] Bezier tool click at:", canvasPos)

          const newPoint = { x: canvasPos.x, y: canvasPos.y, type: "curve" as const }
          setCurrentPath((prev) => [...prev, newPoint])

          if (e.detail === 2 && currentPath.length > 0) {
            finishPath()
          }
          return
        }

        if (selectedTool === "node-edit") {
          if (elementAtPos && (elementAtPos.type === "path" || elementAtPos.type === "bezier")) {
            onUpdateElement(elementAtPos.id, { isEditingNodes: true })
            setIsEditingNodes(true)

            if (elementAtPos.points) {
              const nodeIndex = elementAtPos.points.findIndex((point) => {
                const distance = Math.sqrt((point.x - canvasPos.x) ** 2 + (point.y - canvasPos.y) ** 2)
                return distance <= 6
              })

              if (nodeIndex !== -1) {
                setSelectedNodeIndex(nodeIndex)
                setIsDragging(true)
              }
            }
          }
          return
        }

        if (selectedTool === "text" && !elementAtPos) {
          const newTextElement: DesignElement = {
            id: `text-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            type: "text",
            x: canvasPos.x,
            y: canvasPos.y,
            width: 100,
            height: 20,
            fill: "#000000",
            stroke: "#000000",
            strokeWidth: 1,
            opacity: 1,
            visible: true,
            text: "Text",
            fontSize: 16,
            fontFamily: "Arial",
            fontWeight: "400",
            textAlign: "left",
            lineHeight: 1.2,
            letterSpacing: 0,
            fontStyle: "normal",
            textTransform: "none",
            textDecoration: "none",
            wordSpacing: 0,
            textIndent: 0,
          }

          onAddElement(newTextElement)

          setEditingTextId(newTextElement.id)
          setEditingText("Text")

          setTextInputPosition({
            x: canvasPos.x * zoom + pan.x,
            y: canvasPos.y * zoom + pan.y,
          })

          setTimeout(() => {
            textInputRef.current?.focus()
            textInputRef.current?.select()
          }, 10)

          onToolSelect("select")
          return
        }

        // Handle shadcn component tools
        if (["button", "input", "textarea", "select", "checkbox", "radio", "switch", "card", "badge", "alert", "progress", "avatar", "separator", "tabs", "accordion", "dialog", "tooltip"].includes(selectedTool) && !elementAtPos) {
          // Import and create the shadcn component at the click position
          import("@/components/shadcn-component-factory").then(({ ShadcnComponentFactory }) => {
            let newElement: DesignElement

            switch (selectedTool) {
              case "button":
                newElement = ShadcnComponentFactory.createButton("Click Me", "default", "default")
                break
              case "input":
                newElement = ShadcnComponentFactory.createInput("Enter text...", "text", "default")
                break
              case "textarea":
                newElement = ShadcnComponentFactory.createTextarea("Enter text here...", 4, "default")
                break
              case "select":
                newElement = ShadcnComponentFactory.createSelect("Select option...", ["Option 1", "Option 2", "Option 3"], "default")
                break
              case "checkbox":
                newElement = ShadcnComponentFactory.createCheckbox("Check this box", false, "default")
                break
              case "radio":
                newElement = ShadcnComponentFactory.createRadio("Select this option", "option1", false, "default")
                break
              case "switch":
                newElement = ShadcnComponentFactory.createSwitch("Toggle switch", false, "default")
                break
              case "card":
                newElement = ShadcnComponentFactory.createCard("Card Title", "Card content goes here.", "default")
                break
              case "badge":
                newElement = ShadcnComponentFactory.createBadge("Badge", "default")
                break
              case "alert":
                newElement = ShadcnComponentFactory.createAlert("Alert Title", "Alert description goes here.", "default")
                break
              case "progress":
                newElement = ShadcnComponentFactory.createProgress(50, "default")
                break
              case "avatar":
                newElement = ShadcnComponentFactory.createAvatar("default")
                break
              case "separator":
                newElement = ShadcnComponentFactory.createSeparator("horizontal", "default")
                break
              case "tabs":
                newElement = ShadcnComponentFactory.createTabs(["Tab 1", "Tab 2", "Tab 3"], "default")
                break
              case "accordion":
                newElement = ShadcnComponentFactory.createAccordion([
                  { title: "Section 1", content: "Content for section 1" },
                  { title: "Section 2", content: "Content for section 2" }
                ])
                break
              case "dialog":
                newElement = ShadcnComponentFactory.createDialog("Dialog Title", "Dialog description goes here.", "default")
                break
              case "tooltip":
                newElement = ShadcnComponentFactory.createTooltip("Tooltip text", "Tooltip content", "top")
                break
              default:
                return
            }

            // Position the element at the click position
            newElement.x = canvasPos.x
            newElement.y = canvasPos.y

            onAddElement(newElement)
            onToolSelect("select") // Switch back to select tool
          })
          return
        }

        if (selectedTool === "select") {
          if (elementAtPos) {
            console.log("[v0] Selecting element:", elementAtPos.id)
            if (!selectedElementIds.includes(elementAtPos.id)) {
              if (e.ctrlKey || e.metaKey) {
                const newSelection = [...selectedElementIds, elementAtPos.id]
                console.log("[v0] Adding to selection:", newSelection)
                onSelectionChange(newSelection)
              } else {
                console.log("[v0] Setting single selection:", [elementAtPos.id])
                onSelectionChange([elementAtPos.id])
              }
            }
            setIsDragging(true)
            setDragOffset({
              x: canvasPos.x - elementAtPos.x,
              y: canvasPos.y - elementAtPos.y,
            })
          } else {
            console.log("[v0] Starting drag-to-select")
            if (!(e.ctrlKey || e.metaKey)) {
              onSelectionChange([]) // Clear selection unless holding Ctrl/Cmd
            }
            onDrawingChange(true) // Use drawing state for selection box
            onDragStartChange(canvasPos)
          }
        } else if (selectedTool === "icon" && !elementAtPos) {
          setIconPickerPosition({
            x: canvasPos.x * zoom + pan.x,
            y: canvasPos.y * zoom + pan.y,
          })
          setShowIconPicker(true)
          return
        } else {
          onDrawingChange(true)
          onDragStartChange(canvasPos)
        }
      },
      [
        selectedTool,
        selectedElementIds,
        screenToCanvas,
        getElementAt,
        onSelectionChange,
        onDrawingChange,
        onDragStartChange,
        isSpacePressed,
        editingTextId,
        onAddElement,
        onToolSelect,
        zoom,
        pan,
        currentPath,
        onUpdateElement,
      ],
    )

    const handleMouseMove = useCallback(
      (e: React.MouseEvent) => {
        const canvasPos = screenToCanvas(e.clientX, e.clientY)

        if (isPanning) {
          const deltaX = e.clientX - lastMousePos.x
          const deltaY = e.clientY - lastMousePos.y
          setPan((prev) => ({ x: prev.x + deltaX, y: prev.y + deltaY }))
          setLastMousePos({ x: e.clientX, y: e.clientY })
          return
        }

        if (isEditingNodes && isDragging && selectedNodeIndex !== null) {
          const selectedElement = elements.find((el) => selectedElementIds.includes(el.id))
          if (selectedElement && selectedElement.points) {
            const updatedPoints = [...selectedElement.points]
            updatedPoints[selectedNodeIndex] = { ...updatedPoints[selectedNodeIndex], x: canvasPos.x, y: canvasPos.y }
            onUpdateElement(selectedElement.id, { points: updatedPoints })
          }
          return
        }

        if (isDragging && selectedElementIds.length > 0) {
          const deltaX =
            canvasPos.x - (dragOffset?.x || 0) - elements.find((el) => selectedElementIds.includes(el.id))!.x
          const deltaY =
            canvasPos.y - (dragOffset?.y || 0) - elements.find((el) => selectedElementIds.includes(el.id))!.y

          onMoveElements(selectedElementIds, deltaX, deltaY)
        }

        if (isDrawing && dragStart) {
          if (selectedTool === "select") {
            const selectionRect = {
              x: Math.min(dragStart.x, canvasPos.x),
              y: Math.min(dragStart.y, canvasPos.y),
              width: Math.abs(canvasPos.x - dragStart.x),
              height: Math.abs(canvasPos.y - dragStart.y),
            }

            // Find elements within selection rectangle
            const elementsInSelection = elements.filter((element) => {
              return (
                element.x >= selectionRect.x &&
                element.y >= selectionRect.y &&
                element.x + element.width <= selectionRect.x + selectionRect.width &&
                element.y + element.height <= selectionRect.y + selectionRect.height
              )
            })

            // Update selection
            const newSelection = elementsInSelection.map((el) => el.id)
            onSelectionChange(newSelection)

            // Draw selection rectangle
            const canvas = canvasRef.current
            if (!canvas) return

            const ctx = canvas.getContext("2d")
            if (!ctx) return

            drawElements()

            ctx.save()
            ctx.translate(pan.x, pan.y)
            ctx.scale(zoom, zoom)

            ctx.strokeStyle = "#007acc"
            ctx.fillStyle = "rgba(0, 122, 204, 0.1)"
            ctx.lineWidth = 1
            ctx.setLineDash([5, 5])

            ctx.fillRect(selectionRect.x, selectionRect.y, selectionRect.width, selectionRect.height)
            ctx.strokeRect(selectionRect.x, selectionRect.y, selectionRect.width, selectionRect.height)

            ctx.restore()
          } else {
            drawElements()

            const canvas = canvasRef.current
            if (!canvas) return

            const ctx = canvas.getContext("2d")
            if (!ctx) return

            ctx.save()
            ctx.translate(pan.x, pan.y)
            ctx.scale(zoom, zoom)

            ctx.strokeStyle = "#007acc"
            ctx.lineWidth = 2
            ctx.setLineDash([5, 5])

            let width, height

            if (selectedTool === "frame" && selectedFramePreset) {
              width = selectedFramePreset.width
              height = selectedFramePreset.height
            } else {
              width = canvasPos.x - dragStart.x
              height = canvasPos.y - dragStart.y
            }

            switch (selectedTool) {
              case "rectangle":
              case "frame":
                ctx.strokeRect(dragStart.x, dragStart.y, width, height)
                break
              case "circle":
                const radius = Math.min(Math.abs(width), Math.abs(height)) / 2
                ctx.beginPath()
                ctx.arc(dragStart.x + width / 2, dragStart.y + height / 2, radius, 0, 2 * Math.PI)
                ctx.stroke()
                break
              case "line":
                ctx.beginPath()
                ctx.moveTo(dragStart.x, dragStart.y)
                ctx.lineTo(canvasPos.x, canvasPos.y)
                ctx.stroke()
                break
            }

            ctx.restore()
          }
        }
      },
      [
        isDragging,
        isDrawing,
        selectedElementIds,
        dragOffset,
        dragStart,
        selectedTool,
        screenToCanvas,
        elements,
        onMoveElements,
        drawElements,
        zoom,
        pan,
        isPanning,
        lastMousePos,
        isEditingNodes,
        selectedNodeIndex,
        onUpdateElement,
        onSelectionChange, // Added to dependencies
      ],
    )

    const handleMouseUp = useCallback(
      (e: React.MouseEvent) => {
        if (isPanning) {
          setIsPanning(false)
          return
        }

        if (isEditingNodes && isDragging) {
          setIsDragging(false)
          setSelectedNodeIndex(null)
          return
        }

        if (isDrawing && dragStart && selectedTool === "select") {
          console.log("[v0] Completed drag-to-select")
          onDrawingChange(false)
          onDragStartChange(null)
          return
        }

        if (isDrawing && dragStart && selectedTool !== "select") {
          const canvasPos = screenToCanvas(e.clientX, e.clientY)

          let width, height, x, y

          if (selectedTool === "frame" && selectedFramePreset) {
            width = selectedFramePreset.width
            height = selectedFramePreset.height
            x = dragStart.x
            y = dragStart.y
          } else {
            width = canvasPos.x - dragStart.x
            height = canvasPos.y - dragStart.y
            x = Math.min(dragStart.x, canvasPos.x)
            y = Math.min(dragStart.y, canvasPos.y)
            width = Math.abs(width)
            height = Math.abs(height)
          }

          if (Math.abs(width) > 5 || Math.abs(height) > 5) {
            let elementName = `${selectedTool}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
            if (selectedTool === "frame" && selectedFramePreset) {
              elementName = `${selectedFramePreset.name}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
            }

            const newElement: DesignElement = {
              id: elementName,
              type: selectedTool as any,
              x: x,
              y: y,
              width: width,
              height: height,
              fill: selectedTool === "text" ? "#000000" : "#ffffff",
              stroke: "#000000",
              strokeWidth: 1,
              opacity: 1,
              visible: true,
              text: selectedTool === "text" ? "Text" : undefined,
              fontSize: selectedTool === "text" ? 16 : undefined,
              isFrame: selectedTool === "frame",
              fontWeight: selectedTool === "text" ? "400" : undefined,
              textAlign: selectedTool === "text" ? "left" : undefined,
              lineHeight: selectedTool === "text" ? 1.2 : undefined,
              letterSpacing: selectedTool === "text" ? 0 : undefined,
              fontStyle: selectedTool === "text" ? "normal" : undefined,
              textTransform: selectedTool === "text" ? "none" : undefined,
              textDecoration: selectedTool === "text" ? "none" : undefined,
              wordSpacing: selectedTool === "text" ? 0 : undefined,
              textIndent: selectedTool === "text" ? 0 : undefined,
            }

            onAddElement(newElement)
          }

          onDrawingChange(false)
          onDragStartChange(null)
          onToolSelect("select")
        }

        setIsDragging(false)
        setIsResizing(false)
      },
      [
        isDrawing,
        dragStart,
        selectedTool,
        screenToCanvas,
        onAddElement,
        onDrawingChange,
        onDragStartChange,
        onToolSelect,
        isPanning,
        selectedFramePreset,
        isEditingNodes,
        isDragging,
      ],
    )

    const handleDoubleClick = useCallback(
      (e: React.MouseEvent) => {
        const canvasPos = screenToCanvas(e.clientX, e.clientY)
        const elementAtPos = getElementAt(canvasPos.x, canvasPos.y)

        if (elementAtPos) {
          if (elementAtPos.isComponentInstance && onDoubleClickElement) {
            onDoubleClickElement(elementAtPos)
            return
          }

          if (elementAtPos.type === "frame" && onDoubleClickElement) {
            onDoubleClickElement(elementAtPos)
            return
          }

          if (elementAtPos.type === "text") {
            setEditingTextId(elementAtPos.id)
            setEditingText(elementAtPos.text || "")

            setTextInputPosition({
              x: elementAtPos.x * zoom + pan.x,
              y: elementAtPos.y * zoom + pan.y,
            })

            setTimeout(() => {
              textInputRef.current?.focus()
              textInputRef.current?.select()
            }, 10)
          }
        }
      },
      [screenToCanvas, getElementAt, zoom, pan, onDoubleClickElement],
    )

    const finishTextEditing = useCallback(() => {
      if (editingTextId) {
        onUpdateElement(editingTextId, { text: editingText })
        setEditingTextId(null)
        setEditingText("")
      }
    }, [editingTextId, editingText, onUpdateElement])

    const handleTextInputKeyDown = useCallback(
      (e: React.KeyboardEvent) => {
        if (e.key === "Enter" || e.key === "Escape") {
          e.preventDefault()
          finishTextEditing()
        }
      },
      [finishTextEditing],
    )

    const resizeCanvas = useCallback(() => {
      const canvas = canvasRef.current
      const container = containerRef.current
      if (!canvas || !container) return

      const rect = container.getBoundingClientRect()
      canvas.width = rect.width
      canvas.height = rect.height
      drawElements()
    }, [drawElements])

    useEffect(() => {
      const canvas = canvasRef.current
      const container = containerRef.current
      if (!canvas || !container) return

      resizeCanvas()

      const resizeObserver = new ResizeObserver(resizeCanvas)
      resizeObserver.observe(container)

      return () => {
        resizeObserver.disconnect()
      }
    }, [resizeCanvas])

    useEffect(() => {
      drawElements()
    }, [drawElements])

    const getCursor = () => {
      if (isPanning) return "grabbing"
      if (isSpacePressed || selectedTool === "hand") return "grab"
      if (selectedTool === "select") {
        const canvas = canvasRef.current
        if (canvas) {
          return "grab"
        }
        return "default"
      }
      if (selectedTool === "pen" || selectedTool === "bezier") return "crosshair"
      if (selectedTool === "node-edit") return "pointer"
      return "crosshair"
    }

    const iconCategories = {
      all: "All Icons",
      lucide: "Lucide",
      fa: "Font Awesome",
      md: "Material Design",
      ai: "Ant Design",
      bs: "Bootstrap",
      fi: "Feather",
      hi: "Heroicons",
      io5: "Ionicons",
    }

    const getAllIcons = useCallback(() => {
      const allIcons: Array<{ name: string; component: any; library: string; category: string }> = []

      const lucideIconNames = Object.keys(LucideIcons).filter(
        (name) => name !== "createLucideIcon" && name !== "default" && typeof (LucideIcons as any)[name] === "function",
      )
      lucideIconNames.forEach((name) => {
        allIcons.push({
          name,
          component: (LucideIcons as any)[name],
          library: "lucide",
          category: "lucide",
        })
      })

      Object.keys(ReactIcons).forEach((name) => {
        if (typeof (ReactIcons as any)[name] === "function") {
          allIcons.push({
            name,
            component: (ReactIcons as any)[name],
            library: "react-icons",
            category: "fa",
          })
        }
      })

      Object.keys(MaterialIcons).forEach((name) => {
        if (typeof (MaterialIcons as any)[name] === "function") {
          allIcons.push({
            name,
            component: (MaterialIcons as any)[name],
            library: "react-icons",
            category: "md",
          })
        }
      })

      Object.keys(AntIcons).forEach((name) => {
        if (typeof (AntIcons as any)[name] === "function") {
          allIcons.push({
            name,
            component: (AntIcons as any)[name],
            library: "react-icons",
            category: "ai",
          })
        }
      })

      Object.keys(BootstrapIcons).forEach((name) => {
        if (typeof (BootstrapIcons as any)[name] === "function") {
          allIcons.push({
            name,
            component: (BootstrapIcons as any)[name],
            library: "react-icons",
            category: "bs",
          })
        }
      })

      Object.keys(FeatherIcons).forEach((name) => {
        if (typeof (FeatherIcons as any)[name] === "function") {
          allIcons.push({
            name,
            component: (FeatherIcons as any)[name],
            library: "react-icons",
            category: "fi",
          })
        }
      })

      Object.keys(HeroIcons).forEach((name) => {
        if (typeof (HeroIcons as any)[name] === "function") {
          allIcons.push({
            name,
            component: (HeroIcons as any)[name],
            library: "react-icons",
            category: "hi",
          })
        }
      })

      Object.keys(IonicIcons).forEach((name) => {
        if (typeof (IonicIcons as any)[name] === "function") {
          allIcons.push({
            name,
            component: (IonicIcons as any)[name],
            library: "react-icons",
            category: "io5",
          })
        }
      })

      return allIcons
    }, [])

    const getFilteredIcons = useCallback(() => {
      const allIcons = getAllIcons()

      let filtered = allIcons

      if (selectedIconCategory !== "all") {
        filtered = filtered.filter((icon) => icon.category === selectedIconCategory)
      }

      if (iconSearch) {
        filtered = filtered.filter((icon) => icon.name.toLowerCase().includes(iconSearch.toLowerCase()))
      }

      return filtered.slice(0, 200)
    }, [getAllIcons, selectedIconCategory, iconSearch])

    const handleIconSelect = useCallback(
      (iconName: string, iconLibrary: string) => {
        console.log("[v0] Icon selected:", { iconName, iconLibrary })

        const canvasPos = {
          x: (iconPickerPosition.x - pan.x) / zoom,
          y: (iconPickerPosition.y - pan.y) / zoom,
        }

        const newIconElement: DesignElement = {
          id: `icon-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          type: "icon",
          x: canvasPos.x - 12,
          y: canvasPos.y - 12,
          width: 24,
          height: 24,
          fill: "#000000",
          stroke: "#000000",
          strokeWidth: 1,
          opacity: 1,
          visible: true,
          iconName,
          iconLibrary,
        }

        console.log("[v0] Created icon element:", newIconElement)
        onAddElement(newIconElement)
        setShowIconPicker(false)
        setIconSearch("")
        setSelectedIconCategory("all")
        onToolSelect("select")
      },
      [iconPickerPosition, pan, zoom, onAddElement, onToolSelect],
    )

    return (
      <div
        ref={containerRef}
        className={`w-full h-full relative overflow-hidden ${isComponentMode ? "bg-blue-50" : "bg-gray-900"}`}
        style={{ cursor: getCursor() }}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onDoubleClick={handleDoubleClick}
          onWheel={handleWheel}
          onContextMenu={(e) => e.preventDefault()}
        />

        {editingTextId && (
          <input
            ref={textInputRef}
            type="text"
            value={editingText}
            onChange={(e) => setEditingText(e.target.value)}
            onKeyDown={handleTextInputKeyDown}
            onBlur={finishTextEditing}
            className="absolute bg-transparent border-none outline-none text-black font-inherit"
            style={{
              left: textInputPosition.x,
              top: textInputPosition.y,
              fontSize: "16px",
              fontFamily: "Arial",
              zIndex: 1000,
            }}
          />
        )}

        {showIconPicker && (
          <div
            className="fixed bg-white border border-gray-200 rounded-xl shadow-2xl z-50 w-96 max-h-[32rem] flex flex-col"
            style={{
              left: Math.min(iconPickerPosition.x, window.innerWidth - 400),
              top: Math.max(10, iconPickerPosition.y - 200),
            }}
          >
            {/* Header */}
            <div className="p-4 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Choose an Icon</h3>

              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Search icons..."
                  value={iconSearch}
                  onChange={(e) => setIconSearch(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  autoFocus
                />

                <select
                  value={selectedIconCategory}
                  onChange={(e) => setSelectedIconCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
                >
                  {Object.entries(iconCategories).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Icon Grid */}
            <div className="flex-1 p-4 overflow-hidden">
              <div className="grid grid-cols-8 gap-1 max-h-64 overflow-y-auto">
                {getFilteredIcons().map((icon) => {
                  const IconComponent = icon.component
                  return (
                    <button
                      key={`${icon.library}-${icon.name}`}
                      onClick={() => handleIconSelect(icon.name, icon.library)}
                      className="p-2 hover:bg-blue-50 hover:border-blue-200 rounded-lg border border-gray-200 flex items-center justify-center transition-all duration-150 group"
                      title={icon.name}
                    >
                      <IconComponent size={18} className="text-gray-700 group-hover:text-blue-600" />
                    </button>
                  )
                })}
              </div>

              {getFilteredIcons().length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  <div className="text-sm">No icons found</div>
                  <div className="text-xs text-gray-400 mt-1">Try a different search term or category</div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-100">
              <button
                onClick={() => setShowIconPicker(false)}
                className="w-full px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors duration-150"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    )
  },
)

Canvas.displayName = "Canvas"

export default Canvas
