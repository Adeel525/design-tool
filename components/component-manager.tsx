"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Component, Plus, Edit, Trash2, Copy } from "lucide-react"
import type { Component as ComponentType, DesignElement } from "@/types"

interface ComponentManagerProps {
  components: ComponentType[]
  selectedElements: DesignElement[]
  onCreateComponent: (name: string, category: string, elements: DesignElement[]) => void
  onEditComponent: (component: ComponentType) => void
  onDeleteComponent: (componentId: string) => void
  onDuplicateComponent: (component: ComponentType) => void
}

export function ComponentManager({
  components,
  selectedElements,
  onCreateComponent,
  onEditComponent,
  onDeleteComponent,
  onDuplicateComponent,
}: ComponentManagerProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [componentName, setComponentName] = useState("")
  const [componentCategory, setComponentCategory] = useState("ui")

  const handleCreateComponent = useCallback(() => {
    if (componentName.trim() && selectedElements.length > 0) {
      onCreateComponent(componentName.trim(), componentCategory, selectedElements)
      setComponentName("")
      setComponentCategory("ui")
      setIsCreateDialogOpen(false)
    }
  }, [componentName, componentCategory, selectedElements, onCreateComponent])

  const categories = ["ui", "layout", "navigation", "form", "media", "other"]

  return (
    <div className="p-4 border-b">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-900">Components</h3>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" disabled={selectedElements.length === 0} className="h-8 bg-transparent">
              <Plus className="w-4 h-4 mr-1" />
              Create
            </Button>
          </DialogTrigger>

          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create Component</DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <Label htmlFor="component-name">Component Name</Label>
                <Input
                  id="component-name"
                  value={componentName}
                  onChange={(e) => setComponentName(e.target.value)}
                  placeholder="Enter component name..."
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="component-category">Category</Label>
                <Select value={componentCategory} onValueChange={setComponentCategory}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="text-sm text-gray-600">
                Creating component from {selectedElements.length} selected element
                {selectedElements.length !== 1 ? "s" : ""}
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateComponent}>Create Component</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-2 max-h-64 overflow-y-auto">
        {components.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Component className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No components yet</p>
            <p className="text-xs text-gray-400">Select elements and create your first component</p>
          </div>
        ) : (
          components.map((component) => (
            <div
              key={component.id}
              className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Component className="w-4 h-4 text-gray-600" />

              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-900 truncate">{component.name}</div>
                <div className="text-xs text-gray-500">
                  {component.category} • {component.elements.length} elements
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onEditComponent(component)}
                  className="h-6 w-6 p-0"
                  title="Edit component"
                >
                  <Edit className="w-3 h-3" />
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDuplicateComponent(component)}
                  className="h-6 w-6 p-0"
                  title="Duplicate component"
                >
                  <Copy className="w-3 h-3" />
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDeleteComponent(component.id)}
                  className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                  title="Delete component"
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
