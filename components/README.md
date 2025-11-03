# Components Directory

This directory contains all the React components that make up the Design Tool application. Each component is designed to be modular, reusable, and follows React best practices.

## 🎨 Core Design Components

### Canvas (`canvas.tsx`)
The main canvas component that serves as the design workspace.

**Features:**
- HTML5 Canvas rendering engine
- Multi-tool support (select, draw, text, etc.)
- Zoom, pan, and viewport management
- Real-time element manipulation
- Keyboard shortcuts and mouse interactions
- Responsive breakpoint support

**Key Props:**
- `elements`: Array of design elements to render
- `selectedElementIds`: Currently selected elements
- `selectedTool`: Active design tool
- `onElementsChange`: Callback for element updates
- `onSelectionChange`: Callback for selection changes

**Usage:**
```tsx
<Canvas
  elements={designElements}
  selectedElementIds={selectedIds}
  selectedTool="select"
  onElementsChange={handleElementsChange}
  onSelectionChange={handleSelectionChange}
/>
```

### Tools Panel (`tools-panel.tsx`)
The main toolbar providing access to all design tools and actions.

**Features:**
- Selection and manipulation tools
- Drawing and shape tools
- Text and typography tools
- Component and asset tools
- Prototyping and export tools
- Keyboard shortcuts display

**Tool Categories:**
- **Selection Tools**: Select (V), Hand Tool (H)
- **Vector Tools**: Pen Tool (P), Bezier Curve (B), Node Edit Tool (A)
- **Shape Tools**: Rectangle (R), Circle (C), Triangle, Star, Hexagon, Line (L)
- **Main Tools**: Text (T), Image (I), Icon
- **Action Tools**: Move, Rotate, Copy, Delete

**Usage:**
```tsx
<ToolsPanel
  selectedTool="select"
  onToolSelect={setSelectedTool}
  onCreateComponent={handleCreateComponent}
  canCreateComponent={selectedElements.length > 0}
/>
```

### Properties Panel (`properties-panel.tsx`)
Comprehensive panel for editing element properties and attributes.

**Features:**
- Position and size controls
- Appearance and styling options
- Typography and text properties
- Effects and animations
- Responsive properties
- Element states management

**Property Sections:**
- **Position**: X, Y coordinates, width, height
- **Appearance**: Fill, stroke, opacity, rotation
- **Typography**: Font family, size, weight, alignment
- **Effects**: Shadows, gradients, borders
- **Responsive**: Breakpoint-specific properties
- **States**: Hover, pressed, focused states

**Usage:**
```tsx
<PropertiesPanel
  selectedElements={selectedElements}
  onUpdateElement={handleUpdateElement}
  onAddAnimation={handleAddAnimation}
  responsiveState={responsiveState}
/>
```

### Layers Panel (`layers-panel.tsx`)
Hierarchical layer management for organizing design elements.

**Features:**
- Tree-view layer hierarchy
- Element visibility controls
- Lock/unlock functionality
- Drag and drop reordering
- Group management
- Search and filtering

**Layer Operations:**
- Show/hide elements
- Lock/unlock elements
- Rename elements
- Delete elements
- Group/ungroup elements
- Expand/collapse groups

**Usage:**
```tsx
<LayersPanel
  elements={designElements}
  groups={elementGroups}
  selectedElementIds={selectedIds}
  onSelectionChange={handleSelectionChange}
  onElementsReorder={handleReorder}
/>
```

## 🧩 Component System

### Component Manager (`component-manager.tsx`)
Manages the creation, editing, and organization of reusable components.

**Features:**
- Component creation from selected elements
- Component library organization
- Category-based classification
- Component editing and duplication
- Thumbnail generation

**Component Categories:**
- UI components
- Layout components
- Navigation components
- Form components
- Media components
- Other components

**Usage:**
```tsx
<ComponentManager
  components={componentLibrary}
  selectedElements={selectedElements}
  onCreateComponent={handleCreateComponent}
  onEditComponent={handleEditComponent}
  onDeleteComponent={handleDeleteComponent}
/>
```

### Component Breadcrumb (`component-breadcrumb.tsx`)
Navigation breadcrumb for component editing mode.

