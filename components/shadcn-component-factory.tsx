"use client"

import type { DesignElement } from "@/types"

export class ShadcnComponentFactory {
  static createButton(
    text: string = "Button",
    variant: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link" = "default",
    size: "default" | "sm" | "lg" | "icon" = "default"
  ): DesignElement {
    const sizeMap = {
      sm: { width: 80, height: 32, fontSize: 12 },
      default: { width: 100, height: 40, fontSize: 14 },
      lg: { width: 120, height: 48, fontSize: 16 },
      icon: { width: 40, height: 40, fontSize: 14 }
    }

    const variantMap = {
      default: { fill: "#3b82f6", stroke: "#2563eb", textColor: "#ffffff" },
      destructive: { fill: "#ef4444", stroke: "#dc2626", textColor: "#ffffff" },
      outline: { fill: "transparent", stroke: "#d1d5db", textColor: "#374151" },
      secondary: { fill: "#f3f4f6", stroke: "#d1d5db", textColor: "#374151" },
      ghost: { fill: "transparent", stroke: "transparent", textColor: "#374151" },
      link: { fill: "transparent", stroke: "transparent", textColor: "#3b82f6" }
    }

    const { width, height, fontSize } = sizeMap[size]
    const { fill, stroke, textColor } = variantMap[variant]

    return {
      id: `button-${Date.now()}`,
      type: "button",
      x: 100,
      y: 100,
      width,
      height,
      text,
      fontSize,
      fontFamily: "Inter, system-ui, sans-serif",
      fontWeight: "500",
      fill,
      stroke,
      strokeWidth: stroke === "transparent" ? 0 : 1,
      borderRadius: 6,
      opacity: 1,
      visible: true,
      // shadcn specific properties
      shadcnType: "button",
      shadcnVariant: variant,
      shadcnSize: size,
    }
  }

  static createInput(
    placeholder: string = "Enter text...",
    type: "text" | "email" | "password" | "number" | "tel" | "url" | "search" = "text",
    size: "default" | "sm" | "lg" = "default"
  ): DesignElement {
    const sizeMap = {
      sm: { width: 200, height: 32, fontSize: 12 },
      default: { width: 250, height: 40, fontSize: 14 },
      lg: { width: 300, height: 48, fontSize: 16 }
    }

    const { width, height, fontSize } = sizeMap[size]

    return {
      id: `input-${Date.now()}`,
      type: "input",
      x: 100,
      y: 100,
      width,
      height,
      fill: "#ffffff",
      stroke: "#d1d5db",
      strokeWidth: 1,
      borderRadius: 6,
      placeholder,
      opacity: 1,
      visible: true,
      shadcnType: "input",
      shadcnSize: size,
      inputType: type,
    }
  }

  static createTextarea(
    placeholder: string = "Enter text here...",
    rows: number = 4,
    size: "default" | "sm" = "default"
  ): DesignElement {
    const sizeMap = {
      sm: { width: 250, height: rows * 16 + 16, fontSize: 12 },
      default: { width: 300, height: rows * 20 + 20, fontSize: 14 }
    }

    const { width, height, fontSize } = sizeMap[size]

    return {
      id: `textarea-${Date.now()}`,
      type: "textarea",
      x: 100,
      y: 100,
      width,
      height,
      fill: "#ffffff",
      stroke: "#d1d5db",
      strokeWidth: 1,
      borderRadius: 6,
      opacity: 1,
      visible: true,
      placeholder,
      rows,
      shadcnType: "textarea",
      shadcnSize: size,
    }
  }

  static createSelect(
    placeholder: string = "Select option...",
    options: string[] = ["Option 1", "Option 2", "Option 3"],
    size: "default" | "sm" | "lg" = "default"
  ): DesignElement {
    const sizeMap = {
      sm: { width: 200, height: 32, fontSize: 12 },
      default: { width: 250, height: 40, fontSize: 14 },
      lg: { width: 300, height: 48, fontSize: 16 }
    }

    const { width, height, fontSize } = sizeMap[size]

    return {
      id: `select-${Date.now()}`,
      type: "select",
      x: 100,
      y: 100,
      width,
      height,
      fill: "#ffffff",
      stroke: "#d1d5db",
      strokeWidth: 1,
      borderRadius: 6,
      opacity: 1,
      visible: true,
      placeholder,
      shadcnType: "select",
      shadcnSize: size,
      selectOptions: options,
    }
  }

