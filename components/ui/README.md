# UI Components Directory

This directory contains reusable UI components built with Radix UI primitives and styled with Tailwind CSS. These components provide a consistent design system and accessible foundation for the Design Tool application.

## 🎨 Component Overview

The UI components are built on top of Radix UI primitives, which provide:
- **Accessibility**: Built-in ARIA attributes and keyboard navigation
- **Unstyled**: Clean, unstyled components that can be customized
- **Composable**: Flexible components that can be combined in various ways
- **TypeScript**: Full TypeScript support with proper type definitions

## 🧩 Core Components

### Button (`button.tsx`)
Versatile button component with multiple variants and sizes.

**Variants:**
- `default`: Primary button style
- `destructive`: For dangerous actions
- `outline`: Bordered button style
- `secondary`: Secondary button style
- `ghost`: Minimal button style
- `link`: Link-style button

**Sizes:**
- `default`: Standard button size
- `sm`: Small button
- `lg`: Large button
- `icon`: Square button for icons

**Usage:**
```tsx
import { Button } from "@/components/ui/button"

function ButtonExample() {
  return (
    <div className="space-x-2">
      <Button variant="default">Primary Action</Button>
      <Button variant="outline">Secondary Action</Button>
      <Button variant="destructive">Delete</Button>
      <Button size="sm">Small Button</Button>
      <Button size="icon">
        <Plus className="h-4 w-4" />
      </Button>
    </div>
  )
}
```

### Input (`input.tsx`)
Form input component with consistent styling.

**Features:**
- Consistent border and focus styles
- Disabled state support
- Error state styling
- Various input types

**Usage:**
```tsx
import { Input } from "@/components/ui/input"

function InputExample() {
  return (
    <div className="space-y-2">
      <Input type="text" placeholder="Enter text..." />
      <Input type="email" placeholder="Enter email..." />
      <Input type="password" placeholder="Enter password..." />
      <Input disabled placeholder="Disabled input" />
    </div>
  )
}
```

### Label (`label.tsx`)
Accessible label component for form elements.

**Features:**
- Proper label-input association
- Screen reader support
- Consistent styling

**Usage:**
```tsx
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"

function LabelExample() {
  return (
    <div className="space-y-2">
      <Label htmlFor="username">Username</Label>
      <Input id="username" placeholder="Enter username" />
      
      <Label htmlFor="email">Email Address</Label>
      <Input id="email" type="email" placeholder="Enter email" />
    </div>
  )
}
```

### Select (`select.tsx`)
Dropdown select component with search and keyboard navigation.

**Features:**
- Search functionality
- Keyboard navigation
- Custom trigger styling
- Option grouping

**Usage:**
```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

function SelectExample() {
  return (
    <Select>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Select a fruit" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="apple">Apple</SelectItem>
        <SelectItem value="banana">Banana</SelectItem>
        <SelectItem value="orange">Orange</SelectItem>
        <SelectItem value="grape">Grape</SelectItem>
      </SelectContent>
    </Select>
  )
}
```

### Dialog (`dialog.tsx`)
Modal dialog component for overlays and forms.

**Features:**
- Focus management
- Backdrop click handling
- Keyboard escape support
- Accessible modal behavior

**Usage:**
```tsx
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

function DialogExample() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Open Dialog</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Profile</DialogTitle>
          <DialogDescription>
            Make changes to your profile here. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {/* Dialog content */}
        </div>
      </DialogContent>
    </Dialog>
  )
}
```

### Card (`card.tsx`)
Container component for content sections.

**Components:**
- `Card`: Main container
- `CardHeader`: Header section with title and description
- `CardTitle`: Card title
- `CardDescription`: Card description
- `CardContent`: Main content area
- `CardFooter`: Footer section

**Usage:**
```tsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

function CardExample() {
  return (
    <Card className="w-[350px]">
      <CardHeader>
        <CardTitle>Create project</CardTitle>
        <CardDescription>Deploy your new project in one-click.</CardDescription>
      </CardHeader>
      <CardContent>
        <p>Card content goes here...</p>
      </CardContent>
    </Card>
  )
}
```

### Tabs (`tabs.tsx`)
Tabbed interface component.

