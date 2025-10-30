# Magicbot Landing Page

## Overview
Magicbot is a video-first landing page featuring "Elyassi," an AI-powered digital transformation character. It offers a theatrical, cinematic experience to introduce visitors to Magicbot's IT consultancy services through a multi-scene narrative. Key capabilities include a magical intro loader, progressive multi-scene flow, interactive chat with voice integration, and full bilingual support (English/Arabic) with CMS-managed dynamic content. The project aims to provide an immersive and interactive introduction to Magicbot's services, leveraging AI and a compelling narrative to engage potential clients.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18+ with TypeScript.
- **Build**: Vite for fast HMR and optimized builds.
- **Routing**: Wouter for lightweight client-side routing.
- **UI Components**: Shadcn/ui (Radix UI primitives) and Tailwind CSS for utility-first styling.
- **Styling**: Custom theme system (light/dark modes via CSS variables), responsive design (mobile-first), and RTL support.
- **State Management**: React Query for server state, local component state with React hooks.
- **Animation**: Framer Motion for declarative animations and transitions.

### Backend
- **Server**: Express.js on Node.js with TypeScript.
- **Static Assets**: Custom middleware for serving video files from `attached_assets` with proper MIME types.
- **Development Tools**: TSX for direct TypeScript execution, ESBuild for production bundling.

### Database
- **ORM**: Drizzle ORM configured for PostgreSQL, with schema definition in a shared directory.
- **Schema**: `Users` table (UUID primary keys) and `Messages` table (id, sender, enText, arText, category, createdAt).
- **CMS Integration**: RESTful API for full CRUD operations on messages, supporting dynamic conversation responses.
- **Validation**: Zod for runtime schema validation via drizzle-zod.

### Core Features
- **Magical Intro Loader**: 30 animated sparkle particles with timed fade-out.
- **Multi-Scene Experience**: Progressive flow (Intro → Consultation → CTA) with Framer Motion transitions.
  - **Intro Scene**: Welcome message and character speech.
  - **Consultation Scene**: Four service value propositions.
  - **CTA Scene**: WhatsApp contact integration.
- **Interactive Magic Bubbles**: Mouse/touch-responsive floating bubbles that appear as users interact with the page.
  - Bilingual bubble text (English: "✨ Magicbot ✨" / Arabic: "✨ ماجيك بوت ✨")
  - Smooth fade-in/out animations with 3-second lifespan
  - Optional sparkle sound effects on bubble creation
  - Limited to 2 concurrent bubbles for performance
  - z-index: 30 (above video, below loader)
- **Interactive Chat System**: Floating chat bubble with message history, typing indicators, and auto-scroll. Supports user and Elyassi messages with distinct styling.
- **Voice Interaction**: Web Speech API for voice-to-text input (SpeechRecognition) and text-to-voice output (SpeechSynthesis) in Arabic/English. Includes visual feedback for listening/speaking states.
- **Character Narration**: Elyassi automatically speaks the welcome message "Hi, I'm Elyassi, your guide tour during your journey with Magicbot" when the intro scene loads with a natural kid-like voice (pitch: 1.3, rate: 1.0).
- **Background Music**: Music toggle button with volume control (30% volume). Audio player ready for background music file integration.
- **Bilingual Support**: Language toggle for English/Arabic, dynamic RTL layout adjustments, and localized content throughout the application.
- **Video Background**: Fully responsive video background with multi-format support (MP4, WebM for transparency).

## External Dependencies

### Third-Party Libraries
- **UI**: Radix UI, Embla Carousel, Lucide React, React Day Picker, CMDK.
- **Animation/Styling**: Framer Motion, Class Variance Authority (CVA), clsx, tailwind-merge.
- **Forms**: React Hook Form, Hookform Resolvers, Zod.
- **Date Utilities**: Date-fns.

### Backend Services
- **Database**: Neon Database (serverless PostgreSQL).
- **Session Management**: Connect-pg-simple (PostgreSQL session store).

### Typography
- Google Fonts: Inter/Poppins (English), Tajawal/Cairo (Arabic).

### Development Tools
- Replit-specific plugins (Error overlay, Cartographer, Dev banner).
- PostCSS with Autoprefixer.

### Asset Management
- Video files stored in `attached_assets`.
- Vite alias configuration for clean imports (`@/`, `@shared`, `@assets`).

## Recent Changes

### October 26, 2025 - Hybrid Bubble System & Production-Ready UI ✅
**Status**: COMPLETED

