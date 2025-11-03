"use client"

import { useCallback, useRef } from "react"
import type { DesignElement, Animation, Keyframe } from "../app/page"

export interface SmartAnimateOptions {
  duration: number
  easing: Animation["easing"]
  threshold: number // Minimum change threshold to trigger animation
}

export interface PropertyDiff {
  property: string
  from: any
  to: any
  type: "numeric" | "color" | "string" | "transform"
}

export interface ElementMatch {
  fromElement: DesignElement
  toElement: DesignElement
  confidence: number
  diffs: PropertyDiff[]
}

export class SmartAnimateEngine {
  private animationCache = new Map<string, Animation>()
  private activeAnimations = new Map<string, Animation>()

  detectElementMatches(fromElements: DesignElement[], toElements: DesignElement[]): ElementMatch[] {
    const matches: ElementMatch[] = []
    const usedToElements = new Set<string>()

    for (const fromElement of fromElements) {
      let bestMatch: ElementMatch | null = null
      let bestConfidence = 0

      for (const toElement of toElements) {
        if (usedToElements.has(toElement.id)) continue

        const confidence = this.calculateMatchConfidence(fromElement, toElement)
        if (confidence > bestConfidence && confidence > 0.3) {
          // Minimum confidence threshold
          const diffs = this.detectPropertyDiffs(fromElement, toElement)
          bestMatch = {
            fromElement,
            toElement,
            confidence,
            diffs,
          }
          bestConfidence = confidence
        }
      }

      if (bestMatch) {
        matches.push(bestMatch)
        usedToElements.add(bestMatch.toElement.id)
      }
    }

    return matches
  }

  private calculateMatchConfidence(from: DesignElement, to: DesignElement): number {
    let confidence = 0

    // Exact ID match (highest confidence)
    if (from.id === to.id) {
      confidence += 0.8
    }

    // Same type (required)
    if (from.type !== to.type) {
      return 0
    }
    confidence += 0.1

    // Similar position
    const positionDistance = Math.sqrt(Math.pow(from.x - to.x, 2) + Math.pow(from.y - to.y, 2))
    const maxDistance = 200 // Max reasonable distance for same element
    if (positionDistance < maxDistance) {
      confidence += (1 - positionDistance / maxDistance) * 0.3
    }

    // Similar size
    const sizeDistance = Math.abs(from.width - to.width) + Math.abs(from.height - to.height)
    const maxSizeDistance = 100
    if (sizeDistance < maxSizeDistance) {
      confidence += (1 - sizeDistance / maxSizeDistance) * 0.2
    }

    // Same text content (for text elements)
    if (from.type === "text" && to.type === "text" && from.text === to.text) {
      confidence += 0.3
    }

    // Same fill/stroke colors
    if (from.fill === to.fill) confidence += 0.1
    if (from.stroke === to.stroke) confidence += 0.1

    return Math.min(confidence, 1)
  }

  private detectPropertyDiffs(from: DesignElement, to: DesignElement): PropertyDiff[] {
    const diffs: PropertyDiff[] = []
    const animatableProperties = [
      "x",
      "y",
      "width",
      "height",
      "rotation",
      "opacity",
      "fill",
      "stroke",
      "strokeWidth",
      "borderRadius",
      "fontSize",
      "letterSpacing",
      "lineHeight",
    ]

    for (const prop of animatableProperties) {
      const fromValue = (from as any)[prop]
      const toValue = (to as any)[prop]

      if (fromValue !== toValue && fromValue !== undefined && toValue !== undefined) {
        diffs.push({
          property: prop,
          from: fromValue,
          to: toValue,
          type: this.getPropertyType(prop, fromValue, toValue),
        })
      }
    }

    return diffs
  }

  private getPropertyType(property: string, fromValue: any, toValue: any): PropertyDiff["type"] {
    if (typeof fromValue === "number" && typeof toValue === "number") {
      return "numeric"
    }

    if (property === "fill" || property === "stroke") {
      return "color"
    }

    if (property === "rotation") {
      return "transform"
    }

    return "string"
  }

