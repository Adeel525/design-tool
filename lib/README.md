# Lib Directory

This directory contains utility functions, helper libraries, and shared code that provides common functionality across the Design Tool application. These utilities are designed to be pure, testable, and reusable.

## 🛠️ Utility Functions

### Utils (`utils.ts`)
Core utility functions for common operations.

**Features:**
- CSS class name merging
- Tailwind CSS class optimization
- Type-safe utility functions
- Performance-optimized helpers

**Implementation:**
```typescript
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

**Usage:**
```tsx
import { cn } from "@/lib/utils"

function Button({ className, variant, ...props }) {
  return (
    <button
      className={cn(
        "px-4 py-2 rounded-md font-medium transition-colors",
        variant === "primary" && "bg-blue-600 text-white hover:bg-blue-700",
        variant === "secondary" && "bg-gray-200 text-gray-900 hover:bg-gray-300",
        className // Allow custom classes to override defaults
      )}
      {...props}
    />
  )
}
```

**Key Benefits:**
- **Class Merging**: Intelligently merges CSS classes
- **Tailwind Optimization**: Removes duplicate and conflicting classes
- **Type Safety**: Full TypeScript support
- **Performance**: Optimized for runtime performance

## 🎨 Design Utilities

### Color Utilities
Functions for color manipulation and validation.

```typescript
// Color validation
export function isValidHexColor(color: string): boolean {
  return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color)
}

// Color conversion
export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null
}

// Color contrast calculation
export function getContrastRatio(color1: string, color2: string): number {
  const rgb1 = hexToRgb(color1)
  const rgb2 = hexToRgb(color2)
  
  if (!rgb1 || !rgb2) return 0
  
  const luminance1 = getLuminance(rgb1)
  const luminance2 = getLuminance(rgb2)
  
  const brightest = Math.max(luminance1, luminance2)
  const darkest = Math.min(luminance1, luminance2)
  
  return (brightest + 0.05) / (darkest + 0.05)
}

// Luminance calculation for contrast
function getLuminance({ r, g, b }: { r: number; g: number; b: number }): number {
  const [rs, gs, bs] = [r, g, b].map(c => {
    c = c / 255
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs
}
```

### Geometry Utilities
Functions for geometric calculations and transformations.

```typescript
// Point utilities
export interface Point {
  x: number
  y: number
}

export function distance(p1: Point, p2: Point): number {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2))
}

export function midpoint(p1: Point, p2: Point): Point {
  return {
    x: (p1.x + p2.x) / 2,
    y: (p1.y + p2.y) / 2
  }
}

// Rectangle utilities
export interface Rectangle {
  x: number
  y: number
  width: number
  height: number
}

export function getRectangleBounds(rectangles: Rectangle[]): Rectangle {
  if (rectangles.length === 0) {
    return { x: 0, y: 0, width: 0, height: 0 }
  }
  
  const minX = Math.min(...rectangles.map(r => r.x))
  const minY = Math.min(...rectangles.map(r => r.y))
  const maxX = Math.max(...rectangles.map(r => r.x + r.width))
  const maxY = Math.max(...rectangles.map(r => r.y + r.height))
  
  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY
  }
}

export function isPointInRectangle(point: Point, rect: Rectangle): boolean {
  return point.x >= rect.x && 
         point.x <= rect.x + rect.width &&
         point.y >= rect.y && 
         point.y <= rect.y + rect.height
}

export function rectanglesIntersect(rect1: Rectangle, rect2: Rectangle): boolean {
  return !(rect1.x + rect1.width < rect2.x ||
           rect2.x + rect2.width < rect1.x ||
           rect1.y + rect1.height < rect2.y ||
           rect2.y + rect2.height < rect1.y)
}
```

### Transform Utilities
Functions for coordinate transformations and matrix operations.

```typescript
// Matrix utilities
export interface Matrix2D {
  a: number  // scaleX
  b: number  // skewY
  c: number  // skewX
  d: number  // scaleY
  e: number  // translateX
  f: number  // translateY
}

export function createIdentityMatrix(): Matrix2D {
  return { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }
}

