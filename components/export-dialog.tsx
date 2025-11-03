"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Download, Image, Code, Palette, Loader2 } from "lucide-react"
import type { ExportOptions, ExportResult } from "./export-engine"

interface ExportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onExport: (options: ExportOptions) => Promise<ExportResult>
  onDownload: (result: ExportResult) => void
  hasSelection: boolean
}

export function ExportDialog({ open, onOpenChange, onExport, onDownload, hasSelection }: ExportDialogProps) {
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    format: "png",
    quality: 1,
    scale: 1,
    includeBackground: true,
    responsive: true,
    framework: "react",
    cssFramework: "tailwind",
    exportSelection: false,
  })

  const [isExporting, setIsExporting] = useState(false)
  const [exportResult, setExportResult] = useState<ExportResult | null>(null)

  const handleExport = async () => {
    setIsExporting(true)
    setExportResult(null)

    try {
      const result = await onExport(exportOptions)
      setExportResult(result)

      if (result.success) {
        onDownload(result)
      }
    } catch (error) {
      setExportResult({
        success: false,
        filename: "",
        error: error instanceof Error ? error.message : "Export failed",
      })
    } finally {
      setIsExporting(false)
    }
  }

  const exportFormats = [
    { value: "png", label: "PNG Image", icon: Image, description: "Raster image format" },
    { value: "svg", label: "SVG Vector", icon: Image, description: "Scalable vector graphics" },
    { value: "html", label: "HTML/CSS", icon: Code, description: "Web page with styles" },
    { value: "react", label: "React Component", icon: Code, description: "JSX component code" },
    { value: "design-tokens", label: "Design Tokens", icon: Palette, description: "CSS variables or JSON" },
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-gray-900 border-gray-700 text-white max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Export Design
          </DialogTitle>
          <DialogDescription className="text-gray-400">Export your design in various formats</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="format" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-gray-800">
            <TabsTrigger value="format" className="data-[state=active]:bg-gray-700">
              Format
            </TabsTrigger>
            <TabsTrigger value="options" className="data-[state=active]:bg-gray-700">
              Options
            </TabsTrigger>
            <TabsTrigger value="advanced" className="data-[state=active]:bg-gray-700">
              Advanced
            </TabsTrigger>
          </TabsList>

          <TabsContent value="format" className="space-y-4">
            <div className="space-y-3">
              <Label className="text-sm font-medium">Export Format</Label>
              <div className="grid grid-cols-1 gap-3">
                {exportFormats.map((format) => {
                  const Icon = format.icon
                  return (
                    <div
                      key={format.value}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                        exportOptions.format === format.value
                          ? "border-blue-500 bg-blue-500/10"
                          : "border-gray-600 hover:border-gray-500"
                      }`}
                      onClick={() => setExportOptions((prev) => ({ ...prev, format: format.value as any }))}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="h-5 w-5 text-gray-400" />
                        <div>
                          <div className="font-medium">{format.label}</div>
                          <div className="text-sm text-gray-400">{format.description}</div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="options" className="space-y-4">
            <div className="space-y-4">
              {(exportOptions.format === "png" || exportOptions.format === "svg") && (
                <>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Export Scale</Label>
                    <div className="px-3">
                      <Slider
                        value={[exportOptions.scale || 1]}
                        onValueChange={([value]) => setExportOptions((prev) => ({ ...prev, scale: value }))}
                        max={4}
                        min={0.5}
                        step={0.5}
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs text-gray-400 mt-1">
                        <span>0.5x</span>
                        <span>{exportOptions.scale}x</span>
                        <span>4x</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="include-background"
                      checked={exportOptions.includeBackground}
                      onCheckedChange={(checked) =>
                        setExportOptions((prev) => ({ ...prev, includeBackground: !!checked }))
                      }
                      className="border-gray-600"
                    />
                    <Label htmlFor="include-background" className="text-sm">
                      Include background
                    </Label>
                  </div>
                </>
              )}

              {exportOptions.format === "png" && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Image Quality</Label>
                  <div className="px-3">
                    <Slider
                      value={[exportOptions.quality || 1]}
                      onValueChange={([value]) => setExportOptions((prev) => ({ ...prev, quality: value }))}
                      max={1}
                      min={0.1}
                      step={0.1}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                      <span>Low</span>
                      <span>{Math.round((exportOptions.quality || 1) * 100)}%</span>
                      <span>High</span>
                    </div>
                  </div>
                </div>
              )}

              {hasSelection && (
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="export-selection"
                    checked={exportOptions.exportSelection}
                    onCheckedChange={(checked) => setExportOptions((prev) => ({ ...prev, exportSelection: !!checked }))}
                    className="border-gray-600"
                  />
                  <Label htmlFor="export-selection" className="text-sm">
                    Export selection only
                  </Label>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="advanced" className="space-y-4">
            <div className="space-y-4">
              {(exportOptions.format === "html" || exportOptions.format === "react") && (
                <>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">CSS Framework</Label>
                    <Select
                      value={exportOptions.cssFramework}
                      onValueChange={(value) => setExportOptions((prev) => ({ ...prev, cssFramework: value as any }))}
                    >
                      <SelectTrigger className="bg-gray-800 border-gray-600">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-600">
                        <SelectItem value="tailwind">Tailwind CSS</SelectItem>
                        <SelectItem value="vanilla">Vanilla CSS</SelectItem>
                        <SelectItem value="styled-components">Styled Components</SelectItem>
                        <SelectItem value="css-modules">CSS Modules</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="responsive"
                      checked={exportOptions.responsive}
                      onCheckedChange={(checked) => setExportOptions((prev) => ({ ...prev, responsive: !!checked }))}
                      className="border-gray-600"
                    />
                    <Label htmlFor="responsive" className="text-sm">
                      Generate responsive styles
                    </Label>
                  </div>
                </>
              )}

              {exportOptions.format === "design-tokens" && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Token Format</Label>
                  <Select
                    value={exportOptions.format === "design-tokens" ? "css" : exportOptions.format}
                    onValueChange={(value) =>
                      setExportOptions((prev) => ({ ...prev, format: value === "json" ? "json" : "design-tokens" }))
                    }
                  >
                    <SelectTrigger className="bg-gray-800 border-gray-600">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-600">
                      <SelectItem value="css">CSS Custom Properties</SelectItem>
                      <SelectItem value="json">JSON Format</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {exportResult && !exportResult.success && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
            <div className="text-red-400 text-sm">Export failed: {exportResult.error}</div>
          </div>
        )}

        {exportResult && exportResult.success && (
          <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
            <div className="text-green-400 text-sm">Successfully exported: {exportResult.filename}</div>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-700">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="border-gray-600 text-gray-300 hover:bg-gray-800"
          >
            Cancel
          </Button>
          <Button onClick={handleExport} disabled={isExporting} className="bg-blue-600 hover:bg-blue-700">
            {isExporting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Export
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
