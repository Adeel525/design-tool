# shadcn/ui Components Feature

The Design Tool now includes a comprehensive set of shadcn/ui components that allow users to quickly build professional websites by dragging and dropping pre-built, styled components. This feature provides beautiful, accessible components that are easy to customize and edit.

## 🚀 Quick Start

1. **Open the shadcn/ui Components Panel**: Click on the shadcn/ui Components dropdown in the tools panel
2. **Select a Component**: Choose from buttons, inputs, cards, and more
3. **Place on Canvas**: Click anywhere on the canvas to place the component
4. **Customize**: Use the properties panel to modify styling, variants, and behavior
5. **Export**: Generate clean, styled HTML/CSS code for your website

## 🎨 Available shadcn/ui Components

### Form Components

#### Button
- **Variants**: default, destructive, outline, secondary, ghost, link
- **Sizes**: sm, default, lg, icon
- **Features**: Professional styling, hover effects, accessibility
- **Use Cases**: Call-to-action buttons, form submissions, navigation

```typescript
const button = ShadcnComponentFactory.createButton("Click Me", "default", "default")
```

#### Input
- **Types**: text, email, password, number, tel, url, search
- **Sizes**: sm, default, lg
- **Features**: Placeholder text, validation states, focus styles
- **Use Cases**: Form inputs, search fields, data entry

```typescript
const input = ShadcnComponentFactory.createInput("Enter text...", "text", "default")
```

#### Textarea
- **Sizes**: sm, default
- **Features**: Resizable, placeholder text, multiple rows
- **Use Cases**: Comments, descriptions, long-form content

```typescript
const textarea = ShadcnComponentFactory.createTextarea("Enter text here...", 4, "default")
```

#### Select
- **Sizes**: sm, default, lg
- **Features**: Dropdown arrow, placeholder text, option list
- **Use Cases**: Category selection, form options, user preferences

```typescript
const select = ShadcnComponentFactory.createSelect("Select option...", ["Option 1", "Option 2"], "default")
```

#### Checkbox
- **Sizes**: sm, default
- **Features**: Square checkbox, label text, checked state
- **Use Cases**: Terms acceptance, feature selection, form validation

```typescript
const checkbox = ShadcnComponentFactory.createCheckbox("Accept terms", false, "default")
```

#### Radio Button
- **Sizes**: sm, default
- **Features**: Circular radio button, label text, value binding
- **Use Cases**: Single choice questions, plan selection, options

```typescript
const radio = ShadcnComponentFactory.createRadio("Select plan", "basic", false, "default")
```

#### Switch
- **Sizes**: sm, default, lg
- **Features**: Toggle switch, on/off state, smooth animation
- **Use Cases**: Settings toggles, feature switches, boolean options

```typescript
const switch = ShadcnComponentFactory.createSwitch("Enable notifications", false, "default")
```

### Layout Components

#### Card
- **Variants**: default, outline
- **Features**: Title, content, border styling, rounded corners
- **Use Cases**: Content containers, product cards, information displays

```typescript
const card = ShadcnComponentFactory.createCard("Card Title", "Card content goes here.", "default")
```

#### Badge
- **Variants**: default, secondary, destructive, outline
- **Features**: Small size, colored backgrounds, text styling
- **Use Cases**: Status indicators, labels, small tags

```typescript
const badge = ShadcnComponentFactory.createBadge("New", "default")
```

#### Alert
- **Variants**: default, destructive
- **Features**: Title, description, colored backgrounds, icons
- **Use Cases**: Notifications, warnings, information displays

```typescript
const alert = ShadcnComponentFactory.createAlert("Important", "This is an important message.", "default")
```

#### Progress
- **Sizes**: sm, default, lg
- **Features**: Progress bar, percentage value, animated fill
- **Use Cases**: Loading indicators, progress tracking, completion status

```typescript
const progress = ShadcnComponentFactory.createProgress(75, "default")
```

#### Avatar
- **Sizes**: sm, default, lg
- **Features**: Circular design, initials, image support
- **Use Cases**: User profiles, team members, profile pictures

```typescript
const avatar = ShadcnComponentFactory.createAvatar("default")
```

#### Separator
- **Orientation**: horizontal, vertical
- **Sizes**: sm, default, lg
- **Features**: Clean lines, spacing, visual separation
- **Use Cases**: Content dividers, section separators, visual hierarchy

