export interface DesignElement {
  id: string
  type:
    | "rectangle"
    | "circle"
    | "line"
    | "text"
    | "frame"
    | "group"
    | "icon"
    | "path"
    | "bezier"
    | "image"
    | "component"
    | "button"
    | "input"
    | "select"
    | "textarea"
    | "checkbox"
    | "radio"
    | "switch"
    | "card"
    | "badge"
    | "alert"
    | "progress"
    | "avatar"
    | "separator"
    | "tabs"
    | "accordion"
    | "dialog"
    | "tooltip"
  x: number
  y: number
  width: number
  height: number
  fill?: string
  stroke?: string
  strokeWidth?: number
  text?: string
  fontSize?: number
  fontFamily?: string
  fontWeight?: string
  textAlign?: "left" | "center" | "right" | "justify"
  lineHeight?: number
  letterSpacing?: number
  textDecoration?: "none" | "underline" | "overline" | "line-through"
  textTransform?: "none" | "uppercase" | "lowercase" | "capitalize"
  textShadow?: {
    offsetX: number
    offsetY: number
    blurRadius: number
    color: string
  }
  textStroke?: {
    width: number
    color: string
  }
  fontStyle?: "normal" | "italic" | "oblique"
  textIndent?: number
  wordSpacing?: number
  whiteSpace?: "normal" | "nowrap" | "pre" | "pre-wrap" | "pre-line"
  textOverflow?: "clip" | "ellipsis"
  writingMode?: "horizontal-tb" | "vertical-rl" | "vertical-lr"
  // Typography style system
  typographyStyleId?: string
  // Additional text properties
  strokeStyle?: "solid" | "dashed" | "dotted"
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
  pathData?: string // SVG path data
  points?: Array<{ x: number; y: number; type?: "move" | "line" | "curve" }> // For bezier curves and paths
  controlPoints?: Array<{ x: number; y: number }> // Bezier control points
  closed?: boolean // Whether path is closed
  isEditingNodes?: boolean // Whether currently in node editing mode
  assetId?: string // Reference to asset in asset manager
  src?: string // Image source URL
  alt?: string // Image alt text
  objectFit?: "fill" | "contain" | "cover" | "none" | "scale-down"
  objectPosition?: string
  // Component system properties
  componentId?: string
  isComponentInstance?: boolean
  componentElements?: DesignElement[]
  // shadcn/ui specific properties
  shadcnType?: string
  shadcnVariant?: string
  shadcnSize?: string
  inputType?: string
  selectOptions?: string[]
  checkboxSize?: number
  radioSize?: number
  switchWidth?: number
  switchHeight?: number
  cardContent?: string
  alertDescription?: string
  progressValue?: number
  progressBarWidth?: number
  separatorOrientation?: "horizontal" | "vertical"
  tabsList?: string[]
  activeTab?: number
  tabHeight?: number
  accordionItems?: Array<{ title: string; content: string }>
  dialogDescription?: string
  tooltipContent?: string
  tooltipPosition?: "top" | "bottom" | "left" | "right"
  // Common properties for shadcn components
  placeholder?: string
  checked?: boolean
  value?: string
  rows?: number
  // Additional properties
  filter?: string
  locked?: boolean
  animations?: any[]
  responsiveProperties?: Record<string, Partial<DesignElement>>
}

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

export const defaultTypographyStyles: TypographyStyle[] = [
  {
    id: "heading-1",
    name: "Heading 1",
    category: "heading",
    properties: {
      fontSize: 48,
      fontFamily: "Arial",
      fontWeight: "700",
      lineHeight: 1.2,
      letterSpacing: -0.5,
    },
  },
  {
    id: "heading-2",
    name: "Heading 2",
    category: "heading",
    properties: {
      fontSize: 36,
      fontFamily: "Arial",
      fontWeight: "600",
      lineHeight: 1.3,
      letterSpacing: -0.25,
    },
  },
  {
    id: "heading-3",
    name: "Heading 3",
    category: "heading",
    properties: {
      fontSize: 24,
      fontFamily: "Arial",
      fontWeight: "600",
      lineHeight: 1.4,
      letterSpacing: 0,
    },
  },
  {
    id: "body-large",
    name: "Body Large",
    category: "body",
    properties: {
      fontSize: 18,
      fontFamily: "Arial",
      fontWeight: "400",
      lineHeight: 1.6,
      letterSpacing: 0,
    },
  },
  {
    id: "body-regular",
    name: "Body Regular",
    category: "body",
    properties: {
      fontSize: 16,
      fontFamily: "Arial",
      fontWeight: "400",
      lineHeight: 1.5,
      letterSpacing: 0,
    },
  },
  {
    id: "body-small",
    name: "Body Small",
    category: "body",
    properties: {
      fontSize: 14,
      fontFamily: "Arial",
      fontWeight: "400",
      lineHeight: 1.4,
      letterSpacing: 0.1,
    },
  },
  {
    id: "caption",
    name: "Caption",
    category: "caption",
    properties: {
      fontSize: 12,
      fontFamily: "Arial",
      fontWeight: "400",
      lineHeight: 1.3,
      letterSpacing: 0.4,
      textTransform: "uppercase",
    },
  },
]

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

export interface ResponsiveBreakpoint {
  id: string
  name: string
  width: number
  height?: number
  isDefault?: boolean
  icon?: string
}

export interface FramePreset {
  id: string
  name: string
  width: number
  height: number
  category: string
}

export const createAssetFromFile = async (file: File): Promise<import("./asset-manager").Asset> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      const url = e.target?.result as string

      // Create image to get dimensions
      if (file.type.startsWith("image/")) {
        const img = new Image()
        img.onload = () => {
          resolve({
            id: `asset-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            name: file.name.replace(/\.[^/.]+$/, ""), // Remove extension
            type: "image",
            category: "images",
            url,
            thumbnail: url,
            metadata: {
              size: file.size,
              dimensions: { width: img.width, height: img.height },
              format: file.type.split("/")[1].toUpperCase(),
              tags: [],
              description: `Uploaded ${file.type} image`,
              createdAt: new Date(),
              updatedAt: new Date(),
              usage: 0,
            },
            isFavorite: false,
            isShared: false,
          })
        }
        img.onerror = () => reject(new Error("Failed to load image"))
        img.src = url
      } else {
        // For non-image files
        resolve({
          id: `asset-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name: file.name.replace(/\.[^/.]+$/, ""),
          type: "image", // Default to image for now
          category: "images",
          url,
          metadata: {
            size: file.size,
            format: file.type.split("/")[1]?.toUpperCase() || "UNKNOWN",
            tags: [],
            description: `Uploaded ${file.type} file`,
            createdAt: new Date(),
            updatedAt: new Date(),
            usage: 0,
          },
          isFavorite: false,
          isShared: false,
        })
      }
    }

    reader.onerror = () => reject(new Error("Failed to read file"))
    reader.readAsDataURL(file)
  })
}

export const distanceToLine = (px: number, py: number, x1: number, y1: number, x2: number, y2: number): number => {
  const A = px - x1
  const B = py - y1
  const C = x2 - x1
  const D = y2 - y1

  const dot = A * C + B * D
  const lenSq = C * C + D * D
  let param = -1
  if (lenSq !== 0) {
    param = dot / lenSq
  }

  let xx, yy

  if (param < 0) {
    xx = x1
    yy = y1
  } else if (param > 1) {
    xx = x2
    yy = y2
  } else {
    xx = x1 + param * C
    yy = y1 + param * D
  }

  const dx = px - xx
  const dy = py - yy
  return Math.sqrt(dx * dx + dy * dy)
}
