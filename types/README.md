# Types Directory

This directory contains all the TypeScript type definitions and interfaces used throughout the Design Tool application. These types ensure type safety and provide clear contracts for data structures.

## 🏗️ Core Type Definitions

### DesignElement Interface
The fundamental building block of the design system.

```typescript
export interface DesignElement {
  id: string
  type: "rectangle" | "circle" | "line" | "text" | "frame" | "group" | "icon" | "path" | "bezier" | "image" | "component"
  x: number
  y: number
  width: number
  height: number
  fill?: string
  stroke?: string
  strokeWidth?: number
  strokeStyle?: "solid" | "dashed" | "dotted"
  text?: string
  fontSize?: number
  fontFamily?: string
  fontWeight?: string
  textAlign?: "left" | "center" | "right" | "justify"
  lineHeight?: number
  letterSpacing?: number
  textDecoration?: "none" | "underline" | "overline" | "line-through"
  textTransform?: "none" | "uppercase" | "lowercase" | "capitalize"
  fontStyle?: "normal" | "italic" | "oblique"
  iconName?: string
  iconLibrary?: string
  isFrame?: boolean
  frameChildren?: string[]
  parentFrameId?: string
  parentId?: string | null
  children?: string[]
  clipContent?: boolean
  opacity?: number
  borderRadius?: number
  visible?: boolean
  rotation?: number
  locked?: boolean
  showFrameOutline?: boolean
  gradient?: {
    type: "linear" | "radial"
    stops: Array<{ color: string; position: number }>
    angle?: number
    centerX?: number
    centerY?: number
    radiusX?: number
    radiusY?: number
  }
  pathData?: string
  points?: Array<{ x: number; y: number; type?: "move" | "line" | "curve" }>
  controlPoints?: Array<{ x: number; y: number }>
  closed?: boolean
  isEditingNodes?: boolean
  assetId?: string
  src?: string
  imageUrl?: string
  alt?: string
  objectFit?: "fill" | "contain" | "cover" | "none" | "scale-down"
  objectPosition?: string
  groupId?: string | null
  componentId?: string
  isComponentInstance?: boolean
  componentElements?: DesignElement[]
  animations?: Animation[]
  responsiveProperties?: Record<string, Partial<DesignElement>>
}
```

**Key Properties:**
- **Basic Properties**: `id`, `type`, `x`, `y`, `width`, `height`
- **Styling**: `fill`, `stroke`, `strokeWidth`, `opacity`, `rotation`
- **Typography**: `text`, `fontSize`, `fontFamily`, `fontWeight`, etc.
- **Layout**: `parentFrameId`, `groupId`, `children`
- **Special Features**: `isFrame`, `isComponentInstance`, `animations`

### Element Types
Supported element types for the design canvas:

```typescript
type ElementType = 
  | "rectangle"    // Basic rectangular shapes
  | "circle"       // Circular shapes
  | "line"         // Straight lines
  | "text"         // Text elements
  | "frame"        // Container frames
  | "group"        // Element groups
  | "icon"         // Icon elements
  | "path"         // SVG path elements
  | "bezier"       // Bezier curve elements
  | "image"        // Image elements
  | "component"    // Component instances
```

## 🧩 Component System Types

### Component Interface
Represents a reusable design component.

```typescript
export interface Component {
  id: string
  name: string
  category: string
  elements: DesignElement[]
  thumbnail?: string
  createdAt: Date
  updatedAt: Date
}
```

**Properties:**
- `id`: Unique component identifier
- `name`: Human-readable component name
- `category`: Component classification (UI, layout, navigation, etc.)
- `elements`: Array of design elements that make up the component
- `thumbnail`: Optional preview image
- `createdAt`: Component creation timestamp
- `updatedAt`: Last modification timestamp

### Group Interface
Represents a collection of grouped elements.

```typescript
export interface Group {
  id: string
  name: string
  elementIds: string[]
  x: number
  y: number
  width: number
  height: number
  locked?: boolean
  visible?: boolean
}
```

**Properties:**
- `id`: Unique group identifier
- `name`: Group name
- `elementIds`: Array of element IDs belonging to the group
- `x`, `y`: Group position
- `width`, `height`: Group dimensions
- `locked`: Whether the group is locked from editing
- `visible`: Whether the group is visible

## 📱 Responsive Design Types

### ResponsiveBreakpoint Interface
Defines screen size breakpoints for responsive design.

```typescript
export interface ResponsiveBreakpoint {
  id: string
  name: string
  width: number
  height?: number
  isDefault?: boolean
  icon?: string
}
```

