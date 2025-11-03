"use client";

import { Checkbox } from "@/components/ui/checkbox";

import type React from "react";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Italic,
  Underline,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Eye,
  Trash2,
  Strikethrough,
  ChevronsUp,
  ArrowUp,
  ArrowDown,
  ChevronsDown,
  Grid3X3,
  AlignLeft as AlignTop,
  AlignRight as AlignMiddle,
  PanelsRightBottom as AlignBottom,
  Minus,
  Plus,
  Monitor,
  Tablet,
  Smartphone,
} from "lucide-react";
import type { DesignElement } from "@/types";
import type { TypographyStyle } from "./utils";
import { defaultTypographyStyles } from "./utils";
import { AnimationControls } from "./animation-controls";
import { Card, CardContent } from "@/components/ui/card";
import type { Animation, Transition } from "@/types";

// Define Interaction interface locally since it's not in types
interface Interaction {
  id: string;
  trigger: string;
  action: string;
  targetFrame?: string;
}

interface PropertiesPanelProps {
  selectedElements: DesignElement[];
  onUpdateElement: (id: string, updates: Partial<DesignElement>) => void;
  onAddAnimation: (elementId: string, animation: Animation) => void;
  onPlayAnimation: (animation: Animation, elementId: string) => void;
  projectAssets: any[];
  onShowAssetManager: () => void;
  responsiveState: any;
  elementStates: any;
  stateTransitions: any;
  onCreateElementState: (elementId: string, state: any) => void;
  onUpdateElementState: (
    elementId: string,
    stateId: string,
    updates: any
  ) => void;
  onDeleteElementState: (elementId: string, stateId: string) => void;
  onCreateStateTransition: (elementId: string, transition: any) => void;
  onUpdateStateTransition: (
    elementId: string,
    transitionId: string,
    updates: any
  ) => void;
  onDeleteStateTransition: (elementId: string, transitionId: string) => void;
  onPreviewStateTransition: (elementId: string, transition: any) => void;
  isPrototypingMode: boolean;
  isPlaying?: boolean;
  playbackTime?: number;
}