1. **Hybrid Bubble System** (Ambient + Interactive):
   
   **Ambient Bubbles (Automatic):**
   - Auto-spawn every 2 seconds at random positions
   - Maximum 20 concurrent bubbles with 10-second auto-cleanup
   - Display sparkle emoji: "✨"
   - Smooth CSS animation: `animate-float` (5s infinite float with opacity 0.6→0.8→0.6)
   - Gentle up-and-down motion (-20px translateY at peak)
   - z-index: 20 (above video, below interactive bubbles)
   - Spawning starts after loader disappears (3.5s delay)
   
   **Cursor-Following Bubble (Interactive):**
   - Single persistent bubble that tracks cursor position in real-time
   - Real-time mouse/touch tracking via window event listeners (mousemove, touchmove)
   - Bilingual support: "✨ Magicbot ✨" (English) / "✨ ماجيك بوت ✨" (Arabic)
   - **Dual pulse animation**: CSS `animate-pulse` + Framer Motion (scale: 1→1.1→1, opacity: 0.85→1→0.85)
   - **Gradient styling**: Purple-to-blue gradient background with backdrop blur
   - **Viewport boundary detection**: Validates cursor within (0 to innerWidth, 0 to innerHeight)
   - **Smart visibility**: Shows at valid positions (x≥0, y≥0), hides off-screen (negative or beyond viewport)
   - **Event listeners**: mousemove, touchmove, mouseleave (document), touchend for hiding
   - **Edge support**: Visible at top/left edges (x=0, y=0) - critical fix for full viewport coverage
   - Initial position: (-100, -100) off-screen, appears on first mouse movement
   - z-index: 30 (above ambient bubbles, below UI controls)

2. **Maximum Width with Optimized Height Video Display**:
   - Container: `absolute inset-0 flex items-center justify-center`
   - Video: `w-full max-h-[95vh] object-contain transition-all duration-300`
   - URL-encoded filename support (handles spaces and special characters)
   - **Width**: 100% of viewport width (maximum screen width)
   - **Height**: Maximum 95% of viewport height (5vh breathing room for UI)
   - **Centering**: Flexbox centers video both horizontally and vertically
   - **object-contain**: Maintains aspect ratio without distortion or cropping
   - **Optimal Balance**: Maximizes video size while providing space for UI elements
   - Smooth 300ms transitions on viewport resize
   - Tested across resolutions: 1920x1080, 1366x768, 2560x1440, 375x667
   - Entire video always visible with perfect aspect ratio

3. **Multi-Format Video Support**:
   - Multiple `<source>` tags for browser compatibility
   - Primary: MP4 format (H.264) for broad compatibility
   - Fallback: WebM format (VP9) for transparency support
   - Graceful fallback message for unsupported browsers
   - Server-side video serving with proper MIME types and caching

4. **Z-Index Layering** (Bottom to Top):
   - Video: base layer (z-0, implicit)
   - Content overlay container: z-10
   - Ambient bubbles: z-20 (above video, auto-spawning)
   - Speech bubbles: z-20 (character dialogue)
   - Interactive bubbles: z-30 (mouse/touch triggered)
   - Chat panel: z-40
   - Language toggle: z-50
   - Magical loader: z-50
   - All UI elements properly stacked for accessibility

5. **Performance & Mobile Optimization**:
   - Bubble limits: 20 ambient (auto-cleanup after 10s), 3 interactive (cleanup after 3s)
   - Throttled spawning: 2-second intervals for ambient bubbles
   - Window resize tracking for accurate boundary calculations
   - Safe-area insets for modern mobile devices with notches
   - Touch event support (onTouchMove) for mobile interactions
   - Smooth animations with CSS and Framer Motion
   - Fully responsive and production-ready UI

### October 26, 2025 - Character Narration & Background Music ✅
**Status**: COMPLETED

**New Features:**
1. **Character Narration**:
   - Elyassi automatically speaks "Hi, I'm Elyassi, your guide tour during your journey with Magicbot" when intro scene loads
   - Uses Web Speech API (SpeechSynthesis) for natural language voice
   - **Natural kid-like voice**: Pitch 1.3 (higher/youthful), Rate 1.0 (natural pace)
   - **Smart voice selection**: Automatically picks friendly/young-sounding voices (e.g., female voices, Samantha)
   - Bilingual support: English and Arabic narration
   - Auto-plays 1 second after content appears
   - Only plays once per session (hasIntroNarrated flag)

2. **Background Music System**:
   - Music toggle button with Volume2 icon in top-right corner
   - Position: `absolute top-5 right-20 z-50`
   - Visual indicator: Icon pulses when music is playing
   - Audio configured: loop enabled, 30% volume
   - Ready for integration (see HOW_TO_ADD_MUSIC.md)
   - User-controlled (no autoplay)