  static createCheckbox(
    label: string = "Checkbox",
    checked: boolean = false,
    size: "default" | "sm" = "default"
  ): DesignElement {
    const sizeMap = {
      sm: { width: 160, height: 20, fontSize: 12, checkboxSize: 12 },
      default: { width: 200, height: 24, fontSize: 14, checkboxSize: 16 }
    }

    const { width, height, fontSize, checkboxSize } = sizeMap[size]

    return {
      id: `checkbox-${Date.now()}`,
      type: "checkbox",
      x: 100,
      y: 100,
      width,
      height,
      fill: "#ffffff",
      stroke: "#d1d5db",
      strokeWidth: 1,
      borderRadius: 4,
      opacity: 1,
      visible: true,
      text: label,
      fontSize,
      fontFamily: "Inter, system-ui, sans-serif",
      shadcnType: "checkbox",
      shadcnSize: size,
      checked,
      checkboxSize,
    }
  }

  static createRadio(
    label: string = "Radio",
    value: string = "option1",
    checked: boolean = false,
    size: "default" | "sm" = "default"
  ): DesignElement {
    const sizeMap = {
      sm: { width: 160, height: 20, fontSize: 12, radioSize: 12 },
      default: { width: 200, height: 24, fontSize: 14, radioSize: 16 }
    }

    const { width, height, fontSize, radioSize } = sizeMap[size]

    return {
      id: `radio-${Date.now()}`,
      type: "radio",
      x: 100,
      y: 100,
      width,
      height,
      fill: "#ffffff",
      stroke: "#d1d5db",
      strokeWidth: 1,
      borderRadius: radioSize / 2,
      opacity: 1,
      visible: true,
      text: label,
      fontSize,
      fontFamily: "Inter, system-ui, sans-serif",
      value,
      checked,
      shadcnType: "radio",
      shadcnSize: size,
      radioSize,
    }
  }

  static createSwitch(
    label: string = "Switch",
    checked: boolean = false,
    size: "default" | "sm" | "lg" = "default"
  ): DesignElement {
    const sizeMap = {
      sm: { width: 140, height: 20, fontSize: 12, switchWidth: 32, switchHeight: 16 },
      default: { width: 160, height: 24, fontSize: 14, switchWidth: 44, switchHeight: 24 },
      lg: { width: 180, height: 28, fontSize: 16, switchWidth: 56, switchHeight: 32 }
    }

    const { width, height, fontSize, switchWidth, switchHeight } = sizeMap[size]

    return {
      id: `switch-${Date.now()}`,
      type: "switch",
      x: 100,
      y: 100,
      width,
      height,
      fill: checked ? "#3b82f6" : "#d1d5db",
      stroke: checked ? "#2563eb" : "#9ca3af",
      strokeWidth: 0,
      borderRadius: switchHeight / 2,
      opacity: 1,
      visible: true,
      text: label,
      fontSize,
      fontFamily: "Inter, system-ui, sans-serif",
      shadcnType: "switch",
      shadcnSize: size,
      checked,
      switchWidth,
      switchHeight,
    }
  }

  static createCard(
    title: string = "Card Title",
    content: string = "Card content goes here.",
    variant: "default" | "outline" = "default"
  ): DesignElement {
    const variantMap = {
      default: { fill: "#ffffff", stroke: "#e5e7eb", strokeWidth: 1 },
      outline: { fill: "transparent", stroke: "#d1d5db", strokeWidth: 1 }
    }

    const { fill, stroke, strokeWidth } = variantMap[variant]

    return {
      id: `card-${Date.now()}`,
      type: "card",
      x: 100,
      y: 100,
      width: 300,
      height: 200,
      fill,
      stroke,
      strokeWidth,
      borderRadius: 8,
      opacity: 1,
      visible: true,
      text: title,
      fontSize: 18,
      fontFamily: "Inter, system-ui, sans-serif",
      fontWeight: "600",
      textAlign: "left",
      shadcnType: "card",
      shadcnVariant: variant,
      cardContent: content,
    }
  }

