"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Square,
  Circle,
  Type,
  Minus,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  ChevronDown,
  ChevronRight,
  Folder,
  FolderOpen,
  FrameIcon,
} from "lucide-react"
import type { DesignElement, Group } from "@/app/page"

interface LayersPanelProps {
  elements: DesignElement[]
  groups: Group[]
  selectedElementIds: string[]
  onSelectionChange: (ids: string[]) => void
  onElementsReorder: (elements: DesignElement[]) => void
  onDeleteElements: (ids: string[]) => void
  onGroupSelection?: (groupId: string, ctrlKey: boolean) => void
  width?: number
}

interface LayerItemProps {
  element: DesignElement
  isSelected: boolean
  isInGroup: boolean
  onSelect: (id: string, ctrlKey: boolean) => void
  onToggleVisibility: (id: string) => void
  onToggleLock: (id: string) => void
  onRename: (id: string, name: string) => void
  onDelete: (id: string) => void
}

interface GroupItemProps {
  group: Group
  elements: DesignElement[]
  selectedElementIds: string[]
  isExpanded: boolean
  onToggleExpanded: (groupId: string) => void
  onSelect: (id: string, ctrlKey: boolean) => void
  onToggleVisibility: (id: string) => void
  onToggleLock: (id: string) => void
  onRename: (id: string, name: string) => void
  onDelete: (id: string) => void
  onGroupSelection?: (groupId: string, ctrlKey: boolean) => void
}

const getElementIcon = (type: DesignElement["type"]) => {
  switch (type) {
    case "rectangle":
      return Square
    case "circle":
      return Circle
    case "text":
      return Type
    case "line":
      return Minus
    case "frame":
      return FrameIcon
    default:
      return Square
  }
}

