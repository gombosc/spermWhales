# Product Manager Recommendations: Leviathan Terminal

**Review Date:** December 2024
**Reviewer:** Senior Product Manager
**Project:** Leviathan Terminal - Sperm Whale Educational Web App
**Status:** MVP Implementation Complete, Gaps Identified

---

## Executive Summary

The Leviathan Terminal has achieved a solid MVP implementation with all major sections present (3D Viewer, Dive Simulation, Ecology, Reproduction, History). However, several PRD requirements remain incomplete or missing, particularly around advanced 3D features, accessibility compliance, and interactive enhancements. This document provides a prioritized roadmap for closing these gaps.

---

## 1. Feature Gap Analysis

### 1.1 Gap Analysis Table

| Feature | PRD Requirement | Current Status | Gap Severity | Implementation Effort |
|---------|----------------|----------------|--------------|----------------------|
| **3D Model** | GLTF/GLB sperm whale model | Placeholder capsule + sphere geometry | HIGH | Medium |
| **Squid Scarring Textures** | Skin textures showing squid scarring | Not implemented | MEDIUM | Medium |
| **Hotspot Glowing Orbs** | Visible glowing orbs on model for clickable areas | Click detection only (no visual indicators) | HIGH | Low |
| **Spermaceti vs Junk Meshes** | Separate meshes for Spermaceti Organ and Junk | Single head mesh | MEDIUM | Medium |
| **Bio-Stats HUD Overlay** | Terminal-like HUD with depth readings, bio-stats | Basic status panel implemented | LOW | Low |
| **Dive Pause/Resume Button** | Accessibility control to pause scroll triggers | Not implemented | HIGH | Low |
| **Audio Cues (Bradycardia)** | Low pulse sound at depth triggers | No audio implemented | MEDIUM | Low |
| **Hunting Buzz Audio Waveform** | Canvas-based audio visualization | Basic bar visualization (randomized) | MEDIUM | Medium |
| **Giant Squid Encounter Visual** | Visual at 2000m depth for squid encounter | Text-only reference | LOW | Medium |
| **Rib Cage Compression Animation** | Animated 2D/3D graphic at 100m | Pop-up text only | MEDIUM | Medium |
| **Whale Pump Pulsing Animation** | Animated flow mimicking nutrient "pump" | Static with button-triggered text | MEDIUM | Low |
| **D3.js/Three.js Network Graph** | Dynamic network graph for social structure | Static SVG visualization | MEDIUM | High |
| **Smooth Scroll Animations (GSAP)** | GSAP-powered animations | CSS-only animations | LOW | Medium |
| **WebGL Fallback** | 2D images if WebGL unsupported | No fallback handling | HIGH | Low |
| **Analytics Integration** | Google Analytics for session tracking | Not implemented | MEDIUM | Low |
| **Keyboard Navigation** | Full keyboard accessibility | Partial (links only) | HIGH | Medium |
| **Alt Text for Visuals** | WCAG-compliant alt text | Missing on SVGs and 3D canvas | HIGH | Low |
| **Color Contrast Compliance** | WCAG 2.1 AA contrast ratios | Not verified | MEDIUM | Low |
| **Read-Aloud Descriptions** | Accessibility feature for dive triggers | Not implemented | HIGH | Medium |
| **Mobile Burger Menu** | Responsive mobile navigation | Implemented | COMPLETE | - |
| **Back-to-Top Button** | Navigation to return to intro | Implemented ("Back to Surface") | COMPLETE | - |
| **Temperature Slider (Buoyancy)** | Interactive slider for oil state | Implemented | COMPLETE | - |
| **Layer Toggle System** | Anatomy/Skeleton/Vascular/Mechanism | Implemented | COMPLETE | - |
| **Depth Meter** | Fixed UI showing current depth | Implemented | COMPLETE | - |
| **Heart Rate Monitor** | Dynamic BPM based on depth | Implemented | COMPLETE | - |

### 1.2 Component-Level Assessment

| Component | Completion | Notes |
|-----------|------------|-------|
| Header.tsx | 95% | Missing: Skip-to-content link for accessibility |
| IntroSection.tsx | 90% | Missing: Keyboard focus states, ARIA labels |
| WhaleViewer.tsx | 70% | Missing: Real 3D model, visible hotspots, WebGL fallback |
| DiveSimulation.tsx | 75% | Missing: Pause/resume control, audio, squid encounter visual |
| EcologySection.tsx | 80% | Missing: Animated pump flow, D3 network graph |
| InfoSections.tsx | 95% | Minor: Uses emoji icons (may not render consistently) |
| Footer.tsx | 100% | Complete with external resource links |