export function createTranslationMatrix(tx: number, ty: number): Matrix2D {
  return { a: 1, b: 0, c: 0, d: 1, e: tx, f: ty }
}

export function createScaleMatrix(sx: number, sy: number): Matrix2D {
  return { a: sx, b: 0, c: 0, d: sy, e: 0, f: 0 }
}

export function createRotationMatrix(angle: number): Matrix2D {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  return { a: cos, b: sin, c: -sin, d: cos, e: 0, f: 0 }
}

export function multiplyMatrices(m1: Matrix2D, m2: Matrix2D): Matrix2D {
  return {
    a: m1.a * m2.a + m1.c * m2.b,
    b: m1.b * m2.a + m1.d * m2.b,
    c: m1.a * m2.c + m1.c * m2.d,
    d: m1.b * m2.c + m1.d * m2.d,
    e: m1.a * m2.e + m1.c * m2.f + m1.e,
    f: m1.b * m2.e + m1.d * m2.f + m1.f
  }
}

export function transformPoint(point: Point, matrix: Matrix2D): Point {
  return {
    x: matrix.a * point.x + matrix.c * point.y + matrix.e,
    y: matrix.b * point.x + matrix.d * point.y + matrix.f
  }
}
```

## 📱 Responsive Utilities

### Breakpoint Utilities
Functions for managing responsive breakpoints and media queries.

```typescript
export interface Breakpoint {
  id: string
  name: string
  width: number
  height?: number
  isDefault?: boolean
}

export const DEFAULT_BREAKPOINTS: Breakpoint[] = [
  { id: "mobile", name: "Mobile", width: 375, height: 667, isDefault: true },
  { id: "tablet", name: "Tablet", width: 768, height: 1024 },
  { id: "desktop", name: "Desktop", width: 1200, height: 800 },
  { id: "wide", name: "Wide Desktop", width: 1920, height: 1080 }
]

export function getBreakpointForWidth(width: number, breakpoints: Breakpoint[] = DEFAULT_BREAKPOINTS): Breakpoint {
  // Sort breakpoints by width in descending order
  const sortedBreakpoints = [...breakpoints].sort((a, b) => b.width - a.width)
  
  // Find the first breakpoint where the width is greater than or equal to the current width
  return sortedBreakpoints.find(bp => width >= bp.width) || sortedBreakpoints[sortedBreakpoints.length - 1]
}

export function getResponsiveValue<T>(
  values: Record<string, T>,
  currentBreakpoint: string,
  breakpoints: Breakpoint[] = DEFAULT_BREAKPOINTS
): T | undefined {
  // Try to get value for current breakpoint
  if (values[currentBreakpoint]) {
    return values[currentBreakpoint]
  }
  
  // Find the closest smaller breakpoint
  const currentBp = breakpoints.find(bp => bp.id === currentBreakpoint)
  if (!currentBp) return undefined
  
  const smallerBreakpoints = breakpoints
    .filter(bp => bp.width < currentBp.width)
    .sort((a, b) => b.width - a.width)
  
  for (const bp of smallerBreakpoints) {
    if (values[bp.id]) {
      return values[bp.id]
    }
  }
  
  return undefined
}
```

### Viewport Utilities
Functions for managing viewport dimensions and orientation.

```typescript
export interface Viewport {
  width: number
  height: number
  aspectRatio: number
  orientation: "portrait" | "landscape"
  isMobile: boolean
  isTablet: boolean
  isDesktop: boolean
}

export function getViewportInfo(): Viewport {
  if (typeof window === "undefined") {
    return {
      width: 0,
      height: 0,
      aspectRatio: 0,
      orientation: "portrait",
      isMobile: false,
      isTablet: false,
      isDesktop: false
    }
  }
  
  const width = window.innerWidth
  const height = window.innerHeight
  
  return {
    width,
    height,
    aspectRatio: width / height,
    orientation: width > height ? "landscape" : "portrait",
    isMobile: width < 768,
    isTablet: width >= 768 && width < 1024,
    isDesktop: width >= 1024
  }
}

