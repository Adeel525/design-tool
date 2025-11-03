"use client"

import type React from "react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import {
  MousePointer2,
  Square,
  Circle,
  Type,
  Minus,
  Move,
  RotateCw,
  Copy,
  Trash2,
  Group,
  Ungroup,
  Hand,
  ChevronDown,
  Triangle,
  Star,
  Hexagon,
  Monitor,
  Tablet,
  Smartphone,
  Smile,
  ImageIcon,
  Edit3,
  Spline,
  MousePointer,
  Grid3X3,
  Globe,
  Link,
  AlignLeft,
  CheckSquare,
  List,
  Table,
  FileText,
} from "lucide-react"
import { useState, useRef } from "react"

interface ToolsPanelProps {
  selectedTool: string
  onToolSelect: (tool: string) => void
  onCreateGroup: () => void
  onUngroup: () => void
  canGroup: boolean
  canUngroup: boolean
  onDeleteElements: () => void
  hasSelection: boolean
  selectedFramePreset?: { id: string; width: number; height: number } | null
  onFramePresetSelect?: (preset: { id: string; width: number; height: number }) => void
  onAddImage?: (src: string, alt?: string) => void
  onCreateComponent?: () => void
  canCreateComponent?: boolean
  onToggleComponentLibrary?: () => void
  componentLibraryOpen?: boolean
  onExport?: () => void
  onToggleAssetManager?: () => void
  onTogglePublishing?: () => void

}

const selectionTools = [
  { id: "select", icon: MousePointer2, label: "Select (V)", shortcut: "V" },
  { id: "hand", icon: Hand, label: "Hand Tool (H)", shortcut: "H" },
]

const vectorTools = [
  { id: "pen", icon: Edit3, label: "Pen Tool (P)", shortcut: "P" },
  { id: "bezier", icon: Spline, label: "Bezier Curve (B)", shortcut: "B" },
  { id: "node-edit", icon: MousePointer, label: "Node Edit Tool (A)", shortcut: "A" },
]

const shapeTools = [
  { id: "rectangle", icon: Square, label: "Rectangle (R)", shortcut: "R" },
  { id: "circle", icon: Circle, label: "Circle (C)", shortcut: "C" },
  { id: "triangle", icon: Triangle, label: "Triangle", shortcut: "" },
  { id: "star", icon: Star, label: "Star", shortcut: "" },
  { id: "hexagon", icon: Hexagon, label: "Hexagon", shortcut: "" },
  { id: "line", icon: Minus, label: "Line (L)", shortcut: "L" },
]

const mainTools = [
  { id: "text", icon: Type, label: "Text (T)", shortcut: "T" },
  { id: "image", icon: ImageIcon, label: "Image (I)", shortcut: "I" },
  { id: "icon", icon: Smile, label: "Icon", shortcut: "" },
]

const shadcnTools = [
  { id: "button", icon: Square, label: "Button", shortcut: "B" },
  { id: "input", icon: Square, label: "Input", shortcut: "I" },
  { id: "textarea", icon: AlignLeft, label: "Textarea", shortcut: "T" },
  { id: "select", icon: ChevronDown, label: "Select", shortcut: "S" },
  { id: "checkbox", icon: CheckSquare, label: "Checkbox", shortcut: "C" },
  { id: "radio", icon: Circle, label: "Radio", shortcut: "R" },
  { id: "switch", icon: Circle, label: "Switch", shortcut: "W" },
  { id: "card", icon: FileText, label: "Card", shortcut: "A" },
  { id: "badge", icon: Circle, label: "Badge", shortcut: "G" },
  { id: "alert", icon: FileText, label: "Alert", shortcut: "L" },
  { id: "progress", icon: Minus, label: "Progress", shortcut: "P" },
  { id: "avatar", icon: Circle, label: "Avatar", shortcut: "V" },
  { id: "separator", icon: Minus, label: "Separator", shortcut: "E" },
  { id: "tabs", icon: FileText, label: "Tabs", shortcut: "T" },
  { id: "accordion", icon: FileText, label: "Accordion", shortcut: "C" },
  { id: "dialog", icon: FileText, label: "Dialog", shortcut: "D" },
  { id: "tooltip", icon: FileText, label: "Tooltip", shortcut: "O" },
]