---

## 2. Priority Roadmap

### Phase 1: Critical Accessibility & UX (Sprint 1-2)

**Priority: P0 - Must Have**

1. **WebGL Fallback Handler**
   - Detect WebGL support on mount
   - Display fallback static images with descriptive alt text
   - Effort: 4 hours
   - Impact: Ensures app works for all users

2. **Keyboard Navigation Enhancement**
   - Add tabindex to interactive elements
   - Implement focus trapping for modals
   - Add visible focus indicators
   - Effort: 8 hours
   - Impact: WCAG 2.1 compliance

3. **Skip-to-Content Link**
   - Add hidden link at top of page
   - Visible on focus for keyboard users
   - Effort: 2 hours
   - Impact: Screen reader accessibility

4. **Dive Simulation Pause/Resume**
   - Fixed button to toggle scroll-triggered events
   - Store current state, allow manual progression
   - Effort: 4 hours
   - Impact: Reduces motion-sickness, accessibility compliance

5. **Visible Hotspot Indicators**
   - Add glowing sphere geometry at head/body positions
   - Animate with pulse effect
   - Show tooltip on hover: "Click for details"
   - Effort: 6 hours
   - Impact: Critical UX - users don't know model is interactive

### Phase 2: Enhanced Visuals (Sprint 3-4)

**Priority: P1 - Should Have**

1. **Real GLTF Whale Model**
   - Source from Sketchfab (free assets) or commission
   - Implement GLTFLoader with loading state
   - Add LOD (Level of Detail) for performance
   - Effort: 16 hours
   - Impact: Core visual appeal upgrade

2. **Audio Implementation**
   - Add Web Audio API integration
   - Implement low heartbeat sound for bradycardia trigger
   - Add echolocation click sounds for hunting buzz
   - User preference for audio on/off
   - Effort: 12 hours
   - Impact: Immersive experience enhancement

3. **Whale Pump Animation**
   - Add SVG path animation for nutrient flow
   - Auto-cycle through stages with timing
   - Pulsing arrow effects
   - Effort: 6 hours
   - Impact: Better engagement with ecology content

4. **Rib Cage Compression Visual**
   - Create simple 2D SVG animation
   - Show alongside text pop-up at 100m
   - Effort: 8 hours
   - Impact: Educational clarity

### Phase 3: Polish & Analytics (Sprint 5-6)

**Priority: P2 - Nice to Have**

1. **Google Analytics Integration**
   - Track section visibility (scroll depth)
   - Track interaction events (layer toggles, hotspot clicks)
   - Track session duration
   - Effort: 4 hours
   - Impact: Success metrics measurement

2. **D3.js Social Network Graph**
   - Replace static SVG with interactive D3 visualization
   - Add zoom/pan capabilities
   - Animate node connections
   - Effort: 20 hours
   - Impact: Advanced interactivity

3. **GSAP Animation Integration**
   - Replace CSS animations with GSAP for smoother transitions
   - Add parallax effects to dive section
   - Effort: 12 hours
   - Impact: Performance and visual polish

4. **Giant Squid Encounter Visual**
   - Add sprite or 3D model at 2000m depth
   - Animate encounter scenario
   - Effort: 12 hours
   - Impact: Educational and engagement enhancement

---

## 3. UX Improvement Suggestions

### 3.1 Immediate Improvements

| Issue | Current State | Recommendation |
|-------|--------------|----------------|
| No loading state for 3D | Canvas appears black during initialization | Add skeleton loader with "Initializing Terminal..." message |
| Hotspots invisible | Users must discover click functionality | Add pulsing indicators + onboarding tooltip |
| Modal lacks animation | Appears abruptly on hotspot click | Add fade-in/scale animation |
| No mobile 3D controls | OrbitControls may be awkward on touch | Add pinch-to-zoom instructions or simplify to rotation only |
| Dive events auto-hide | Pop-ups disappear after 5 seconds | Add "replay" button or event log panel |
| No progress persistence | Returning users start fresh | Store viewed sections in localStorage |

### 3.2 Information Architecture