**Properties:**
- `id`: Breakpoint identifier (e.g., "mobile", "tablet", "desktop")
- `name`: Human-readable breakpoint name
- `width`: Breakpoint width in pixels
- `height`: Optional breakpoint height
- `isDefault`: Whether this is the default breakpoint
- `icon`: Icon identifier for the breakpoint

### BreakpointFrame Interface
Represents a design frame for a specific breakpoint.

```typescript
export interface BreakpointFrame {
  id: string
  name: string
  breakpointId: string
  elements: DesignElement[]
  width: number
  height: number
  x: number
  y: number
  createdAt: Date
  parentFrameId?: string
}
```

**Properties:**
- `id`: Frame identifier
- `name`: Frame name
- `breakpointId`: Associated breakpoint ID
- `elements`: Design elements in this frame
- `width`, `height`: Frame dimensions
- `x`, `y`: Frame position
- `createdAt`: Frame creation timestamp
- `parentFrameId`: Optional parent frame reference

### ResponsiveState Interface
Manages the overall responsive design state.

```typescript
export interface ResponsiveState {
  breakpoints: ResponsiveBreakpoint[]
  activeBreakpoint: string
  showBreakpointOverlay: boolean
  breakpointFrames: BreakpointFrame[]
  activeFrameId: string | null
}
```

**Properties:**
- `breakpoints`: Available breakpoints
- `activeBreakpoint`: Currently active breakpoint ID
- `showBreakpointOverlay`: Whether to show breakpoint indicators
- `breakpointFrames`: All breakpoint-specific frames
- `activeFrameId`: Currently active frame ID

### FramePreset Interface
Predefined frame sizes and configurations.

```typescript
export interface FramePreset {
  id: string
  name: string
  width: number
  height: number
  category: string
}
```

**Properties:**
- `id`: Preset identifier
- `name`: Preset name
- `width`, `height`: Preset dimensions
- `category`: Preset category (e.g., "mobile", "tablet", "desktop")

## 🎭 Animation & Prototyping Types

### Animation Interface
Defines animation properties and keyframes.

```typescript
export interface Animation {
  id: string
  name: string
  duration: number
  easing: "linear" | "ease" | "ease-in" | "ease-out" | "ease-in-out" | "spring" | "bounce"
  delay: number
  iterations: number | "infinite"
  keyframes: Keyframe[]
  fillMode: "none" | "forwards" | "backwards" | "both"
}
```

**Properties:**
- `id`: Animation identifier
- `name`: Animation name
- `duration`: Animation duration in milliseconds
- `easing`: Animation easing function
- `delay`: Delay before animation starts
- `iterations`: Number of animation iterations
- `keyframes`: Array of animation keyframes
- `fillMode`: How to handle animation before/after execution

### Keyframe Interface
Defines a specific point in an animation timeline.

```typescript
export interface Keyframe {
  id: string
  time: number
  properties: Partial<DesignElement>
}
```

**Properties:**
- `id`: Keyframe identifier
- `time`: Time position in the animation (0-1)
- `properties`: Element properties at this keyframe

### Transition Interface
Defines transitions between design states.

```typescript
export interface Transition {
  id: string
  name: string
  fromElementId: string
  toElementId: string
  trigger: "click" | "hover" | "scroll" | "time"
  animation: Animation
  conditions?: Record<string, any>
}
```

**Properties:**
- `id`: Transition identifier
- `name`: Transition name
- `fromElementId`: Source element ID
- `toElementId`: Target element ID
- `trigger`: What triggers the transition
- `animation`: Animation configuration
- `conditions`: Optional trigger conditions

### ScrollInteraction Interface
Defines scroll-triggered animations.

```typescript
export interface ScrollInteraction {
  id: string
  elementId: string
  trigger: "scroll-into-view" | "scroll-progress" | "scroll-direction"
  animation: Animation
  scrollRange?: { start: number; end: number }
}
```

**Properties:**
- `id`: Interaction identifier
- `elementId`: Target element ID
- `trigger`: Scroll trigger type
- `animation`: Animation configuration
- `scrollRange`: Optional scroll range for the interaction

## 🖼️ Asset Management Types

### Asset Interface
Represents a design asset (image, icon, color, etc.).

```typescript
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
```

**Properties:**
- `id`: Asset identifier
- `name`: Asset name
- `type`: Asset type classification
- `category`: Asset category
- `url`: Asset file URL
- `thumbnail`: Optional preview image
- `metadata`: Detailed asset information
- `folder`: Optional folder organization
- `isFavorite`: Whether asset is marked as favorite
- `isShared`: Whether asset is shared

