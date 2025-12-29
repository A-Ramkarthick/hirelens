# FairLens HR - Quick Design Reference

## 🎨 Color System (HSL)

```css
/* Base Colors */
--background: 222 47% 5%      /* #0B0F1A - Deep dark bg */
--foreground: 210 40% 98%     /* #F8FAFC - White text */

/* Accent Colors */
--primary: 142 76% 36%        /* #22C55E - Green */
--secondary: 262 83% 58%      /* #A855F7 - Purple */
--accent: 186 94% 44%         /* #06B6D4 - Cyan */

/* Semantic Colors */
--destructive: 0 84% 60%      /* #EF4444 - Red/danger */
--warning: 38 92% 50%         /* #F59E0B - Yellow */
--success: 142 76% 36%        /* #22C55E - Green */

/* UI Elements */
--card: 222 47% 11%           /* Slightly lighter than bg */
--border: 217 33% 17%         /* #1E293B - Borders */
--ring: 142 76% 36%           /* Green focus ring */
```

## 🔮 Glassmorphism Classes

```css
.glass {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.glass-hover {
  transition: all 300ms;
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 20px 50px -12px rgba(34, 197, 94, 0.25);
    border-color: rgba(255, 255, 255, 0.2);
  }
}
```

## 🌈 Gradient Utilities

```css
.gradient-primary {
  background: linear-gradient(to right, #22C55E, #06B6D4);
}

.gradient-secondary {
  background: linear-gradient(to right, #A855F7, #06B6D4);
}

.text-gradient {
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  background-image: linear-gradient(to right, #22C55E, #06B6D4, #A855F7);
}
```

## ⚡ Animation Keyframes

```css
/* Shimmer Loading */
@keyframes shimmer {
  0% { background-position: -1000px 0; }
  100% { background-position: 1000px 0; }
}

/* Floating Animation */
@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}

/* Glow Pulse */
@keyframes glow {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* Usage */
.animate-shimmer { animation: shimmer 2s infinite; }
.animate-float { animation: float 3s ease-in-out infinite; }
.animate-glow { animation: glow 2s ease-in-out infinite; }
```

## 📐 Spacing Scale

```
4px   → space-1
8px   → space-2
12px  → space-3
16px  → space-4
24px  → space-6
32px  → space-8
48px  → space-12
64px  → space-16
```

## 🔤 Typography Scale

```
12px → text-xs     (captions, meta)
14px → text-sm     (body small, labels)
16px → text-base   (body, descriptions)
18px → text-lg     (subheadings)
20px → text-xl     (card titles)
24px → text-2xl    (section headers)
30px → text-3xl    (page titles)
36px → text-4xl    (hero text)
```

## 🎭 Motion Patterns

### Entrance Animations
```tsx
// Staggered children
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5, delay: index * 0.1 }}
>
  {child}
</motion.div>

// Fade in
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ duration: 0.5 }}
>
```

### Hover Effects
```tsx
// Lift on hover
<motion.div whileHover={{ y: -4, scale: 1.02 }}>

// Glow on hover (use Tailwind)
className="hover:shadow-[0_20px_50px_-12px_rgba(34,197,94,0.25)]"
```

### Loading States
```tsx
// Spinning loader
<motion.div
  animate={{ rotate: 360 }}
  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
  className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
/>
```

## 🧩 Component Patterns

### Icon + Text Button
```tsx
<Button>
  <Icon className="w-4 h-4 mr-2" />
  Label Text
</Button>
```

### Metric Card
```tsx
<Card className="glass">
  <div className="flex items-start justify-between">
    <div>
      <p className="text-sm text-white/60">Label</p>
      <p className="text-3xl font-bold text-white">1,234</p>
    </div>
    <div className="p-2 rounded-lg bg-gradient-to-br from-green-500/20 to-cyan-500/20">
      <Icon className="w-6 h-6 text-green-400" />
    </div>
  </div>
</Card>
```

### Section Header
```tsx
<div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/10">
  <Icon className="w-4 h-4 text-purple-400" />
  <h2 className="text-lg font-semibold text-white">Section Title</h2>
</div>
```