export function getViewportBreakpoint(): string {
  const viewport = getViewportInfo()
  
  if (viewport.isMobile) return "mobile"
  if (viewport.isTablet) return "tablet"
  return "desktop"
}
```

## 🎭 Animation Utilities

### Easing Functions
Mathematical easing functions for smooth animations.

```typescript
export type EasingFunction = (t: number) => number

// Linear easing
export const linear: EasingFunction = (t: number) => t

// Ease-in functions
export const easeInQuad: EasingFunction = (t: number) => t * t
export const easeInCubic: EasingFunction = (t: number) => t * t * t
export const easeInQuart: EasingFunction = (t: number) => t * t * t * t

// Ease-out functions
export const easeOutQuad: EasingFunction = (t: number) => t * (2 - t)
export const easeOutCubic: EasingFunction = (t: number) => (--t) * t * t + 1
export const easeOutQuart: EasingFunction = (t: number) => 1 - (--t) * t * t * t

// Ease-in-out functions
export const easeInOutQuad: EasingFunction = (t: number) => 
  t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t

export const easeInOutCubic: EasingFunction = (t: number) => 
  t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1

// Spring easing
export const spring: EasingFunction = (t: number) => {
  const tension = 0.3
  const friction = 0.8
  return 1 - Math.pow(1 - t, 3) * Math.cos(t * Math.PI * 2 * tension) * (1 - t) * friction
}

// Bounce easing
export const bounce: EasingFunction = (t: number) => {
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
```

### Animation Helpers
Utility functions for animation calculations and interpolation.

```typescript
export function interpolate(
  from: number,
  to: number,
  progress: number,
  easing: EasingFunction = linear
): number {
  const easedProgress = easing(progress)
  return from + (to - from) * easedProgress
}

export function interpolateColor(
  from: string,
  to: string,
  progress: number,
  easing: EasingFunction = linear
): string {
  const fromRgb = hexToRgb(from)
  const toRgb = hexToRgb(to)
  
  if (!fromRgb || !toRgb) return from
  
  const easedProgress = easing(progress)
  
  const r = Math.round(interpolate(fromRgb.r, toRgb.r, easedProgress))
  const g = Math.round(interpolate(fromRgb.g, toRgb.g, easedProgress))
  const b = Math.round(interpolate(fromRgb.b, toRgb.b, easedProgress))
  
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
}

export function createKeyframeAnimation(
  keyframes: Array<{ time: number; properties: Record<string, any> }>,
  duration: number,
  easing: EasingFunction = linear
) {
  return (currentTime: number) => {
    const progress = (currentTime % duration) / duration
    
    // Find the appropriate keyframes
    let fromKeyframe = keyframes[0]
    let toKeyframe = keyframes[keyframes.length - 1]
    
    for (let i = 0; i < keyframes.length - 1; i++) {
      if (progress >= keyframes[i].time && progress <= keyframes[i + 1].time) {
        fromKeyframe = keyframes[i]
        toKeyframe = keyframes[i + 1]
        break
      }
    }
    
    // Calculate local progress between keyframes
    const localProgress = (progress - fromKeyframe.time) / (toKeyframe.time - fromKeyframe.time)
    
    // Interpolate properties
    const result: Record<string, any> = {}
    const allProperties = new Set([
      ...Object.keys(fromKeyframe.properties),
      ...Object.keys(toKeyframe.properties)
    ])
    
    for (const property of allProperties) {
      const fromValue = fromKeyframe.properties[property] ?? 0
      const toValue = toKeyframe.properties[property] ?? 0
      
      if (typeof fromValue === "number" && typeof toValue === "number") {
        result[property] = interpolate(fromValue, toValue, localProgress, easing)
      } else if (typeof fromValue === "string" && typeof toValue === "string") {
        if (fromValue.startsWith("#") && toValue.startsWith("#")) {
          result[property] = interpolateColor(fromValue, toValue, localProgress, easing)
        } else {
          result[property] = localProgress < 0.5 ? fromValue : toValue
        }
      } else {
        result[property] = localProgress < 0.5 ? fromValue : toValue
      }
    }
    
    return result
  }
}
```

## 🔧 Data Utilities

### Validation Functions
Utility functions for data validation and sanitization.

```typescript
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function isValidUrl(url: string): boolean {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

export function sanitizeHtml(html: string): string {
  // Basic HTML sanitization - in production, use a library like DOMPurify
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
}

export function validateDesignElement(element: any): boolean {
  const requiredFields = ['id', 'type', 'x', 'y', 'width', 'height']
  
  for (const field of requiredFields) {
    if (element[field] === undefined || element[field] === null) {
      return false
    }
  }
  
  if (element.width <= 0 || element.height <= 0) {
    return false
  }
  
  return true
}
```

### Data Transformation
Functions for transforming data between different formats.

```typescript
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== "object") {
    return obj
  }
  
  if (obj instanceof Date) {
    return new Date(obj.getTime()) as T
  }
  
  if (obj instanceof Array) {
    return obj.map(item => deepClone(item)) as T
  }
  
  if (typeof obj === "object") {
    const cloned = {} as T
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        cloned[key] = deepClone(obj[key])
      }
    }
    return cloned
  }
  
  return obj
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