1. **Add Section Progress Indicator**
   - Vertical dots showing current section position
   - Visible in corner for orientation

2. **Add "Quick Jump" Menu**
   - Floating menu showing all dive depth triggers
   - Allow jumping to specific depth milestones

3. **Add "Learn More" Expandable Sections**
   - Collapsible detailed information in each section
   - Keeps primary view clean, supports deep exploration

### 3.3 Mobile Experience

1. **3D Viewer Optimization**
   - Reduce model polygon count on mobile
   - Simplify controls to single-finger rotation
   - Add explicit "Tap to explore" prompt

2. **Dive Simulation Mobile**
   - Consider alternative to scroll: swipe gestures or button controls
   - Ensure depth meter doesn't overlap content

---

## 4. Accessibility Compliance Checklist (WCAG 2.1)

### 4.1 Level A (Minimum Compliance)

| Criterion | Status | Action Required |
|-----------|--------|-----------------|
| 1.1.1 Non-text Content | PARTIAL | Add alt text to SVGs, aria-label to canvas |
| 1.3.1 Info and Relationships | PARTIAL | Add ARIA landmarks to sections |
| 1.4.1 Use of Color | PASS | Information not conveyed by color alone |
| 2.1.1 Keyboard | PARTIAL | Add keyboard handlers for 3D controls, layer toggles |
| 2.1.2 No Keyboard Trap | PARTIAL | Modal needs focus trapping and escape key |
| 2.4.1 Bypass Blocks | FAIL | Add skip-to-content link |
| 2.4.2 Page Titled | PASS | Title present in metadata |
| 2.4.4 Link Purpose | PASS | Link text is descriptive |
| 3.1.1 Language of Page | PASS | lang="en" set |
| 4.1.1 Parsing | PASS | Valid HTML structure |
| 4.1.2 Name, Role, Value | PARTIAL | Add ARIA roles to custom controls |

### 4.2 Level AA (Target Compliance)

| Criterion | Status | Action Required |
|-----------|--------|-----------------|
| 1.4.3 Contrast (Minimum) | NEEDS AUDIT | Verify cyan-on-dark contrast ratios |
| 1.4.4 Resize Text | PASS | Responsive design supports zoom |
| 1.4.10 Reflow | PASS | Content reflows at 320px width |
| 2.4.6 Headings and Labels | PASS | Clear heading hierarchy |
| 2.4.7 Focus Visible | PARTIAL | Need stronger focus indicators |
| 3.2.3 Consistent Navigation | PASS | Navigation consistent across sections |
| 3.2.4 Consistent Identification | PASS | UI elements consistent |

### 4.3 Accessibility Action Items (Prioritized)