```typescript
const separator = ShadcnComponentFactory.createSeparator("horizontal", "default")
```

### Interactive Components

#### Tabs
- **Sizes**: sm, default, lg
- **Features**: Multiple tabs, active state, content switching
- **Use Cases**: Content organization, navigation, feature sections

```typescript
const tabs = ShadcnComponentFactory.createTabs(["Tab 1", "Tab 2", "Tab 3"], "default")
```

#### Accordion
- **Features**: Collapsible sections, titles, content
- **Use Cases**: FAQs, content organization, expandable information

```typescript
const accordion = ShadcnComponentFactory.createAccordion([
  { title: "Section 1", content: "Content for section 1" },
  { title: "Section 2", content: "Content for section 2" }
])
```

#### Dialog
- **Sizes**: sm, default, lg
- **Features**: Modal window, title, description, overlay
- **Use Cases**: Confirmations, forms, detailed information

```typescript
const dialog = ShadcnComponentFactory.createDialog("Confirm Action", "Are you sure you want to proceed?", "default")
```

#### Tooltip
- **Positions**: top, bottom, left, right
- **Features**: Hover activation, content display, positioning
- **Use Cases**: Help text, additional information, user guidance

```typescript
const tooltip = ShadcnComponentFactory.createTooltip("Help", "Click to get more information", "top")
```

## 🎯 Use Cases

### 1. **Landing Pages**
- Use cards for feature highlights
- Add buttons for call-to-action
- Include progress bars for completion
- Use alerts for important messages

### 2. **Contact Forms**
- Input fields for user data
- Textarea for messages
- Checkbox for terms acceptance
- Submit button with proper styling

### 3. **Dashboard Interfaces**
- Cards for data displays
- Progress bars for metrics
- Tabs for content organization
- Badges for status indicators

### 4. **E-commerce Sites**
- Product cards with images
- Form inputs for search
- Buttons for actions
- Progress indicators for checkout

### 5. **Admin Panels**
- Form components for data entry
- Alert components for notifications
- Progress bars for operations
- Tabs for different sections

## 🔧 Customization Options

### Component Variants
- **Button**: 6 variants (default, destructive, outline, secondary, ghost, link)
- **Badge**: 4 variants (default, secondary, destructive, outline)
- **Alert**: 2 variants (default, destructive)
- **Card**: 2 variants (default, outline)

### Size Options
- **Small (sm)**: Compact components for tight spaces
- **Default**: Standard sizing for most use cases
- **Large (lg)**: Prominent components for emphasis
- **Icon**: Square components for icon-only buttons

### Styling Properties
- **Colors**: Background, text, border colors
- **Typography**: Font family, size, weight, line height
- **Layout**: Width, height, padding, margins
- **Effects**: Border radius, shadows, opacity
- **Positioning**: X, Y coordinates, rotation

### shadcn-specific Properties
- **Component Type**: Identifies the shadcn component
- **Variant**: Component style variant
- **Size**: Component size option
- **State**: Checked, selected, active states
- **Content**: Text, options, descriptions

## 📱 Responsive Behavior

### Mobile Optimization
- Components automatically adjust to mobile breakpoints
- Touch-friendly sizing for interactive elements
- Proper spacing for mobile viewing
- Optimized typography for small screens

### Breakpoint Management
- Switch between mobile, tablet, and desktop views
- Preview how components look on different devices
- Adjust properties for specific breakpoints
- Maintain consistency across screen sizes

## 🚀 Export Features

### HTML Generation
- Clean, semantic HTML code
- Proper HTML5 structure
- Accessible markup
- SEO-friendly elements

### CSS Generation
- Tailwind CSS classes
- Custom CSS properties
- Responsive styles
- Modern CSS features

### shadcn Integration
- Component-specific styling
- Variant-based CSS
- Size-responsive classes
- Theme-aware colors

## 💡 Best Practices

### 1. **Component Selection**
- Choose appropriate components for your use case
- Use consistent variants across similar elements
- Maintain proper sizing hierarchy
- Consider accessibility requirements

### 2. **Layout Design**
- Group related components logically
- Use cards for content containers
- Implement proper spacing between elements
- Create visual hierarchy with sizes and variants

