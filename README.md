# RoadAware — Real-Time Road Hazard & Accident Alerts Landing Page

> **Tagline:** One step ahead of accidents.  
> **Product:** Real-time road safety alert system that warns drivers about accidents and hazards ahead — potholes, animals, debris, fog, flooding, and crashes — through the RoadAware mobile app and smart roadside signal poles.

Built strictly according to the **RoadAware — Landing Page Build Spec**.

---

## 🌟 Key Highlights & Implementation Details

- **Tech Stack:** Semantic HTML5, CSS3 with modern CSS custom variables (Design Tokens), Vanilla JavaScript (no external runtime dependencies required).
- **Design System Fidelity:**
  - Complete token palette matching the specification: `--navy-900` (`#0B1F3A`), `--blue-600` (`#1E5EFF`), `--orange-500` (`#FF7A1A`), `--yellow-400` (`#FFC83D`), `--red-500` (`#E5383B`), `--green-500` (`#22C55E`), etc.
  - Alert color logic directly mirrored across the UI: **Green = safe/clear**, **Yellow = moderate caution**, **Red = critical alert**.
  - Typography: Google Fonts Inter + Manrope with exact hierarchical scale and weights.
  - Cards with 16px radius, customized soft shadows, and hover elevation lifts.
  - Section spacing with responsive padding (96px desktop / 64px mobile, 1200px max width).
- **Features Included:**
  1. **Sticky Glassmorphism Navbar:** Transparent over hero gradient, transitioning to crisp solid white with shadow on scroll, plus mobile slide-out drawer menu.
  2. **Hero Auto-Sliding Carousel:**
     - 5 rich slides: Critical Alert (🚨), Wildlife Hazard (🐄), Road Damage (🕳️), Low Visibility (🌫️), and Community (👥).
     - Auto-advances every 5 seconds.
     - Play/Pause toggle with `aria-label` and `aria-live="polite"` live announcements for screen readers.
     - Keyboard navigation (Left/Right arrow keys), clickable indicators, prev/next buttons, touch swipe support for mobile, and respects `prefers-reduced-motion`.
     - Interactive roadside signal pole and radar telemetry mockups.
  3. **How It Works (4 Steps):** Detect → Alert sent → Driver notified → Stay safe, with step badges and connecting line.
  4. **About Us with Interactive Pole Simulator:**
     - Mission, Vision, and Values cards.
     - Custom vector SVG illustration of highway at dusk with an interactive smart pole status switcher (Green / Yellow / Red).
  5. **Our Story & Milestone Timeline:**
     - Authentic founder story for Indian highways.
     - Vertical timeline from idea inception in Feb 2026 to prototype demo and upcoming pilots.
  6. **Features Deep-Dive (3-Column Grid):**
     - 9 cards covering Accident Alerts, Wildlife Detection, Pothole Damage, Fog & Low Visibility, Flooding, Debris, Smart Roadside Poles, Community Reports, and Authority Dashboard.
     - Color-coded top border hover animations matching the alert severity.
  7. **Stats / Impact Section:**
     - Animated count-up numbers using `IntersectionObserver` triggered when scrolled into view (12,000+ Hazards reported, 50,000+ Drivers protected, 1,200+ Accidents prevented, < 3 sec alert time).
  8. **Testimonials:**
     - 3 driver feedback cards (daily commuter, fleet driver, truck driver).
  9. **Team Grid:**
     - Ayush Rajput (Founder & Tech Lead) and team with grayscale-to-color hover transition and LinkedIn links.
  10. **Accessible FAQ Accordion:**
      - All 8 specified questions using `<button aria-expanded>` with smooth expanding transitions and rotating indicator.
  11. **Final Call-to-Action:**
      - Rich Google Play and Apple App Store badge buttons + "Partner With Us" trigger.
  12. **Footer:**
      - 4-column layout with branding, quick links, contact info, newsletter input with inline validation, and social links with `aria-label`s.
  13. **Modals:**
      - "Download App" modal with early-access QR code and APK options.
      - "Partner With Us" inquiry modal for traffic police, NHAI, and fleet operators.

---

## 🚀 Running the Project

You can view the landing page directly by opening `index.html` in any web browser, or serve it locally using any static HTTP server:

```bash
# Using Node.js npx serve:
npx serve .

# Or using Python:
python -m http.server 8000
```

Then visit [http://localhost:3000](http://localhost:3000) or [http://localhost:8000](http://localhost:8000).
