# FairLens HR - Premium Dark Mode Frontend

## Installation & Setup

### 1. Install Dependencies (Already Done)
```bash
cd d:\Hireverse\fairlens-hr\frontend
npm install
```

Dependencies installed:
- @radix-ui/* (Dialog, Toast, Dropdown, etc.)
- framer-motion
- @tanstack/react-query  
- lucide-react
- class-variance-authority
- clsx & tailwind-merge
- tailwindcss-animate

### 2. Design Tokens Reference

**Color Palette (CSS Variables)**
```css
--background: 222 47% 5%        /* Deep near-black */
--primary: 142 76% 36%          /* Green accent */
--secondary: 262 83% 58%        /* Purple accent */
--accent: 186 94% 44%           /* Cyan accent */
```

**Gradients**
- Primary: green-500 → cyan-500
- Secondary: purple-500 → cyan-500
- Aurora: radial gradients with 10-15% opacity

**Spacing Scale**: 4, 8, 12, 16, 24, 32, 48px

**Typography**
- Font: Inter (with system-ui fallback)
- Sizes: xs(12px), sm(14px), base(16px), lg(18px), xl-4xl

### 3. Glassmorphism Classes
```css
.glass → bg-white/5 + backdrop-blur-xl + border-white/10
.glass-hover → adds lift + glow on hover
.gradient-primary → green to cyan
.gradient-secondary → purple to cyan
.text-gradient → animated gradient text
```

### 4. Component Architecture

**Created Components:**
- Button (with gradient variants)
- Card (glass style)
- Input, Label
- Badge (severity variants)
- Dialog (modal)
- Toast (notifications)
- Skeleton (loading states)
- EmptyState (no data states)

**Layout Features:**
- Collapsible sidebar with framer-motion
- Sticky top bar with search
- Mobile hamburger menu
- Aurora background gradient

### 5. Page Status

✅ **Dashboard** - Complete with:
- Animated metric cards
- Dark-themed recharts
- Glass heatmap table
- Staggered entrance animations

⏳ **Records** - Needs rebuild (see below)
⏳ **Upload** - Needs rebuild (see below)  
⏳ **Reports** - Needs rebuild (see below)

### 6. Run the App

Backend is already running on port 8000.
Frontend will auto-reload with new components.

The dev server should detect changes automatically.

### 7. Key Features Implemented

✅ Dark mode first (default)
✅ Glassmorphism panels
✅ Buttery animations (framer-motion)
✅ Green/purple/cyan gradients
✅ Empty states & loading skeletons
✅ Toast notifications
✅ React Query for API states
✅ Accessible (ARIA, focus rings)
✅ Responsive mobile-first
✅ prefers-reduced-motion support

### 8. Remaining Work

The following pages need to be rebuilt with the new premium components:

**Records Page:** Form with validation, glass styling
**Upload Page:** Drag-drop zone, confirmation dialog
**Reports Page:** Executive summary, animated flags, export buttons

All backend API endpoints remain unchanged - only UI is transformed.