export function PropertiesPanel({
  selectedElements,
  onUpdateElement,
  onAddAnimation,
  onPlayAnimation,
  projectAssets,
  onShowAssetManager,
  responsiveState,
  elementStates,
  stateTransitions,
  onCreateElementState,
  onUpdateElementState,
  onDeleteElementState,
  onCreateStateTransition,
  onUpdateStateTransition,
  onDeleteStateTransition,
  onPreviewStateTransition,
  isPrototypingMode,
  isPlaying,
  playbackTime,
}: PropertiesPanelProps) {
  console.log(
    "[v0] PropertiesPanel received selectedElements:",
    selectedElements
  );
  console.log(
    "[v0] PropertiesPanel selectedElements length:",
    selectedElements?.length || 0
  );

  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({
    position: true,
    appearance: true,
    typography: false,
    layout: false,
    effects: false,
    interactions: false,
    animations: true,
  });

  const [colorInputs, setColorInputs] = useState({
    fill: "#FFFFFF",
    stroke: "#000000",
  });

  const [gradientType, setGradientType] = useState<
    "solid" | "linear" | "radial"
  >("solid");
  const [gradientColors, setGradientColors] = useState([
    { color: "#FFFFFF", position: 0 },
    { color: "#000000", position: 100 },
  ]);

  const [fontFamilies] = useState([
    "Arial",
    "Helvetica",
    "Times New Roman",
    "Georgia",
    "Verdana",
    "Courier New",
    "Impact",
    "Comic Sans MS",
    "Inter",
    "Roboto",
    "Open Sans",
    "Lato",
    "Montserrat",
    "Source Sans Pro",
    "Raleway",
    "Poppins",
  ]);

  const [fontWeights] = useState([
    { label: "Thin", value: "100" },
    { label: "Light", value: "300" },
    { label: "Normal", value: "400" },
    { label: "Medium", value: "500" },
    { label: "Semi Bold", value: "600" },
    { label: "Bold", value: "700" },
    { label: "Extra Bold", value: "800" },
    { label: "Black", value: "900" },
  ]);

  const [currentBreakpoint, setCurrentBreakpoint] = useState("desktop");

  const breakpoints = [
    { id: "mobile", label: "Mobile", icon: Smartphone, width: 375 },
    { id: "tablet", label: "Tablet", icon: Tablet, width: 768 },
    { id: "desktop", label: "Desktop", icon: Monitor, width: 1200 },
  ];

  const [typographyStyles, setTypographyStyles] = useState<TypographyStyle[]>(
    defaultTypographyStyles
  );
  const [showAdvancedTypography, setShowAdvancedTypography] = useState(false);

  // Mock frames for now - this should come from props in a real implementation
  const frames: DesignElement[] = [];

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const handlePropertyChange = (property: keyof DesignElement, value: any) => {
    if (selectedElement) {
      onUpdateElement(selectedElement.id, { [property]: value });
    }
  };

  const handleColorChange = (property: "fill" | "stroke", color: string) => {
    setColorInputs((prev) => ({ ...prev, [property]: color }));
    if (selectedElement) {
      if (gradientType === "solid") {
        onUpdateElement(selectedElement.id, { [property]: color });
      } else {
        // Create gradient string
        const gradient =
          gradientType === "linear"
            ? `linear-gradient(90deg, ${gradientColors
                .map((c) => `${c.color} ${c.position}%`)
                .join(", ")})`
            : `radial-gradient(circle, ${gradientColors
                .map((c) => `${c.color} ${c.position}%`)
                .join(", ")})`;
        onUpdateElement(selectedElement.id, { [property]: gradient });
      }
    }
  };

  const addGradientStop = () => {
    const colors = gradientColors || [];
    const newPosition =
      colors.length > 0
        ? Math.min(100, Math.max(...colors.map((c) => c.position)) + 25)
        : 50;
    setGradientColors([...colors, { color: "#808080", position: newPosition }]);
  };

  const removeGradientStop = (index: number) => {
    const colors = gradientColors || [];
    if (colors.length > 2) {
      setGradientColors(colors.filter((_, i) => i !== index));
    }
  };

  const updateGradientStop = (
    index: number,
    updates: Partial<(typeof gradientColors)[0]>
  ) => {
    const newColors = [...gradientColors];
    newColors[index] = { ...newColors[index], ...updates };
    setGradientColors(newColors);

    // Update element with new gradient
    if (selectedElement && gradientType !== "solid") {
      const gradient =
        gradientType === "linear"
          ? `linear-gradient(90deg, ${newColors
              .map((c) => `${c.color} ${c.position}%`)
              .join(", ")})`
          : `radial-gradient(circle, ${newColors
              .map((c) => `${c.color} ${c.position}%`)
              .join(", ")})`;
      onUpdateElement(selectedElement.id, { fill: gradient });
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    e.stopPropagation();
  };

  const handleInputFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.stopPropagation();
  };

  const handleStrokeWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow empty string while typing, but convert to number for the element
    if (value === "") {
      // Don't update the element while the field is empty
      return;
    }
    const numValue = Number.parseInt(value) || 0;
    handlePropertyChange("strokeWidth", numValue);
  };

  const handleStrokeWidthBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === "") {
      // Set to 0 when user finishes editing and field is empty
      handlePropertyChange("strokeWidth", 0);
      e.target.value = "0";
    }
  };

  const handleStrokeWidthKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    e.stopPropagation();
    // Prevent any key events from bubbling up
    if (e.key === "Backspace" || e.key === "Delete") {
      e.stopPropagation();
    }
  };

  const selectedElementIds = selectedElements.map((element) => element.id);

  const applyTypographyStyle = useCallback(
    (styleId: string) => {
      const style = typographyStyles.find((s) => s.id === styleId);
      const selectedIds = selectedElementIds || [];
      if (!style || selectedIds.length === 0) return;

      selectedIds.forEach((id) => {
        onUpdateElement(id, {
          ...style.properties,
          typographyStyleId: styleId,
        });
      });
    },
    [typographyStyles, selectedElementIds, onUpdateElement]
  );

  const selectedElement = selectedElements?.[0];
  const hasMultipleSelection = (selectedElements || []).length > 1;

  console.log("[v0] PropertiesPanel selectedElement:", selectedElement);
  console.log(
    "[v0] PropertiesPanel hasMultipleSelection:",
    hasMultipleSelection
  );

  if ((selectedElements || []).length === 0) {
    console.log("[v0] PropertiesPanel showing 'No selection' state");
    return (
      <div className="h-full bg-gray-900 border-l border-gray-700 p-4 overflow-y-auto">
        <div className="text-center text-gray-400 py-8">
          <div className="mb-2">No selection</div>
          <div className="text-sm">Select an element to edit properties</div>
        </div>
      </div>
    );
  }

  const updateSelectedElement = (updates: Partial<DesignElement>) => {
    if (selectedElement) {
      onUpdateElement(selectedElement.id, updates);
    }
  };

  const updateAllSelectedElements = (updates: Partial<DesignElement>) => {
    selectedElementIds.forEach((id) => {
      const element = selectedElements.find((element) => element.id === id);
      if (element) {
        onUpdateElement(element.id, updates);
      }
    });
  };

  return (
    <div className="w-full h-full bg-gray-900 border-l border-gray-700 overflow-y-auto">
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <div className="flex items-center gap-4">
            <button
              className={`font-medium ${
                !isPrototypingMode ? "text-white" : "text-gray-400"
              }`}
              onClick={() => !isPrototypingMode && onShowAssetManager()}
            >
              Design
            </button>
            <button
              className={`font-medium ${
                isPrototypingMode ? "text-white" : "text-gray-400"
              }`}
              onClick={() => isPrototypingMode && onShowAssetManager()}
            >
              Prototype
            </button>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-sm text-gray-400">100%</div>
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-red-400 hover:bg-red-500/10 p-1 h-auto"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Only show Animations for non-shadcn components */}
        {![
          "button",
          "input",
          "textarea",
          "select",
          "checkbox",
          "radio",
          "switch",
          "card",
          "badge",
          "alert",
          "progress",
          "avatar",
          "separator",
          "tabs",
          "accordion",
          "dialog",
          "tooltip",
        ].includes(selectedElement.type) && (
          <div className="space-y-4">
            <button
              onClick={() => toggleSection("animations")}
              className="flex items-center justify-between w-full text-left"
            >
              <h3 className="text-white font-medium">Animations</h3>
              <ChevronDown
                className={`h-4 w-4 text-gray-400 transition-transform ${
                  expandedSections.animations ? "rotate-180" : ""
                }`}
              />
            </button>

            {expandedSections.animations && (
              <AnimationControls
                selectedElements={selectedElements}
                onUpdateElement={onUpdateElement}
                onAddAnimation={onAddAnimation}
                onPlayAnimation={onPlayAnimation}
                isPlaying={isPlaying || false}
                playbackTime={playbackTime || 0}
              />
            )}
          </div>
        )}

        {/* Only show Prototype mode for non-shadcn components */}
        {isPrototypingMode &&
          ![
            "button",
            "input",
            "textarea",
            "select",
            "checkbox",
            "radio",
            "switch",
            "card",
            "badge",
            "alert",
            "progress",
            "avatar",
            "separator",
            "tabs",
            "accordion",
            "dialog",
            "tooltip",
          ].includes(selectedElement.type) && (
            <div className="space-y-4">
              <button
                onClick={() => toggleSection("interactions")}
                className="flex items-center justify-between w-full text-left"
              >
                <h3 className="text-white font-medium">Interactions</h3>
                <ChevronDown
                  className={`h-4 w-4 text-gray-400 transition-transform ${
                    expandedSections.interactions ? "rotate-180" : ""
                  }`}
                />
              </button>

              {expandedSections.interactions && (
                <Card>
                  <CardContent className="p-4 space-y-4">
                    <div className="text-sm text-gray-400">
                      Add interactions to create prototypes with navigation,
                      overlays, and animations.
                    </div>

                    <Button
                      variant="outline"
                      className="w-full bg-transparent"
                      onClick={() => {
                        if (selectedElements.length > 0) {
                          const newInteraction: Interaction = {
                            id: `interaction-${Date.now()}`,
                            trigger: "click",
                            action: "navigate",
                            targetFrame: frames[0]?.id,
                          };
                          // onAddInteraction(selectedElements[0].id, newInteraction)
                          console.log("Add interaction:", newInteraction);
                        }
                      }}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Interaction
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

        {/* Only show Smart Animate for non-shadcn components */}
        {isPrototypingMode &&
          frames.length > 1 &&
          ![
            "button",
            "input",
            "textarea",
            "select",
            "checkbox",
            "radio",
            "switch",
            "card",
            "badge",
            "alert",
            "progress",
            "avatar",
            "separator",
            "tabs",
            "accordion",
            "dialog",
            "tooltip",
          ].includes(selectedElement.type) && (
            <div className="space-y-4">
              <h3 className="text-white font-medium">Smart Animate</h3>
              <Card>
                <CardContent className="p-4 space-y-4">
                  <div className="text-sm text-gray-400">
                    Create smooth transitions between frames with automatic
                    element matching.
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {frames.map((frame) => (
                      <Button
                        key={frame.id}
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const otherFrame = frames.find(
                            (f) => f.id !== frame.id
                          );
                          if (otherFrame) {
                            // onCreateSmartTransition(frame.id, otherFrame.id, "click")
                            console.log(
                              "Create smart transition:",
                              frame.id,
                              otherFrame.id
                            );
                          }
                        }}
                      >
                        {frame.text || `Frame ${frame.id.slice(-4)}`}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

        {/* Only show Layer Order for non-shadcn components */}
        {![
          "button",
          "input",
          "textarea",
          "select",
          "checkbox",
          "radio",
          "switch",
          "card",
          "badge",
          "alert",
          "progress",
          "avatar",
          "separator",
          "tabs",
          "accordion",
          "dialog",
          "tooltip",
        ].includes(selectedElement.type) && (
          <div className="p-4 space-y-1">
            <div className="border-b border-gray-700 pb-4">
              <h3 className="text-white font-medium mb-3">Layer Order</h3>
              <div className="grid grid-cols-4 gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    onUpdateElement(selectedElement.id, { zIndex: 1000 })
                  }
                  className="flex flex-col items-center gap-1 h-auto py-2 text-xs text-gray-300 hover:text-white hover:bg-gray-700"
                  title="Bring to Front"
                >
                  <ChevronsUp className="h-4 w-4" />
                  <span>Front</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    onUpdateElement(selectedElement.id, {
                      zIndex: (selectedElement.zIndex || 0) + 1,
                    })
                  }
                  className="flex flex-col items-center gap-1 h-auto py-2 text-xs text-gray-300 hover:text-white hover:bg-gray-700"
                  title="Bring Forward"
                >
                  <ArrowUp className="h-4 w-4" />
                  <span>Forward</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    onUpdateElement(selectedElement.id, {
                      zIndex: (selectedElement.zIndex || 0) - 1,
                    })
                  }
                  className="flex flex-col items-center gap-1 h-auto py-2 text-xs text-gray-300 hover:text-white hover:bg-gray-700"
                  title="Send Backward"
                >
                  <ArrowDown className="h-4 w-4" />
                  <span>Backward</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    onUpdateElement(selectedElement.id, { zIndex: -1000 })
                  }
                  className="flex flex-col items-center gap-1 h-auto py-2 text-xs text-gray-300 hover:text-white hover:bg-gray-700"
                  title="Send to Back"
                >
                  <ChevronsDown className="h-4 w-4" />
                  <span>Back</span>
                </Button>
              </div>
            </div>

            <div className="border-b border-gray-700 pb-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleSection("frame")}
                    className="text-white font-medium"
                  >
                    {selectedElement.type === "frame"
                      ? "Frame"
                      : selectedElement.type.charAt(0).toUpperCase() +
                        selectedElement.type.slice(1)}
                  </button>
                  <ChevronDown className="h-4 w-4 text-gray-400" />
                </div>
                <div className="flex items-center gap-1">
                  <button className="p-1 hover:bg-gray-700 rounded">
                    <Grid3X3 className="h-4 w-4 text-gray-400" />
                  </button>
                  <button className="p-1 hover:bg-gray-700 rounded">
                    <div className="h-4 w-4 border border-gray-400 rounded-sm" />
                  </button>
                  <button className="p-1 hover:bg-gray-700 rounded">
                    <div className="h-4 w-4 border-2 border-gray-400 rounded-full" />
                  </button>
                  <button className="p-1 hover:bg-gray-700 rounded">
                    <div className="h-4 w-4 border border-gray-400" />
                  </button>
                  <ChevronDown className="h-4 w-4 text-gray-400" />
                </div>
              </div>
            </div>

            {selectedElement.type === "frame" && (
              <div className="border-b border-gray-700 pb-4">
                <h3 className="text-white font-medium mb-3">
                  Frame Properties
                </h3>
                <div className="flex items-center gap-2 mb-2">
                  <Checkbox
                    id="clip-content"
                    className="border-gray-600"
                    checked={selectedElement.clipContent || false}
                    onCheckedChange={(checked) =>
                      handlePropertyChange("clipContent", checked)
                    }
                  />
                  <label htmlFor="clip-content" className="text-sm text-white">
                    Clip content
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="show-frame-outline"
                    className="border-gray-600"
                    checked={selectedElement.showFrameOutline !== false}
                    onCheckedChange={(checked) =>
                      handlePropertyChange("showFrameOutline", checked)
                    }
                  />
                  <label
                    htmlFor="show-frame-outline"
                    className="text-sm text-white"
                  >
                    Show frame outline
                  </label>
                </div>
              </div>
            )}

            {/* Shadcn Component Properties */}
            {[
              "button",
              "input",
              "textarea",
              "select",
              "checkbox",
              "radio",
              "switch",
              "card",
              "badge",
              "alert",
              "progress",
              "avatar",
              "separator",
              "tabs",
              "accordion",
              "dialog",
              "tooltip",
            ].includes(selectedElement.type) && (
              <div className="border-b border-gray-700 pb-4">
                <h3 className="text-white font-medium mb-3">
                  Component Properties
                </h3>

                {/* Text/Label for components that have it */}
                {[
                  "button",
                  "input",
                  "textarea",
                  "select",
                  "card",
                  "badge",
                  "alert",
                  "tooltip",
                ].includes(selectedElement.type) && (
                  <div className="mb-3">
                    <Label className="text-sm text-white mb-2 block">
                      Text/Label
                    </Label>
                    <Input
                      value={selectedElement.text || ""}
                      onChange={(e) =>
                        handlePropertyChange("text", e.target.value)
                      }
                      className="bg-gray-800 border-gray-600 text-white h-8"
                      placeholder="Enter text..."
                    />
                  </div>
                )}

                {/* Placeholder for input components */}
                {["input", "textarea", "select"].includes(
                  selectedElement.type
                ) && (
                  <div className="mb-3">
                    <Label className="text-sm text-white mb-2 block">
                      Placeholder
                    </Label>
                    <Input
                      value={selectedElement.placeholder || ""}
                      onChange={(e) =>
                        handlePropertyChange("placeholder", e.target.value)
                      }
                      className="bg-gray-800 border-gray-600 text-white h-8"
                      placeholder="Enter placeholder..."
                    />
                  </div>
                )}

                {/* Variant selector for components that support it */}
                {["button", "input", "card", "badge", "alert"].includes(
                  selectedElement.type
                ) && (
                  <div className="mb-3">
                    <Label className="text-sm text-white mb-2 block">
                      Variant
                    </Label>
                    <Select
                      value={selectedElement.shadcnVariant || "default"}
                      onValueChange={(value) =>
                        handlePropertyChange("shadcnVariant", value)
                      }
                    >
                      <SelectTrigger className="bg-gray-800 border-gray-600 text-white h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-600">
                        <SelectItem value="default">Default</SelectItem>
                        <SelectItem value="outline">Outline</SelectItem>
                        <SelectItem value="secondary">Secondary</SelectItem>
                        {selectedElement.type === "button" && (
                          <>
                            <SelectItem value="destructive">
                              Destructive
                            </SelectItem>
                            <SelectItem value="ghost">Ghost</SelectItem>
                            <SelectItem value="link">Link</SelectItem>
                          </>
                        )}
                        {selectedElement.type === "alert" && (
                          <SelectItem value="destructive">
                            Destructive
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Size selector for components that support it */}
                {[
                  "button",
                  "input",
                  "textarea",
                  "select",
                  "checkbox",
                  "radio",
                  "switch",
                  "card",
                  "badge",
                  "alert",
                  "progress",
                  "avatar",
                ].includes(selectedElement.type) && (
                  <div className="mb-3">
                    <Label className="text-sm text-white mb-2 block">
                      Size
                    </Label>
                    <Select
                      value={selectedElement.shadcnSize || "default"}
                      onValueChange={(value) =>
                        handlePropertyChange("shadcnSize", value)
                      }
                    >
                      <SelectTrigger className="bg-gray-800 border-gray-600 text-white h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-600">
                        <SelectItem value="sm">Small</SelectItem>
                        <SelectItem value="default">Default</SelectItem>
                        <SelectItem value="lg">Large</SelectItem>
                        {selectedElement.type === "button" && (
                          <SelectItem value="icon">Icon</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Checked state for checkbox, radio, switch */}
                {["checkbox", "radio", "switch"].includes(
                  selectedElement.type
                ) && (
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="checked-state"
                      className="border-gray-600"
                      checked={selectedElement.checked || false}
                      onCheckedChange={(checked) =>
                        handlePropertyChange("checked", checked)
                      }
                    />
                    <label
                      htmlFor="checked-state"
                      className="text-sm text-white"
                    >
                      Checked
                    </label>
                  </div>
                )}
              </div>
            )}

            {/* Show basic properties for ALL components (including shadcn) */}
            <div className="border-b border-gray-700 pb-4">
              <h3 className="text-white font-medium mb-3">Position</h3>

              {/* X, Y coordinates */}
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="relative">
                  <span className="absolute left-2 top-1/2 transform -translate-y-1/2 text-xs text-gray-400">
                    X
                  </span>
                  <Input
                    type="number"
                    value={Math.round(selectedElement.x)}
                    onChange={(e) =>
                      handlePropertyChange(
                        "x",
                        Number.parseFloat(e.target.value) || 0
                      )
                    }
                    onKeyDown={handleInputKeyDown}
                    onFocus={handleInputFocus}
                    className="bg-gray-800 border-gray-600 text-white pl-6 h-8"
                  />
                </div>
                <div className="relative">
                  <span className="absolute left-2 top-1/2 transform -translate-y-1/2 text-xs text-gray-400">
                    Y
                  </span>
                  <Input
                    type="number"
                    value={Math.round(selectedElement.y)}
                    onChange={(e) =>
                      handlePropertyChange(
                        "y",
                        Number.parseFloat(e.target.value) || 0
                      )
                    }
                    onKeyDown={handleInputKeyDown}
                    onFocus={handleInputFocus}
                    className="bg-gray-800 border-gray-600 text-white pl-6 h-8"
                  />
                  <button className="absolute right-1 top-1/2 transform -translate-y-1/2 p-1">
                    <div className="h-3 w-3 border border-gray-400" />
                  </button>
                </div>
              </div>

              {/* Rotation */}
              <div className="grid grid-cols-4 gap-2">
                <div className="relative">
                  <Input
                    type="number"
                    value={selectedElement.rotation || 0}
                    onChange={(e) =>
                      handlePropertyChange(
                        "rotation",
                        Number.parseFloat(e.target.value) || 0
                      )
                    }
                    onKeyDown={handleInputKeyDown}
                    onFocus={handleInputFocus}
                    className="bg-gray-800 border-gray-600 text-white h-8 text-xs"
                    placeholder="0°"
                  />
                </div>
                <button className="p-2 hover:bg-gray-700 rounded border border-gray-600">
                  <div className="h-4 w-4 border-2 border-gray-400" />
                </button>
                <button className="p-2 hover:bg-gray-700 rounded border border-gray-600">
                  <div className="h-4 w-4 border-l-2 border-gray-400" />
                </button>
                <button className="p-2 hover:bg-gray-700 rounded border border-gray-600">
                  <AlignCenter className="h-4 w-4 text-gray-400" />
                </button>
              </div>
            </div>

            <div className="border-b border-gray-700 pb-4">
              <h3 className="text-white font-medium mb-3">Layout</h3>

              {/* Width and Height */}
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="relative">
                  <span className="absolute left-2 top-1/2 transform -translate-y-1/2 text-xs text-gray-400">
                    W
                  </span>
                  <Input
                    type="number"
                    value={Math.round(selectedElement.width)}
                    onChange={(e) =>
                      handlePropertyChange(
                        "width",
                        Number.parseFloat(e.target.value) || 0
                      )
                    }
                    onKeyDown={handleInputKeyDown}
                    onFocus={handleInputFocus}
                    className="bg-gray-800 border-gray-600 text-white pl-6 h-8"
                  />
                </div>
                <div className="relative">
                  <span className="absolute left-2 top-1/2 transform -translate-y-1/2 text-xs text-gray-400">
                    H
                  </span>
                  <Input
                    type="number"
                    value={Math.round(selectedElement.height)}
                    onChange={(e) =>
                      handlePropertyChange(
                        "height",
                        Number.parseFloat(e.target.value) || 0
                      )
                    }
                    onKeyDown={handleInputKeyDown}
                    onFocus={handleInputFocus}
                    className="bg-gray-800 border-gray-600 text-white pl-6 h-8"
                  />
                  <button className="absolute right-1 top-1/2 transform -translate-y-1/2 p-1">
                    <div className="h-3 w-3 border border-gray-400" />
                  </button>
                </div>
              </div>
            </div>

            <div className="border-b border-gray-700 pb-4">
              <h3 className="text-white font-medium mb-3">Appearance</h3>
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="relative">
                  <Input
                    type="number"
                    value={Math.round((selectedElement.opacity || 1) * 100)}
                    onChange={(e) =>
                      handlePropertyChange(
                        "opacity",
                        (Number.parseFloat(e.target.value) || 100) / 100
                      )
                    }
                    onKeyDown={handleInputKeyDown}
                    onFocus={handleInputFocus}
                    className="bg-gray-800 border-gray-600 text-white h-8"
                    placeholder="100%"
                  />
                  <span className="absolute right-2 top-1/2 transform -translate-y-1/2 text-xs text-gray-400">
                    %
                  </span>
                </div>
                <div className="relative">
                  <Input
                    type="number"
                    value={selectedElement.borderRadius || 0}
                    onChange={(e) =>
                      handlePropertyChange(
                        "borderRadius",
                        Number.parseFloat(e.target.value) || 0
                      )
                    }
                    onKeyDown={handleInputKeyDown}
                    onFocus={handleInputFocus}
                    className="bg-gray-800 border-gray-600 text-white h-8"
                    placeholder="0"
                    min="0"
                  />
                  <button className="absolute right-1 top-1/2 transform -translate-y-1/2 p-1">
                    <div className="h-3 w-3 border border-gray-400 rounded" />
                  </button>
                </div>
              </div>
            </div>

            {/* Only show advanced properties for non-shadcn components */}
            {![
              "button",
              "input",
              "textarea",
              "select",
              "checkbox",
              "radio",
              "switch",
              "card",
              "badge",
              "alert",
              "progress",
              "avatar",
              "separator",
              "tabs",
              "accordion",
              "dialog",
              "tooltip",
            ].includes(selectedElement.type) && (
              <>
                {/* Advanced properties like Fill, Stroke, Effects, etc. will be shown here */}
              </>
            )}

            <div className="border-b border-gray-700 pb-4">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => toggleSection("stroke")}
                  className="flex items-center gap-2 text-white font-medium"
                >
                  {expandedSections.stroke ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                  Stroke
                </button>
                <button className="p-1 hover:bg-gray-700 rounded">
                  <Plus className="h-4 w-4 text-gray-400" />
                </button>
              </div>

              {expandedSections.stroke && (
                <div className="space-y-3">
                  {/* Stroke color and width */}
                  <div className="flex items-center gap-2">
                    <div
                      className="w-8 h-8 rounded border border-gray-600 cursor-pointer"
                      style={{
                        backgroundColor:
                          selectedElement.stroke || "#000000",
                      }}
                      onClick={() => {
                        const input = document.createElement("input");
                        input.type = "color";
                        input.value = selectedElement.stroke || "#000000";
                        input.onchange = (e) => {
                          const target = e.target as HTMLInputElement;
                          handleColorChange("stroke", target.value);
                        };
                        input.click();
                      }}
                    />
                    <Input
                      value={selectedElement.stroke}
                      onChange={(e) =>
                        handleColorChange("stroke", e.target.value)
                      }
                      onKeyDown={handleInputKeyDown}
                      onFocus={handleInputFocus}
                      className="bg-gray-800 border-gray-600 text-white h-8 flex-1"
                    />
                    <div className="w-16">
                      <Input
                        type="number"
                        value={selectedElement.strokeWidth || ""}
                        onChange={handleStrokeWidthChange}
                        onKeyDown={handleInputKeyDown}
                        onFocus={handleInputFocus}
                        onBlur={handleStrokeWidthBlur}
                        className="bg-gray-800 border-gray-600 text-white h-8 text-center"
                        min="0"
                        max="50"
                        placeholder="0"
                      />
                    </div>
                    <button className="p-1 hover:bg-gray-700 rounded">
                      <Eye className="h-4 w-4 text-gray-400" />
                    </button>
                    <button className="p-1 hover:bg-gray-700 rounded">
                      <Minus className="h-4 w-4 text-gray-400" />
                    </button>
                  </div>

                  {/* Stroke style options */}
                  <div className="grid grid-cols-4 gap-2">
                    <button
                      className={`p-2 rounded border ${
                        (selectedElement.strokeWidth || 0) > 0
                          ? "border-blue-500 bg-blue-500/20"
                          : "border-gray-600"
                      } hover:bg-gray-700`}
                      onClick={() =>
                        handlePropertyChange(
                          "strokeWidth",
                          (selectedElement.strokeWidth || 0) > 0 ? 0 : 2
                        )
                      }
                    >
                      <div className="h-4 w-4 border-2 border-gray-400" />
                    </button>
                    <button className="p-2 hover:bg-gray-700 rounded border border-gray-600">
                      <div className="h-4 w-4 border-2 border-dashed border-gray-400" />
                    </button>
                    <button className="p-2 hover:bg-gray-700 rounded border border-gray-600">
                      <div className="h-4 w-4 border-2 border-dotted border-gray-400" />
                    </button>
                    <button className="p-2 hover:bg-gray-700 rounded border border-gray-600">
                      <div className="h-4 w-4 border-4 border-gray-400" />
                    </button>
                  </div>

                  {/* Stroke alignment options */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 w-16">
                      Align:
                    </span>
                    <div className="flex gap-1">
                      <button className="px-2 py-1 text-xs bg-gray-700 hover:bg-gray-600 rounded border border-gray-600">
                        Inside
                      </button>
                      <button className="px-2 py-1 text-xs hover:bg-gray-700 rounded border border-gray-600">
                        Center
                      </button>
                      <button className="px-2 py-1 text-xs hover:bg-gray-700 rounded border border-gray-600">
                        Outside
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="border-b border-gray-700 pb-4">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => toggleSection("effects")}
                  className="flex items-center gap-2 text-white font-medium"
                >
                  {expandedSections.effects ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                  Effects
                </button>
                <button className="p-1 hover:bg-gray-700 rounded">
                  <Plus className="h-4 w-4 text-gray-400" />
                </button>
              </div>
            </div>

            {/* Only show basic properties for non-shadcn components */}
            {![
              "button",
              "input",
              "textarea",
              "select",
              "checkbox",
              "radio",
              "switch",
              "card",
              "badge",
              "alert",
              "progress",
              "avatar",
              "separator",
              "tabs",
              "accordion",
              "dialog",
              "tooltip",
            ].includes(selectedElement.type) && (
              <>
                <div className="border-b border-gray-700 pb-4">
                  <h3 className="text-white font-medium mb-3">
                    Selection colors
                  </h3>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-black rounded border border-gray-600" />
                    <div className="w-6 h-6 bg-gray-500 rounded border border-gray-600" />
                    <div className="w-6 h-6 bg-white rounded border border-gray-600" />
                    <span className="text-sm text-gray-400">+5</span>
                  </div>
                </div>

                <div className="pb-4">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => toggleSection("layoutGuide")}
                      className="flex items-center gap-2 text-white font-medium"
                    >
                      {expandedSections.layoutGuide ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                      Layout guide
                    </button>
                    <button className="p-1 hover:bg-gray-700 rounded">
                      <Plus className="h-4 w-4 text-gray-400" />
                    </button>
                  </div>
                </div>
              </>
            )}

            {selectedElement.type === "image" && (
              <div className="border-b border-gray-700 pb-4">
                <h3 className="text-white font-medium mb-3">Image</h3>

                {/* Image Source */}
                <div className="mb-3">
                  <label className="text-xs text-gray-400 mb-1 block">
                    Source URL
                  </label>
                  <Input
                    value={selectedElement.src || ""}
                    onChange={(e) =>
                      handlePropertyChange("src", e.target.value)
                    }
                    onKeyDown={handleInputKeyDown}
                    onFocus={handleInputFocus}
                    className="bg-gray-800 border-gray-600 text-white h-8"
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                {/* Alt Text */}
                <div className="mb-3">
                  <label className="text-xs text-gray-400 mb-1 block">
                    Alt Text
                  </label>
                  <Input
                    value={selectedElement.alt || ""}
                    onChange={(e) =>
                      handlePropertyChange("alt", e.target.value)
                    }
                    onKeyDown={handleInputKeyDown}
                    onFocus={handleInputFocus}
                    className="bg-gray-800 border-gray-600 text-white h-8"
                    placeholder="Describe the image"
                  />
                </div>

                {/* Object Fit */}
                <div className="mb-3">
                  <label className="text-xs text-gray-400 mb-1 block">
                    Object Fit
                  </label>
                  <select
                    value={selectedElement.objectFit || "cover"}
                    onChange={(e) =>
                      handlePropertyChange("objectFit", e.target.value)
                    }
                    className="w-full bg-gray-800 border border-gray-600 text-white rounded px-2 py-1 text-sm h-8"
                  >
                    <option value="cover">Cover</option>
                    <option value="contain">Contain</option>
                    <option value="fill">Fill</option>
                    <option value="none">None</option>
                    <option value="scale-down">Scale Down</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="text-xs text-gray-400 mb-1 block">
                    Object Position
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={
                        selectedElement.objectPosition?.split(" ")[0] ||
                        "center"
                      }
                      onChange={(e) => {
                        const currentY =
                          selectedElement.objectPosition?.split(" ")[1] ||
                          "center";
                        handlePropertyChange(
                          "objectPosition",
                          `${e.target.value} ${currentY}`
                        );
                      }}
                      className="bg-gray-800 border border-gray-600 text-white rounded px-2 py-1 text-sm h-8"
                    >
                      <option value="left">Left</option>
                      <option value="center">Center</option>
                      <option value="right">Right</option>
                    </select>
                    <select
                      value={
                        selectedElement.objectPosition?.split(" ")[1] ||
                        "center"
                      }
                      onChange={(e) => {
                        const currentX =
                          selectedElement.objectPosition?.split(" ")[0] ||
                          "center";
                        handlePropertyChange(
                          "objectPosition",
                          `${currentX} ${e.target.value}`
                        );
                      }}
                      className="bg-gray-800 border border-gray-600 text-white rounded px-2 py-1 text-sm h-8"
                    >
                      <option value="top">Top</option>
                      <option value="center">Center</option>
                      <option value="bottom">Bottom</option>
                    </select>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="text-xs text-gray-400 mb-1 block">
                    Filters
                  </label>

                  {/* Brightness */}
                  <div className="mb-2">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-gray-400">Brightness</span>
                      <span className="text-xs text-gray-300">
                        {selectedElement.brightness || 100}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="200"
                      value={selectedElement.brightness || 100}
                      onChange={(e) =>
                        handlePropertyChange(
                          "brightness",
                          Number.parseInt(e.target.value)
                        )
                      }
                      className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                    />
                  </div>

                  {/* Contrast */}
                  <div className="mb-2">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-gray-400">Contrast</span>
                      <span className="text-xs text-gray-300">
                        {selectedElement.contrast || 100}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="200"
                      value={selectedElement.contrast || 100}
                      onChange={(e) =>
                        handlePropertyChange(
                          "contrast",
                          Number.parseInt(e.target.value)
                        )
                      }
                      className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                    />
                  </div>

                  {/* Saturation */}
                  <div className="mb-2">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-gray-400">Saturation</span>
                      <span className="text-xs text-gray-300">
                        {selectedElement.saturation || 100}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="200"
                      value={selectedElement.saturation || 100}
                      onChange={(e) =>
                        handlePropertyChange(
                          "saturation",
                          Number.parseInt(e.target.value)
                        )
                      }
                      className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                    />
                  </div>

                  {/* Blur */}
                  <div className="mb-2">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-gray-400">Blur</span>
                      <span className="text-xs text-gray-300">
                        {selectedElement.blur || 0}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="20"
                      value={selectedElement.blur || 0}
                      onChange={(e) =>
                        handlePropertyChange(
                          "blur",
                          Number.parseInt(e.target.value)
                        )
                      }
                      className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                    />
                  </div>

                  {/* Hue Rotate */}
                  <div className="mb-2">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-gray-400">Hue</span>
                      <span className="text-xs text-gray-300">
                        {selectedElement.hueRotate || 0}°
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      value={selectedElement.hueRotate || 0}
                      onChange={(e) =>
                        handlePropertyChange(
                          "hueRotate",
                          Number.parseInt(e.target.value)
                        )
                      }
                      className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                    />
                  </div>
                </div>

                {/* Box Shadow */}
                <div className="mb-3">
                  <label className="text-xs text-gray-400 mb-1 block">
                    Box Shadow
                  </label>
                  <div className="grid grid-cols-4 gap-1">
                    <Input
                      type="number"
                      placeholder="X"
                      value={(() => {
                        const shadow = selectedElement.boxShadow || "";
                        const match = shadow.match(
                          /(-?\d+)px\s+(-?\d+)px\s+(\d+)px\s+(\d+)px\s+(.+)/
                        );
                        return match ? match[1] : "0";
                      })()}
                      onChange={(e) => {
                        const x = e.target.value || "0";
                        const shadow =
                          selectedElement.boxShadow ||
                          "0px 0px 0px 0px rgba(0,0,0,0.1)";
                        const match = shadow.match(
                          /(-?\d+)px\s+(-?\d+)px\s+(\d+)px\s+(\d+)px\s+(.+)/
                        );
                        if (match) {
                          const newShadow = `${x}px ${match[2]}px ${match[3]}px ${match[4]}px ${match[5]}`;
                          handlePropertyChange("boxShadow", newShadow);
                        }
                      }}
                      className="bg-gray-800 border-gray-600 text-white h-6 text-xs"
                    />
                    <Input
                      type="number"
                      placeholder="Y"
                      value={(() => {
                        const shadow = selectedElement.boxShadow || "";
                        const match = shadow.match(
                          /(-?\d+)px\s+(-?\d+)px\s+(\d+)px\s+(\d+)px\s+(.+)/
                        );
                        return match ? match[2] : "0";
                      })()}
                      onChange={(e) => {
                        const y = e.target.value || "0";
                        const shadow =
                          selectedElement.boxShadow ||
                          "0px 0px 0px 0px rgba(0,0,0,0.1)";
                        const match = shadow.match(
                          /(-?\d+)px\s+(-?\d+)px\s+(\d+)px\s+(\d+)px\s+(.+)/
                        );
                        if (match) {
                          const newShadow = `${match[1]}px ${y}px ${match[3]}px ${match[4]}px ${match[5]}`;
                          handlePropertyChange("boxShadow", newShadow);
                        }
                      }}
                      className="bg-gray-800 border-gray-600 text-white h-6 text-xs"
                    />
                    <Input
                      type="number"
                      placeholder="Blur"
                      value={(() => {
                        const shadow = selectedElement.boxShadow || "";
                        const match = shadow.match(
                          /(-?\d+)px\s+(-?\d+)px\s+(\d+)px\s+(\d+)px\s+(.+)/
                        );
                        return match ? match[3] : "0";
                      })()}
                      onChange={(e) => {
                        const blur = e.target.value || "0";
                        const shadow =
                          selectedElement.boxShadow ||
                          "0px 0px 0px 0px rgba(0,0,0,0.1)";
                        const match = shadow.match(
                          /(-?\d+)px\s+(-?\d+)px\s+(\d+)px\s+(\d+)px\s+(.+)/
                        );
                        if (match) {
                          const newShadow = `${match[1]}px ${match[2]}px ${blur}px ${match[4]}px ${match[5]}`;
                          handlePropertyChange("boxShadow", newShadow);
                        }
                      }}
                      className="bg-gray-800 border-gray-600 text-white h-6 text-xs"
                    />
                    <Input
                      type="number"
                      placeholder="Spread"
                      value={(() => {
                        const shadow = selectedElement.boxShadow || "";
                        const match = shadow.match(
                          /(-?\d+)px\s+(-?\d+)px\s+(\d+)px\s+(\d+)px\s+(.+)/
                        );
                        return match ? match[4] : "0";
                      })()}
                      onChange={(e) => {
                        const spread = e.target.value || "0";
                        const shadow =
                          selectedElement.boxShadow ||
                          "0px 0px 0px 0px rgba(0,0,0,0.1)";
                        const match = shadow.match(
                          /(-?\d+)px\s+(-?\d+)px\s+(\d+)px\s+(\d+)px\s+(.+)/
                        );
                        if (match) {
                          const newShadow = `${match[1]}px ${match[2]}px ${match[3]}px ${spread}px ${match[5]}`;
                          handlePropertyChange("boxShadow", newShadow);
                        }
                      }}
                      className="bg-gray-800 border-gray-600 text-white h-6 text-xs"
                    />
                  </div>
                  <div className="mt-2">
                    <Input
                      placeholder="Shadow color (rgba(0,0,0,0.1))"
                      value={(() => {
                        const shadow = selectedElement.boxShadow || "";
                        const match = shadow.match(
                          /(-?\d+)px\s+(-?\d+)px\s+(\d+)px\s+(\d+)px\s+(.+)/
                        );
                        return match ? match[5] : "rgba(0,0,0,0.1)";
                      })()}
                      onChange={(e) => {
                        const color = e.target.value || "rgba(0,0,0,0.1)";
                        const shadow =
                          selectedElement.boxShadow ||
                          "0px 0px 0px 0px rgba(0,0,0,0.1)";
                        const match = shadow.match(
                          /(-?\d+)px\s+(-?\d+)px\s+(\d+)px\s+(\d+)px\s+(.+)/
                        );
                        if (match) {
                          const newShadow = `${match[1]}px ${match[2]}px ${match[3]}px ${match[4]}px ${color}`;
                          handlePropertyChange("boxShadow", newShadow);
                        }
                      }}
                      className="bg-gray-800 border-gray-600 text-white h-6 text-xs"
                    />
                  </div>
                </div>
              </div>
            )}

            {selectedElement.type === "text" && (
              <div className="border-b border-gray-700 pb-4">
                <h3 className="text-white font-medium mb-3">Typography</h3>

                <div className="mb-4">
                  <label className="text-xs text-gray-400 mb-2 block">
                    Text Styles
                  </label>
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    {typographyStyles.map((style) => (
                      <button
                        key={style.id}
                        onClick={() => applyTypographyStyle(style.id)}
                        className={`p-2 text-left rounded border text-xs ${
                          selectedElement.typographyStyleId === style.id
                            ? "border-blue-500 bg-blue-500/20 text-blue-300"
                            : "border-gray-600 hover:bg-gray-700 text-gray-300"
                        }`}
                      >
                        <div className="font-medium">{style.name}</div>
                        <div className="text-gray-500 text-xs">
                          {style.properties.fontSize}px
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font Family */}
                <div className="mb-3">
                  <label className="text-xs text-gray-400 mb-1 block">
                    Font Family
                  </label>
                  <select
                    value={selectedElement.fontFamily || "Arial"}
                    onChange={(e) =>
                      handlePropertyChange("fontFamily", e.target.value)
                    }
                    className="w-full bg-gray-800 border border-gray-600 text-white rounded px-2 py-1 text-sm"
                  >
                    {fontFamilies.map((font) => (
                      <option
                        key={font}
                        value={font}
                        style={{ fontFamily: font }}
                      >
                        {font}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Font Size and Weight */}
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">
                      Size
                    </label>
                    <Input
                      type="number"
                      value={selectedElement.fontSize || 16}
                      onChange={(e) => {
                        const newFontSize =
                          Number.parseInt(e.target.value) || 16;
                        handlePropertyChange("fontSize", newFontSize);

                        if (
                          selectedElement.type === "text" &&
                          selectedElement.text
                        ) {
                          // Create a temporary canvas to measure text width and height
                          const canvas = document.createElement("canvas");
                          const ctx = canvas.getContext("2d");
                          if (ctx) {
                            ctx.font = `${
                              selectedElement.fontWeight || "400"
                            } ${newFontSize}px ${
                              selectedElement.fontFamily || "Arial"
                            }`;
                            const textWidth = ctx.measureText(
                              selectedElement.text
                            ).width;
                            // Add some padding to the measured width
                            const newWidth = Math.max(textWidth + 20, 50);

                            // Calculate height based on font size and line height
                            const lineHeight =
                              selectedElement.lineHeight || 1.2;
                            const newHeight = Math.max(
                              newFontSize * lineHeight + 10,
                              30
                            ); // Add padding

                            handlePropertyChange("width", newWidth);
                            handlePropertyChange("height", newHeight);
                          }
                        }
                      }}
                      onKeyDown={handleInputKeyDown}
                      onFocus={handleInputFocus}
                      className="bg-gray-800 border-gray-600 text-white h-8"
                      min="8"
                      max="200"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">
                      Weight
                    </label>
                    <select
                      value={selectedElement.fontWeight || "400"}
                      onChange={(e) =>
                        handlePropertyChange("fontWeight", e.target.value)
                      }
                      className="w-full bg-gray-800 border border-gray-600 text-white rounded px-2 py-1 text-sm h-8"
                    >
                      {fontWeights.map((weight) => (
                        <option key={weight.value} value={weight.value}>
                          {weight.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="text-xs text-gray-400 mb-1 block">
                    Style
                  </label>
                  <div className="flex gap-1">
                    <button
                      onClick={() =>
                        handlePropertyChange(
                          "fontStyle",
                          selectedElement.fontStyle === "italic"
                            ? "normal"
                            : "italic"
                        )
                      }
                      className={`p-2 rounded border ${
                        selectedElement.fontStyle === "italic"
                          ? "border-blue-500 bg-blue-500/20"
                          : "border-gray-600 hover:bg-gray-700"
                      }`}
                    >
                      <Italic className="h-4 w-4 text-gray-400" />
                    </button>
                    <button
                      onClick={() =>
                        handlePropertyChange(
                          "textDecoration",
                          selectedElement.textDecoration === "underline"
                            ? "none"
                            : "underline"
                        )
                      }
                      className={`p-2 rounded border ${
                        selectedElement.textDecoration === "underline"
                          ? "border-blue-500 bg-blue-500/20"
                          : "border-gray-600 hover:bg-gray-700"
                      }`}
                    >
                      <Underline className="h-4 w-4 text-gray-400" />
                    </button>
                    <button
                      onClick={() =>
                        handlePropertyChange(
                          "textDecoration",
                          selectedElement.textDecoration === "line-through"
                            ? "none"
                            : "line-through"
                        )
                      }
                      className={`p-2 rounded border ${
                        selectedElement.textDecoration === "line-through"
                          ? "border-blue-500 bg-blue-500/20"
                          : "border-gray-600 hover:bg-gray-700"
                      }`}
                    >
                      <Strikethrough className="h-4 w-4 text-gray-400" />
                    </button>
                  </div>
                </div>

                {/* Text Alignment */}
                <div className="mb-3">
                  <label className="text-xs text-gray-400 mb-1 block">
                    Alignment
                  </label>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handlePropertyChange("textAlign", "left")}
                      className={`p-2 rounded border ${
                        (selectedElement.textAlign || "left") === "left"
                          ? "border-blue-500 bg-blue-500/20"
                          : "border-gray-600 hover:bg-gray-700"
                      }`}
                    >
                      <AlignLeft className="h-4 w-4 text-gray-400" />
                    </button>
                    <button
                      onClick={() =>
                        handlePropertyChange("textAlign", "center")
                      }
                      className={`p-2 rounded border ${
                        selectedElement.textAlign === "center"
                          ? "border-blue-500 bg-blue-500/20"
                          : "border-gray-600 hover:bg-gray-700"
                      }`}
                    >
                      <AlignCenter className="h-4 w-4 text-gray-400" />
                    </button>
                    <button
                      onClick={() => handlePropertyChange("textAlign", "right")}
                      className={`p-2 rounded border ${
                        selectedElement.textAlign === "right"
                          ? "border-blue-500 bg-blue-500/20"
                          : "border-gray-600 hover:bg-gray-700"
                      }`}
                    >
                      <AlignRight className="h-4 w-4 text-gray-400" />
                    </button>
                    <button
                      onClick={() =>
                        handlePropertyChange("textAlign", "justify")
                      }
                      className={`p-2 rounded border ${
                        selectedElement.textAlign === "justify"
                          ? "border-blue-500 bg-blue-500/20"
                          : "border-gray-600 hover:bg-gray-700"
                      }`}
                    >
                      <AlignJustify className="h-4 w-4 text-gray-400" />
                    </button>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="text-xs text-gray-400 mb-1 block">
                    Transform
                  </label>
                  <select
                    value={selectedElement.textTransform || "none"}
                    onChange={(e) =>
                      handlePropertyChange("textTransform", e.target.value)
                    }
                    className="w-full bg-gray-800 border border-gray-600 text-white rounded px-2 py-1 text-sm"
                  >
                    <option value="none">None</option>
                    <option value="uppercase">UPPERCASE</option>
                    <option value="lowercase">lowercase</option>
                    <option value="capitalize">Capitalize</option>
                  </select>
                </div>

                {/* Line Height and Letter Spacing */}
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">
                      Line Height
                    </label>
                    <Input
                      type="number"
                      value={selectedElement.lineHeight || 1.2}
                      onChange={(e) =>
                        handlePropertyChange(
                          "lineHeight",
                          Number.parseFloat(e.target.value) || 1.2
                        )
                      }
                      onKeyDown={handleInputKeyDown}
                      onFocus={handleInputFocus}
                      className="bg-gray-800 border-gray-600 text-white h-8"
                      min="0.5"
                      max="3"
                      step="0.1"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">
                      Letter Spacing
                    </label>
                    <Input
                      type="number"
                      value={selectedElement.letterSpacing || 0}
                      onChange={(e) =>
                        handlePropertyChange(
                          "letterSpacing",
                          Number.parseFloat(e.target.value) || 0
                        )
                      }
                      onKeyDown={handleInputKeyDown}
                      onFocus={handleInputFocus}
                      className="bg-gray-800 border-gray-600 text-white h-8"
                      min="-5"
                      max="10"
                      step="0.1"
                    />
                  </div>
                </div>

                <Collapsible
                  open={showAdvancedTypography}
                  onOpenChange={setShowAdvancedTypography}
                >
                  <CollapsibleTrigger className="flex items-center justify-between w-full p-2 text-sm text-gray-400 hover:text-white">
                    <span>Advanced Typography</span>
                    {showAdvancedTypography ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </CollapsibleTrigger>
                  <CollapsibleContent className="space-y-3 pt-2">
                    {/* Word Spacing */}
                    <div>
                      <label className="text-xs text-gray-400 mb-1 block">
                        Word Spacing
                      </label>
                      <Input
                        type="number"
                        value={selectedElement.wordSpacing || 0}
                        onChange={(e) =>
                          handlePropertyChange(
                            "wordSpacing",
                            Number.parseFloat(e.target.value) || 0
                          )
                        }
                        className="bg-gray-800 border-gray-600 text-white h-8"
                        min="-10"
                        max="20"
                        step="0.5"
                      />
                    </div>

                    {/* Text Indent */}
                    <div>
                      <label className="text-xs text-gray-400 mb-1 block">
                        Text Indent
                      </label>
                      <Input
                        type="number"
                        value={selectedElement.textIndent || 0}
                        onChange={(e) =>
                          handlePropertyChange(
                            "textIndent",
                            Number.parseFloat(e.target.value) || 0
                          )
                        }
                        className="bg-gray-800 border-gray-600 text-white h-8"
                        min="0"
                        max="100"
                      />
                    </div>

                    {/* Text Shadow */}
                    <div>
                      <label className="text-xs text-gray-400 mb-2 block">
                        Text Shadow
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          type="number"
                          placeholder="X Offset"
                          value={selectedElement.textShadow?.offsetX || 0}
                          onChange={(e) =>
                            handlePropertyChange("textShadow", {
                              ...selectedElement.textShadow,
                              offsetX: Number.parseFloat(e.target.value) || 0,
                              offsetY: selectedElement.textShadow?.offsetY || 0,
                              blurRadius:
                                selectedElement.textShadow?.blurRadius || 0,
                              color:
                                selectedElement.textShadow?.color || "#000000",
                            })
                          }
                          className="bg-gray-800 border-gray-600 text-white h-8 text-xs"
                        />
                        <Input
                          type="number"
                          placeholder="Y Offset"
                          value={selectedElement.textShadow?.offsetY || 0}
                          onChange={(e) =>
                            handlePropertyChange("textShadow", {
                              ...selectedElement.textShadow,
                              offsetX: selectedElement.textShadow?.offsetX || 0,
                              offsetY: Number.parseFloat(e.target.value) || 0,
                              blurRadius:
                                selectedElement.textShadow?.blurRadius || 0,
                              color:
                                selectedElement.textShadow?.color || "#000000",
                            })
                          }
                          className="bg-gray-800 border-gray-600 text-white h-8 text-xs"
                        />
                        <Input
                          type="number"
                          placeholder="Blur"
                          value={selectedElement.textShadow?.blurRadius || 0}
                          onChange={(e) =>
                            handlePropertyChange("textShadow", {
                              ...selectedElement.textShadow,
                              offsetX: selectedElement.textShadow?.offsetX || 0,
                              offsetY: selectedElement.textShadow?.offsetY || 0,
                              blurRadius:
                                Number.parseFloat(e.target.value) || 0,
                              color:
                                selectedElement.textShadow?.color || "#000000",
                            })
                          }
                          className="bg-gray-800 border-gray-600 text-white h-8 text-xs"
                        />
                        <input
                          type="color"
                          value={selectedElement.textShadow?.color || "#000000"}
                          onChange={(e) =>
                            handlePropertyChange("textShadow", {
                              ...selectedElement.textShadow,
                              offsetX: selectedElement.textShadow?.offsetX || 0,
                              offsetY: selectedElement.textShadow?.offsetY || 0,
                              blurRadius:
                                selectedElement.textShadow?.blurRadius || 0,
                              color: e.target.value,
                            })
                          }
                          className="w-full h-8 bg-gray-800 border border-gray-600 rounded"
                        />
                      </div>
                    </div>

                    {/* Text Stroke */}
                    <div>
                      <label className="text-xs text-gray-400 mb-2 block">
                        Text Stroke
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          type="number"
                          placeholder="Width"
                          value={selectedElement.textStroke?.width || 0}
                          onChange={(e) =>
                            handlePropertyChange("textStroke", {
                              width: Number.parseFloat(e.target.value) || 0,
                              color:
                                selectedElement.textStroke?.color || "#000000",
                            })
                          }
                          className="bg-gray-800 border-gray-600 text-white h-8"
                          min="0"
                          max="10"
                          step="0.5"
                        />
                        <input
                          type="color"
                          value={selectedElement.textStroke?.color || "#000000"}
                          onChange={(e) =>
                            handlePropertyChange("textStroke", {
                              width: selectedElement.textStroke?.width || 0,
                              color: e.target.value,
                            })
                          }
                          className="w-full h-8 bg-gray-800 border border-gray-600 rounded"
                        />
                      </div>
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </div>
            )}
          </div>
        )}

        {selectedElement?.isFrame && (
          <div className="border-b border-gray-700 pb-4">
            <button
              onClick={() => toggleSection("autoLayout")}
              className="flex items-center justify-between w-full mb-3 text-white font-medium hover:text-gray-300"
            >
              <span>Auto Layout</span>
              {expandedSections.autoLayout ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>

            {expandedSections.autoLayout && (
              <div className="space-y-3">
                <div>
                  <Label className="text-gray-300 text-xs mb-2 block">
                    Layout Mode
                  </Label>
                  <Select
                    value={selectedElement.layoutMode || "none"}
                    onValueChange={(value) =>
                      updateSelectedElement({ layoutMode: value as any })
                    }
                  >
                    <SelectTrigger className="bg-gray-800 border-gray-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-600">
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="horizontal">Horizontal</SelectItem>
                      <SelectItem value="vertical">Vertical</SelectItem>
                      <SelectItem value="grid">Grid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {selectedElement.layoutMode !== "none" && (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-gray-300 text-xs mb-1 block">
                          Gap
                        </Label>
                        <Input
                          type="number"
                          value={selectedElement.layoutGap || 0}
                          onChange={(e) =>
                            updateSelectedElement({
                              layoutGap: Number.parseInt(e.target.value) || 0,
                            })
                          }
                          className="bg-gray-800 border-gray-600 text-white text-sm"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-300 text-xs mb-1 block">
                          Wrap
                        </Label>
                        <Select
                          value={selectedElement.layoutWrap || "nowrap"}
                          onValueChange={(value) =>
                            updateSelectedElement({ layoutWrap: value as any })
                          }
                        >
                          <SelectTrigger className="bg-gray-800 border-gray-600 text-white text-sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-gray-800 border-gray-600">
                            <SelectItem value="nowrap">No Wrap</SelectItem>
                            <SelectItem value="wrap">Wrap</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label className="text-gray-300 text-xs mb-2 block">
                        Justify Content
                      </Label>
                      <div className="grid grid-cols-3 gap-1">
                        {[
                          { value: "flex-start", icon: AlignLeft },
                          { value: "center", icon: AlignCenter },
                          { value: "flex-end", icon: AlignRight },
                          { value: "space-between", icon: AlignJustify },
                          { value: "space-around", icon: AlignJustify },
                          { value: "space-evenly", icon: AlignJustify },
                        ].map(({ value, icon: Icon }) => (
                          <button
                            key={value}
                            onClick={() =>
                              updateSelectedElement({
                                layoutJustifyContent: value as any,
                              })
                            }
                            className={`p-2 rounded border ${
                              selectedElement.layoutJustifyContent === value
                                ? "border-blue-500 bg-blue-500/20"
                                : "border-gray-600 hover:bg-gray-700"
                            }`}
                          >
                            <Icon className="h-3 w-3 text-gray-400" />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label className="text-gray-300 text-xs mb-2 block">
                        Align Items
                      </Label>
                      <div className="grid grid-cols-3 gap-1">
                        {[
                          { value: "flex-start", label: "Start" },
                          { value: "center", label: "Center" },
                          { value: "flex-end", label: "End" },
                          { value: "stretch", label: "Stretch" },
                          { value: "baseline", label: "Baseline" },
                        ].map(({ value, label }) => (
                          <button
                            key={value}
                            onClick={() =>
                              updateSelectedElement({
                                layoutAlignItems: value as any,
                              })
                            }
                            className={`p-2 rounded border text-xs ${
                              selectedElement.layoutAlignItems === value
                                ? "border-blue-500 bg-blue-500/20 text-blue-300"
                                : "border-gray-600 hover:bg-gray-700 text-gray-400"
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label className="text-gray-300 text-xs mb-2 block">
                        Padding
                      </Label>
                      <div className="grid grid-cols-4 gap-1">
                        {["top", "right", "bottom", "left"].map((side) => (
                          <Input
                            key={side}
                            type="number"
                            placeholder={side.charAt(0).toUpperCase()}
                            value={
                              selectedElement.layoutPadding?.[
                                side as keyof typeof selectedElement.layoutPadding
                              ] || 0
                            }
                            onChange={(e) =>
                              updateSelectedElement({
                                layoutPadding: {
                                  top:
                                    Number(
                                      selectedElement.layoutPadding?.top
                                    ) || 0,
                                  right:
                                    Number(
                                      selectedElement.layoutPadding?.right
                                    ) || 0,
                                  bottom:
                                    Number(
                                      selectedElement.layoutPadding?.bottom
                                    ) || 0,
                                  left:
                                    Number(
                                      selectedElement.layoutPadding?.left
                                    ) || 0,
                                  [side]: Number.parseInt(e.target.value) || 0,
                                },
                              })
                            }
                            className="bg-gray-800 border-gray-600 text-white text-xs"
                          />
                        ))}
                      </div>
                    </div>

                    {selectedElement.layoutMode === "grid" && (
                      <>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label className="text-gray-300 text-xs mb-1 block">
                              Columns
                            </Label>
                            <Input
                              type="number"
                              value={selectedElement.gridColumns || 2}
                              onChange={(e) =>
                                updateSelectedElement({
                                  gridColumns:
                                    Number.parseInt(e.target.value) || 2,
                                })
                              }
                              className="bg-gray-800 border-gray-600 text-white text-sm"
                            />
                          </div>
                          <div>
                            <Label className="text-gray-300 text-xs mb-1 block">
                              Rows
                            </Label>
                            <Input
                              type="number"
                              value={selectedElement.gridRows || 2}
                              onChange={(e) =>
                                updateSelectedElement({
                                  gridRows:
                                    Number.parseInt(e.target.value) || 2,
                                })
                              }
                              className="bg-gray-800 border-gray-600 text-white text-sm"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label className="text-gray-300 text-xs mb-1 block">
                              Column Gap
                            </Label>
                            <Input
                              type="number"
                              value={selectedElement.gridColumnGap || 0}
                              onChange={(e) =>
                                updateSelectedElement({
                                  gridColumnGap:
                                    Number.parseInt(e.target.value) || 0,
                                })
                              }
                              className="bg-gray-800 border-gray-600 text-white text-sm"
                            />
                          </div>
                          <div>
                            <Label className="text-gray-300 text-xs mb-1 block">
                              Row Gap
                            </Label>
                            <Input
                              type="number"
                              value={selectedElement.gridRowGap || 0}
                              onChange={(e) =>
                                updateSelectedElement({
                                  gridRowGap:
                                    Number.parseInt(e.target.value) || 0,
                                })
                              }
                              className="bg-gray-800 border-gray-600 text-white text-sm"
                            />
                          </div>
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* Only show Constraints for non-shadcn components */}
        {![
          "button",
          "input",
          "textarea",
          "select",
          "checkbox",
          "radio",
          "switch",
          "card",
          "badge",
          "alert",
          "progress",
          "avatar",
          "separator",
          "tabs",
          "accordion",
          "dialog",
          "tooltip",
        ].includes(selectedElement.type) && (
          <div className="border-b border-gray-700 pb-4">
            <button
              onClick={() => toggleSection("constraints")}
              className="flex items-center justify-between w-full mb-3 text-white font-medium hover:text-gray-300"
            >
              <span>Constraints</span>
              {expandedSections.constraints ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>

            {expandedSections.constraints && (
              <div className="space-y-3">
                <div>
                  <Label className="text-gray-300 text-xs mb-2 block">
                    Horizontal
                  </Label>
                  <div className="grid grid-cols-2 gap-1">
                    {[
                      { value: "left", label: "Left" },
                      { value: "right", label: "Right" },
                      { value: "center", label: "Center" },
                      { value: "left-right", label: "L+R" },
                      { value: "scale", label: "Scale" },
                    ].map(({ value, label }) => (
                      <button
                        key={value}
                        onClick={() =>
                          updateSelectedElement({
                            constraints: {
                              horizontal: value as
                                | "left"
                                | "right"
                                | "center"
                                | "left-right"
                                | "scale",
                              vertical: (selectedElement.constraints
                                ?.vertical || "top") as
                                | "top"
                                | "bottom"
                                | "center"
                                | "top-bottom"
                                | "scale",
                            },
                          })
                        }
                        className={`p-2 rounded border text-xs ${
                          selectedElement.constraints?.horizontal === value
                            ? "border-blue-500 bg-blue-500/20 text-blue-300"
                            : "border-gray-600 hover:bg-gray-700 text-gray-400"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-gray-300 text-xs mb-2 block">
                    Vertical
                  </Label>
                  <div className="grid grid-cols-2 gap-1">
                    {[
                      { value: "top", label: "Top" },
                      { value: "bottom", label: "Bottom" },
                      { value: "center", label: "Center" },
                      { value: "top-bottom", label: "T+B" },
                      { value: "scale", label: "Scale" },
                    ].map(({ value, label }) => (
                      <button
                        key={value}
                        onClick={() =>
                          updateSelectedElement({
                            constraints: {
                              horizontal: (selectedElement.constraints
                                ?.horizontal || "left") as
                                | "left"
                                | "right"
                                | "center"
                                | "left-right"
                                | "scale",
                              vertical: value as
                                | "top"
                                | "bottom"
                                | "center"
                                | "top-bottom"
                                | "scale",
                            },
                          })
                        }
                        className={`p-2 rounded border text-xs ${
                          selectedElement.constraints?.vertical === value
                            ? "border-blue-500 bg-blue-500/20 text-blue-300"
                            : "border-gray-600 hover:bg-gray-700 text-gray-400"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {![
          "button",
          "input",
          "textarea",
          "select",
          "checkbox",
          "radio",
          "switch",
          "card",
          "badge",
          "alert",
          "progress",
          "avatar",
          "separator",
          "tabs",
          "accordion",
          "dialog",
          "tooltip",
        ].includes(selectedElement.type) && (
          <>
            <div className="border-b border-gray-700 pb-4">
              <button
                onClick={() => toggleSection("responsive")}
                className="flex items-center justify-between w-full mb-3 text-white font-medium hover:text-gray-300"
              >
                <span>Responsive</span>
                {expandedSections.responsive ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>

              {expandedSections.responsive && (
                <div className="space-y-3">
                  <div>
                    <Label className="text-gray-300 text-xs mb-2 block">
                      Breakpoint
                    </Label>
                    <div className="grid grid-cols-3 gap-1">
                      {breakpoints.map(({ id, label, icon: Icon }) => (
                        <button
                          key={id}
                          onClick={() => setCurrentBreakpoint(id)}
                          className={`p-2 rounded border flex flex-col items-center gap-1 ${
                            currentBreakpoint === id
                              ? "border-blue-500 bg-blue-500/20 text-blue-300"
                              : "border-gray-600 hover:bg-gray-700 text-gray-400"
                          }`}
                        >
                          <Icon className="h-3 w-3" />
                          <span className="text-xs">{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="text-xs text-gray-400 bg-gray-800 p-2 rounded">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span>
                        Editing{" "}
                        {
                          breakpoints.find((b) => b.id === currentBreakpoint)
                            ?.label
                        }{" "}
                        styles
                      </span>
                    </div>
                    <div>Changes will only apply to this breakpoint</div>
                  </div>

                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-gray-300 text-xs mb-1 block">
                          Width
                        </Label>
                        <Input
                          type="number"
                          value={
                            selectedElement.responsive?.[currentBreakpoint]
                              ?.width || selectedElement.width
                          }
                          onChange={(e) =>
                            updateSelectedElement({
                              responsive: {
                                ...selectedElement.responsive,
                                [currentBreakpoint]: {
                                  ...selectedElement.responsive?.[
                                    currentBreakpoint
                                  ],
                                  width: Number.parseInt(e.target.value) || 0,
                                },
                              },
                            })
                          }
                          className="bg-gray-800 border-gray-600 text-white text-sm"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-300 text-xs mb-1 block">
                          Height
                        </Label>
                        <Input
                          type="number"
                          value={
                            selectedElement.responsive?.[currentBreakpoint]
                              ?.height || selectedElement.height
                          }
                          onChange={(e) =>
                            updateSelectedElement({
                              responsive: {
                                ...selectedElement.responsive,
                                [currentBreakpoint]: {
                                  ...selectedElement.responsive?.[
                                    currentBreakpoint
                                  ],
                                  height: Number.parseInt(e.target.value) || 0,
                                },
                              },
                            })
                          }
                          className="bg-gray-800 border-gray-600 text-white text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-gray-300 text-xs mb-1 block">
                        Font Size
                      </Label>
                      <Input
                        type="number"
                        value={
                          selectedElement.responsive?.[currentBreakpoint]
                            ?.fontSize ||
                          selectedElement.fontSize ||
                          16
                        }
                        onChange={(e) =>
                          updateSelectedElement({
                            responsive: {
                              ...selectedElement.responsive,
                              [currentBreakpoint]: {
                                ...selectedElement.responsive?.[
                                  currentBreakpoint
                                ],
                                fontSize: Number.parseInt(e.target.value) || 16,
                              },
                            },
                          })
                        }
                        className="bg-gray-800 border-gray-600 text-white text-sm"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label className="text-gray-300 text-xs">
                        Hide on{" "}
                        {
                          breakpoints.find((b) => b.id === currentBreakpoint)
                            ?.label
                        }
                      </Label>
                      <Switch
                        checked={
                          selectedElement.responsive?.[currentBreakpoint]
                            ?.visible === false
                        }
                        onCheckedChange={(checked) =>
                          updateSelectedElement({
                            responsive: {
                              ...selectedElement.responsive,
                              [currentBreakpoint]: {
                                ...selectedElement.responsive?.[
                                  currentBreakpoint
                                ],
                                visible: !checked,
                              },
                            },
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