### AssetFolder Interface
Represents a folder for organizing assets.

```typescript
export interface AssetFolder {
  id: string
  name: string
  parentId?: string
  color?: string
  assetCount: number
  createdAt: Date
}
```

**Properties:**
- `id`: Folder identifier
- `name`: Folder name
- `parentId`: Optional parent folder ID
- `color`: Folder color for visual identification
- `assetCount`: Number of assets in the folder
- `createdAt`: Folder creation timestamp

## 👥 Collaboration Types

### CollaboratorUser Interface
Represents a user collaborating on a design.

```typescript
export interface CollaboratorUser {
  id: string
  name: string
  email: string
  avatar?: string
  color: string
  isOnline: boolean
  lastSeen: Date
  cursor?: { x: number; y: number }
  selection?: string[]
}
```

**Properties:**
- `id`: User identifier
- `name`: User display name
- `email`: User email address
- `avatar`: Optional user avatar image
- `color`: User's cursor/selection color
- `isOnline`: Whether user is currently online
- `lastSeen`: Last activity timestamp
- `cursor`: Current cursor position
- `selection`: Currently selected element IDs

### Comment Interface
Represents a comment on a design element.

```typescript
export interface Comment {
  id: string
  userId: string
  content: string
  x: number
  y: number
  elementId?: string
  createdAt: Date
  updatedAt: Date
  resolved: boolean
  replies: CommentReply[]
  reactions: CommentReaction[]
}
```

**Properties:**
- `id`: Comment identifier
- `userId`: Comment author ID
- `content`: Comment text content
- `x`, `y`: Comment position on canvas
- `elementId`: Optional associated element ID
- `createdAt`: Comment creation timestamp
- `updatedAt`: Last modification timestamp
- `resolved`: Whether comment is resolved
- `replies`: Array of reply comments
- `reactions`: Array of user reactions

### CommentReply Interface
Represents a reply to a comment.

```typescript
export interface CommentReply {
  id: string
  userId: string
  content: string
  createdAt: Date
}
```

### CommentReaction Interface
Represents a user reaction to a comment.

```typescript
export interface CommentReaction {
  id: string
  userId: string
  emoji: string
}
```

### CollaborationEvent Interface
Represents a collaboration activity event.

```typescript
export interface CollaborationEvent {
  id: string
  type: "element_update" | "element_create" | "element_delete" | "selection_change" | "cursor_move"
  userId: string
  timestamp: Date
  data: any
}
```

**Properties:**
- `id`: Event identifier
- `type`: Type of collaboration event
- `userId`: User who triggered the event
- `timestamp`: Event timestamp
- `data`: Event-specific data payload

## 🔄 Export & Publishing Types

### ExportOptions Interface
Configuration options for design exports.

```typescript
export interface ExportOptions {
  format: "png" | "svg" | "pdf" | "html" | "css" | "react" | "json" | "design-tokens"
  quality?: number
  scale?: number
  includeBackground?: boolean
  responsive?: boolean
  framework?: "react" | "vue" | "vanilla"
  cssFramework?: "tailwind" | "css-modules" | "styled-components" | "vanilla"
  exportSelection?: boolean
  exportFrames?: string[]
}
```

**Properties:**
- `format`: Export file format
- `quality`: Export quality (0-1 for raster formats)
- `scale`: Export scale multiplier
- `includeBackground`: Whether to include background
- `responsive`: Whether to export responsive code
- `framework`: Target framework for code generation
- `cssFramework`: CSS framework for styling
- `exportSelection`: Whether to export only selected elements
- `exportFrames`: Specific frame IDs to export

### ExportResult Interface
Result of an export operation.

```typescript
export interface ExportResult {
  success: boolean
  data?: string | Blob
  filename: string
  error?: string
}
```

**Properties:**
- `success`: Whether export was successful
- `data`: Exported data (string or blob)
- `filename`: Suggested filename for download
- `error`: Error message if export failed

### PublishedProject Interface
Represents a published design project.

```typescript
export interface PublishedProject {
  id: string
  name: string
  description?: string
  url: string
  customDomain?: string
  isPublic: boolean
  isPasswordProtected: boolean
  password?: string
  allowComments: boolean
  allowDownloads: boolean
  seoTitle?: string
  seoDescription?: string
  seoImage?: string
  version: number
  publishedAt: Date
  updatedAt: Date
  views: number
  analytics: {
    totalViews: number
    uniqueVisitors: number
    averageTime: number
    bounceRate: number
    referrers: { source: string; count: number }[]
    countries: { country: string; count: number }[]
  }
  embedSettings: {
    allowEmbed: boolean
    embedWidth: number
    embedHeight: number
    showBranding: boolean
  }
}
```