function LayerItem({
  element,
  isSelected,
  isInGroup,
  onSelect,
  onToggleVisibility,
  onToggleLock,
  onRename,
  onDelete,
}: LayerItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState(element.text || `${element.type} ${element.id.split("-")[1]}`)
  const [isVisible, setIsVisible] = useState(true)
  const [isLocked, setIsLocked] = useState(false)

  const Icon = getElementIcon(element.type)

  const handleDoubleClick = () => {
    setIsEditing(true)
  }

  const handleNameSubmit = () => {
    onRename(element.id, editName)
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleNameSubmit()
    } else if (e.key === "Escape") {
      setEditName(element.text || `${element.type} ${element.id.split("-")[1]}`)
      setIsEditing(false)
    }
  }

  return (
    <div
      className={`flex items-center gap-2 px-2 py-1 rounded text-sm cursor-pointer hover:bg-sidebar-accent/20 ${
        isSelected ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground"
      } ${isInGroup ? "ml-4" : ""}`}
      onClick={(e) => onSelect(element.id, e.ctrlKey || e.metaKey)}
    >
      <Icon className="h-4 w-4 flex-shrink-0" />

      {isEditing ? (
        <Input
          value={editName}
          onChange={(e) => setEditName(e.target.value)}
          onBlur={handleNameSubmit}
          onKeyDown={handleKeyDown}
          className="h-6 text-xs flex-1"
          autoFocus
        />
      ) : (
        <span className="flex-1 truncate" onDoubleClick={handleDoubleClick}>
          {element.text || `${element.type} ${element.id.split("-")[1]}`}
        </span>
      )}

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 hover:bg-sidebar-accent/30"
          onClick={(e) => {
            e.stopPropagation()
            setIsVisible(!isVisible)
            onToggleVisibility(element.id)
          }}
        >
          {isVisible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 hover:bg-sidebar-accent/30"
          onClick={(e) => {
            e.stopPropagation()
            setIsLocked(!isLocked)
            onToggleLock(element.id)
          }}
        >
          {isLocked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
        </Button>
      </div>
    </div>
  )
}

function GroupItem({
  group,
  elements,
  selectedElementIds,
  isExpanded,
  onToggleExpanded,
  onSelect,
  onToggleVisibility,
  onToggleLock,
  onRename,
  onDelete,
  onGroupSelection,
}: GroupItemProps & { onGroupSelection?: (groupId: string, ctrlKey: boolean) => void }) {
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState(group.name)

  const groupElements = elements.filter((el) => group.elementIds.includes(el.id))
  const isGroupSelected = group.elementIds.some((id) => selectedElementIds.includes(id))

  const handleDoubleClick = () => {
    setIsEditing(true)
  }

  const handleNameSubmit = () => {
    onRename(group.id, editName)
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleNameSubmit()
    } else if (e.key === "Escape") {
      setEditName(group.name)
      setIsEditing(false)
    }
  }

  return (
    <div>
      <div
        className={`flex items-center gap-2 px-2 py-1 rounded text-sm cursor-pointer hover:bg-sidebar-accent/20 ${
          isGroupSelected ? "bg-sidebar-accent/50 text-sidebar-accent-foreground" : "text-sidebar-foreground"
        }`}
        onClick={(e) => {
          if (onGroupSelection) {
            onGroupSelection(group.id, e.ctrlKey || e.metaKey)
          } else {
            onSelect(group.elementIds[0], e.ctrlKey || e.metaKey)
          }
        }}
      >
        <Button
          variant="ghost"
          size="icon"
          className="h-4 w-4 p-0 hover:bg-transparent"
          onClick={(e) => {
            e.stopPropagation()
            onToggleExpanded(group.id)
          }}
        >
          {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
        </Button>

        {isExpanded ? <FolderOpen className="h-4 w-4" /> : <Folder className="h-4 w-4" />}

        {isEditing ? (
          <Input
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onBlur={handleNameSubmit}
            onKeyDown={handleKeyDown}
            className="h-6 text-xs flex-1"
            autoFocus
          />
        ) : (
          <span className="flex-1 truncate font-medium" onDoubleClick={handleDoubleClick}>
            {group.name}
          </span>
        )}

        <span className="text-xs text-muted-foreground">({groupElements.length})</span>
      </div>

      {isExpanded && (
        <div className="ml-2">
          {groupElements.map((element) => (
            <LayerItem
              key={element.id}
              element={element}
              isSelected={selectedElementIds.includes(element.id)}
              isInGroup={true}
              onSelect={onSelect}
              onToggleVisibility={onToggleVisibility}
              onToggleLock={onToggleLock}
              onRename={onRename}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export function LayersPanel({
  elements,
  groups,
  selectedElementIds,
  onSelectionChange,
  onElementsReorder,
  onDeleteElements,
  onGroupSelection,
  width = 256,
}: LayersPanelProps) {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())
  const [expandedFrames, setExpandedFrames] = useState<Set<string>>(new Set())

  const frames = elements.filter((el) => el.isFrame)
  const ungroupedElements = elements.filter((el) => !el.groupId && !el.parentFrameId && !el.isFrame)
  const reversedElements = [...ungroupedElements].reverse()
  const reversedGroups = [...groups].reverse()
  const reversedFrames = [...frames].reverse()

  const handleSelect = (id: string, ctrlKey: boolean) => {
    if (ctrlKey) {
      if (selectedElementIds.includes(id)) {
        onSelectionChange(selectedElementIds.filter((selectedId) => selectedId !== id))
      } else {
        onSelectionChange([...selectedElementIds, id])
      }
    } else {
      onSelectionChange([id])
    }
  }

  const handleToggleExpanded = (groupId: string) => {
    const newExpanded = new Set(expandedGroups)
    if (newExpanded.has(groupId)) {
      newExpanded.delete(groupId)
    } else {
      newExpanded.add(groupId)
    }
    setExpandedGroups(newExpanded)
  }

  const handleToggleVisibility = (id: string) => {
    console.log("Toggle visibility for:", id)
  }

  const handleToggleLock = (id: string) => {
    console.log("Toggle lock for:", id)
  }

  const handleRename = (id: string, name: string) => {
    // Find the element and update its text property
    const updatedElements = elements.map((element) => (element.id === id ? { ...element, text: name } : element))
    // We need to call a callback to update the parent state
    // For now, we'll use onElementsReorder as a workaround
    onElementsReorder(updatedElements)
  }

  const handleDelete = (id: string) => {
    onDeleteElements([id])
  }

  const handleToggleFrameExpanded = (frameId: string) => {
    const newExpanded = new Set(expandedFrames)
    if (newExpanded.has(frameId)) {
      newExpanded.delete(frameId)
    } else {
      newExpanded.add(frameId)
    }
    setExpandedFrames(newExpanded)
  }

  const FrameItem = ({ frame }: { frame: DesignElement }) => {
    const frameChildren = elements.filter((el) => el.parentFrameId === frame.id)
    const isExpanded = expandedFrames.has(frame.id)
    const isFrameSelected = selectedElementIds.includes(frame.id)

    return (
      <div>
        <div
          className={`flex items-center gap-2 px-2 py-1 rounded text-sm cursor-pointer hover:bg-sidebar-accent/20 ${
            isFrameSelected ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground"
          }`}
          onClick={(e) => handleSelect(frame.id, e.ctrlKey || e.metaKey)}
        >
          <Button
            variant="ghost"
            size="icon"
            className="h-4 w-4 p-0 hover:bg-transparent"
            onClick={(e) => {
              e.stopPropagation()
              handleToggleFrameExpanded(frame.id)
            }}
          >
            {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
          </Button>

          <FrameIcon className="h-4 w-4 flex-shrink-0" />

          <span className="flex-1 truncate font-medium">{frame.text || `Frame ${frame.id.split("-")[1]}`}</span>

          <span className="text-xs text-muted-foreground">({frameChildren.length})</span>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 hover:bg-sidebar-accent/30"
              onClick={(e) => {
                e.stopPropagation()
                handleToggleVisibility(frame.id)
              }}
            >
              <Eye className="h-3 w-3" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 hover:bg-sidebar-accent/30"
              onClick={(e) => {
                e.stopPropagation()
                handleToggleLock(frame.id)
              }}
            >
              <Unlock className="h-3 w-3" />
            </Button>
          </div>
        </div>

        {isExpanded && (
          <div className="ml-2">
            {frameChildren.map((element) => (
              <LayerItem
                key={element.id}
                element={element}
                isSelected={selectedElementIds.includes(element.id)}
                isInGroup={true}
                onSelect={handleSelect}
                onToggleVisibility={handleToggleVisibility}
                onToggleLock={handleToggleLock}
                onRename={handleRename}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div
      className="bg-sidebar border-l border-sidebar-border flex-shrink-0"
      style={{
        width: `${width}px`,
        minWidth: `${width}px`,
        maxWidth: `${width}px`,
      }}
    >
      <Card className="h-full rounded-none border-0 bg-transparent">
        <CardHeader className="pb-3">
          <CardTitle className="text-base text-sidebar-foreground">Layers</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[calc(100vh-8rem)]" style={{ width: `${width - 2}px` }}>
            <div className="px-3 pb-4 space-y-1">
              <div className="flex items-center gap-2 px-2 py-1 text-sm font-medium text-sidebar-foreground">
                <FrameIcon className="h-4 w-4" />
                Pages
              </div>

              {reversedFrames.map((frame) => (
                <FrameItem key={frame.id} frame={frame} />
              ))}

              {reversedGroups.map((group) => (
                <GroupItem
                  key={group.id}
                  group={group}
                  elements={elements}
                  selectedElementIds={selectedElementIds}
                  isExpanded={expandedGroups.has(group.id)}
                  onToggleExpanded={handleToggleExpanded}
                  onSelect={handleSelect}
                  onToggleVisibility={handleToggleVisibility}
                  onToggleLock={handleToggleLock}
                  onRename={handleRename}
                  onDelete={handleDelete}
                  onGroupSelection={onGroupSelection}
                />
              ))}

              {reversedElements.map((element) => (
                <LayerItem
                  key={element.id}
                  element={element}
                  isSelected={selectedElementIds.includes(element.id)}
                  isInGroup={false}
                  onSelect={handleSelect}
                  onToggleVisibility={handleToggleVisibility}
                  onToggleLock={handleToggleLock}
                  onRename={handleRename}
                  onDelete={handleDelete}
                />
              ))}

              {elements.length === 0 && (
                <div className="text-center text-muted-foreground py-8">
                  <div className="text-sm">No layers yet</div>
                  <p className="text-xs mt-1">Create shapes to see them here</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