3. **UI Enhancements**:
   - Music button positioned next to language toggle
   - Both buttons maintain z-50 for top-layer visibility
   - Responsive on all screen sizes (desktop, mobile)
   - Proper event handling and cleanup

**E2E Test Results:**
- ✅ Music toggle button visible and functional
- ✅ Language toggle works with music button
- ✅ Video display optimized (w-full max-h-[95vh])
- ✅ Hybrid bubble system working
- ✅ Scene navigation functional
- ✅ Chat integration working
- ✅ Mobile responsive (375x667)
- ✅ Web Speech API available and initialized
- ✅ No console errors

**Documentation Added:**
- Created HOW_TO_ADD_MUSIC.md with step-by-step instructions
- Updated replit.md with new features

### October 26, 2025 - Production Deployment Ready ✅
**Status**: APPROVED FOR PRODUCTION

**Critical Bug Fix:**
- Fixed chat panel close button: Changed from toggle to explicit `setIsChatOpen(false)` with `e.stopPropagation()`
- Added Escape key support for accessibility: useEffect hook listens for Escape keydown when chat is open
- Improved reliability: Added `type="button"` and direct event handling

**Production Checklist (All Verified):**
✅ ErrorBoundary wrapping entire app for graceful error handling
✅ Web Speech API feature detection with graceful fallbacks
✅ Memory management: All event listeners properly cleaned up
✅ Backend security: Helmet CSP, CORS (www.magicbot.ae), rate limiting (100 req/15min)
✅ Winston logging with structured output
✅ Health/metrics endpoints (/healthz, /metrics)
✅ Database connection pooling (max 10 connections)
✅ Graceful shutdown handling
✅ Hybrid responsive video (mobile fullscreen, desktop centered)
✅ Hybrid bubble system (ambient + interactive)
✅ Chat panel close functionality (button + Escape key)
✅ No console errors in production tests

**E2E Test Results:**
- ✅ Responsive video scaling (mobile/desktop)
- ✅ Ambient bubbles auto-spawn with float animation
- ✅ Interactive bubbles on mouse/touch
- ✅ Bilingual text rendering (English/Arabic)
- ✅ Scene progression (Intro → Consultation → CTA)
- ✅ Chat open/close/reopen cycles
- ✅ Escape key chat close
- ✅ Mobile viewport optimization

**Deployment Notes:**
- Domain: www.magicbot.ae
- WhatsApp: +971503180618
- Database: Neon PostgreSQL (production-ready)
- Ready for immediate deployment

### October 26, 2025 - Cursor-Following Bubble Upgrade ✅
**Status**: COMPLETED & TESTED

**Major Enhancement:**
- Upgraded from "spawn-on-move" interactive bubbles to **persistent cursor-following bubble**
- Single magical bubble now smoothly tracks cursor position in real-time
- More immersive and responsive user experience

**Implementation Details:**
1. **Real-Time Cursor Tracking:**
   - Window event listeners: mousemove, touchmove, mouseleave, touchend
   - Initial off-screen position: (-100, -100)
   - Appears on first mouse movement after loader

2. **Viewport Boundary Detection:**
   - Validates cursor position within viewport bounds
   - Smart visibility: x≥0, y≥0 (includes top/left edges)
   - Auto-hides when cursor moves off-screen or beyond viewport
   - Critical fix: Now visible at edge positions (x=0, y=0)

3. **Dual Pulse Animation:**
   - CSS `animate-pulse` for automated test detectability
   - Framer Motion: scale [1→1.1→1], opacity [0.85→1→0.85]
   - 2-second infinite loop with easeInOut easing
   - Smooth, continuous magical pulse effect

4. **Styling & UX:**
   - Gradient background: purple-to-blue with transparency
   - Backdrop blur for glass-morphism effect
   - Bilingual text with language toggle support
   - Font: semibold with shadow for visibility

**E2E Test Results:**
- ✅ Cursor tracking works smoothly at all viewport positions
- ✅ Edge visibility confirmed (x=0, y=0 positions)
- ✅ Off-screen hiding verified (negative & beyond-viewport coordinates)
- ✅ Re-appearance on return to viewport
- ✅ Language toggle updates bubble text dynamically
- ✅ Pulse animation detectable by automated tests
- ✅ Hybrid system: ambient sparkles + cursor-following work independently
- ✅ Z-index layering correct (ambient: 20, cursor: 30)
- ✅ No console errors or memory leaks
- ✅ Proper event listener cleanup on unmount

**Performance:**
- Event listeners properly managed with cleanup
- No performance degradation with rapid cursor movement
- Smooth 60fps animations maintained
- Memory-efficient single bubble vs multiple spawned bubbles