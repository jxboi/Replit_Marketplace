# Design Guidelines: P2P Marketplace Prototype

## Design Approach
**Selected Approach:** Design System - Apple Human Interface Guidelines  
**Justification:** User explicitly requested Apple design philosophy. The marketplace requires clean, intuitive browsing with emphasis on product imagery and effortless navigation. Apple's design principles of clarity, deference to content, and depth create the perfect foundation for a prototype focused on testing market demand.

**Core Principles:**
- Content-first: Product images and information take center stage
- Clarity through hierarchy: Clear visual structure guides users naturally
- Consistent depth: Subtle layering and elevation without heavy shadows
- Minimal chrome: Interface elements don't compete with content
- Purposeful motion: Subtle, meaningful transitions only

---

## Color Palette

**Light Mode (Primary):**
- Background: 0 0% 98% (off-white)
- Surface: 0 0% 100% (white cards)
- Primary: 220 13% 18% (dark gray, almost black - for text and key CTAs)
- Secondary: 220 9% 46% (medium gray - for secondary text)
- Accent: 211 100% 50% (iOS blue - for interactive elements, links)
- Border: 220 13% 91% (light gray)
- Success: 142 76% 36% (green - for active listings)
- Destructive: 0 84% 60% (red - for delete actions)

**Dark Mode:**
- Background: 220 13% 9% (very dark gray)
- Surface: 220 13% 13% (dark gray cards)
- Primary: 0 0% 98% (off-white text)
- Secondary: 220 9% 65% (light gray secondary text)
- Accent: 211 100% 60% (brighter iOS blue)
- Border: 220 13% 23% (subtle borders)

---

## Typography

**Font Stack:**
Primary: `-apple-system, BlinkMacSystemFont, "SF Pro Display", system-ui, sans-serif`

**Scale:**
- Hero/Product Title: text-3xl to text-4xl, font-semibold (30-36px)
- Section Headers: text-2xl, font-semibold (24px)
- Card Titles: text-lg, font-semibold (18px)
- Body Text: text-base, font-normal (16px)
- Secondary/Metadata: text-sm, font-normal (14px)
- Small Labels: text-xs, font-medium (12px)

**Line Height:**
- Headlines: leading-tight (1.25)
- Body: leading-relaxed (1.625)
- Metadata: leading-normal (1.5)

---

## Layout System

**Spacing Primitives:**
Core set: **2, 4, 6, 8, 12, 16, 24** (Tailwind units)
- Tight spacing: p-2, gap-2 (icons, chips)
- Standard spacing: p-4, gap-4 (cards, form fields)
- Section spacing: p-6, py-8 (cards, containers)
- Page margins: p-8, px-12 (desktop containers)
- Large spacing: py-16, py-24 (section breaks)

**Grid System:**
- Mobile: Single column, px-4
- Tablet: 2 columns, px-6, max-w-7xl mx-auto
- Desktop: 3-4 columns for listings, px-8, max-w-7xl mx-auto

**Breakpoints:**
- sm: 640px
- md: 768px
- lg: 1024px
- xl: 1280px

---

## Component Library

### Navigation
**Top Navigation Bar:**
- Fixed position, backdrop-blur-md with bg-white/80 (glassmorphism)
- Height: h-16
- Contains: Logo (left), Search bar (center), "Sell" button (right)
- Border: border-b border-gray-200/80
- Search: Rounded-full, bg-gray-100, px-6, focus:ring-2 ring-accent

### Product Cards
**Grid Layout:**
- Aspect ratio: aspect-[4/5] for product images
- Border radius: rounded-2xl
- Background: bg-white with border border-gray-200
- Hover: subtle scale and shadow (hover:scale-[1.02] transition-transform)
- Structure:
  - Image container with rounded-t-2xl overflow-hidden
  - Content: p-4, space-y-2
  - Title: text-lg font-semibold, line-clamp-2
  - Price: text-xl font-bold text-primary
  - Location/Time: text-sm text-secondary

### Product Detail Page
**Layout:**
- Two-column on desktop (60/40 split): image gallery left, details right
- Mobile: Stacked layout
- Image gallery: rounded-2xl, max height 600px
- Details card: bg-white, rounded-2xl, p-8, sticky top-24
- Seller info: Separate card below, avatar + name + contact button

### Category Filters
**Horizontal Scroll Chips:**
- Container: flex gap-3, overflow-x-auto, pb-2
- Individual chips: px-4 py-2, rounded-full, border-2
- Inactive: border-gray-300, text-gray-700
- Active: border-accent, bg-accent, text-white
- Smooth scrolling behavior

### Forms (Create Listing)
**Layout:**
- Single column, max-w-2xl mx-auto
- Card style: bg-white, rounded-2xl, p-8
- Input fields: h-12, rounded-xl, border border-gray-300, px-4
- Focus state: ring-2 ring-accent border-accent
- Textarea: min-h-32, rounded-xl
- Image upload: Dashed border, rounded-xl, drag-and-drop area
- Submit button: Full width on mobile, auto width on desktop

### Buttons
**Primary CTA:**
- bg-accent, text-white, px-6 py-3, rounded-full
- font-semibold, hover:bg-accent/90
- Active listings: "Contact Seller" prominent placement

**Secondary:**
- border-2 border-gray-300, px-6 py-3, rounded-full
- hover:bg-gray-50, text-gray-700

**Icon Buttons:**
- p-2, rounded-full, hover:bg-gray-100
- Used for favorites, share, delete

### Empty States
- Centered layout with icon (size-16), heading, description
- Muted colors: text-gray-400 for icons, text-gray-600 for text
- CTA button to encourage action

---

## Images

**Product Images:**
- High-quality product photos in cards and detail pages
- Maintain aspect ratio: 4:5 for consistency
- Use object-cover to fill containers
- Add subtle loading states with skeleton screens (bg-gray-200 animate-pulse)

**Image Placement:**
- **Hero Section:** NOT APPLICABLE - this is a utility app, launch directly into marketplace grid
- Product cards: Primary product image, centered and cropped
- Detail page: Gallery of 1-5 images, primary image largest
- Empty states: Simple line illustrations or icons, not photos
- Category icons: Use Heroicons for category representations

**Image Treatment:**
- No filters or effects on product images
- Clean, white backgrounds preferred for product photos
- Rounded corners: rounded-2xl for consistency

---

## Animations

**Minimal, Purposeful Motion:**
- Card hover: `hover:scale-[1.02] transition-transform duration-200`
- Button press: `active:scale-95 transition-transform`
- Image loading: Fade-in with opacity transition
- Page transitions: None - instant loading for prototype speed
- **NO** scroll animations, parallax, or decorative motion

---

## Key Differentiators

1. **Image-First Design:** Products are hero - large, beautiful imagery drives engagement
2. **Scannable Grid:** Dense but breathable grid optimized for quick browsing
3. **One-Tap Actions:** Contact seller instantly visible, no hidden interactions
4. **Clean Search:** Prominent, always-accessible search mimicking iOS Spotlight
5. **Gestural Familiarity:** Horizontal category scrolling matches iOS app patterns