  static createBadge(
    text: string = "Badge",
    variant: "default" | "secondary" | "destructive" | "outline" = "default"
  ): DesignElement {
    const variantMap = {
      default: { fill: "#3b82f6", stroke: "#2563eb", textColor: "#ffffff" },
      secondary: { fill: "#f3f4f6", stroke: "#d1d5db", textColor: "#374151" },
      destructive: { fill: "#ef4444", stroke: "#dc2626", textColor: "#ffffff" },
      outline: { fill: "transparent", stroke: "#d1d5db", textColor: "#374151" }
    }

    const { fill, stroke, textColor } = variantMap[variant]

    return {
      id: `badge-${Date.now()}`,
      type: "badge",
      x: 100,
      y: 100,
      width: 80,
      height: 24,
      fill,
      stroke,
      strokeWidth: 0,
      borderRadius: 12,
      opacity: 1,
      visible: true,
      text,
      fontSize: 12,
      fontFamily: "Inter, system-ui, sans-serif",
      fontWeight: "500",
      shadcnType: "badge",
      shadcnVariant: variant,
    }
  }

  static createAlert(
    title: string = "Alert Title",
    description: string = "Alert description goes here.",
    variant: "default" | "destructive" = "default"
  ): DesignElement {
    const variantMap = {
      default: { fill: "#f0f9ff", stroke: "#0ea5e9", textColor: "#0c4a6e" },
      destructive: { fill: "#fef2f2", stroke: "#ef4444", textColor: "#991b1b" }
    }

    const { fill, stroke, textColor } = variantMap[variant]

    return {
      id: `alert-${Date.now()}`,
      type: "alert",
      x: 100,
      y: 100,
      width: 350,
      height: 80,
      fill,
      stroke,
      strokeWidth: 1,
      borderRadius: 6,
      opacity: 1,
      visible: true,
      text: title,
      fontSize: 16,
      fontFamily: "Inter, system-ui, sans-serif",
      fontWeight: "600",
      textAlign: "left",
      shadcnType: "alert",
      shadcnVariant: variant,
      alertDescription: description,
    }
  }

  static createProgress(
    value: number = 50,
    size: "default" | "sm" | "lg" = "default"
  ): DesignElement {
    const sizeMap = {
      sm: { width: 200, height: 8, fontSize: 12 },
      default: { width: 250, height: 12, fontSize: 14 },
      lg: { width: 300, height: 16, fontSize: 16 }
    }

    const { width, height, fontSize } = sizeMap[size]

    return {
      id: `progress-${Date.now()}`,
      type: "progress",
      x: 100,
      y: 100,
      width,
      height,
      fill: "#e5e7eb",
      stroke: "#d1d5db",
      strokeWidth: 0,
      borderRadius: height / 2,
      opacity: 1,
      visible: true,
      shadcnType: "progress",
      shadcnSize: size,
      progressValue: value,
      progressBarWidth: (width * value) / 100,
    }
  }

  static createAvatar(
    size: "default" | "sm" | "lg" = "default"
  ): DesignElement {
    const sizeMap = {
      sm: { width: 32, height: 32, fontSize: 12 },
      default: { width: 40, height: 40, fontSize: 14 },
      lg: { width: 56, height: 56, fontSize: 18 }
    }

    const { width, height, fontSize } = sizeMap[size]

    return {
      id: `avatar-${Date.now()}`,
      type: "avatar",
      x: 100,
      y: 100,
      width,
      height,
      fill: "#3b82f6",
      stroke: "#2563eb",
      strokeWidth: 0,
      borderRadius: width / 2,
      opacity: 1,
      visible: true,
      text: "JD",
      fontSize,
      fontFamily: "Inter, system-ui, sans-serif",
      fontWeight: "600",
      shadcnType: "avatar",
      shadcnSize: size,
    }
  }