const actionTools = [
  { id: "move", icon: Move, label: "Move", shortcut: "M" },
  { id: "rotate", icon: RotateCw, label: "Rotate", shortcut: "R" },
  { id: "copy", icon: Copy, label: "Duplicate (Ctrl+D)", shortcut: "Ctrl+D" },
  { id: "delete", icon: Trash2, label: "Delete (Del)", shortcut: "Del" },
]

const framePresets = [
  { id: "frame", icon: Square, label: "Frame (F)", shortcut: "F", width: 400, height: 300 },
  { id: "section", icon: Square, label: "Section (S)", shortcut: "S", width: 800, height: 600 },
]

const deviceFrames = [
  { id: "desktop-xl", icon: Monitor, label: "Desktop XL", width: 1920, height: 1080 },
  { id: "desktop-lg", icon: Monitor, label: "Desktop Large", width: 1440, height: 900 },
  { id: "desktop", icon: Monitor, label: "Desktop", width: 1280, height: 800 },
  { id: "laptop", icon: Monitor, label: "Laptop", width: 1024, height: 768 },
  { id: "tablet-landscape", icon: Tablet, label: "Tablet Landscape", width: 1024, height: 768 },
  { id: "tablet-portrait", icon: Tablet, label: "Tablet Portrait", width: 768, height: 1024 },
  { id: "mobile-xl", icon: Smartphone, label: "Mobile XL", width: 428, height: 926 },
  { id: "mobile-large", icon: Smartphone, label: "Mobile Large", width: 414, height: 896 },
  { id: "mobile", icon: Smartphone, label: "Mobile", width: 375, height: 667 },
  { id: "mobile-small", icon: Smartphone, label: "Mobile Small", width: 320, height: 568 },
]