**Features:**
- Keyboard navigation
- Accessible tab panels
- Custom styling support

**Usage:**
```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

function TabsExample() {
  return (
    <Tabs defaultValue="account" className="w-[400px]">
      <TabsList>
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
      </TabsList>
      <TabsContent value="account">
        Account settings content...
      </TabsContent>
      <TabsContent value="password">
        Password settings content...
      </TabsContent>
    </Tabs>
  )
}
```

### Accordion (`accordion.tsx`)
Collapsible content sections.

**Features:**
- Single or multiple open sections
- Smooth animations
- Keyboard navigation

**Usage:**
```tsx
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

function AccordionExample() {
  return (
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem value="item-1">
        <AccordionTrigger>Is it accessible?</AccordionTrigger>
        <AccordionContent>
          Yes. It adheres to the WAI-ARIA design pattern.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>Is it styled?</AccordionTrigger>
        <AccordionContent>
          Yes. It comes with default styles that matches the other components' aesthetic.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
```

### Switch (`switch.tsx`)
Toggle switch component.

**Features:**
- Accessible toggle behavior
- Custom styling support
- Form integration

**Usage:**
```tsx
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

function SwitchExample() {
  return (
    <div className="flex items-center space-x-2">
      <Switch id="airplane-mode" />
      <Label htmlFor="airplane-mode">Airplane Mode</Label>
    </div>
  )
}
```

### Checkbox (`checkbox.tsx`)
Checkbox input component.

**Features:**
- Accessible checkbox behavior
- Custom styling
- Form integration

**Usage:**
```tsx
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

function CheckboxExample() {
  return (
    <div className="flex items-center space-x-2">
      <Checkbox id="terms" />
      <Label htmlFor="terms">Accept terms and conditions</Label>
    </div>
  )
}
```

### Radio Group (`radio-group.tsx`)
Radio button group component.

**Features:**
- Accessible radio behavior
- Group management
- Custom styling

**Usage:**
```tsx
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"

function RadioGroupExample() {
  return (
    <RadioGroup defaultValue="option-one">
      <div className="flex items-center space-x-2">
        <RadioGroupItem value="option-one" id="option-one" />
        <Label htmlFor="option-one">Option One</Label>
      </div>
      <div className="flex items-center space-x-2">
        <RadioGroupItem value="option-two" id="option-two" />
        <Label htmlFor="option-two">Option Two</Label>
      </div>
    </RadioGroup>
  )
}
```

### Slider (`slider.tsx`)
Range slider component.

**Features:**
- Single or range values
- Custom step sizes
- Accessible slider behavior

**Usage:**
```tsx
import { Slider } from "@/components/ui/slider"

function SliderExample() {
  return (
    <div className="w-full max-w-sm">
      <Slider defaultValue={[50]} max={100} step={1} />
    </div>
  )
}
```

### Progress (`progress.tsx`)
Progress bar component.

**Features:**
- Animated progress display
- Custom styling support
- Accessible progress indication

**Usage:**
```tsx
import { Progress } from "@/components/ui/progress"

function ProgressExample() {
  return (
    <Progress value={33} className="w-[60%]" />
  )
}
```

### Badge (`badge.tsx`)
Small status indicator component.

**Variants:**
- `default`: Standard badge
- `secondary`: Secondary styling
- `destructive`: Error/warning styling
- `outline`: Bordered style

**Usage:**
```tsx
import { Badge } from "@/components/ui/badge"

function BadgeExample() {
  return (
    <div className="space-x-2">
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="destructive">Destructive</Badge>
      <Badge variant="outline">Outline</Badge>
    </div>
  )
}
```

### Separator (`separator.tsx`)
Visual separator component.

**Features:**
- Horizontal and vertical orientations
- Custom styling support
- Accessible separator role

**Usage:**
```tsx
import { Separator } from "@/components/ui/separator"

function SeparatorExample() {
  return (
    <div>
      <div className="space-y-1">
        <h4 className="text-sm font-medium leading-none">Radix Primitives</h4>
        <p className="text-sm text-muted-foreground">
          Low-level UI components for building design systems.
        </p>
      </div>
      <Separator className="my-4" />
      <div className="flex h-5 items-center space-x-4 text-sm">
        <div>Blog</div>
        <Separator orientation="vertical" />
        <div>Docs</div>
        <Separator orientation="vertical" />
        <div>Source</div>
      </div>
    </div>
  )
}
```