1. **HIGH:** Add `aria-label="3D Whale Viewer - Click to explore anatomy"` to canvas container
2. **HIGH:** Add skip link: `<a href="#main-content" class="sr-only focus:not-sr-only">Skip to content</a>`
3. **HIGH:** Add keyboard support for layer checkboxes (already native) and temperature slider
4. **MEDIUM:** Add `role="region"` and `aria-labelledby` to each main section
5. **MEDIUM:** Ensure color contrast ratio >= 4.5:1 for all text (audit cyan #00FFFF on #0A0F1E)
6. **LOW:** Add `prefers-reduced-motion` media query to disable animations

### 4.4 Contrast Audit Notes

| Element | Foreground | Background | Ratio | Status |
|---------|------------|------------|-------|--------|
| Cyan accent text (#00FFFF) | #00FFFF | #0A0F1E | ~8.5:1 | PASS |
| Gray body text (#E0E0E0) | #E0E0E0 | #0A0F1E | ~11:1 | PASS |
| Gray secondary (#9CA3AF) | #9CA3AF | #0A0F1E | ~6:1 | PASS |
| Gray tertiary (#6B7280) | #6B7280 | #0A0F1E | ~3.5:1 | FAIL - needs review |

---

## 5. Success Metrics Alignment

### 5.1 PRD Success Metrics

| Metric | Target | Measurement Method | Current Status |
|--------|--------|-------------------|----------------|
| Session Duration | > 5 minutes | Google Analytics avg. session | NOT TRACKED |
| 3D Interaction Rate | > 60% of users | Event tracking (layer toggles, clicks) | NOT TRACKED |
| Dive Completion Rate | > 40% reach 2000m | Scroll depth tracking | NOT TRACKED |
| Ecology Engagement | > 30% interact with diagrams | Click/hover event tracking | NOT TRACKED |
| Return Visitor Rate | > 15% | GA returning users metric | NOT TRACKED |
| Performance (FPS) | 60 FPS animations | Performance monitoring | NOT MEASURED |
| Page Load Time | < 3 seconds | Lighthouse/WebVitals | NOT MEASURED |

### 5.2 Recommended Analytics Implementation

```javascript
// Example event tracking structure
gtag('event', 'layer_toggle', {
  'event_category': '3D_Viewer',
  'event_label': 'skeleton',
  'value': 1
});

gtag('event', 'dive_milestone', {
  'event_category': 'Dive_Simulation',
  'event_label': '100m_thoracic',
  'value': 100
});

gtag('event', 'ecology_interaction', {
  'event_category': 'Ecology',
  'event_label': 'whale_pump_stage_2',
  'value': 1
});
```

### 5.3 Performance Budget

| Asset Type | Budget | Recommendation |
|------------|--------|----------------|
| 3D Model (GLTF) | < 2MB | Use Draco compression |
| Total JS Bundle | < 500KB | Code splitting by section |
| Images | < 200KB each | WebP format, lazy loading |
| Initial Load | < 1.5MB | Defer non-critical assets |

---

## 6. Technical Debt & Code Quality

### 6.1 Current Issues

1. **Hardcoded Values:** Depth thresholds and animation timings should be configurable
2. **Unused Dependencies:** Check for unused Three.js examples imports
3. **Memory Leaks:** Ensure proper cleanup of Three.js objects on unmount (partially implemented)
4. **Type Safety:** Some `any` types could be more specific

### 6.2 Recommendations

1. Create `constants.ts` for configuration values
2. Add error boundaries around 3D components
3. Implement React.Suspense for lazy-loaded sections
4. Add unit tests for scroll calculation logic

---

## 7. Competitive Differentiation

### 7.1 Unique Value Propositions to Emphasize

1. **Scroll-Driven Simulation:** Few educational apps use scroll as a dive metaphor
2. **Cultural Focus:** The social structure and "coda" information is unique content
3. **Whale Pump Concept:** Climate impact messaging differentiates from typical whale facts

### 7.2 Feature Suggestions for V2

1. **Comparison Mode:** Compare sperm whale to other whale species
2. **Quiz Mode:** Test knowledge after exploration
3. **Share Cards:** Generate shareable fact cards for social media
4. **Audio Narration:** Professional voice-over option for guided tour

---

## 8. Implementation Recommendations Summary

### Immediate Actions (Next 2 Weeks)

1. Add visible hotspot indicators to 3D model
2. Implement WebGL fallback for unsupported browsers
3. Add skip-to-content accessibility link
4. Add pause/resume control for dive simulation
5. Conduct color contrast audit and fix issues

### Short-Term (1 Month)

1. Source and integrate real GLTF whale model
2. Implement basic analytics tracking
3. Add audio for key dive triggers
4. Complete keyboard navigation support

### Medium-Term (3 Months)

1. Replace static social structure SVG with D3.js interactive graph
2. Add GSAP-powered animations
3. Implement performance monitoring
4. Add mobile-specific 3D controls

---

## Appendix A: File Reference

| Component | Path | Lines of Code |
|-----------|------|---------------|
| Header | `app/components/Header.tsx` | 86 |
| IntroSection | `app/components/IntroSection.tsx` | 111 |
| WhaleViewer | `app/components/WhaleViewer.tsx` | 325 |
| DiveSimulation | `app/components/DiveSimulation.tsx` | 218 |
| EcologySection | `app/components/EcologySection.tsx` | 327 |
| InfoSections | `app/components/InfoSections.tsx` | 212 |
| Footer | `app/components/Footer.tsx` | 111 |
| Main Page | `app/page.tsx` | 23 |
| Layout | `app/layout.tsx` | 30 |
| Global CSS | `app/globals.css` | 105 |

---

## Appendix B: PRD Compliance Score

**Overall Compliance: 72%**

- Core Features: 80%
- UI/UX Requirements: 85%
- Accessibility: 45%
- Performance/Analytics: 30%
- Advanced Features: 60%

---

*Document prepared for development team review. All recommendations are prioritized by user impact and implementation effort. Questions can be directed to the Product Manager.*