  generateSmartAnimation(matches: ElementMatch[], options: SmartAnimateOptions): Animation[] {
    const animations: Animation[] = []

    for (const match of matches) {
      if (match.diffs.length === 0) continue

      const keyframes: Keyframe[] = [
        {
          id: `keyframe-start-${Date.now()}`,
          time: 0,
          properties: this.extractAnimatableProperties(match.fromElement),
        },
        {
          id: `keyframe-end-${Date.now()}`,
          time: 100,
          properties: this.extractAnimatableProperties(match.toElement),
        },
      ]

      const animation: Animation = {
        id: `smart-animate-${match.toElement.id}-${Date.now()}`,
        name: `Smart Animate ${match.toElement.type}`,
        duration: options.duration,
        easing: options.easing,
        keyframes,
        fillMode: "forwards",
      }

      animations.push(animation)
    }

    return animations
  }

  private extractAnimatableProperties(element: DesignElement): Partial<DesignElement> {
    const {
      x,
      y,
      width,
      height,
      rotation,
      opacity,
      fill,
      stroke,
      strokeWidth,
      borderRadius,
      fontSize,
      letterSpacing,
      lineHeight,
    } = element

    return {
      x,
      y,
      width,
      height,
      rotation,
      opacity,
      fill,
      stroke,
      strokeWidth,
      borderRadius,
      fontSize,
      letterSpacing,
      lineHeight,
    }
  }

  interpolateValue(from: any, to: any, progress: number, type: PropertyDiff["type"]): any {
    switch (type) {
      case "numeric":
        return from + (to - from) * progress

      case "color":
        return this.interpolateColor(from, to, progress)

      case "transform":
        // Handle rotation with proper wrapping
        let fromRot = from
        let toRot = to
        const diff = toRot - fromRot

        // Choose shortest rotation path
        if (Math.abs(diff) > 180) {
          if (diff > 0) {
            fromRot += 360
          } else {
            toRot += 360
          }
        }

        return fromRot + (toRot - fromRot) * progress

      case "string":
      default:
        // For strings, switch at 50% progress
        return progress < 0.5 ? from : to
    }
  }

  private interpolateColor(from: string, to: string, progress: number): string {
    // Simple hex color interpolation
    if (!from.startsWith("#") || !to.startsWith("#")) {
      return progress < 0.5 ? from : to
    }

    const fromRgb = this.hexToRgb(from)
    const toRgb = this.hexToRgb(to)

    if (!fromRgb || !toRgb) {
      return progress < 0.5 ? from : to
    }

    const r = Math.round(fromRgb.r + (toRgb.r - fromRgb.r) * progress)
    const g = Math.round(fromRgb.g + (toRgb.g - fromRgb.g) * progress)
    const b = Math.round(fromRgb.b + (toRgb.b - fromRgb.b) * progress)

    return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return result
      ? {
          r: Number.parseInt(result[1], 16),
          g: Number.parseInt(result[2], 16),
          b: Number.parseInt(result[3], 16),
        }
      : null
  }

  executeAnimation(
    animation: Animation,
    elementId: string,
    onUpdate: (elementId: string, properties: Partial<DesignElement>) => void,
    onComplete?: () => void,
  ): void {
    const startTime = performance.now()
    this.activeAnimations.set(elementId, animation)

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / animation.duration, 1)

      // Apply easing
      const easedProgress = this.applyEasing(progress, animation.easing)

      // Interpolate between keyframes
      const currentProperties = this.interpolateKeyframes(animation.keyframes, easedProgress)

      // Update element
      onUpdate(elementId, currentProperties)