### 3. **User Experience**
- Use appropriate button variants for actions
- Implement proper form validation
- Provide clear feedback with alerts
- Use progress indicators for long operations

### 4. **Accessibility**
- Include proper labels for form elements
- Use semantic HTML structure
- Implement keyboard navigation
- Provide alternative text for visual elements

## 🔄 Workflow Integration

### 1. **Design Phase**
- Create wireframes with layout components
- Add interactive elements for user engagement
- Design form structures for data collection
- Plan component hierarchy and relationships

### 2. **Development Phase**
- Export HTML/CSS code
- Integrate with backend systems
- Add JavaScript functionality
- Test across devices and browsers

### 3. **Testing Phase**
- Validate component behavior
- Test responsive behavior
- Check accessibility compliance
- Verify cross-browser compatibility

## 📚 Examples

### Contact Form Layout
```typescript
// Create form container
const card = ShadcnComponentFactory.createCard("Contact Us", "Send us a message", "outline")

// Add form fields
const nameInput = ShadcnComponentFactory.createInput("Your Name", "text", "default")
const emailInput = ShadcnComponentFactory.createInput("Your Email", "email", "default")
const messageTextarea = ShadcnComponentFactory.createTextarea("Your Message", 5, "default")
const submitButton = ShadcnComponentFactory.createButton("Send Message", "default", "default")

// Position components
nameInput.x = 50
nameInput.y = 50
emailInput.x = 50
emailInput.y = 100
messageTextarea.x = 50
messageTextarea.y = 150
submitButton.x = 50
submitButton.y = 250
```

### Dashboard Layout
```typescript
// Create main container
const mainCard = ShadcnComponentFactory.createCard("Dashboard", "Welcome to your dashboard", "default")

// Add status badges
const statusBadge = ShadcnComponentFactory.createBadge("Active", "default")
const progressBar = ShadcnComponentFactory.createProgress(75, "default")

// Add action buttons
const primaryButton = ShadcnComponentFactory.createButton("Create New", "default", "lg")
const secondaryButton = ShadcnComponentFactory.createButton("Settings", "outline", "default")
```

## 🎨 Advanced Features

### Component System
- Save frequently used component combinations
- Reuse across projects
- Maintain consistency
- Speed up development

### Theme Integration
- Consistent color schemes
- Unified typography
- Harmonious spacing
- Professional appearance

### State Management
- Interactive component states
- Form validation
- User feedback
- Error handling

## 🔮 Future Enhancements

### Planned Features
- **Advanced Variants**: More styling options and themes
- **Interactive States**: Hover, focus, and active states
- **Animation Support**: Smooth transitions and micro-interactions
- **Data Binding**: Dynamic content integration
- **API Integration**: Backend service connections
- **Advanced Layouts**: CSS Grid and Flexbox tools
- **Component Library**: Pre-built UI kits and templates
- **Theme System**: Consistent design tokens and variables

### Community Requests
- **E-commerce Templates**: Product pages, shopping carts
- **Blog Templates**: Article layouts, comment systems
- **Portfolio Templates**: Project showcases, galleries
- **Admin Panels**: Dashboard layouts, data tables
- **Mobile Apps**: Progressive web app components

## 📖 Documentation

### API Reference
- Complete component factory methods
- Property definitions and types
- Variant and size options
- Integration examples

### Tutorials
- Step-by-step component building
- Video tutorials and guides
- Best practices and patterns
- Common use cases

### Community
- User forums and discussions
- Example galleries and showcases
- Template sharing and collaboration
- Feedback and improvement system

## 🆘 Support

### Getting Help
- **Documentation**: Comprehensive guides and examples
- **Community**: User forums and discussions
- **Tutorials**: Step-by-step learning resources
- **Examples**: Pre-built templates and layouts

### Reporting Issues
- **Bug Reports**: Technical issues and problems
- **Feature Requests**: New functionality suggestions
- **Documentation**: Missing or unclear information
- **Performance**: Speed and optimization issues

---

The shadcn/ui Components feature transforms the Design Tool into a professional website builder, making it easy for designers and developers to create beautiful, accessible websites quickly and efficiently. With comprehensive component support, consistent design patterns, and professional styling, you can build modern websites that look great and work perfectly across all devices.