### Scroll Area (`scroll-area.tsx`)
Custom scrollable container.

**Features:**
- Custom scrollbar styling
- Cross-browser compatibility
- Smooth scrolling

**Usage:**
```tsx
import { ScrollArea } from "@/components/ui/scroll-area"

function ScrollAreaExample() {
  return (
    <ScrollArea className="h-[200px] w-[350px] rounded-md border p-4">
      <div className="space-y-4">
        <h4 className="text-sm font-medium leading-none">Scrollable Content</h4>
        <p className="text-sm text-muted-foreground">
          This content is scrollable and has a custom scrollbar.
        </p>
        {/* More content */}
      </div>
    </ScrollArea>
  )
}
```

### Toast (`toast.tsx`)
Notification toast component.

**Features:**
- Multiple toast types
- Auto-dismiss functionality
- Action buttons
- Toast queuing

**Usage:**
```tsx
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"

function ToastExample() {
  const { toast } = useToast()
  
  return (
    <Button
      onClick={() => {
        toast({
          title: "Scheduled: Catch up",
          description: "Friday, February 10, 2023 at 3:00 PM",
        })
      }}
    >
      Show Toast
    </Button>
  )
}
```

### Tooltip (`tooltip.tsx`)
Hover tooltip component.

**Features:**
- Accessible tooltip behavior
- Custom positioning
- Rich content support

**Usage:**
```tsx
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"

function TooltipExample() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline">Hover over me</Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Add to library</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
```

### Popover (`popover.tsx`)
Floating content container.

**Features:**
- Custom positioning
- Focus management
- Accessible popover behavior

**Usage:**
```tsx
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"

function PopoverExample() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">Open popover</Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Dimensions</h4>
            <p className="text-sm text-muted-foreground">
              Set the dimensions for the layer.
            </p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
```

### Dropdown Menu (`dropdown-menu.tsx`)
Context menu component.

**Features:**
- Keyboard navigation
- Custom menu items
- Accessible dropdown behavior

**Usage:**
```tsx
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"

function DropdownMenuExample() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Open</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuItem>Profile</DropdownMenuItem>
        <DropdownMenuItem>Billing</DropdownMenuItem>
        <DropdownMenuItem>Team</DropdownMenuItem>
        <DropdownMenuItem>Subscription</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
```

### Context Menu (`context-menu.tsx`)
Right-click context menu.

**Features:**
- Right-click activation
- Keyboard shortcuts
- Accessible context menu

**Usage:**
```tsx
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu"

function ContextMenuExample() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-[150px] w-[300px] items-center justify-center rounded-md border border-dashed text-sm">
        Right click here
      </ContextMenuTrigger>
      <ContextMenuContent className="w-64">
        <ContextMenuItem inset>
          Back
        </ContextMenuItem>
        <ContextMenuItem inset disabled>
          Forward
        </ContextMenuItem>
        <ContextMenuItem inset>
          Reload
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}
```

### Navigation Menu (`navigation-menu.tsx`)
Navigation menu component.

**Features:**
- Dropdown navigation
- Keyboard navigation
- Accessible menu behavior

**Usage:**
```tsx
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger } from "@/components/ui/navigation-menu"

function NavigationMenuExample() {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Getting started</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid gap-3 p-6 md:w-[400px] lg:w-[500px] lg:grid-cols-[.75fr_1fr]">
              <li className="row-span-3">
                <NavigationMenuLink asChild>
                  <a className="flex h-full w-full select-none flex-col justify-end rounded-md bg-gradient-to-b from-muted/50 to-muted p-6 no-underline outline-none focus:shadow-md">
                    <div className="mb-2 mt-4 text-lg font-medium">
                      shadcn/ui
                    </div>
                    <p className="text-sm leading-tight text-muted-foreground">
                      Beautifully designed components built with Radix UI and Tailwind CSS.
                    </p>
                  </a>
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}
```

