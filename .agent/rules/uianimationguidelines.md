---
trigger: always_on
---

Use smooth, performance-friendly animations and micro-interactions similar to the reference UI. Animations should be CSS-based (e.g., transitions) or use requestAnimationFrame where appropriate. Avoid heavy JavaScript animation frameworks that bloat performance. Ensure animations are subtle, useful (not distracting), and degrade gracefully if disabled.

Examples of expected animations:

Fade/slide in components on scroll

Interactive hover states

Button transitions

Modal open/close easing

Do not:

Use auto-generated animated templates

Add unrelated animation for novelty