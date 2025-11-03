"use client"

import type React from "react"

import { useState, useCallback, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Upload,
  Search,
  Grid3X3,
  List,
  Download,
  Trash2,
  Edit3,
  Copy,
  Star,
  ImageIcon,
  Palette,
  Type,
  Shapes,
  Folder,
  Plus,
  MoreHorizontal,
  Eye,
  ExternalLink,
} from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export interface Asset {
  id: string
  name: string
  type: "image" | "icon" | "color" | "font" | "component" | "template"
  category: string
  url: string
  thumbnail?: string
  metadata: {
    size?: number
    dimensions?: { width: number; height: number }
    format?: string
    tags: string[]
    description?: string
    createdAt: Date
    updatedAt: Date
    usage: number
  }
  folder?: string
  isFavorite: boolean
  isShared: boolean
}

export interface AssetFolder {
  id: string
  name: string
  parentId?: string
  color?: string
  assetCount: number
  createdAt: Date
}

interface AssetManagerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAssetSelect: (asset: Asset) => void
  onAssetUpload: (files: FileList) => Promise<Asset[]>
}

export function AssetManager({ open, onOpenChange, onAssetSelect, onAssetUpload }: AssetManagerProps) {
  const [assets, setAssets] = useState<Asset[]>([])
  const [folders, setFolders] = useState<AssetFolder[]>([])
  const [selectedAssets, setSelectedAssets] = useState<string[]>([])
  const [currentFolder, setCurrentFolder] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [sortBy, setSortBy] = useState<"name" | "date" | "usage">("name")
  const [showUploadDialog, setShowUploadDialog] = useState(false)
  const [showFolderDialog, setShowFolderDialog] = useState(false)
  const [newFolderName, setNewFolderName] = useState("")
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const categories = [
    { id: "all", label: "All Assets", icon: Grid3X3 },
    { id: "images", label: "Images", icon: ImageIcon },
    { id: "icons", label: "Icons", icon: Shapes },
    { id: "colors", label: "Colors", icon: Palette },
    { id: "fonts", label: "Typography", icon: Type },
    { id: "components", label: "Components", icon: Shapes },
    { id: "templates", label: "Templates", icon: Grid3X3 },
  ]

  // Sample assets for demonstration
  useEffect(() => {
    const sampleAssets: Asset[] = [
      {
        id: "img-1",
        name: "Hero Background",
        type: "image",
        category: "images",
        url: "/abstract-hero-background.png",
        thumbnail: "/abstract-hero-background.png",
        metadata: {
          size: 245760,
          dimensions: { width: 1920, height: 1080 },
          format: "PNG",
          tags: ["hero", "background", "gradient"],
          description: "Modern gradient background for hero sections",
          createdAt: new Date("2024-01-15"),
          updatedAt: new Date("2024-01-15"),
          usage: 12,
        },
        isFavorite: true,
        isShared: false,
      },
      {
        id: "color-1",
        name: "Primary Blue",
        type: "color",
        category: "colors",
        url: "#3B82F6",
        metadata: {
          tags: ["primary", "blue", "brand"],
          description: "Primary brand color",
          createdAt: new Date("2024-01-10"),
          updatedAt: new Date("2024-01-10"),
          usage: 45,
        },
        isFavorite: true,
        isShared: true,
      },
      {
        id: "comp-1",
        name: "Button Component",
        type: "component",
        category: "components",
        url: "component://button-primary",
        thumbnail: "/button-component.png",
        metadata: {
          tags: ["button", "primary", "interactive"],
          description: "Primary button component with hover states",
          createdAt: new Date("2024-01-20"),
          updatedAt: new Date("2024-01-22"),
          usage: 28,
        },
        isFavorite: false,
        isShared: true,
      },
    ]

    const sampleFolders: AssetFolder[] = [
      {
        id: "folder-1",
        name: "Brand Assets",
        color: "#3B82F6",
        assetCount: 15,
        createdAt: new Date("2024-01-01"),
      },
      {
        id: "folder-2",
        name: "UI Components",
        color: "#10B981",
        assetCount: 8,
        createdAt: new Date("2024-01-05"),
      },
    ]

    setAssets(sampleAssets)
    setFolders(sampleFolders)
  }, [])

  const filteredAssets = assets
    .filter((asset) => {
      const matchesSearch =
        asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        asset.metadata.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      const matchesCategory = selectedCategory === "all" || asset.category === selectedCategory
      const matchesFolder = currentFolder === null || asset.folder === currentFolder

      return matchesSearch && matchesCategory && matchesFolder
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "date":
          return b.metadata.updatedAt.getTime() - a.metadata.updatedAt.getTime()
        case "usage":
          return b.metadata.usage - a.metadata.usage
        default:
          return a.name.localeCompare(b.name)
      }
    })

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
  }, [])

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)

      const files = e.dataTransfer.files
      if (files.length > 0) {
        const newAssets = await onAssetUpload(files)
        setAssets((prev) => [...prev, ...newAssets])
      }
    },
    [onAssetUpload],
  )

  const handleFileUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files
      if (files && files.length > 0) {
        const newAssets = await onAssetUpload(files)
        setAssets((prev) => [...prev, ...newAssets])
        setShowUploadDialog(false)
      }
    },
    [onAssetUpload],
  )

  const handleCreateFolder = useCallback(() => {
    if (newFolderName.trim()) {
      const newFolder: AssetFolder = {
        id: `folder-${Date.now()}`,
        name: newFolderName.trim(),
        parentId: currentFolder || undefined,
        assetCount: 0,
        createdAt: new Date(),
      }
      setFolders((prev) => [...prev, newFolder])
      setNewFolderName("")
      setShowFolderDialog(false)
    }
  }, [newFolderName, currentFolder])

  const toggleFavorite = useCallback((assetId: string) => {
    setAssets((prev) =>
      prev.map((asset) => (asset.id === assetId ? { ...asset, isFavorite: !asset.isFavorite } : asset)),
    )
  }, [])

  const deleteAsset = useCallback((assetId: string) => {
    setAssets((prev) => prev.filter((asset) => asset.id !== assetId))
    setSelectedAssets((prev) => prev.filter((id) => id !== assetId))
  }, [])

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-gray-900 border-gray-700 text-white max-w-6xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Grid3X3 className="h-5 w-5" />
            Asset Manager
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Manage your design assets, components, and resources
          </DialogDescription>
        </DialogHeader>

        <div className="flex h-[70vh]">
          {/* Sidebar */}
          <div className="w-64 border-r border-gray-700 pr-4">
            <div className="space-y-4">
              {/* Upload Button */}
              <Button onClick={() => setShowUploadDialog(true)} className="w-full bg-blue-600 hover:bg-blue-700">
                <Upload className="h-4 w-4 mr-2" />
                Upload Assets
              </Button>

              {/* Categories */}
              <div>
                <Label className="text-xs text-gray-400 mb-2 block">Categories</Label>
                <div className="space-y-1">
                  {categories.map((category) => {
                    const Icon = category.icon
                    const count =
                      category.id === "all" ? assets.length : assets.filter((a) => a.category === category.id).length
                    return (
                      <button
                        key={category.id}
                        onClick={() => setSelectedCategory(category.id)}
                        className={`w-full flex items-center justify-between p-2 rounded text-sm ${
                          selectedCategory === category.id
                            ? "bg-blue-600 text-white"
                            : "hover:bg-gray-800 text-gray-300"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4" />
                          {category.label}
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {count}
                        </Badge>
                      </button>
                    )
                  })}
                </div>
              </div>

              <Separator className="bg-gray-700" />

              {/* Folders */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-xs text-gray-400">Folders</Label>
                  <Button variant="ghost" size="sm" onClick={() => setShowFolderDialog(true)} className="h-6 w-6 p-0">
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
                <div className="space-y-1">
                  <button
                    onClick={() => setCurrentFolder(null)}
                    className={`w-full flex items-center justify-between p-2 rounded text-sm ${
                      currentFolder === null ? "bg-gray-800 text-white" : "hover:bg-gray-800 text-gray-300"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Grid3X3 className="h-4 w-4" />
                      All Assets
                    </div>
                  </button>
                  {folders.map((folder) => (
                    <button
                      key={folder.id}
                      onClick={() => setCurrentFolder(folder.id)}
                      className={`w-full flex items-center justify-between p-2 rounded text-sm ${
                        currentFolder === folder.id ? "bg-gray-800 text-white" : "hover:bg-gray-800 text-gray-300"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Folder className="h-4 w-4" style={{ color: folder.color }} />
                        {folder.name}
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {folder.assetCount}
                      </Badge>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 pl-4">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="Search assets..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-gray-800 border-gray-600 text-white w-64"
                  />
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-gray-800 border border-gray-600 text-white rounded px-3 py-2 text-sm"
                >
                  <option value="name">Sort by Name</option>
                  <option value="date">Sort by Date</option>
                  <option value="usage">Sort by Usage</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Asset Grid/List */}
            <div
              className={`${dragOver ? "border-2 border-dashed border-blue-500 bg-blue-500/10" : ""} rounded-lg transition-colors`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              {viewMode === "grid" ? (
                <div className="grid grid-cols-4 gap-4 max-h-[50vh] overflow-y-auto">
                  {filteredAssets.map((asset) => (
                    <div
                      key={asset.id}
                      className="group relative bg-gray-800 rounded-lg p-3 hover:bg-gray-750 cursor-pointer border border-gray-700 hover:border-gray-600"
                      onClick={() => onAssetSelect(asset)}
                    >
                      {/* Asset Preview */}
                      <div className="aspect-square mb-2 bg-gray-700 rounded flex items-center justify-center overflow-hidden">
                        {asset.type === "image" ? (
                          <img
                            src={asset.thumbnail || asset.url}
                            alt={asset.name}
                            className="w-full h-full object-cover"
                          />
                        ) : asset.type === "color" ? (
                          <div className="w-full h-full rounded" style={{ backgroundColor: asset.url }} />
                        ) : (
                          <div className="text-gray-400">
                            {asset.type === "icon" && <Shapes className="h-8 w-8" />}
                            {asset.type === "font" && <Type className="h-8 w-8" />}
                            {asset.type === "component" && <Grid3X3 className="h-8 w-8" />}
                            {asset.type === "template" && <Grid3X3 className="h-8 w-8" />}
                          </div>
                        )}
                      </div>

                      {/* Asset Info */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-medium text-white truncate">{asset.name}</h4>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              toggleFavorite(asset.id)
                            }}
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Star
                              className={`h-3 w-3 ${asset.isFavorite ? "fill-yellow-400 text-yellow-400" : "text-gray-400"}`}
                            />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs">
                            {asset.type}
                          </Badge>
                          {asset.metadata.size && (
                            <span className="text-xs text-gray-400">{formatFileSize(asset.metadata.size)}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          {asset.metadata.tags.slice(0, 2).map((tag) => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                              <MoreHorizontal className="h-3 w-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent className="bg-gray-800 border-gray-600">
                            <DropdownMenuItem onClick={() => onAssetSelect(asset)}>
                              <Eye className="h-4 w-4 mr-2" />
                              Use Asset
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Copy className="h-4 w-4 mr-2" />
                              Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Edit3 className="h-4 w-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Download className="h-4 w-4 mr-2" />
                              Download
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => deleteAsset(asset.id)} className="text-red-400">
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2 max-h-[50vh] overflow-y-auto">
                  {filteredAssets.map((asset) => (
                    <div
                      key={asset.id}
                      className="flex items-center gap-4 p-3 bg-gray-800 rounded-lg hover:bg-gray-750 cursor-pointer"
                      onClick={() => onAssetSelect(asset)}
                    >
                      <div className="w-12 h-12 bg-gray-700 rounded flex items-center justify-center flex-shrink-0">
                        {asset.type === "image" ? (
                          <img
                            src={asset.thumbnail || asset.url}
                            alt={asset.name}
                            className="w-full h-full object-cover rounded"
                          />
                        ) : asset.type === "color" ? (
                          <div className="w-full h-full rounded" style={{ backgroundColor: asset.url }} />
                        ) : (
                          <div className="text-gray-400">
                            {asset.type === "icon" && <Shapes className="h-6 w-6" />}
                            {asset.type === "font" && <Type className="h-6 w-6" />}
                            {asset.type === "component" && <Grid3X3 className="h-6 w-6" />}
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-white truncate">{asset.name}</h4>
                          <Badge variant="secondary" className="text-xs">
                            {asset.type}
                          </Badge>
                          {asset.isFavorite && <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />}
                          {asset.isShared && <ExternalLink className="h-3 w-3 text-blue-400" />}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-400">
                          {asset.metadata.dimensions && (
                            <span>
                              {asset.metadata.dimensions.width} × {asset.metadata.dimensions.height}
                            </span>
                          )}
                          {asset.metadata.size && <span>{formatFileSize(asset.metadata.size)}</span>}
                          <span>Used {asset.metadata.usage} times</span>
                          <span>{asset.metadata.updatedAt.toLocaleDateString()}</span>
                        </div>
                      </div>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="bg-gray-800 border-gray-600">
                          <DropdownMenuItem onClick={() => onAssetSelect(asset)}>
                            <Eye className="h-4 w-4 mr-2" />
                            Use Asset
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Copy className="h-4 w-4 mr-2" />
                            Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit3 className="h-4 w-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => deleteAsset(asset.id)} className="text-red-400">
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  ))}
                </div>
              )}

              {filteredAssets.length === 0 && (
                <div className="text-center py-12 text-gray-400">
                  <Grid3X3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-medium mb-2">No assets found</h3>
                  <p className="text-sm">Upload some assets or adjust your search filters</p>
                </div>
              )}

              {dragOver && (
                <div className="absolute inset-0 flex items-center justify-center bg-blue-500/20 rounded-lg">
                  <div className="text-center">
                    <Upload className="h-12 w-12 mx-auto mb-4 text-blue-400" />
                    <p className="text-lg font-medium text-blue-400">Drop files to upload</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Upload Dialog */}
        <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
          <DialogContent className="bg-gray-900 border-gray-700 text-white">
            <DialogHeader>
              <DialogTitle>Upload Assets</DialogTitle>
              <DialogDescription className="text-gray-400">
                Upload images, icons, and other design assets
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center">
                <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">Choose files or drag and drop</h3>
                <p className="text-sm text-gray-400 mb-4">Supports: JPG, PNG, SVG, GIF up to 10MB each</p>
                <Button onClick={() => fileInputRef.current?.click()}>Browse Files</Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Folder Dialog */}
        <Dialog open={showFolderDialog} onOpenChange={setShowFolderDialog}>
          <DialogContent className="bg-gray-900 border-gray-700 text-white">
            <DialogHeader>
              <DialogTitle>Create Folder</DialogTitle>
              <DialogDescription className="text-gray-400">Organize your assets with folders</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <Label className="text-sm text-gray-300 mb-2 block">Folder Name</Label>
                <Input
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="Enter folder name"
                  className="bg-gray-800 border-gray-600 text-white"
                  onKeyDown={(e) => e.key === "Enter" && handleCreateFolder()}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="ghost" onClick={() => setShowFolderDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateFolder} disabled={!newFolderName.trim()}>
                  Create Folder
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  )
}