### Menubar (`menubar.tsx`)
Application menu bar component.

**Features:**
- Multi-level menus
- Keyboard shortcuts
- Accessible menu behavior

**Usage:**
```tsx
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator, MenubarShortcut, MenubarTrigger } from "@/components/ui/menubar"

function MenubarExample() {
  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger className="relative">File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            New Tab <MenubarShortcut>⌘T</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            New Window <MenubarShortcut>⌘N</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem>Share</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}
```

### Command (`command.tsx`)
Command palette component.

**Features:**
- Search functionality
- Keyboard navigation
- Command suggestions

**Usage:**
```tsx
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"

function CommandExample() {
  return (
    <Command>
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Suggestions">
          <CommandItem>Calendar</CommandItem>
          <CommandItem>Search</CommandItem>
          <CommandItem>Settings</CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  )
}
```

### Calendar (`calendar.tsx`)
Date picker calendar component.

**Features:**
- Date selection
- Range selection
- Custom date formatting
- Accessible calendar

**Usage:**
```tsx
import { Calendar } from "@/components/ui/calendar"

function CalendarExample() {
  return (
    <Calendar
      mode="single"
      selected={date}
      onSelect={setDate}
      className="rounded-md border"
    />
  )
}
```

### Date Picker (`date-picker.tsx`)
Date picker with input field.

**Features:**
- Date input field
- Calendar popup
- Date validation
- Accessible date picking

**Usage:**
```tsx
import { DatePicker } from "@/components/ui/date-picker"

function DatePickerExample() {
  return (
    <DatePicker
      date={date}
      setDate={setDate}
      placeholder="Pick a date"
    />
  )
}
```

### Form (`form.tsx`)
Form components with validation.

**Features:**
- Form validation
- Error handling
- Accessible form fields
- React Hook Form integration

**Usage:**
```tsx
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

function FormExample() {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
    },
  })

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormControl>
                <Input placeholder="shadcn" {...field} />
              </FormControl>
              <FormDescription>
                This is your public display name.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Submit</Button>
      </form>
    </Form>
  )
}
```

### Hover Card (`hover-card.tsx`)
Hover-activated content card.

**Features:**
- Hover activation
- Rich content display
- Accessible hover behavior

**Usage:**
```tsx
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"

function HoverCardExample() {
  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <Button variant="link">@nextjs</Button>
      </HoverCardTrigger>
      <HoverCardContent className="w-80">
        <div className="flex justify-between space-x-4">
          <Avatar>
            <AvatarImage src="https://github.com/vercel.png" />
            <AvatarFallback>VC</AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <h4 className="text-sm font-semibold">@nextjs</h4>
            <p className="text-sm">
              The React Framework for Production
            </p>
            <div className="flex items-center pt-2">
              <CalendarIcon className="mr-2 h-4 w-4 opacity-70" />
              <span className="text-xs text-muted-foreground">
                Joined December 2021
              </span>
            </div>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}
```

### Avatar (`avatar.tsx`)
User avatar component.

**Features:**
- Image fallback
- Multiple sizes
- Accessible avatar display

**Usage:**
```tsx
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

function AvatarExample() {
  return (
    <Avatar>
      <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
      <AvatarFallback>CN</AvatarFallback>
    </Avatar>
  )
}
```

### Collapsible (`collapsible.tsx`)
Collapsible content component.

**Features:**
- Smooth animations
- Keyboard navigation
- Accessible collapsible behavior

**Usage:**
```tsx
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Button } from "@/components/ui/button"

function CollapsibleExample() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <Button variant="ghost" size="sm" className="w-9 p-0">
          <ChevronDown className="h-4 w-4" />
          <span className="sr-only">Toggle</span>
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-2">
        <div className="rounded-md border px-4 py-2 font-mono text-sm">
          @radix-ui/react-collapsible
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}
```

### Resizable (`resizable.tsx`)
Resizable panel component.

**Features:**
- Drag to resize
- Multiple panels
- Responsive behavior