### Empty State
```tsx
<EmptyState
  icon={<FileText className="w-12 h-12" />}
  title="No data yet"
  description="Get started by adding your first record"
  action={<Button>Add Record</Button>}
/>
```

## 🎯 Badge Variants

```tsx
<Badge>Default (subtle white/10)</Badge>
<Badge variant="default">Primary (green)</Badge>
<Badge variant="secondary">Secondary (purple)</Badge>
<Badge variant="destructive">Error (red)</Badge>
<Badge variant="outline">Outline</Badge>
```

## 🔔 Toast Patterns

```tsx
// Success
toast({
  title: "Success!",
  description: "Operation completed successfully",
});

// Error
toast({
  title: "Error",
  description: error.message,
  variant: "destructive",
});

// With icon
toast({
  title: "Upload Complete",
  description: `${count} records added`,
  icon: <CheckCircle2 className="w-5 h-5 text-green-400" />,
});
```

## 📊 Chart Theme (Recharts)

```tsx
// Dark theme configuration
<ResponsiveContainer>
  <BarChart data={data}>
    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
    <XAxis 
      stroke="rgba(255,255,255,0.5)" 
      tick={{ fill: 'rgba(255,255,255,0.7)' }} 
    />
    <YAxis 
      stroke="rgba(255,255,255,0.5)" 
      tick={{ fill: 'rgba(255,255,255,0.7)' }} 
    />
    <Tooltip 
      contentStyle={{ 
        backgroundColor: 'rgba(17, 24, 39, 0.95)', 
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '8px'
      }} 
    />
    <Bar dataKey="value">
      {data.map((entry, index) => (
        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
      ))}
    </Bar>
  </BarChart>
</ResponsiveContainer>

// Color palette
const COLORS = ['#22C55E', '#06B6D4', '#A855F7', '#F59E0B'];
```

## 🎨 Background Patterns

### Aurora Gradient (Body Background)
```css
body::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background:
    radial-gradient(circle at 20% 30%, rgba(34, 197, 94, 0.15) 0%, transparent 50%),
    radial-gradient(circle at 80% 70%, rgba(168, 85, 247, 0.15) 0%, transparent 50%),
    radial-gradient(circle at 50% 50%, rgba(6, 182, 212, 0.1) 0%, transparent 50%);
  pointer-events: none;
  z-index: -1;
}
```

### Card Gradient Backgrounds
```tsx
// Info/feature card
className="bg-gradient-to-br from-cyan-500/10 to-purple-500/10 border-cyan-500/20"

// CTA card
className="bg-gradient-to-br from-green-500/10 via-purple-500/10 to-cyan-500/10"

// Warning card
className="bg-yellow-500/10 border-yellow-500/20"

// Error card
className="bg-red-500/10 border-red-500/20"
```

## 🖱️ Interactive States

```css
/* Default interactive element */
.interactive {
  transition: all 200ms ease;
  cursor: pointer;
}

.interactive:hover {
  background: rgba(255, 255, 255, 0.1);
}

.interactive:active {
  transform: scale(0.98);
}

.interactive:focus-visible {
  outline: none;
  ring: 2px solid hsl(142, 76%, 36%);
  ring-offset: 2px;
}
```

## 🎬 Page Transition Template

```tsx
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  exit={{ opacity: 0 }}
  transition={{ duration: 0.3 }}
>
  {/* Page content */}
</motion.div>
```

## 🔍 Responsive Breakpoints

```
sm:  640px  (mobile landscape)
md:  768px  (tablet)
lg:  1024px (laptop)
xl:  1280px (desktop)
2xl: 1536px (large desktop)
```

---

**Pro Tip**: For consistent component styling, always start with `Card` component and add `glass` class for glassmorphism effect. Use `motion.div` wrapper for entrance animations with staggered delays.

**Color Rule**: Green for success/positive, Purple for actions/features, Cyan for info/links, Red for errors/warnings.

**Animation Rule**: Keep durations between 200-500ms for UI interactions, 1-3s for ambience animations like float/glow.