      if (progress < 1) {
        requestAnimationFrame(animate)
      } else {
        this.activeAnimations.delete(elementId)
        onComplete?.()
      }
    }

    requestAnimationFrame(animate)
  }

  private applyEasing(progress: number, easing: Animation["easing"]): number {
    switch (easing) {
      case "linear":
        return progress
      case "ease":
        return this.cubicBezier(0.25, 0.1, 0.25, 1, progress)
      case "ease-in":
        return this.cubicBezier(0.42, 0, 1, 1, progress)
      case "ease-out":
        return this.cubicBezier(0, 0, 0.58, 1, progress)
      case "ease-in-out":
        return this.cubicBezier(0.42, 0, 0.58, 1, progress)
      case "spring":
        return this.springEasing(progress)
      case "bounce":
        return this.bounceEasing(progress)
      default:
        return progress
    }
  }

  private cubicBezier(x1: number, y1: number, x2: number, y2: number, t: number): number {
    // Simplified cubic bezier approximation
    const cx = 3 * x1
    const bx = 3 * (x2 - x1) - cx
    const ax = 1 - cx - bx

    const cy = 3 * y1
    const by = 3 * (y2 - y1) - cy
    const ay = 1 - cy - by

    const sampleCurveX = (t: number) => ((ax * t + bx) * t + cx) * t
    const sampleCurveY = (t: number) => ((ay * t + by) * t + cy) * t

    // Binary search to find t for given x
    let t0 = 0,
      t1 = 1,
      t2 = t

    for (let i = 0; i < 8; i++) {
      const x = sampleCurveX(t2) - t
      if (Math.abs(x) < 0.001) break

      const d = (3 * ax * t2 + 2 * bx) * t2 + cx
      if (Math.abs(d) < 0.001) break

      t2 = t2 - x / d
    }

    return sampleCurveY(t2)
  }

  private springEasing(t: number): number {
    return 1 - Math.cos(t * Math.PI * 2.5) * Math.exp(-t * 6)
  }

  private bounceEasing(t: number): number {
    if (t < 1 / 2.75) {
      return 7.5625 * t * t
    } else if (t < 2 / 2.75) {
      return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75
    } else if (t < 2.5 / 2.75) {
      return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375
    } else {
      return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375
    }
  }

  private interpolateKeyframes(keyframes: Keyframe[], progress: number): Partial<DesignElement> {
    if (keyframes.length === 0) return {}
    if (keyframes.length === 1) return keyframes[0].properties

    // Find the two keyframes to interpolate between
    const progressPercent = progress * 100
    let fromKeyframe = keyframes[0]
    let toKeyframe = keyframes[keyframes.length - 1]

    for (let i = 0; i < keyframes.length - 1; i++) {
      if (progressPercent >= keyframes[i].time && progressPercent <= keyframes[i + 1].time) {
        fromKeyframe = keyframes[i]
        toKeyframe = keyframes[i + 1]
        break
      }
    }

    // Calculate local progress between the two keyframes
    const timeRange = toKeyframe.time - fromKeyframe.time
    const localProgress = timeRange === 0 ? 0 : (progressPercent - fromKeyframe.time) / timeRange

    // Interpolate properties
    const result: Partial<DesignElement> = {}
    const allProperties = new Set([...Object.keys(fromKeyframe.properties), ...Object.keys(toKeyframe.properties)])

    for (const prop of allProperties) {
      const fromValue = (fromKeyframe.properties as any)[prop]
      const toValue = (toKeyframe.properties as any)[prop]

      if (fromValue !== undefined && toValue !== undefined) {
        const propertyType = this.getPropertyType(prop, fromValue, toValue)
        ;(result as any)[prop] = this.interpolateValue(fromValue, toValue, localProgress, propertyType)
      } else {
        ;(result as any)[prop] = toValue !== undefined ? toValue : fromValue
      }
    }

    return result
  }

  isAnimating(elementId: string): boolean {
    return this.activeAnimations.has(elementId)
  }

  stopAnimation(elementId: string): void {
    this.activeAnimations.delete(elementId)
  }

  stopAllAnimations(): void {
    this.activeAnimations.clear()
  }
}

export function useSmartAnimate() {
  const engineRef = useRef<SmartAnimateEngine>(new SmartAnimateEngine())

  const createSmartTransition = useCallback(
    (
      fromElements: DesignElement[],
      toElements: DesignElement[],
      options: SmartAnimateOptions = {
        duration: 300,
        easing: "ease-out",
        threshold: 1,
      },
    ) => {
      const engine = engineRef.current
      const matches = engine.detectElementMatches(fromElements, toElements)
      return engine.generateSmartAnimation(matches, options)
    },
    [],
  )

  const executeSmartTransition = useCallback(
    (
      animations: Animation[],
      onUpdate: (elementId: string, properties: Partial<DesignElement>) => void,
      onComplete?: () => void,
    ) => {
      const engine = engineRef.current
      let completedCount = 0

      const handleAnimationComplete = () => {
        completedCount++
        if (completedCount === animations.length) {
          onComplete?.()
        }
      }

      animations.forEach((animation) => {
        const elementId = animation.id.split("-")[2] // Extract element ID from animation ID
        engine.executeAnimation(animation, elementId, onUpdate, handleAnimationComplete)
      })
    },
    [],
  )

  return {
    createSmartTransition,
    executeSmartTransition,
    engine: engineRef.current,
  }
}
