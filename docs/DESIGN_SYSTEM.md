# Design System

The planned product direction is a dark-first global intelligence interface
with the Earth as its visual focus. The visual principles in
[Section 5 of the master specification](../PULSE_MASTER_SPEC.md#5-visual-design-and-interaction-system)
are authoritative.

## Status

The application now has a small CSS foundation in
`src/styles/global.css`. It is an initial implementation, not a finalized
design system or approved visual prototype. No component library has been
introduced. Finalize palette, typography, spacing, and component tokens only
after a visual prototype is reviewed.

## Implemented foundation

- CSS custom properties define dark navy surfaces, neutral text, and a
  restrained cyan accent.
- The application shell adapts to narrow screens, while desktop event-list
  and details panels scroll independently.
- A visible keyboard focus outline is defined.
- A reduced-motion media query is present; no continuous animation is used.

These starter values are implementation details for the initial shell, not
final product tokens. Contrast and the visual system require a later design
review.

## Principles from the master specification

- Use a deep navy or near-black foundation and restrained accents.
- Keep the globe visually dominant and the interface calm, credible, and
  legible.
- Reserve colors for their specified information roles; do not communicate
  meaning with color alone.
- Use high-contrast text, visible focus states, and accessible controls.
- Avoid excessive glow, gradients, animation, and visual clutter.
- Support reduced motion and provide accessible alternatives to globe
  interactions.

## Design decisions to document

- Approved palette, typography, spacing, and component tokens: Pending review.
- Product-wide palette, typography, spacing, and token review: Pending.
- Dedicated mobile layout/picking verification: Deferred to the mobile phase.
- GQ-02 owner visual acceptance: Pending; desktop implementation checks pass.