  static createSeparator(
    orientation: "horizontal" | "vertical" = "horizontal",
    size: "default" | "sm" | "lg" = "default"
  ): DesignElement {
    const sizeMap = {
      sm: { width: orientation === "horizontal" ? 100 : 1, height: orientation === "horizontal" ? 1 : 100 },
      default: { width: orientation === "horizontal" ? 200 : 1, height: orientation === "horizontal" ? 1 : 200 },
      lg: { width: orientation === "horizontal" ? 300 : 1, height: orientation === "horizontal" ? 1 : 300 }
    }

    const { width, height } = sizeMap[size]

    return {
      id: `separator-${Date.now()}`,
      type: "separator",
      x: 100,
      y: 100,
      width,
      height,
      fill: "#e5e7eb",
      stroke: "#d1d5db",
      strokeWidth: 0,
      borderRadius: 0,
      opacity: 1,
      visible: true,
      shadcnType: "separator",
      shadcnSize: size,
      separatorOrientation: orientation,
    }
  }

  static createTabs(
    tabs: string[] = ["Tab 1", "Tab 2", "Tab 3"],
    size: "default" | "sm" | "lg" = "default"
  ): DesignElement {
    const sizeMap = {
      sm: { width: 300, height: 40, fontSize: 12, tabHeight: 32 },
      default: { width: 400, height: 48, fontSize: 14, tabHeight: 40 },
      lg: { width: 500, height: 56, fontSize: 16, tabHeight: 48 }
    }

    const { width, height, fontSize, tabHeight } = sizeMap[size]

    return {
      id: `tabs-${Date.now()}`,
      type: "tabs",
      x: 100,
      y: 100,
      width,
      height,
      fill: "#ffffff",
      stroke: "#e5e7eb",
      strokeWidth: 1,
      borderRadius: 6,
      opacity: 1,
      visible: true,
      shadcnType: "tabs",
      shadcnSize: size,
      tabsList: tabs,
      activeTab: 0,
      tabHeight,
    }
  }

  static createAccordion(
    items: Array<{ title: string; content: string }> = [
      { title: "Section 1", content: "Content for section 1" },
      { title: "Section 2", content: "Content for section 2" }
    ]
  ): DesignElement {
    return {
      id: `accordion-${Date.now()}`,
      type: "accordion",
      x: 100,
      y: 100,
      width: 400,
      height: items.length * 60 + 40,
      fill: "#ffffff",
      stroke: "#e5e7eb",
      strokeWidth: 1,
      borderRadius: 6,
      opacity: 1,
      visible: true,
      shadcnType: "accordion",
      accordionItems: items,
    }
  }

  static createDialog(
    title: string = "Dialog Title",
    description: string = "Dialog description goes here.",
    size: "default" | "sm" | "lg" = "default"
  ): DesignElement {
    const sizeMap = {
      sm: { width: 400, height: 200, fontSize: 14 },
      default: { width: 500, height: 250, fontSize: 16 },
      lg: { width: 600, height: 300, fontSize: 18 }
    }

    const { width, height, fontSize } = sizeMap[size]

    return {
      id: `dialog-${Date.now()}`,
      type: "dialog",
      x: 100,
      y: 100,
      width,
      height,
      fill: "#ffffff",
      stroke: "#e5e7eb",
      strokeWidth: 1,
      borderRadius: 8,
      opacity: 1,
      visible: true,
      text: title,
      fontSize,
      fontFamily: "Inter, system-ui, sans-serif",
      fontWeight: "600",
      textAlign: "left",
      shadcnType: "dialog",
      shadcnSize: size,
      dialogDescription: description,
    }
  }

  static createTooltip(
    text: string = "Tooltip text",
    content: string = "Tooltip content",
    position: "top" | "bottom" | "left" | "right" = "top"
  ): DesignElement {
    return {
      id: `tooltip-${Date.now()}`,
      type: "tooltip",
      x: 100,
      y: 100,
      width: 120,
      height: 32,
      fill: "#374151",
      stroke: "#1f2937",
      strokeWidth: 0,
      borderRadius: 6,
      opacity: 1,
      visible: true,
      text,
      fontSize: 14,
      fontFamily: "Inter, system-ui, sans-serif",
      fontWeight: "400",
      shadcnType: "tooltip",
      tooltipContent: content,
      tooltipPosition: position,
    }
  }
}