export function groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
  return array.reduce((groups, item) => {
    const group = String(item[key])
    groups[group] = groups[group] || []
    groups[group].push(item)
    return groups
  }, {} as Record<string, T[]>)
}

export function sortBy<T>(array: T[], key: keyof T, direction: 'asc' | 'desc' = 'asc'): T[] {
  return [...array].sort((a, b) => {
    const aVal = a[key]
    const bVal = b[key]
    
    if (aVal < bVal) return direction === 'asc' ? -1 : 1
    if (aVal > bVal) return direction === 'asc' ? 1 : -1
    return 0
  })
}
```

## 📊 Performance Utilities

### Memory Management
Functions for optimizing memory usage and performance.

```typescript
export class ObjectPool<T> {
  private pool: T[] = []
  private createFn: () => T
  private resetFn: (obj: T) => void
  
  constructor(createFn: () => T, resetFn: (obj: T) => void) {
    this.createFn = createFn
    this.resetFn = resetFn
  }
  
  get(): T {
    if (this.pool.length > 0) {
      return this.pool.pop()!
    }
    return this.createFn()
  }
  
  release(obj: T): void {
    this.resetFn(obj)
    this.pool.push(obj)
  }
  
  clear(): void {
    this.pool.length = 0
  }
}

export function memoize<T extends (...args: any[]) => any>(
  fn: T,
  getKey?: (...args: Parameters<T>) => string
): T {
  const cache = new Map<string, ReturnType<T>>()
  
  return ((...args: Parameters<T>) => {
    const key = getKey ? getKey(...args) : JSON.stringify(args)
    
    if (cache.has(key)) {
      return cache.get(key)
    }
    
    const result = fn(...args)
    cache.set(key, result)
    return result
  }) as T
}

export function createWeakCache<T>() {
  const cache = new WeakMap<object, T>()
  
  return {
    get(key: object): T | undefined {
      return cache.get(key)
    },
    set(key: object, value: T): void {
      cache.set(key, value)
    },
    has(key: object): boolean {
      return cache.has(key)
    }
  }
}
```

### Performance Monitoring
Utilities for measuring and monitoring performance.

```typescript
export class PerformanceTimer {
  private startTime: number
  private endTime: number | null = null
  
  constructor() {
    this.startTime = performance.now()
  }
  
  stop(): number {
    this.endTime = performance.now()
    return this.duration
  }
  
  get duration(): number {
    const end = this.endTime ?? performance.now()
    return end - this.startTime
  }
  
  reset(): void {
    this.startTime = performance.now()
    this.endTime = null
  }
}

export function measurePerformance<T>(
  fn: () => T,
  name?: string
): { result: T; duration: number } {
  const timer = new PerformanceTimer()
  const result = fn()
  const duration = timer.stop()
  
  if (name) {
    console.log(`${name} took ${duration.toFixed(2)}ms`)
  }
  
  return { result, duration }
}

export async function measureAsyncPerformance<T>(
  fn: () => Promise<T>,
  name?: string
): Promise<{ result: T; duration: number }> {
  const timer = new PerformanceTimer()
  const result = await fn()
  const duration = timer.stop()
  
  if (name) {
    console.log(`${name} took ${duration.toFixed(2)}ms`)
  }
  
  return { result, duration }
}
```

## 🔒 Security Utilities

### Input Sanitization
Functions for securing user input and preventing attacks.

```typescript
export function escapeHtml(text: string): string {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}

