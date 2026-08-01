---
name: Architectural Minimalist
colors:
  surface: '#faf9f5'
  surface-dim: '#dadad6'
  surface-bright: '#faf9f5'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f4f4f0'
  surface-container: '#eeeeea'
  surface-container-high: '#e8e8e4'
  surface-container-highest: '#e3e3df'
  on-surface: '#1a1c1a'
  on-surface-variant: '#444748'
  inverse-surface: '#2f312e'
  inverse-on-surface: '#f1f1ed'
  outline: '#747878'
  outline-variant: '#c4c7c7'
  surface-tint: '#5f5e5e'
  primary: '#171818'
  on-primary: '#ffffff'
  primary-container: '#2c2c2c'
  on-primary-container: '#949393'
  inverse-primary: '#c8c6c5'
  secondary: '#5d5f5b'
  on-secondary: '#ffffff'
  secondary-container: '#e0e0db'
  on-secondary-container: '#62635f'
  tertiary: '#0f1a10'
  on-tertiary: '#ffffff'
  tertiary-container: '#232f23'
  on-tertiary-container: '#8a9787'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e4e2e1'
  primary-fixed-dim: '#c8c6c5'
  on-primary-fixed: '#1b1c1c'
  on-primary-fixed-variant: '#474747'
  secondary-fixed: '#e3e3de'
  secondary-fixed-dim: '#c6c7c2'
  on-secondary-fixed: '#1a1c19'
  on-secondary-fixed-variant: '#454744'
  tertiary-fixed: '#d9e6d5'
  tertiary-fixed-dim: '#bdcab9'
  on-tertiary-fixed: '#131e13'
  on-tertiary-fixed-variant: '#3e4a3d'
  background: '#faf9f5'
  on-background: '#1a1c1a'
  surface-variant: '#e3e3df'
typography:
  display-lg:
    fontFamily: Playfair Display
    fontSize: 64px
    fontWeight: '400'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Playfair Display
    fontSize: 40px
    fontWeight: '400'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Playfair Display
    fontSize: 32px
    fontWeight: '400'
    lineHeight: '1.3'
  headline-sm:
    fontFamily: Playfair Display
    fontSize: 24px
    fontWeight: '400'
    lineHeight: '1.4'
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: 0.1em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  container-max: 1200px
  section-gap: 5rem
  grid-gutter: 2rem
  editorial-width: 48rem
  stack-sm: 0.5rem
  stack-md: 1rem
  stack-lg: 2rem
---

## Brand & Style
The design system is centered on the concept of "The Curated Space." It targets a high-end audience seeking sophisticated interior design solutions. The emotional response is one of calm, authority, and refined taste, mirroring the experience of browsing an elite architecture magazine.

The design style is a blend of **High-End Minimalism** and **Editorial Design**. It prioritizes generous whitespace, precise alignment, and a "less but better" approach to UI elements. Visual weight is carried by high-quality photography and typography rather than decorative UI flourishes.

## Colors
The palette is rooted in architectural materials:
- **Primary (Soft Charcoal):** Used for typography and structural lines to provide grounding and contrast.
- **Secondary (Cream/Paper):** The foundation of the UI, used for backgrounds to create a warmer, more premium feel than pure white.
- **Tertiary (Sage Green):** A muted, organic accent used sparingly for success states, active indicators, or call-to-action highlights.
- **Neutral (Warm Greys):** Used for borders, disabled states, and secondary surfaces to maintain a soft, tonal hierarchy.

## Typography
The typographic hierarchy relies on the contrast between the expressive, high-contrast serifs of the headlines and the functional, neutral clarity of the body text. 

Large display titles should always use `playfairDisplay` with tight letter-spacing to evoke a masthead feel. Body copy utilizes `inter` with generous line-height to ensure readability within editorial-style reports. Uppercase labels are used for secondary metadata to create a structured, architectural blueprint aesthetic.

## Layout & Spacing
This design system utilizes a **Fixed Grid** approach for desktop to maintain strict editorial control over line lengths. The primary content container is centered and constrained to a `max-w-3xl` (48rem) width for text-heavy reports to ensure optimal readability.

Spacing is "airy" and intentional. Sections are separated by large vertical gaps (`py-20` or `5rem`). The grid uses a 12-column system on desktop, but frequently utilizes offset layouts where content spans columns 3 through 10, leaving wide margins that act as "negative space" to frame the content.

## Elevation & Depth
Depth is conveyed through **Tonal Layering** and **Subtle Outlines** rather than heavy shadows. 

- **Level 0 (Base):** The Cream background (`#F5F5F0`).
- **Level 1 (Cards):** Pure white surfaces with a 1px solid border in Warm Grey (`#E5E5E1`).
- **Interaction:** Shadows are reserved for active states only. Use an ultra-diffused, low-opacity shadow (blur: 30px, opacity: 0.05, color: Charcoal) when a card is hovered to suggest it is "lifting" off the paper.
- **Glassmorphism:** Use sparingly for top navigation bars with a high-intensity backdrop blur (20px) and 80% opacity Cream background.

## Shapes
The shape language is "Soft" but disciplined. A 0.25rem (4px) border radius is the standard for most components, providing a hint of approachability without losing the structured, geometric feel of an architectural plan. Large hero images and major card containers may use `rounded-lg` (8px) to soften the visual impact of high-contrast photography.

## Components
- **Buttons:** Primary buttons are Solid Charcoal with white text, using a rectangular shape with minimal rounding. Secondary buttons are "Ghost" style with a 1px Charcoal border. All buttons should feature a subtle `scale-[1.02]` transition on hover.
- **Editorial Cards:** Large-scale card components used for navigation. They feature full-bleed imagery, a 1px internal border, and a Playfair Display title in the bottom-left corner.
- **Input Fields:** Minimalist design with only a bottom-border (1px Charcoal) that transforms into a full outline on focus. Labels sit above in `label-caps` style.
- **Spinners:** Thin-stroke (1px) circular loaders in Charcoal, moving with a slow, graceful easing function.
- **Lists:** Unstyled by default, using simple dividers (1px Warm Grey) and generous padding between items to maintain the airy aesthetic.
- **Chips:** Small, pill-shaped tags in Sage Green with low opacity (10%) and dark green text for subtle categorization.