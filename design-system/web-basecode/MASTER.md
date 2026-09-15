# Web Base design system

## Direction

Use an editorial, utilitarian visual language. The interface should feel like a well-made field manual: warm paper surfaces, clear black type, one rust signal color, square geometry softened only where touch comfort requires it, and sparse motion. This is a neutral foundation, not a product brand.

## Principles

- Use one filled primary action per view. Secondary controls stay neutral.
- Group with space before adding separators or containers.
- Keep marketing pages readable and asymmetrical. Keep application and admin views compact.
- Use 44 px minimum touch targets. Inputs remain 16 px on narrow screens.
- Keep motion under 180 ms for frequent interactions and respect reduced motion.
- Use icons only for familiar actions. Label icon-only controls with `aria-label` and a tooltip where useful.
- Use semantic OKLCH tokens. Do not place raw colors in components.
- Desktop app navigation uses a sidebar. Mobile uses a five-item-or-fewer bottom bar when enabled.
- Public content can use the serif display stack. Controls and dense data use the sans stack.

## Tokens

The implementation source is `src/styles/tokens.css`. Primitive tokens feed semantic tokens, which feed component styles. Light and dark appearances are tuned separately rather than mechanically inverted.

## Avoid

- Gradients, glow, glass effects, decorative blobs, generic bento grids, and excessive shadows.
- Giant centered hero copy, decorative badges, repeated cards, or marketing filler.
- Hover-only actions, hidden focus rings, undersized targets, and fixed heights around text.
- Product-specific brand claims or fake metrics in the base repository.