export function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function generateSecureId(length: number = 16): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  
  return result
}

export function validateInput(input: string, maxLength: number = 1000): string {
  if (typeof input !== 'string') {
    throw new Error('Input must be a string')
  }
  
  if (input.length > maxLength) {
    throw new Error(`Input exceeds maximum length of ${maxLength} characters`)
  }
  
  // Remove potentially dangerous characters
  return input.replace(/[<>]/g, '')
}
```

## 📚 Usage Guidelines

### Import Patterns
Use consistent import patterns for utilities:

```typescript
// Import specific functions
import { cn, isValidHexColor, distance } from "@/lib/utils"

// Import with aliases for clarity
import { cn as mergeClasses } from "@/lib/utils"

// Import entire module for multiple functions
import * as Utils from "@/lib/utils"
```

### Error Handling
Always handle potential errors from utility functions:

```typescript
import { hexToRgb, isValidHexColor } from "@/lib/utils"

function processColor(hexColor: string) {
  if (!isValidHexColor(hexColor)) {
    console.error('Invalid hex color:', hexColor)
    return null
  }
  
  try {
    const rgb = hexToRgb(hexColor)
    return rgb
  } catch (error) {
    console.error('Failed to convert color:', error)
    return null
  }
}
```

### Performance Considerations
Use utilities efficiently to avoid performance issues:

```typescript
import { memoize, debounce } from "@/lib/utils"

// Memoize expensive calculations
const expensiveCalculation = memoize((input: number) => {
  // Complex calculation
  return Math.pow(input, 3) + Math.sqrt(input) * Math.PI
})

// Debounce frequent operations
const debouncedSave = debounce((data: any) => {
  saveToServer(data)
}, 1000)
```

## 🧪 Testing Utilities

### Test Helpers
Create test-specific utility functions:

```typescript
// Test utilities for common operations
export function createMockDesignElement(overrides: Partial<DesignElement> = {}): DesignElement {
  return {
    id: `test-element-${Date.now()}`,
    type: "rectangle",
    x: 0,
    y: 0,
    width: 100,
    height: 100,
    fill: "#000000",
    ...overrides
  }
}

export function createMockComponent(overrides: Partial<Component> = {}): Component {
  return {
    id: `test-component-${Date.now()}`,
    name: "Test Component",
    category: "ui",
    elements: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides
  }
}

// Async test helpers
export function waitFor(condition: () => boolean, timeout: number = 1000): Promise<void> {
  return new Promise((resolve, reject) => {
    const startTime = Date.now()
    
    const check = () => {
      if (condition()) {
        resolve()
      } else if (Date.now() - startTime > timeout) {
        reject(new Error('Timeout waiting for condition'))
      } else {
        setTimeout(check, 10)
      }
    }
    
    check()
  })
}
```

## 🔗 Related Resources

- [TypeScript Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
- [Lodash Documentation](https://lodash.com/docs)
- [Ramda Documentation](https://ramdajs.com/docs/)
- [Date-fns Documentation](https://date-fns.org/)
- [Zod Validation](https://zod.dev/)

## 📝 Best Practices

### Utility Design Principles
1. **Pure Functions**: Avoid side effects and external dependencies
2. **Type Safety**: Use TypeScript for all utility functions
3. **Performance**: Optimize for common use cases
4. **Testing**: Make utilities easy to test in isolation
5. **Documentation**: Provide clear examples and usage patterns

### Naming Conventions
- Use descriptive, action-oriented names
- Follow camelCase convention
- Prefix boolean functions with `is`, `has`, `can`, etc.
- Use consistent abbreviations across the codebase

### Error Handling
- Provide meaningful error messages
- Use appropriate error types
- Handle edge cases gracefully
- Log errors for debugging

### Performance Optimization
- Use memoization for expensive operations
- Implement lazy loading where appropriate
- Avoid unnecessary object creation
- Use efficient algorithms and data structures