**Usage:**
```tsx
import { ResizablePanel, ResizablePanelGroup, ResizableHandle } from "@/components/ui/resizable"

function ResizableExample() {
  return (
    <ResizablePanelGroup direction="horizontal" className="min-h-[200px] rounded-lg border">
      <ResizablePanel defaultSize={50}>
        <div className="flex h-full items-center justify-center p-6">
          <span className="font-semibold">One</span>
        </div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize={50}>
        <div className="flex h-full items-center justify-center p-6">
          <span className="font-semibold">Two</span>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
```

### Sheet (`sheet.tsx`)
Slide-out panel component.

**Features:**
- Multiple positions
- Smooth animations
- Accessible sheet behavior

**Usage:**
```tsx
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"

function SheetExample() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Open Sheet</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Edit profile</SheetTitle>
          <SheetDescription>
            Make changes to your profile here. Click save when you're done.
          </SheetDescription>
        </SheetHeader>
        <div className="grid gap-4 py-4">
          {/* Sheet content */}
        </div>
      </SheetContent>
    </Sheet>
  )
}
```

### Table (`table.tsx`)
Data table component.

**Features:**
- Sortable columns
- Pagination
- Row selection
- Accessible table

**Usage:**
```tsx
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

function TableExample() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Role</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>John Doe</TableCell>
          <TableCell>john@example.com</TableCell>
          <TableCell>Admin</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
}
```

### Pagination (`pagination.tsx`)
Pagination component.

**Features:**
- Page navigation
- Page size selection
- Accessible pagination

**Usage:**
```tsx
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination"

function PaginationExample() {
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#" />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#">1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#">2</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="#" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
```

### Carousel (`carousel.tsx`)
Image carousel component.

**Features:**
- Auto-play
- Navigation controls
- Touch/swipe support
- Accessible carousel

**Usage:**
```tsx
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"

function CarouselExample() {
  return (
    <Carousel className="w-full max-w-xs">
      <CarouselContent>
        <CarouselItem>1</CarouselItem>
        <CarouselItem>2</CarouselItem>
        <CarouselItem>3</CarouselItem>
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  )
}
```

### Chart (`chart.tsx`)
Chart component wrapper.

**Features:**
- Multiple chart types
- Responsive design
- Customizable styling

**Usage:**
```tsx
import { Chart } from "@/components/ui/chart"

function ChartExample() {
  return (
    <Chart
      data={chartData}
      type="line"
      options={chartOptions}
    />
  )
}
```

### Input OTP (`input-otp.tsx`)
One-time password input component.

**Features:**
- Multiple input fields
- Auto-focus management
- Accessible OTP input

**Usage:**
```tsx
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"

function InputOTPExample() {
  return (
    <InputOTP maxLength={6}>
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
        <InputOTPSlot index={2} />
        <InputOTPSlot index={3} />
        <InputOTPSlot index={4} />
        <InputOTPSlot index={5} />
      </InputOTPGroup>
    </InputOTP>
  )
}
```

### Textarea (`textarea.tsx`)
Multi-line text input component.

**Features:**
- Resizable textarea
- Consistent styling
- Form integration

**Usage:**
```tsx
import { Textarea } from "@/components/ui/textarea"

function TextareaExample() {
  return (
    <Textarea placeholder="Type your message here." />
  )
}
```

### Sonner (`sonner.tsx`)
Toast notification component.

**Features:**
- Multiple toast types
- Auto-dismiss
- Action buttons
- Toast queuing

**Usage:**
```tsx
import { toast } from "sonner"

function SonnerExample() {
  return (
    <Button
      onClick={() => {
        toast("Event has been created", {
          description: "Sunday, December 03, 2023 at 9:00 AM",
          action: {
            label: "Undo",
            onClick: () => console.log("Undo"),
          },
        })
      }}
    >
      Show Toast
    </Button>
  )
}
```

### Toaster (`toaster.tsx`)
Toast container component.

**Features:**
- Toast positioning
- Multiple toast types
- Accessible toast display

**Usage:**
```tsx
import { Toaster } from "@/components/ui/toaster"

function ToasterExample() {
  return (
    <div>
      {/* Your app content */}
      <Toaster />
    </div>
  )
}
```

### Toggle (`toggle.tsx`)
Toggle button component.

