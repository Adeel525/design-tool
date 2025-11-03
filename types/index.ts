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
  // Form validation
  validationMessage?: string
  validity?: {
    valid: boolean
    valueMissing: boolean
    typeMismatch: boolean
    patternMismatch: boolean
    tooLong: boolean
    tooShort: boolean
    rangeUnderflow: boolean
    rangeOverflow: boolean
    stepMismatch: boolean
    badInput: boolean
    customError: boolean
  }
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
  wordSpacing?: number
  textIndent?: number
  
  // Layer and z-index properties
  zIndex?: number
  
  // Layout properties
  layoutMode?: "none" | "horizontal" | "vertical" | "grid"
  layoutGap?: number
  layoutWrap?: "nowrap" | "wrap"
  layoutJustifyContent?: "flex-start" | "center" | "flex-end" | "space-between" | "space-around" | "space-evenly"
  layoutAlignItems?: "flex-start" | "center" | "flex-end" | "stretch" | "baseline"
  layoutPadding?: {
    top: number
    right: number
    bottom: number
    left: number
  }
  
  // Grid properties
  gridColumns?: number
  gridRows?: number
  gridColumnGap?: number
  gridRowGap?: number
  
  // Constraints
  constraints?: {
    horizontal: "left" | "right" | "center" | "left-right" | "scale"
    vertical: "top" | "bottom" | "center" | "top-bottom" | "scale"
  }
  
  // Responsive properties
  responsive?: Record<string, {
    width?: number
    height?: number
    fontSize?: number
    visible?: boolean
  }>
  
  // Image filter properties
  brightness?: number
  contrast?: number
  saturation?: number
  blur?: number
  hueRotate?: number
  
  // Box shadow
  boxShadow?: string
  
  // Interactions
  interactions?: Interaction[]
  
  // Typography style reference
  typographyStyleId?: string

}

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

export interface FramePreset {
  id: string
  name: string
  width: number
  height: number
  category: string
}

export interface ResponsiveBreakpoint {
  id: string
  name: string
  width: number
  height?: number
  isDefault?: boolean
  icon?: string
}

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
  parentFrameId?: string // For frame duplication tracking
}

export interface ResponsiveState {
  breakpoints: ResponsiveBreakpoint[]
  activeBreakpoint: string
  showBreakpointOverlay: boolean
  breakpointFrames: BreakpointFrame[]
  activeFrameId: string | null
}

export interface Component {
  id: string
  name: string
  category: string
  elements: DesignElement[]
  thumbnail?: string
  createdAt: Date
  updatedAt: Date
}

export interface Keyframe {
  id: string
  time: number
  properties: Partial<DesignElement>
}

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

export interface Transition {
  id: string
  name: string
  fromElementId: string
  toElementId: string
  trigger: "click" | "hover" | "scroll" | "time"
  animation: Animation
  conditions?: Record<string, any>
}

export interface Interaction {
  id: string
  trigger: string
  action: string
  targetFrame?: string
}

export interface ScrollInteraction {
  id: string
  elementId: string
  trigger: "scroll-into-view" | "scroll-progress" | "scroll-direction"
  animation: Animation
  scrollRange?: { start: number; end: number }
}
