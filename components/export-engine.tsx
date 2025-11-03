"use client"

import { useCallback, useRef } from "react"
import type { DesignElement } from "../app/page"

export interface ExportOptions {
  format: "png" | "svg" | "pdf" | "html" | "css" | "react" | "json" | "design-tokens"
  quality?: number // For PNG/JPEG (0-1)
  scale?: number // Export scale multiplier
  includeBackground?: boolean
  responsive?: boolean
  framework?: "react" | "vue" | "vanilla"
  cssFramework?: "tailwind" | "css-modules" | "styled-components" | "vanilla"
  exportSelection?: boolean // Export only selected elements
  exportFrames?: string[] // Specific frame IDs to export
}

export interface ExportResult {
  success: boolean
  data?: string | Blob
  filename: string
  error?: string
}

export class ExportEngine {
  private canvas: HTMLCanvasElement | null = null

  constructor(canvas?: HTMLCanvasElement) {
    this.canvas = canvas
  }

  async exportToPNG(elements: DesignElement[], options: ExportOptions = {}): Promise<ExportResult> {
    try {
      if (!this.canvas) {
        throw new Error("Canvas not available for PNG export")
      }

      const { scale = 1, quality = 1, includeBackground = true } = options

      // Create a temporary canvas for export
      const exportCanvas = document.createElement("canvas")
      const ctx = exportCanvas.getContext("2d")
      if (!ctx) throw new Error("Could not get canvas context")

      // Calculate bounds of all elements
      const bounds = this.calculateElementsBounds(elements)
      exportCanvas.width = bounds.width * scale
      exportCanvas.height = bounds.height * scale

      // Scale context
      ctx.scale(scale, scale)
      ctx.translate(-bounds.x, -bounds.y)

      // Draw background if requested
      if (includeBackground) {
        ctx.fillStyle = "#ffffff"
        ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height)
      }

      // Render elements
      await this.renderElementsToCanvas(ctx, elements)

      // Convert to blob
      return new Promise((resolve) => {
        exportCanvas.toBlob(
          (blob) => {
            if (blob) {
              resolve({
                success: true,
                data: blob,
                filename: `design-export-${Date.now()}.png`,
              })
            } else {
              resolve({
                success: false,
                filename: "",
                error: "Failed to create PNG blob",
              })
            }
          },
          "image/png",
          quality,
        )
      })
    } catch (error) {
      return {
        success: false,
        filename: "",
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  async exportToSVG(elements: DesignElement[], options: ExportOptions = {}): Promise<ExportResult> {
    try {
      const { includeBackground = true } = options
      const bounds = this.calculateElementsBounds(elements)

      let svg = `<svg width="${bounds.width}" height="${bounds.height}" viewBox="${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}" xmlns="http://www.w3.org/2000/svg">\n`

      if (includeBackground) {
        svg += `  <rect x="${bounds.x}" y="${bounds.y}" width="${bounds.width}" height="${bounds.height}" fill="#ffffff"/>\n`
      }

      // Add definitions for gradients and filters
      svg += "  <defs>\n"
      elements.forEach((element, index) => {
        if (element.gradient) {
          svg += this.generateSVGGradient(element.gradient, `gradient-${index}`)
        }
      })
      svg += "  </defs>\n"

      // Render elements as SVG
      elements.forEach((element, index) => {
        svg += this.elementToSVG(element, index)
      })

      svg += "</svg>"

      return {
        success: true,
        data: svg,
        filename: `design-export-${Date.now()}.svg`,
      }
    } catch (error) {
      return {
        success: false,
        filename: "",
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  async exportToHTML(elements: DesignElement[], options: ExportOptions = {}): Promise<ExportResult> {
    try {
      const { responsive = true, cssFramework = "vanilla" } = options

      const css = this.generateCSS(elements, cssFramework, responsive)
      const html = this.generateHTML(elements, cssFramework)

      const fullHTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Exported Design</title>
    ${cssFramework === "tailwind" ? '<script src="https://cdn.tailwindcss.com"></script>' : `<style>\n${css}\n    </style>`}
</head>
<body>
${html}
</body>
</html>`

      return {
        success: true,
        data: fullHTML,
        filename: `design-export-${Date.now()}.html`,
      }
    } catch (error) {
      return {
        success: false,
        filename: "",
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  async exportToReact(elements: DesignElement[], options: ExportOptions = {}): Promise<ExportResult> {
    try {
      const { cssFramework = "tailwind" } = options

      const componentName = "ExportedDesign"
      const jsx = this.generateJSX(elements, cssFramework)
      const styles = cssFramework === "styled-components" ? this.generateStyledComponents(elements) : ""

      let reactCode = `import React from 'react';\n`

      if (cssFramework === "styled-components") {
        reactCode += `import styled from 'styled-components';\n\n`
        reactCode += styles + "\n"
      }

      reactCode += `const ${componentName} = () => {\n`
      reactCode += `  return (\n`
      reactCode += jsx
        .split("\n")
        .map((line) => `    ${line}`)
        .join("\n")
      reactCode += `\n  );\n`
      reactCode += `};\n\n`
      reactCode += `export default ${componentName};`

      return {
        success: true,
        data: reactCode,
        filename: `${componentName}.tsx`,
      }
    } catch (error) {
      return {
        success: false,
        filename: "",
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  async exportDesignTokens(elements: DesignElement[], options: ExportOptions = {}): Promise<ExportResult> {
    try {
      const tokens = this.extractDesignTokens(elements)

      if (options.format === "json") {
        return {
          success: true,
          data: JSON.stringify(tokens, null, 2),
          filename: `design-tokens-${Date.now()}.json`,
        }
      } else {
        // CSS custom properties
        let css = ":root {\n"
        Object.entries(tokens.colors).forEach(([name, value]) => {
          css += `  --color-${name}: ${value};\n`
        })
        Object.entries(tokens.spacing).forEach(([name, value]) => {
          css += `  --spacing-${name}: ${value}px;\n`
        })
        Object.entries(tokens.typography).forEach(([name, value]) => {
          css += `  --font-${name}: ${value};\n`
        })
        css += "}"

        return {
          success: true,
          data: css,
          filename: `design-tokens-${Date.now()}.css`,
        }
      }
    } catch (error) {
      return {
        success: false,
        filename: "",
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  private calculateElementsBounds(elements: DesignElement[]) {
    if (elements.length === 0) {
      return { x: 0, y: 0, width: 800, height: 600 }
    }

    let minX = Number.POSITIVE_INFINITY,
      minY = Number.POSITIVE_INFINITY,
      maxX = Number.NEGATIVE_INFINITY,
      maxY = Number.NEGATIVE_INFINITY

    elements.forEach((element) => {
      minX = Math.min(minX, element.x)
      minY = Math.min(minY, element.y)
      maxX = Math.max(maxX, element.x + element.width)
      maxY = Math.max(maxY, element.y + element.height)
    })

    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
    }
  }

  private async renderElementsToCanvas(ctx: CanvasRenderingContext2D, elements: DesignElement[]) {
    for (const element of elements) {
      if (!element.visible) continue

      ctx.save()
      ctx.globalAlpha = element.opacity || 1

      switch (element.type) {
        case "rectangle":
        case "frame":
          ctx.fillStyle = element.fill || "#ffffff"
          ctx.strokeStyle = element.stroke || "#000000"
          ctx.lineWidth = element.strokeWidth || 1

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

        case "text":
          ctx.fillStyle = element.fill || "#000000"
          const fontSize = element.fontSize || 16
          const fontWeight = element.fontWeight || "400"
          const fontFamily = element.fontFamily || "Arial"

          ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`
          ctx.textAlign = (element.textAlign || "left") as CanvasTextAlign

          const lines = (element.text || "").split("\n")
          lines.forEach((line, index) => {
            ctx.fillText(line, element.x, element.y + fontSize + index * fontSize * 1.2)
          })
          break

        case "line":
          ctx.strokeStyle = element.stroke || "#000000"
          ctx.lineWidth = element.strokeWidth || 1
          ctx.beginPath()
          ctx.moveTo(element.x, element.y)
          ctx.lineTo(element.x + element.width, element.y + element.height)
          ctx.stroke()
          break
      }

      ctx.restore()
    }
  }

  private elementToSVG(element: DesignElement, index: number): string {
    if (!element.visible) return ""

    const opacity = element.opacity !== undefined ? ` opacity="${element.opacity}"` : ""

    switch (element.type) {
      case "rectangle":
      case "frame":
        const fill = element.gradient ? `url(#gradient-${index})` : element.fill || "#ffffff"
        const rx = element.borderRadius ? ` rx="${element.borderRadius}"` : ""
        return `  <rect x="${element.x}" y="${element.y}" width="${element.width}" height="${element.height}"${rx} fill="${fill}" stroke="${element.stroke || "#000000"}" strokeWidth="${element.strokeWidth || 1}"${opacity}/>\n`

      case "circle":
        const cx = element.x + element.width / 2
        const cy = element.y + element.height / 2
        const r = Math.min(element.width, element.height) / 2
        const circleFill = element.gradient ? `url(#gradient-${index})` : element.fill || "#ffffff"
        return `  <circle cx="${cx}" cy="${cy}" r="${r}" fill="${circleFill}" stroke="${element.stroke || "#000000"}" strokeWidth="${element.strokeWidth || 1}"${opacity}/>\n`

      case "text":
        const fontSize = element.fontSize || 16
        const fontFamily = element.fontFamily || "Arial"
        const fontWeight = element.fontWeight || "400"
        const textAnchor = element.textAlign === "center" ? "middle" : element.textAlign === "right" ? "end" : "start"
        return `  <text x="${element.x}" y="${element.y + fontSize}" fontFamily="${fontFamily}" fontSize="${fontSize}" fontWeight="${fontWeight}" textAnchor="${textAnchor}" fill="${element.fill || "#000000"}"${opacity}>${element.text || ""}</text>\n`

      case "line":
        return `  <line x1="${element.x}" y1="${element.y}" x2="${element.x + element.width}" y2="${element.y + element.height}" stroke="${element.stroke || "#000000"}" strokeWidth="${element.strokeWidth || 1}"${opacity}/>\n`

      default:
        return ""
    }
  }

  private generateSVGGradient(gradient: NonNullable<DesignElement["gradient"]>, id: string): string {
    if (gradient.type === "linear") {
      const angle = gradient.angle || 0
      const x1 = Math.cos(((angle - 90) * Math.PI) / 180) * 50 + 50
      const y1 = Math.sin(((angle - 90) * Math.PI) / 180) * 50 + 50
      const x2 = Math.cos(((angle + 90) * Math.PI) / 180) * 50 + 50
      const y2 = Math.sin(((angle + 90) * Math.PI) / 180) * 50 + 50

      let gradientSVG = `    <linearGradient id="${id}" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%">\n`
      gradient.stops.forEach((stop) => {
        gradientSVG += `      <stop offset="${stop.position}%" stopColor="${stop.color}"/>\n`
      })
      gradientSVG += `    </linearGradient>\n`
      return gradientSVG
    } else {
      let gradientSVG = `    <radialGradient id="${id}" cx="50%" cy="50%" r="50%">\n`
      gradient.stops.forEach((stop) => {
        gradientSVG += `      <stop offset="${stop.position}%" stopColor="${stop.color}"/>\n`
      })
      gradientSVG += `    </radialGradient>\n`
      return gradientSVG
    }
  }

  private generateCSS(elements: DesignElement[], framework: string, responsive: boolean): string {
    let css = ""

    if (framework === "vanilla") {
      css += `body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }\n`
      css += `.design-container { position: relative; width: 100%; height: 100vh; }\n`

      elements.forEach((element, index) => {
        css += this.elementToCSS(element, index, responsive)
      })
    }

    return css
  }

  private elementToCSS(element: DesignElement, index: number, responsive: boolean): string {
    const className = `.element-${element.id.replace(/[^a-zA-Z0-9]/g, "-")}`

    let css = `${className} {\n`
    css += `  position: absolute;\n`
    css += `  left: ${element.x}px;\n`
    css += `  top: ${element.y}px;\n`
    css += `  width: ${element.width}px;\n`
    css += `  height: ${element.height}px;\n`

    if (element.opacity !== undefined && element.opacity !== 1) {
      css += `  opacity: ${element.opacity};\n`
    }

    if (element.rotation) {
      css += `  transform: rotate(${element.rotation}deg);\n`
    }

    switch (element.type) {
      case "rectangle":
      case "frame":
        css += `  background-color: ${element.fill || "#ffffff"};\n`
        if (element.stroke && element.strokeWidth) {
          css += `  border: ${element.strokeWidth}px solid ${element.stroke};\n`
        }
        if (element.borderRadius) {
          css += `  border-radius: ${element.borderRadius}px;\n`
        }
        break

      case "text":
        css += `  color: ${element.fill || "#000000"};\n`
        css += `  font-size: ${element.fontSize || 16}px;\n`
        css += `  font-family: ${element.fontFamily || "Arial"};\n`
        css += `  font-weight: ${element.fontWeight || "400"};\n`
        css += `  text-align: ${element.textAlign || "left"};\n`
        if (element.lineHeight) {
          css += `  line-height: ${element.lineHeight};\n`
        }
        if (element.letterSpacing) {
          css += `  letter-spacing: ${element.letterSpacing}px;\n`
        }
        break

      case "circle":
        css += `  background-color: ${element.fill || "#ffffff"};\n`
        css += `  border-radius: 50%;\n`
        if (element.stroke && element.strokeWidth) {
          css += `  border: ${element.strokeWidth}px solid ${element.stroke};\n`
        }
        break
    }

    css += `}\n\n`

    if (responsive) {
      css += `@media (max-width: 768px) {\n`
      css += `  ${className} {\n`
      css += `    left: ${Math.round(element.x * 0.8)}px;\n`
      css += `    top: ${Math.round(element.y * 0.8)}px;\n`
      css += `    width: ${Math.round(element.width * 0.8)}px;\n`
      css += `    height: ${Math.round(element.height * 0.8)}px;\n`
      if (element.type === "text") {
        css += `    font-size: ${Math.round((element.fontSize || 16) * 0.9)}px;\n`
      }
      css += `  }\n`
      css += `}\n\n`
    }

    return css
  }

  private generateHTML(elements: DesignElement[], framework: string): string {
    let html = '    <div class="design-container">\n'

    elements.forEach((element) => {
      if (!element.visible) return

      const className = `element-${element.id.replace(/[^a-zA-Z0-9]/g, "-")}`

      switch (element.type) {
        case "text":
          html += `        <div class="${className}">${element.text || ""}</div>\n`
          break
        case "image":
          html += `        <img class="${className}" src="${element.src || ""}" alt="${element.alt || ""}" />\n`
          break
        default:
          html += `        <div class="${className}"></div>\n`
          break
      }
    })

    html += "    </div>\n"
    return html
  }

  private generateJSX(elements: DesignElement[], framework: string): string {
    let jsx = '    <div className="design-container">\n'

    elements.forEach((element) => {
      if (!element.visible) return

      const className =
        framework === "tailwind"
          ? this.elementToTailwind(element)
          : `element-${element.id.replace(/[^a-zA-Z0-9]/g, "-")}`

      switch (element.type) {
        case "text":
          jsx += `      <div className="${className}">${element.text || ""}</div>\n`
          break
        case "image":
          jsx += `      <img className="${className}" src="${element.src || ""}" alt="${element.alt || ""}" />\n`
          break
        default:
          jsx += `      <div className="${className}"></div>\n`
          break
      }
    })

    jsx += "    </div>"
    return jsx
  }

  private elementToTailwind(element: DesignElement): string {
    const classes = ["absolute"]

    // Position and size
    classes.push(`left-[${element.x}px]`)
    classes.push(`top-[${element.y}px]`)
    classes.push(`w-[${element.width}px]`)
    classes.push(`h-[${element.height}px]`)

    // Opacity
    if (element.opacity !== undefined && element.opacity !== 1) {
      const opacityValue = Math.round(element.opacity * 100)
      classes.push(`opacity-${opacityValue}`)
    }

    switch (element.type) {
      case "rectangle":
      case "frame":
        if (element.fill) {
          classes.push(`bg-[${element.fill}]`)
        }
        if (element.borderRadius) {
          classes.push(`rounded-[${element.borderRadius}px]`)
        }
        if (element.stroke && element.strokeWidth) {
          classes.push(`border-[${element.strokeWidth}px]`)
          classes.push(`border-[${element.stroke}]`)
        }
        break

      case "text":
        if (element.fill) {
          classes.push(`text-[${element.fill}]`)
        }
        if (element.fontSize) {
          classes.push(`text-[${element.fontSize}px]`)
        }
        if (element.fontWeight) {
          classes.push(`font-[${element.fontWeight}]`)
        }
        if (element.textAlign) {
          classes.push(`text-${element.textAlign}`)
        }
        break

      case "circle":
        if (element.fill) {
          classes.push(`bg-[${element.fill}]`)
        }
        classes.push("rounded-full")
        break
    }

    return classes.join(" ")
  }

  private generateStyledComponents(elements: DesignElement[]): string {
    let styledComponents = ""

    elements.forEach((element) => {
      const componentName = `Element${element.id.replace(/[^a-zA-Z0-9]/g, "")}`
      styledComponents += `const ${componentName} = styled.div\`\n`
      styledComponents += `  position: absolute;\n`
      styledComponents += `  left: ${element.x}px;\n`
      styledComponents += `  top: ${element.y}px;\n`
      styledComponents += `  width: ${element.width}px;\n`
      styledComponents += `  height: ${element.height}px;\n`

      if (element.type === "text") {
        styledComponents += `  color: ${element.fill || "#000000"};\n`
        styledComponents += `  font-size: ${element.fontSize || 16}px;\n`
      } else {
        styledComponents += `  background-color: ${element.fill || "#ffffff"};\n`
      }

      styledComponents += `\`;\n\n`
    })

    return styledComponents
  }

  private extractDesignTokens(elements: DesignElement[]) {
    const colors = new Set<string>()
    const spacing = new Set<number>()
    const typography = new Set<string>()

    elements.forEach((element) => {
      if (element.fill) colors.add(element.fill)
      if (element.stroke) colors.add(element.stroke)

      spacing.add(element.x)
      spacing.add(element.y)
      spacing.add(element.width)
      spacing.add(element.height)

      if (element.fontSize) spacing.add(element.fontSize)
      if (element.borderRadius) spacing.add(element.borderRadius)
      if (element.strokeWidth) spacing.add(element.strokeWidth)

      if (element.fontFamily) typography.add(element.fontFamily)
    })

    return {
      colors: Object.fromEntries(Array.from(colors).map((color, i) => [`color-${i + 1}`, color])),
      spacing: Object.fromEntries(Array.from(spacing).map((value, i) => [`spacing-${i + 1}`, value])),
      typography: Object.fromEntries(Array.from(typography).map((font, i) => [`font-${i + 1}`, font])),
    }
  }
}

export function useExport(canvas?: HTMLCanvasElement) {
  const engineRef = useRef<ExportEngine>(new ExportEngine(canvas))

  const exportDesign = useCallback(async (elements: DesignElement[], options: ExportOptions): Promise<ExportResult> => {
    const engine = engineRef.current

    switch (options.format) {
      case "png":
        return engine.exportToPNG(elements, options)
      case "svg":
        return engine.exportToSVG(elements, options)
      case "html":
        return engine.exportToHTML(elements, options)
      case "react":
        return engine.exportToReact(elements, options)
      case "design-tokens":
        return engine.exportDesignTokens(elements, options)
      default:
        return {
          success: false,
          filename: "",
          error: `Unsupported export format: ${options.format}`,
        }
    }
  }, [])

  const downloadFile = useCallback((result: ExportResult) => {
    if (!result.success || !result.data) return

    const blob =
      result.data instanceof Blob
        ? result.data
        : new Blob([result.data], {
            type: result.filename.endsWith(".html")
              ? "text/html"
              : result.filename.endsWith(".svg")
                ? "image/svg+xml"
                : result.filename.endsWith(".css")
                  ? "text/css"
                  : result.filename.endsWith(".json")
                    ? "application/json"
                    : "text/plain",
          })

    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = result.filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [])

  return {
    exportDesign,
    downloadFile,
    engine: engineRef.current,
  }
}