**Features:**
- Pressed state
- Custom styling
- Accessible toggle behavior

**Usage:**
```tsx
import { Toggle } from "@/components/ui/toggle"

function ToggleExample() {
  return (
    <Toggle aria-label="Toggle italic">
      <Italic className="h-4 w-4" />
    </Toggle>
  )
}
```

### Toggle Group (`toggle-group.tsx`)
Toggle button group component.

**Features:**
- Multiple selection
- Single selection
- Accessible toggle group

**Usage:**
```tsx
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

function ToggleGroupExample() {
  return (
    <ToggleGroup type="single">
      <ToggleGroupItem value="bold" aria-label="Toggle bold">
        <Bold className="h-4 w-4" />
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Toggle italic">
        <Italic className="h-4 w-4" />
      </ToggleGroupItem>
      <ToggleGroupItem value="strikethrough" aria-label="Toggle strikethrough">
        <Strikethrough className="h-4 w-4" />
      </ToggleGroupItem>
    </ToggleGroup>
  )
}
```

### Aspect Ratio (`aspect-ratio.tsx`)
Aspect ratio container component.

**Features:**
- Maintains aspect ratio
- Responsive design
- Content centering

**Usage:**
```tsx
import { AspectRatio } from "@/components/ui/aspect-ratio"

function AspectRatioExample() {
  return (
    <div className="w-[450px]">
      <AspectRatio ratio={16 / 9} className="bg-muted">
        <img
          src="https://images.unsplash.com/photo-1588345921523-c2dcdb7f1dcd?w=800&dpr=2&q=80"
          alt="Photo by Drew Beamer"
          className="rounded-md object-cover"
        />
      </AspectRatio>
    </div>
  )
}
```

## 🎨 Styling & Theming

### CSS Variables
Components use CSS custom properties for consistent theming:

```css
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --card: 0 0% 100%;
  --card-foreground: 222.2 84% 4.9%;
  --popover: 0 0% 100%;
  --popover-foreground: 222.2 84% 4.9%;
  --primary: 222.2 47.4% 11.2%;
  --primary-foreground: 210 40% 98%;
  --secondary: 210 40% 96%;
  --secondary-foreground: 222.2 84% 4.9%;
  --muted: 210 40% 96%;
  --muted-foreground: 215.4 16.3% 46.9%;
  --accent: 210 40% 96%;
  --accent-foreground: 222.2 84% 4.9%;
  --destructive: 0 84.2% 60.2%;
  --destructive-foreground: 210 40% 98%;
  --border: 214.3 31.8% 91.4%;
  --input: 214.3 31.8% 91.4%;
  --ring: 222.2 84% 4.9%;
  --radius: 0.5rem;
}
```

### Dark Mode Support
Components automatically support dark mode through CSS variables:

```css
.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  --card: 222.2 84% 4.9%;
  --card-foreground: 210 40% 98%;
  /* ... other dark mode variables */
}
```

## ♿ Accessibility Features

### ARIA Support
All components include proper ARIA attributes:

- **Labels**: Proper labeling for screen readers
- **Roles**: Semantic roles for interactive elements
- **States**: ARIA states for dynamic content
- **Live Regions**: Announcements for dynamic updates

### Keyboard Navigation
Components support full keyboard navigation:

- **Tab Order**: Logical tab sequence
- **Arrow Keys**: Navigation within components
- **Enter/Space**: Activation of interactive elements
- **Escape**: Dismissing modals and overlays

### Screen Reader Support
Optimized for screen reader users:

- **Announcements**: Dynamic content changes
- **Descriptions**: Contextual information
- **Landmarks**: Semantic page structure
- **Focus Management**: Proper focus handling

## 🔧 Customization

### Component Variants
Most components support multiple variants:

```tsx
// Button variants
<Button variant="default">Default</Button>
<Button variant="destructive">Destructive</Button>
<Button variant="outline">Outline</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="link">Link</Button>

// Button sizes
<Button size="default">Default</Button>
<Button size="sm">Small</Button>
<Button size="lg">Large</Button>
<Button size="icon">Icon</Button>
```

