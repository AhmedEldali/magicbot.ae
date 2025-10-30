# Magicbot Landing Page Design Guidelines

## Design Approach

**Selected Approach:** Custom Immersive Experience (Video-First)

This landing page breaks from traditional patterns to create a theatrical, immersive introduction to Elyassi, Magicbot's digital transformation character. The design draws inspiration from cinematic experiences and modern interactive media platforms (Netflix intro screens, Apple product launches) while maintaining the sophistication expected of an IT consultancy brand.

**Core Principles:**
- Theatrical presentation over conventional layout
- Character-driven storytelling through motion
- Minimal distractions to maintain focus
- Seamless bilingual experience (EN/AR)

---

## Layout System

**Viewport Strategy:**
- Single full-viewport experience (100vh/100vw)
- Centered content with mathematical precision
- No scrolling - complete story within viewport
- Responsive containment: video scales proportionally (max 80vw × 80vh)

**Spacing System:**
Use Tailwind units: 4, 5, 6 for tight spacing; 12, 16, 20 for medium separation; 24, 32 for larger breathing room.

**Grid Structure:**
- No grid - centered flexbox alignment
- Content stacks vertically in center
- Language toggle: absolute positioned (top-5 right-5)

---

## Typography

**Font Families:**
- Primary (English): Inter or Poppins via Google Fonts - clean, modern sans-serif
- Arabic Support: Tajawal or Cairo via Google Fonts - optimized for RTL readability
- Tracking: Wide letter-spacing for English headlines (tracking-widest)

**Type Scale:**
- Welcome headline: text-3xl md:text-4xl lg:text-5xl, font-light
- Character speech: text-xl md:text-2xl, font-normal
- Language toggle button: text-sm, font-medium

**Text Alignment:**
- English: Center-aligned
- Arabic: Right-aligned (text-right) when active, maintain RTL direction

---

## Component Library

### Primary Video Container
- Full viewport coverage with object-contain scaling
- Centered both horizontally and vertically
- Maximum constraints to prevent overflow
- Autoplay, loop, muted, playsInline attributes

### Language Toggle Button
- Floating top-right corner
- Outlined style with 1px border
- Small, rounded-full pill shape
- px-3 py-1 padding
- Smooth transition on hover (background inversion)

### Welcome Text
- Appears 2 seconds after page load
- Fade-in animation over 2-second duration
- Positioned below video with mt-4
- Wide letter-spacing for elegance

### Character Speech Bubble
- Delays 4 seconds after page load
- Fade-in with upward slide (y: 20 → 0)
- Centered text with horizontal padding (px-6)
- Switches content based on language selection
- No background - text floats on black canvas

---

## Animation Strategy

**Entrance Sequence:**
1. Video starts immediately (autoplay)
2. Welcome text fades in (2s delay, 2s duration)
3. Character speech appears (4s delay, 1s duration with slide)

**Interactive Animations:**
- Language toggle: Instant text swap, subtle background transition
- Button hover: Background/text color inversion (0.3s transition)

**Motion Library:** Framer Motion for declarative animations
- Use `initial`, `animate`, `transition` props
- Avoid excessive motion - keep it purposeful

---

## Responsive Behavior

**Breakpoint Strategy:**
- Mobile (< 768px): Single column, smaller text scales, video max-width 90vw
- Tablet (768px - 1024px): Moderate scaling
- Desktop (> 1024px): Full design expression

**Video Scaling:**
- Mobile: max-w-[90vw] max-h-[70vh]
- Desktop: max-w-[80vw] max-h-[80vh]
- Always maintain aspect ratio with object-contain

**Text Scaling:**
- Welcome: 3xl → 4xl → 5xl across breakpoints
- Speech: xl → 2xl across breakpoints

---

## Multilingual Implementation

**Language Switching:**
- Toggle button shows opposite language code (showing "AR" when EN is active)
- Instant content swap without page reload
- Font family switches automatically

**RTL Support:**
- Arabic content uses text-right alignment
- Font switches to Tajawal/Cairo
- Direction property handled at text block level
- Toggle button remains right-aligned in both languages

---

## Accessibility Considerations

- Video has no audio by default (autoplay restriction compliance)
- High contrast white text on black background
- Clear, large touch target for language toggle (minimum 44×44px)
- Keyboard accessible toggle button
- Smooth, non-jarring animations (reduced-motion query respect)

---

## Video Asset Requirements

**Technical Specs:**
- Format: MP4 (H.264 codec for browser compatibility)
- Optimization: Compressed for web (<5MB if possible)
- Resolution: 1080p or 720p (balances quality and performance)
- Path: Served from `/public/elyassi.mp4` or via Express static route

**Fallback Strategy:**
- Include poster frame (first frame capture) for loading state
- Graceful degradation if video fails to load

---

## Future Extensibility

**Prepared for:**
- Chat bubble interface (position: fixed bottom-center, mt-8)
- Voice interaction indicators (subtle pulse animation near character)
- Additional scenes/transitions (fade-out current, fade-in next)
- Analytics tracking (video play events, language toggle metrics)

---

## Icon Library

**Selected: Heroicons** (outline variant)
- Language icon (if needed): GlobeAltIcon
- Future chat: ChatBubbleBottomCenterIcon
- Minimalist, matches overall aesthetic

**CDN Integration:** via Heroicons React package or SVG imports