export function ToolsPanel({
  selectedTool,
  onToolSelect,
  onCreateGroup,
  onUngroup,
  canGroup,
  canUngroup,
  onDeleteElements,
  hasSelection,
  selectedFramePreset,
  onFramePresetSelect,
  onAddImage,
  onCreateComponent,
  canCreateComponent,
  onToggleComponentLibrary,
  componentLibraryOpen,
  onExport,
  onToggleAssetManager,
  onTogglePublishing,
}: ToolsPanelProps) {
  const [imageDialogOpen, setImageDialogOpen] = useState(false)
  const [imageUrl, setImageUrl] = useState("")
  const [imageAlt, setImageAlt] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [selectedTab, setSelectedTab] = useState("upload")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const searchImages = async (query: string) => {
    if (!query.trim()) return

    setIsSearching(true)
    try {
      const response = await fetch(
        `https://pixabay.com/api/?key=9656065-a4094594c34f9ac14c7fc4c39&q=${encodeURIComponent(query)}&image_type=photo&per_page=20&safesearch=true&category=all`,
      )

      if (response.ok) {
        const data = await response.json()
        const formattedResults = data.hits.map((hit: any) => ({
          id: hit.id.toString(),
          urls: {
            small: hit.webformatURL,
            regular: hit.largeImageURL || hit.webformatURL,
          },
          alt_description: hit.tags || `${query} image`,
          user: { name: hit.user },
        }))
        setSearchResults(formattedResults)
      } else {
        const mockResults = Array.from({ length: 12 }, (_, i) => ({
          id: `mock-${i}`,
          urls: {
            small: `https://picsum.photos/300/200?random=${Date.now() + i}`,
            regular: `https://picsum.photos/600/400?random=${Date.now() + i}`,
          },
          alt_description: `${query} image ${i + 1}`,
          user: { name: `Photographer ${i + 1}` },
        }))
        setSearchResults(mockResults)
      }
    } catch (error) {
      console.error("Search failed:", error)
      const mockResults = Array.from({ length: 12 }, (_, i) => ({
        id: `mock-${i}`,
        urls: {
          small: `https://picsum.photos/300/200?random=${Date.now() + i}`,
          regular: `https://picsum.photos/600/400?random=${Date.now() + i}`,
        },
        alt_description: `${query} image ${i + 1}`,
        user: { name: `Photographer ${i + 1}` },
      }))
      setSearchResults(mockResults)
    } finally {
      setIsSearching(false)
    }
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    searchImages(searchQuery)
  }

  const handleImageSelect = (image: any) => {
    if (onAddImage) {
      onAddImage(image.urls.regular, image.alt_description || `Image by ${image.user?.name}`)
      setImageDialogOpen(false)
      setSearchQuery("")
      setSearchResults([])
      setSelectedTab("upload")
      onToolSelect("select")
    }
  }

  const handleToolClick = (toolId: string) => {
    if (toolId === "group") {
      onCreateGroup()
    } else if (toolId === "ungroup") {
      onUngroup()
    } else if (toolId === "delete") {
      onDeleteElements()
    } else if (toolId === "image") {
      setImageDialogOpen(true)
    } else if (toolId === "create-component") {
      onCreateComponent?.()
    } else if (toolId === "component-library") {
      onToggleComponentLibrary?.()
    } else if (toolId === "export") {
      onExport?.()
    } else if (toolId === "asset-manager") {
      onToggleAssetManager?.()
    } else if (toolId === "publish") {
      onTogglePublishing?.()
    } else if (["button", "input", "textarea", "select", "checkbox", "radio", "switch",
      "card", "badge", "alert", "progress", "avatar", "separator", "tabs",
      "accordion", "dialog", "tooltip"].includes(toolId)) {
      // Treat shadcn components as tools so they can be placed on canvas
      onToolSelect(toolId)
    } else {
      onToolSelect(toolId)
    }
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        if (result && onAddImage) {
          onAddImage(result, file.name)
          setImageDialogOpen(false)
          onToolSelect("select")
        }
      }
      reader.readAsDataURL(file)
    }
  }

  const handleUrlSubmit = () => {
    if (imageUrl.trim() && onAddImage) {
      onAddImage(imageUrl.trim(), imageAlt.trim() || undefined)
      setImageUrl("")
      setImageAlt("")
      setImageDialogOpen(false)
      onToolSelect("select")
    }
  }

  const isGroupSelected = (tools: any[]) => {
    return tools.some((tool) => selectedTool === tool.id)
  }

  const getPrimaryTool = (tools: any[]) => {
    const selectedTool_in_group = tools.find((tool) => selectedTool === tool.id)
    return selectedTool_in_group || tools[0]
  }

  const isFrameToolSelected = () => {
    return selectedTool === "frame"
  }

  return (
    <TooltipProvider>
      <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
        <div className="bg-gray-900/95 backdrop-blur-sm border border-gray-700/50 rounded-2xl shadow-2xl px-3 py-2">
          <div className="flex items-center gap-1">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="relative">
                  <Button
                    variant={isGroupSelected(selectionTools) ? "default" : "ghost"}
                    size="sm"
                    className={`w-10 h-10 p-0 rounded-xl transition-all duration-200 ${
                      isGroupSelected(selectionTools)
                        ? "bg-blue-600 text-white hover:bg-blue-700 shadow-lg"
                        : "text-gray-300 hover:bg-gray-700/80 hover:text-white"
                    }`}
                  >
                    {(() => {
                      const PrimaryIcon = getPrimaryTool(selectionTools).icon
                      return <PrimaryIcon className="h-5 w-5" />
                    })()}
                    <ChevronDown className="h-3 w-3 absolute -bottom-0.5 -right-0.5 text-gray-400" />
                  </Button>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" className="bg-gray-800 border-gray-700">
                {selectionTools.map((tool) => {
                  const Icon = tool.icon
                  return (
                    <DropdownMenuItem
                      key={tool.id}
                      onClick={() => handleToolClick(tool.id)}
                      className="text-gray-300 hover:bg-gray-700 hover:text-white cursor-pointer"
                    >
                      <Icon className="h-4 w-4 mr-2" />
                      {tool.label}
                    </DropdownMenuItem>
                  )
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="relative">
                  <Button
                    variant={isGroupSelected(vectorTools) ? "default" : "ghost"}
                    size="sm"
                    className={`w-10 h-10 p-0 rounded-xl transition-all duration-200 ${
                      isGroupSelected(vectorTools)
                        ? "bg-blue-600 text-white hover:bg-blue-700 shadow-lg"
                        : "text-gray-300 hover:bg-gray-700/80 hover:text-white"
                    }`}
                  >
                    {(() => {
                      const PrimaryIcon = getPrimaryTool(vectorTools).icon
                      return <PrimaryIcon className="h-5 w-5" />
                    })()}
                    <ChevronDown className="h-3 w-3 absolute -bottom-0.5 -right-0.5 text-gray-400" />
                  </Button>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" className="bg-gray-800 border-gray-700">
                {vectorTools.map((tool) => {
                  const Icon = tool.icon
                  return (
                    <DropdownMenuItem
                      key={tool.id}
                      onClick={() => handleToolClick(tool.id)}
                      className="text-gray-300 hover:bg-gray-700 hover:text-white cursor-pointer"
                    >
                      <Icon className="h-4 w-4 mr-2" />
                      {tool.label}
                    </DropdownMenuItem>
                  )
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="relative">
                  <Button
                    variant={isFrameToolSelected() ? "default" : "ghost"}
                    size="sm"
                    className={`w-10 h-10 p-0 rounded-xl transition-all duration-200 ${
                      isFrameToolSelected()
                        ? "bg-blue-600 text-white hover:bg-blue-700 shadow-lg"
                        : "text-gray-300 hover:bg-gray-700/80 hover:text-white"
                    }`}
                  >
                    <Square className="h-5 w-5" />
                    <ChevronDown className="h-3 w-3 absolute -bottom-0.5 -right-0.5 text-gray-400" />
                  </Button>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" className="bg-gray-800 border-gray-700 w-56">
                <div className="px-2 py-1.5 text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Basic Frames
                </div>
                {framePresets.map((preset) => {
                  const Icon = preset.icon
                  return (
                    <DropdownMenuItem
                      key={preset.id}
                      onClick={() => {
                        onToolSelect("frame")
                        if (onFramePresetSelect) {
                          onFramePresetSelect(preset)
                        }
                      }}
                      className="text-gray-300 hover:bg-gray-700 hover:text-white cursor-pointer"
                    >
                      <Icon className="h-4 w-4 mr-2" />
                      <div className="flex-1">
                        <div>{preset.label}</div>
                        <div className="text-xs text-gray-500">
                          {preset.width} × {preset.height}
                        </div>
                      </div>
                    </DropdownMenuItem>
                  )
                })}
                <DropdownMenuSeparator className="bg-gray-700" />
                <div className="px-2 py-1.5 text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Device Frames
                </div>
                {deviceFrames.map((preset) => {
                  const Icon = preset.icon
                  return (
                    <DropdownMenuItem
                      key={preset.id}
                      onClick={() => {
                        onToolSelect("frame")
                        if (onFramePresetSelect) {
                          onFramePresetSelect(preset)
                        }
                      }}
                      className="text-gray-300 hover:bg-gray-700 hover:text-white cursor-pointer"
                    >
                      <Icon className="h-4 w-4 mr-2" />
                      <div className="flex-1">
                        <div>{preset.label}</div>
                        <div className="text-xs text-gray-500">
                          {preset.width} × {preset.height}
                        </div>
                      </div>
                    </DropdownMenuItem>
                  )
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="relative">
                  <Button
                    variant={isGroupSelected(shapeTools) ? "default" : "ghost"}
                    size="sm"
                    className={`w-10 h-10 p-0 rounded-xl transition-all duration-200 ${
                      isGroupSelected(shapeTools)
                        ? "bg-blue-600 text-white hover:bg-blue-700 shadow-lg"
                        : "text-gray-300 hover:bg-gray-700/80 hover:text-white"
                    }`}
                  >
                    {(() => {
                      const PrimaryIcon = getPrimaryTool(shapeTools).icon
                      return <PrimaryIcon className="h-5 w-5" />
                    })()}
                    <ChevronDown className="h-3 w-3 absolute -bottom-0.5 -right-0.5 text-gray-400" />
                  </Button>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" className="bg-gray-800 border-gray-700">
                {shapeTools.map((tool) => {
                  const Icon = tool.icon
                  return (
                    <DropdownMenuItem
                      key={tool.id}
                      onClick={() => handleToolClick(tool.id)}
                      className="text-gray-300 hover:bg-gray-700 hover:text-white cursor-pointer"
                    >
                      <Icon className="h-4 w-4 mr-2" />
                      {tool.label}
                    </DropdownMenuItem>
                  )
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            <div className="flex items-center">
              {mainTools.map((tool) => {
                const Icon = tool.icon
                const isSelected = selectedTool === tool.id

                return (
                  <Tooltip key={tool.id}>
                    <TooltipTrigger asChild>
                      <Button
                        variant={isSelected ? "default" : "ghost"}
                        size="sm"
                        className={`w-10 h-10 p-0 rounded-xl transition-all duration-200 ${
                          isSelected
                            ? "bg-blue-600 text-white hover:bg-blue-700 shadow-lg"
                            : "text-gray-300 hover:bg-gray-700/80 hover:text-white"
                        }`}
                        onClick={() => handleToolClick(tool.id)}
                      >
                        <Icon className="h-5 w-5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="bg-gray-800 border-gray-700">
                      <p>{tool.label}</p>
                    </TooltipContent>
                  </Tooltip>
                )
              })}
            </div>

            <Separator orientation="vertical" className="h-8 bg-gray-600/50 mx-2" />

            {/* shadcn/ui Components Section */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="relative">
                  <Button
                    variant={isGroupSelected(shadcnTools) ? "default" : "ghost"}
                    size="sm"
                    className={`w-10 h-10 p-0 rounded-xl transition-all duration-200 ${
                      isGroupSelected(shadcnTools)
                        ? "bg-blue-600 text-white hover:bg-blue-700 shadow-lg"
                        : "text-gray-300 hover:bg-gray-700/80 hover:text-white"
                    }`}
                  >
                    {(() => {
                      const PrimaryIcon = getPrimaryTool(shadcnTools).icon
                      return <PrimaryIcon className="h-5 w-5" />
                    })()}
                    <ChevronDown className="h-3 w-3 absolute -bottom-0.5 -right-0.5 text-gray-400" />
                  </Button>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" className="bg-gray-800 border-gray-700 w-80 max-h-96 overflow-y-auto">
                <div className="px-2 py-1.5 text-xs font-medium text-gray-400 uppercase tracking-wider">
                  shadcn/ui Components
                </div>
                <div className="grid grid-cols-2 gap-1 p-2">
                  {shadcnTools.map((tool) => {
                    const Icon = tool.icon
                    return (
                      <DropdownMenuItem
                        key={tool.id}
                        onClick={() => handleToolClick(tool.id)}
                        className="text-gray-300 hover:bg-gray-700 hover:text-white cursor-pointer p-2 rounded"
                      >
                        <Icon className="h-4 w-4 mr-2" />
                        <span className="text-sm">{tool.label}</span>
                      </DropdownMenuItem>
                    )
                  })}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            <Separator orientation="vertical" className="h-8 bg-gray-600/50 mx-2" />

            <div className="flex items-center gap-1">
              {actionTools.map((tool) => {
                const Icon = tool.icon
                const isDisabled = tool.id === "delete" && !hasSelection

                return (
                  <Tooltip key={tool.id}>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className={`w-10 h-10 p-0 rounded-xl text-gray-300 hover:bg-gray-700/80 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent hover:text-white transition-all duration-200 ${
                          isDisabled ? "opacity-30 cursor-not-allowed hover:bg-transparent hover:text-gray-300" : ""
                        }`}
                        onClick={() => handleToolClick(tool.id)}
                        disabled={isDisabled}
                      >
                        <Icon className="h-5 w-5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="bg-gray-800 border-gray-700">
                      <p>{tool.label}</p>
                    </TooltipContent>
                  </Tooltip>
                )
              })}
            </div>

            <Separator orientation="vertical" className="h-8 bg-gray-600/50 mx-2" />

            <div className="flex items-center gap-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-10 h-10 p-0 rounded-xl text-gray-300 hover:bg-gray-700/80 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent transition-all duration-200"
                    onClick={() => handleToolClick("group")}
                    disabled={!canGroup}
                  >
                    <Group className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="bg-gray-800 border-gray-700">
                  <p>Group Selection (Ctrl+G)</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-10 h-10 p-0 rounded-xl text-gray-300 hover:bg-gray-700/80 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent transition-all duration-200"
                    onClick={() => handleToolClick("ungroup")}
                    disabled={!canUngroup}
                  >
                    <Ungroup className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="bg-gray-800 border-gray-700">
                  <p>Ungroup Selection (Ctrl+Shift+G)</p>
                </TooltipContent>
              </Tooltip>
            </div>

            <Separator orientation="vertical" className="h-8 bg-gray-600/50 mx-2" />

            <div className="flex items-center gap-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-10 h-10 p-0 rounded-xl text-gray-300 hover:bg-gray-700/80 hover:text-white transition-all duration-200"
                    onClick={() => handleToolClick("create-component")}
                    disabled={!canCreateComponent}
                  >
                    <Square className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="bg-gray-800 border-gray-700">
                  <p>Create Component</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={componentLibraryOpen ? "default" : "ghost"}
                    size="sm"
                    className={`w-10 h-10 p-0 rounded-xl transition-all duration-200 ${
                      componentLibraryOpen
                        ? "bg-blue-600 text-white hover:bg-blue-700 shadow-lg"
                        : "text-gray-300 hover:bg-gray-700/80 hover:text-white"
                    }`}
                    onClick={() => handleToolClick("component-library")}
                  >
                    <Square className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="bg-gray-800 border-gray-700">
                  <p>Component Library</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-10 h-10 p-0 rounded-xl text-gray-300 hover:bg-gray-700/80 hover:text-white transition-all duration-200"
                    onClick={() => handleToolClick("export")}
                  >
                    <Monitor className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="bg-gray-800 border-gray-700">
                  <p>Export Design</p>
                </TooltipContent>
              </Tooltip>
            </div>

            <Separator orientation="vertical" className="h-8 bg-gray-600/50 mx-2" />

            <div className="flex items-center gap-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-10 h-10 p-0 rounded-xl text-gray-300 hover:bg-gray-700/80 hover:text-white transition-all duration-200"
                    onClick={() => handleToolClick("asset-manager")}
                  >
                    <Grid3X3 className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="bg-gray-800 border-gray-700">
                  <p>Asset Manager</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-10 h-10 p-0 rounded-xl text-gray-300 hover:bg-gray-700/80 hover:text-white transition-all duration-200"
                    onClick={() => handleToolClick("publish")}
                  >
                    <Globe className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top" className="bg-gray-800 border-gray-700">
                  <p>Publish & Share</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>

        {imageDialogOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg p-6 w-96 max-w-[90vw]">
              <h3 className="text-lg font-semibold text-white mb-4">Add Image</h3>

              <div className="flex gap-2 mb-4">
                <Button
                  variant={selectedTab === "upload" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setSelectedTab("upload")}
                  className="text-white"
                >
                  Upload
                </Button>
                <Button
                  variant={selectedTab === "url" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setSelectedTab("url")}
                  className="text-white"
                >
                  URL
                </Button>
                <Button
                  variant={selectedTab === "search" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setSelectedTab("search")}
                  className="text-white"
                >
                  Search
                </Button>
              </div>

              {selectedTab === "upload" && (
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <Button onClick={() => fileInputRef.current?.click()} className="w-full mb-4">
                    Choose File
                  </Button>
                </div>
              )}

              {selectedTab === "url" && (
                <div className="space-y-3">
                  <input
                    type="url"
                    placeholder="Image URL"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="w-full p-2 bg-gray-700 text-white rounded border border-gray-600"
                  />
                  <input
                    type="text"
                    placeholder="Alt text (optional)"
                    value={imageAlt}
                    onChange={(e) => setImageAlt(e.target.value)}
                    className="w-full p-2 bg-gray-700 text-white rounded border border-gray-600"
                  />
                  <Button onClick={handleUrlSubmit} className="w-full">
                    Add Image
                  </Button>
                </div>
              )}

              {selectedTab === "search" && (
                <div className="space-y-3">
                  <form onSubmit={handleSearchSubmit} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Search images..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="flex-1 p-2 bg-gray-700 text-white rounded border border-gray-600"
                    />
                    <Button type="submit" disabled={isSearching}>
                      {isSearching ? "..." : "Search"}
                    </Button>
                  </form>

                  {searchResults.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 max-h-64 overflow-y-auto">
                      {searchResults.map((image) => (
                        <img
                          key={image.id}
                          src={image.urls.small || "/placeholder.svg"}
                          alt={image.alt_description}
                          className="w-full h-20 object-cover rounded cursor-pointer hover:opacity-80"
                          onClick={() => handleImageSelect(image)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex gap-2 mt-4">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setImageDialogOpen(false)
                    setSearchQuery("")
                    setSearchResults([])
                    setSelectedTab("upload")
                  }}
                  className="flex-1 text-white"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </TooltipProvider>
  )
}