### Custom Styling
Components can be customized with Tailwind classes:

```tsx
<Button className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
  Custom Button
</Button>

<Card className="bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-gray-200">
  <CardContent>Custom Card</CardContent>
</Card>
```

### Theme Customization
Customize the design system through CSS variables:

```css
:root {
  --primary: 220 14% 96%;
  --primary-foreground: 220 9% 46%;
  --radius: 0.75rem;
  --font-sans: "Inter", system-ui, sans-serif;
}
```

## 📱 Responsive Design

### Mobile-First Approach
Components are designed mobile-first:

```tsx
// Responsive button sizing
<Button className="w-full sm:w-auto">
  Responsive Button
</Button>

// Responsive grid layouts
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* Responsive grid items */}
</div>
```

### Breakpoint Utilities
Use Tailwind's breakpoint utilities:

```tsx
// Show/hide based on screen size
<div className="hidden md:block">Desktop Only</div>
<div className="block md:hidden">Mobile Only</div>

// Responsive spacing
<div className="p-4 md:p-6 lg:p-8">
  Responsive Padding
</div>
```

## 🧪 Testing

### Component Testing
Test components in isolation:

```tsx
import { render, screen } from '@testing-library/react'
import { Button } from '@/components/ui/button'

test('renders button with correct text', () => {
  render(<Button>Click me</Button>)
  expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument()
})

test('applies custom className', () => {
  render(<Button className="custom-class">Button</Button>)
  expect(screen.getByRole('button')).toHaveClass('custom-class')
})
```

### Accessibility Testing
Test accessibility features:

```tsx
import { axe, toHaveNoViolations } from 'jest-axe'
import { render } from '@testing-library/react'
import { Button } from '@/components/ui/button'

expect.extend(toHaveNoViolations)

test('should not have accessibility violations', async () => {
  const { container } = render(<Button>Accessible Button</Button>)
  const results = await axe(container)
  expect(results).toHaveNoViolations()
})
```

## 📚 Usage Guidelines

### Import Patterns
Use consistent import patterns:

```tsx
// Import specific components
import { Button, Input, Label } from "@/components/ui"

// Import with aliases for clarity
import { Button as UIButton } from "@/components/ui/button"

// Import entire module for multiple components
import * as UI from "@/components/ui"
```

### Component Composition
Compose complex UIs from simple components:

```tsx
function UserProfile() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>User Profile</CardTitle>
        <CardDescription>Manage your account settings</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" placeholder="Enter your name" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="Enter your email" />
        </div>
        <Button className="w-full">Save Changes</Button>
      </CardContent>
    </Card>
  )
}
```

### Form Integration
Integrate with form libraries:

```tsx
import { useForm } from "react-hook-form"
import { Button, Input, Label } from "@/components/ui"

function LoginForm() {
  const { register, handleSubmit } = useForm()

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input {...register("email")} type="email" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input {...register("password")} type="password" />
      </div>
      <Button type="submit" className="w-full">Login</Button>
    </form>
  )
}
```

## 🔗 Related Resources

- [Radix UI Documentation](https://www.radix-ui.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [React Aria](https://react-spectrum.adobe.com/react-aria/)
- [Headless UI](https://headlessui.com/)
- [Accessibility Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

## 📝 Best Practices

### Component Design
1. **Single Responsibility**: Each component has one clear purpose
2. **Composable**: Components can be combined in various ways
3. **Accessible**: Built-in accessibility features
4. **Customizable**: Flexible styling and behavior options

### Performance
1. **Lazy Loading**: Load components only when needed
2. **Memoization**: Use React.memo for expensive components
3. **Bundle Splitting**: Separate component libraries
4. **Tree Shaking**: Remove unused code

### Accessibility
1. **ARIA Labels**: Proper labeling for screen readers
2. **Keyboard Navigation**: Full keyboard support
3. **Focus Management**: Proper focus handling
4. **Screen Reader**: Optimized for assistive technologies

### Styling
1. **CSS Variables**: Consistent theming system
2. **Tailwind Utilities**: Utility-first CSS approach
3. **Responsive Design**: Mobile-first responsive design
4. **Dark Mode**: Automatic dark mode support