**Features:**
- Shows current editing context
- Quick navigation back to main canvas
- Visual indication of component mode
- Exit component mode button

**Usage:**
```tsx
<ComponentBreadcrumb
  isComponentMode={isEditingComponent}
  currentComponent={activeComponent}
  onExitComponentMode={handleExitComponent}
/>
```

## 🎭 Animation & Prototyping

### Smart Animate (`smart-animate.tsx`)
AI-powered animation system for automatic transition generation.

**Features:**
- Automatic element matching between states
- Property difference detection
- Animation generation and optimization
- Performance monitoring
- Easing and timing controls

**Animation Types:**
- Position animations
- Size and scale animations
- Opacity and color transitions
- Rotation and transform animations
- Custom keyframe animations

**Usage:**
```tsx
const { createSmartTransition, executeSmartTransition } = useSmartAnimate()

const transition = createSmartTransition(fromElements, toElements)
executeSmartTransition(transition)
```

### Animation Controls (`animation-controls.tsx`)
Comprehensive animation creation and editing interface.

**Features:**
- Animation presets (fade, slide, scale, etc.)
- Custom keyframe editing
- Easing function selection
- Duration and delay controls
- Iteration and loop settings
- Real-time preview

**Animation Presets:**
- Fade In/Out
- Slide In/Out (all directions)
- Scale In/Out
- Rotate In
- Bounce In
- Custom animations

**Usage:**
```tsx
<AnimationControls
  selectedElements={selectedElements}
  onAddAnimation={handleAddAnimation}
  onPlayAnimation={handlePlayAnimation}
  isPlaying={isAnimationPlaying}
/>
```

### Element States Manager (`element-states-manager.tsx`)
Manages element states and state transitions for prototyping.

**Features:**
- Default state management
- Hover, pressed, focused states
- Custom state creation
- State property editing
- Transition configuration
- State preview and testing

**Default States:**
- Default state
- Hover state
- Pressed state
- Focused state
- Disabled state
- Custom states

**Usage:**
```tsx
<ElementStatesManager
  selectedElement={selectedElement}
  onUpdateElement={handleUpdateElement}
  onCreateTransition={handleCreateTransition}
/>
```

### Transition Editor (`transition-editor.tsx`)
Editor for creating and managing state transitions.

**Features:**
- Transition trigger configuration
- Easing function selection
- Duration and delay settings
- Condition-based transitions
- Transition preview
- Transition management

**Trigger Types:**
- Click triggers
- Hover triggers
- Timer triggers
- Scroll triggers
- Key press triggers

**Usage:**
```tsx
<TransitionEditor
  transitions={elementTransitions}
  onUpdateTransition={handleUpdateTransition}
  onDeleteTransition={handleDeleteTransition}
  onPreviewTransition={handlePreviewTransition}
/>
```

### Prototyping Canvas (`prototyping-canvas.tsx`)
Interactive canvas for testing prototypes and interactions.

**Features:**
- State transition testing
- Interaction logging
- Animation playback
- Performance monitoring
- User interaction simulation

**Usage:**
```tsx
<PrototypingCanvas
  elements={designElements}
  elementStates={elementStates}
  transitions={stateTransitions}
  onUpdateElement={handleUpdateElement}
  isActive={isPrototypingMode}
/>
```

## 🖼️ Asset Management

### Asset Manager (`asset-manager.tsx`)
Comprehensive asset library and management system.

**Features:**
- Asset import and organization
- Category-based filtering
- Search and tagging
- Thumbnail generation
- Asset metadata tracking
- Drag and drop support

**Asset Types:**
- Images (PNG, JPG, SVG)
- Icons (various icon libraries)
- Colors and palettes
- Typography and fonts
- Components and templates

**Usage:**
```tsx
<AssetManager
  assets={projectAssets}
  onAssetsChange={handleAssetsChange}
  onAssetSelect={handleAssetSelect}
  onClose={handleClose}
/>
```

## 🔄 Export & Publishing

### Export Dialog (`export-dialog.tsx`)
User interface for configuring and executing exports.

**Features:**
- Multiple export formats
- Quality and scale options
- Framework-specific code generation
- Export selection options
- Batch export support

**Export Formats:**
- PNG images
- SVG vectors
- HTML/CSS
- React components
- Design tokens
- CSS variables

