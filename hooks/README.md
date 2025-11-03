# Hooks Directory

This directory contains custom React hooks that provide reusable logic and state management throughout the Design Tool application. These hooks follow React best practices and provide clean abstractions for common functionality.

## 🎣 Custom Hooks Overview

### useIsMobile Hook (`use-mobile.ts`)
A hook for detecting and responding to mobile device viewports.

**Features:**
- Responsive breakpoint detection
- Media query listener management
- Automatic cleanup on unmount
- SSR-safe implementation

**Implementation:**
```typescript
import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }
    mql.addEventListener("change", onChange)
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    return () => mql.removeEventListener("change", onChange)
  }, [])

  return !!isMobile
}
```

**Usage:**
```tsx
import { useIsMobile } from "@/hooks/use-mobile"

function ResponsiveComponent() {
  const isMobile = useIsMobile()
  
  return (
    <div className={isMobile ? "mobile-layout" : "desktop-layout"}>
      {isMobile ? <MobileView /> : <DesktopView />}
    </div>
  )
}
```

**Key Benefits:**
- **Responsive Design**: Automatically adapts UI based on screen size
- **Performance**: Only updates when breakpoint changes
- **Cleanup**: Properly removes event listeners
- **SSR Safe**: Handles server-side rendering gracefully

### useToast Hook (`use-toast.ts`)
A comprehensive toast notification system inspired by react-hot-toast.

**Features:**
- Multiple toast types (success, error, warning, info)
- Toast actions and callbacks
- Auto-dismiss functionality
- Toast queuing and limits
- Customizable timeouts

**Implementation:**
```typescript
"use client"

import * as React from "react"
import type { ToastActionElement, ToastProps } from "@/components/ui/toast"

const TOAST_LIMIT = 1
const TOAST_REMOVE_DELAY = 1000000

type ToasterToast = ToastProps & {
  id: string
  title?: React.ReactNode
  description?: React.ReactNode
  action?: ToastActionElement
}

// ... reducer and state management logic
```

**Usage:**
```tsx
import { useToast } from "@/hooks/use-toast"

function NotificationComponent() {
  const { toast } = useToast()
  
  const showSuccessToast = () => {
    toast({
      title: "Success!",
      description: "Your action was completed successfully.",
      variant: "default",
    })
  }
  
  const showErrorToast = () => {
    toast({
      title: "Error!",
      description: "Something went wrong. Please try again.",
      variant: "destructive",
    })
  }
  
  return (
    <div>
      <button onClick={showSuccessToast}>Show Success</button>
      <button onClick={showErrorToast}>Show Error</button>
    </div>
  )
}
```

**Toast Variants:**
- `default`: Standard toast notification
- `destructive`: Error or warning messages
- `outline`: Subtle notification style

**Toast Actions:**
```tsx
toast({
  title: "Undo Action",
  description: "Click to undo your last action",
  action: (
    <ToastAction altText="Undo" onClick={handleUndo}>
      Undo
    </ToastAction>
  ),
})
```

## 🔧 Hook Development Guidelines

### Hook Structure
Follow these patterns when creating new custom hooks:

```typescript
// 1. Use descriptive naming with "use" prefix
export function useDesignElement(elementId: string) {
  // 2. State management
  const [element, setElement] = useState<DesignElement | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  
  // 3. Effects for side effects
  useEffect(() => {
    if (!elementId) return
    
    const fetchElement = async () => {
      setIsLoading(true)
      try {
        const data = await api.getElement(elementId)
        setElement(data)
      } catch (error) {
        console.error('Failed to fetch element:', error)
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchElement()
  }, [elementId])
  
  // 4. Memoized values
  const elementType = useMemo(() => element?.type, [element])
  
  // 5. Callback functions
  const updateElement = useCallback((updates: Partial<DesignElement>) => {
    if (!element) return
    
    setElement(prev => prev ? { ...prev, ...updates } : null)
  }, [element])
  
  // 6. Return object with all necessary values and functions
  return {
    element,
    isLoading,
    elementType,
    updateElement,
  }
}
```

### State Management Patterns
Use appropriate state management patterns based on the hook's purpose:

```typescript
// For simple state
const [value, setValue] = useState(initialValue)

// For complex state
const [state, dispatch] = useReducer(reducer, initialState)

// For derived state
const derivedValue = useMemo(() => computeValue(state), [state])

// For async state
const [asyncState, setAsyncState] = useState<AsyncState<T>>({
  data: null,
  loading: false,
  error: null
})
```

### Effect Dependencies
Properly manage effect dependencies to avoid infinite loops:

```typescript
// Good: Explicit dependencies
useEffect(() => {
  // Effect logic
}, [dependency1, dependency2])

// Good: Empty dependency array for mount-only effects
useEffect(() => {
  // Mount logic
}, [])

// Good: No dependencies for effects that should run on every render
useEffect(() => {
  // Effect logic
})

// Avoid: Missing dependencies
useEffect(() => {
  // This will cause issues if dependency changes
}, []) // Missing dependency
```