### ShareLink Interface
Represents a shareable link to a design.

```typescript
export interface ShareLink {
  id: string
  projectId: string
  name: string
  url: string
  permissions: "view" | "comment" | "edit"
  expiresAt?: Date
  isActive: boolean
  accessCount: number
  createdAt: Date
}
```

## 🎨 UI & Styling Types

### TypographyStyle Interface
Defines typography presets and styles.

```typescript
export interface TypographyStyle {
  id: string
  name: string
  category: "heading" | "body" | "caption" | "custom"
  properties: {
    fontSize: number
    fontFamily: string
    fontWeight: string
    lineHeight: number
    letterSpacing: number
    textTransform?: "none" | "uppercase" | "lowercase" | "capitalize"
    fontStyle?: "normal" | "italic" | "oblique"
    textDecoration?: "none" | "underline" | "overline" | "line-through"
  }
  description?: string
}
```

### Interaction Interface
Defines user interaction behaviors.

```typescript
export interface Interaction {
  id: string
  type: "click" | "hover" | "scroll" | "key"
  target: string
  action: "navigate" | "show" | "hide" | "animate" | "custom"
  properties: Record<string, any>
}
```

## 🔧 Operational Transform Types

### Operation Interface
Represents a collaborative editing operation.

```typescript
export interface Operation {
  id: string
  type: "insert" | "delete" | "retain" | "update"
  position?: number
  length?: number
  content?: any
  elementId?: string
  property?: string
  value?: any
  userId: string
  timestamp: number
}
```

**Properties:**
- `id`: Operation identifier
- `type`: Operation type
- `position`: Position in document/element
- `length`: Length of affected content
- `content`: Content to insert
- `elementId`: Target element ID
- `property`: Property to update
- `value`: New property value
- `userId`: User who performed the operation
- `timestamp`: Operation timestamp

## 📚 Usage Guidelines

### Type Safety Best Practices
1. **Always use interfaces** for object shapes
2. **Use union types** for limited value sets
3. **Make optional properties explicit** with `?`
4. **Use generic types** for reusable data structures
5. **Extend interfaces** rather than duplicating them

### Example Usage
```typescript
// Creating a new design element
const newElement: DesignElement = {
  id: `element-${Date.now()}`,
  type: "rectangle",
  x: 100,
  y: 100,
  width: 200,
  height: 150,
  fill: "#3B82F6",
  stroke: "#1E40AF",
  strokeWidth: 2
}

// Working with components
const component: Component = {
  id: "btn-primary",
  name: "Primary Button",
  category: "ui",
  elements: [newElement],
  createdAt: new Date(),
  updatedAt: new Date()
}

// Managing responsive state
const responsiveState: ResponsiveState = {
  breakpoints: [
    { id: "mobile", name: "Mobile", width: 375, isDefault: true },
    { id: "tablet", name: "Tablet", width: 768 },
    { id: "desktop", name: "Desktop", width: 1200 }
  ],
  activeBreakpoint: "desktop",
  showBreakpointOverlay: true,
  breakpointFrames: [],
  activeFrameId: null
}
```

### Type Guards
```typescript
// Check if element is a frame
function isFrame(element: DesignElement): element is DesignElement & { isFrame: true } {
  return element.isFrame === true
}

// Check if element has text
function hasText(element: DesignElement): element is DesignElement & { text: string } {
  return element.type === "text" && typeof element.text === "string"
}

// Filter elements by type
function getElementsByType<T extends DesignElement["type"]>(
  elements: DesignElement[],
  type: T
): Extract<DesignElement, { type: T }>[] {
  return elements.filter((el): el is Extract<DesignElement, { type: T }> => el.type === type)
}
```

## 🔄 Type Evolution

### Adding New Types
1. **Define the interface** in the appropriate section
2. **Add JSDoc comments** for documentation
3. **Update related interfaces** if necessary
4. **Add validation** where appropriate
5. **Update tests** to cover new types

### Breaking Changes
1. **Version the types** when making breaking changes
2. **Provide migration guides** for major changes
3. **Use deprecation warnings** for gradual transitions
4. **Maintain backward compatibility** when possible

## 📚 Additional Resources

- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [TypeScript Design Patterns](https://github.com/typescript-eslint/typescript-eslint)
- [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/)
- [TypeScript Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