**Usage:**
```tsx
<ExportDialog
  open={showExportDialog}
  onOpenChange={setShowExportDialog}
  onExport={handleExport}
  onDownload={handleDownload}
  hasSelection={hasSelectedElements}
/>
```

### Export Engine (`export-engine.tsx`)
Core export functionality and code generation.

**Features:**
- Multi-format export support
- Code generation for various frameworks
- Design token extraction
- Responsive code generation
- Asset optimization

**Supported Frameworks:**
- React
- Vue
- Vanilla JavaScript
- CSS frameworks (Tailwind, CSS Modules, Styled Components)

**Usage:**
```tsx
const exportEngine = new ExportEngine(canvasRef.current)
const result = await exportEngine.exportToReact(elements, options)
```

### Publishing System (`publishing-system.tsx`)
Platform for sharing and publishing designs.

**Features:**
- Project publishing
- Share link generation
- Privacy and permission controls
- Analytics and tracking
- Custom domain support
- Embed settings

**Publishing Options:**
- Public sharing
- Password protection
- Comment permissions
- Download permissions
- SEO optimization
- Analytics tracking

**Usage:**
```tsx
<PublishingSystem
  open={showPublishingDialog}
  onOpenChange={setShowPublishingDialog}
  elements={designElements}
  projectName={projectName}
  onPublish={handlePublish}
  onCreateShareLink={handleCreateShareLink}
/>
```

## 👥 Collaboration

### Collaboration System (`collaboration-system.tsx`)
Real-time collaboration features for team design work.

**Features:**
- Live user cursors and selections
- Real-time element updates
- Comment and feedback system
- User presence indicators
- Conflict resolution
- Activity logging

**Collaboration Features:**
- Multi-user editing
- Live cursors
- Selection sharing
- Comment threads
- Reaction system
- User management

**Usage:**
```tsx
<CollaborationSystem
  projectId={currentProjectId}
  userId={currentUserId}
  onUserJoin={handleUserJoin}
  onUserLeave={handleUserLeave}
/>
```

### Operational Transform (`operational-transform.tsx`)
Conflict resolution system for concurrent editing.

**Features:**
- Operation transformation
- Conflict detection
- Last-write-wins resolution
- Operation history tracking
- Timestamp-based ordering

**Operation Types:**
- Insert operations
- Delete operations
- Update operations
- Retain operations

**Usage:**
```tsx
const ot = new OperationalTransform()
const transformedOps = OperationalTransform.transform(op1, op2)
ot.applyOperation(transformedOps[0], elementMap)
```

## 🎨 UI Components

### Theme Provider (`theme-provider.tsx`)
Theme management and dark/light mode support.

**Features:**
- Next.js theme integration
- Dark/light mode switching
- Theme persistence
- CSS variable management

**Usage:**
```tsx
<ThemeProvider attribute="class" defaultTheme="system" enableSystem>
  {children}
</ThemeProvider>
```

## 📁 Utility Components

### Utils (`utils.tsx`)
Shared utility functions and type definitions.

**Features:**
- Common utility functions
- Type definitions
- Helper functions
- Constants and presets

**Key Utilities:**
- Element manipulation helpers
- Geometry calculations
- Color utilities
- Typography presets
- Animation helpers

## 🔧 Development Guidelines

### Component Structure
- Use TypeScript interfaces for props
- Implement proper error boundaries
- Follow React hooks best practices
- Use memoization for performance
- Implement proper cleanup in useEffect

### State Management
- Use local state for component-specific data
- Lift state up for shared data
- Implement proper state updates
- Use callbacks for parent communication

### Performance
- Implement React.memo for expensive components
- Use useCallback and useMemo appropriately
- Optimize re-renders
- Implement virtual scrolling for large lists

### Accessibility
- Include proper ARIA labels
- Implement keyboard navigation
- Ensure color contrast compliance
- Provide alternative text for images

### Testing
- Write unit tests for components
- Test user interactions
- Mock external dependencies
- Test error states and edge cases

## 📚 Additional Resources

- [React Documentation](https://react.dev/)
- [Next.js Documentation](https://nextjs.org/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Radix UI Documentation](https://www.radix-ui.com/)