### Cleanup Functions
Always provide cleanup functions for effects that create subscriptions or timers:

```typescript
useEffect(() => {
  const subscription = api.subscribe(callback)
  const timer = setInterval(cleanup, 1000)
  
  return () => {
    subscription.unsubscribe()
    clearInterval(timer)
  }
}, [callback])
```

## 📱 Mobile-First Hooks

### useViewport Hook
A hook for responsive viewport management:

```typescript
export function useViewport() {
  const [viewport, setViewport] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
    isMobile: false,
    isTablet: false,
    isDesktop: false,
  })

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      
      setViewport({
        width,
        height,
        isMobile: width < 768,
        isTablet: width >= 768 && width < 1024,
        isDesktop: width >= 1024,
      })
    }

    window.addEventListener('resize', handleResize)
    handleResize() // Initial call
    
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return viewport
}
```

### useBreakpoint Hook
A hook for responsive breakpoint management:

```typescript
export function useBreakpoint(breakpoint: number) {
  const [isAboveBreakpoint, setIsAboveBreakpoint] = useState(false)

  useEffect(() => {
    const checkBreakpoint = () => {
      setIsAboveBreakpoint(window.innerWidth >= breakpoint)
    }

    window.addEventListener('resize', checkBreakpoint)
    checkBreakpoint() // Initial check
    
    return () => window.removeEventListener('resize', checkBreakpoint)
  }, [breakpoint])

  return isAboveBreakpoint
}
```

## 🎨 Design-Specific Hooks

### useCanvas Hook
A hook for canvas-related functionality:

```typescript
export function useCanvas() {
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)

  const zoomIn = useCallback(() => {
    setZoom(prev => Math.min(prev * 1.2, 5))
  }, [])

  const zoomOut = useCallback(() => {
    setZoom(prev => Math.max(prev / 1.2, 0.1))
  }, [])

  const resetView = useCallback(() => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }, [])

  const handlePan = useCallback((deltaX: number, deltaY: number) => {
    setPan(prev => ({
      x: prev.x + deltaX,
      y: prev.y + deltaY,
    }))
  }, [])

  return {
    zoom,
    pan,
    isPanning,
    setIsPanning,
    zoomIn,
    zoomOut,
    resetView,
    handlePan,
  }
}
```

### useSelection Hook
A hook for managing element selection:

```typescript
export function useSelection() {
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [selectionBounds, setSelectionBounds] = useState<Bounds | null>(null)

  const selectElement = useCallback((id: string, multiSelect = false) => {
    if (multiSelect) {
      setSelectedIds(prev => 
        prev.includes(id) 
          ? prev.filter(selectedId => selectedId !== id)
          : [...prev, id]
      )
    } else {
      setSelectedIds([id])
    }
  }, [])

  const clearSelection = useCallback(() => {
    setSelectedIds([])
    setSelectionBounds(null)
  }, [])

  const selectMultiple = useCallback((ids: string[]) => {
    setSelectedIds(ids)
  }, [])

  const isSelected = useCallback((id: string) => {
    return selectedIds.includes(id)
  }, [selectedIds])

  return {
    selectedIds,
    selectionBounds,
    selectElement,
    clearSelection,
    selectMultiple,
    isSelected,
    setSelectionBounds,
  }
}
```

### useHistory Hook
A hook for undo/redo functionality:

```typescript
export function useHistory<T>(initialState: T) {
  const [history, setHistory] = useState<T[]>([initialState])
  const [currentIndex, setCurrentIndex] = useState(0)

  const canUndo = currentIndex > 0
  const canRedo = currentIndex < history.length - 1

  const pushState = useCallback((newState: T) => {
    const newHistory = history.slice(0, currentIndex + 1)
    newHistory.push(newState)
    
    setHistory(newHistory)
    setCurrentIndex(newHistory.length - 1)
  }, [history, currentIndex])

  const undo = useCallback(() => {
    if (canUndo) {
      setCurrentIndex(prev => prev - 1)
    }
  }, [canUndo])

  const redo = useCallback(() => {
    if (canRedo) {
      setCurrentIndex(prev => prev + 1)
    }
  }, [canRedo])

  const currentState = history[currentIndex]

  return {
    currentState,
    canUndo,
    canRedo,
    pushState,
    undo,
    redo,
  }
}
```

## 🔄 Performance Hooks

### useDebounce Hook
A hook for debouncing values:

```typescript
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}
```

### useThrottle Hook
A hook for throttling values:

```typescript
export function useThrottle<T>(value: T, delay: number): T {
  const [throttledValue, setThrottledValue] = useState<T>(value)
  const lastRun = useRef<number>(Date.now())

  useEffect(() => {
    const handler = setTimeout(() => {
      if (Date.now() - lastRun.current >= delay) {
        setThrottledValue(value)
        lastRun.current = Date.now()
      }
    }, delay - (Date.now() - lastRun.current))

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return throttledValue
}
```

### usePrevious Hook
A hook for accessing previous values:

```typescript
export function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T>()
  
  useEffect(() => {
    ref.current = value
  })
  
  return ref.current
}
```

## 🧪 Testing Hooks

### Testing Custom Hooks
Use React Testing Library's `renderHook` for testing custom hooks:

```typescript
import { renderHook, act } from '@testing-library/react'
import { useSelection } from '@/hooks/use-selection'

describe('useSelection', () => {
  it('should select a single element', () => {
    const { result } = renderHook(() => useSelection())
    
    act(() => {
      result.current.selectElement('element-1')
    })
    
    expect(result.current.selectedIds).toEqual(['element-1'])
  })
  
  it('should support multi-selection', () => {
    const { result } = renderHook(() => useSelection())
    
    act(() => {
      result.current.selectElement('element-1', true)
      result.current.selectElement('element-2', true)
    })
    
    expect(result.current.selectedIds).toEqual(['element-1', 'element-2'])
  })
})
```

### Mocking Hooks
Mock hooks when testing components that use them:

```typescript
// Mock the hook
jest.mock('@/hooks/use-selection', () => ({
  useSelection: () => ({
    selectedIds: ['mock-element'],
    selectElement: jest.fn(),
    clearSelection: jest.fn(),
  })
}))

// Test the component
test('renders selected elements', () => {
  render(<SelectionComponent />)
  expect(screen.getByText('mock-element')).toBeInTheDocument()
})
```

## 📚 Best Practices

### Hook Naming
- Always prefix with `use` (e.g., `useCanvas`, `useSelection`)
- Use descriptive names that indicate the hook's purpose
- Follow camelCase convention

### Hook Composition
- Keep hooks focused on a single responsibility
- Compose complex hooks from simpler ones
- Avoid deeply nested hook dependencies

### Error Handling
- Provide meaningful error messages
- Use try-catch blocks in async operations
- Return error states for error handling

### Performance Optimization
- Use `useCallback` for functions passed as props
- Use `useMemo` for expensive calculations
- Implement proper cleanup in effects
- Avoid unnecessary re-renders

### Accessibility
- Ensure hooks work with screen readers
- Provide proper ARIA attributes
- Support keyboard navigation

## 🔗 Related Resources

- [React Hooks Documentation](https://react.dev/reference/react/hooks)
- [Custom Hooks Guide](https://react.dev/learn/reusing-logic-with-custom-hooks)
- [Hooks Best Practices](https://react.dev/learn/escape-hatches)
- [Testing Hooks](https://testing-library.com/docs/react-testing-library/api#renderhook)
- [Hook Patterns](https://usehooks.com/)

## 📝 Hook Examples

### Complete Hook Example
```typescript
import { useState, useEffect, useCallback, useRef } from 'react'

interface UseElementEditorOptions {
  elementId: string
  onSave?: (element: DesignElement) => void
  autoSave?: boolean
  autoSaveDelay?: number
}

export function useElementEditor({
  elementId,
  onSave,
  autoSave = false,
  autoSaveDelay = 1000
}: UseElementEditorOptions) {
  const [element, setElement] = useState<DesignElement | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)
  const autoSaveTimer = useRef<NodeJS.Timeout>()
  
  const startEditing = useCallback(() => {
    setIsEditing(true)
    setHasChanges(false)
  }, [])
  
  const stopEditing = useCallback(() => {
    setIsEditing(false)
    setHasChanges(false)
  }, [])
  
  const updateElement = useCallback((updates: Partial<DesignElement>) => {
    setElement(prev => prev ? { ...prev, ...updates } : null)
    setHasChanges(true)
    
    if (autoSave && onSave) {
      clearTimeout(autoSaveTimer.current!)
      autoSaveTimer.current = setTimeout(() => {
        onSave(element!)
      }, autoSaveDelay)
    }
  }, [autoSave, onSave, autoSaveDelay, element])
  
  const saveElement = useCallback(() => {
    if (element && onSave) {
      onSave(element)
      setHasChanges(false)
    }
  }, [element, onSave])
  
  useEffect(() => {
    return () => {
      if (autoSaveTimer.current) {
        clearTimeout(autoSaveTimer.current)
      }
    }
  }, [])
  
  return {
    element,
    isEditing,
    hasChanges,
    startEditing,
    stopEditing,
    updateElement,
    saveElement,
  }
}
```

This hook demonstrates:
- Proper TypeScript interfaces
- State management with useState
- Effect cleanup
- Callback optimization
- Auto-save functionality
- Change tracking
- Clean API design
