---
name: ui-review
description: Review or refine this web app's interface for visual coherence, responsive behavior, copy, interaction quality, and WCAG AA accessibility while preserving the approved product art direction.
---

# Review the UI

## Workflow

1. Read `docs/PROJECT_DECISIONS.md`, `docs/VOICE_AND_UI_RULES.md`, and the existing design tokens before judging aesthetics.
2. Preserve the approved art direction. Do not normalize the interface to a generic starter, default component-kit look, or personal redesign preference.
3. Use available dedicated UI/design skills for layout, typography, color, and interaction polish; use an available accessibility/web-guidelines skill for the audit; use the copywriting skill only for wording. Keep those responsibilities separate.
4. Review complete journeys and every state: loading, empty, error, success, disabled, destructive, long content, and slow network.
5. Check mobile, tablet, and desktop independently: safe areas, touch targets, keyboard behavior, responsive dialogs/drawers/tables, sticky actions, navigation, and absence of hover-only affordances.
6. Check WCAG AA behavior: semantics, heading order, labels, error association, contrast, focus order/visibility, focus trapping/restoration, reduced motion, screen-reader names, and zoom/reflow.
7. Check visual discipline: token use, density, hierarchy, spacing rhythm, compact controls, recognizable icons, and restrained elevation/motion.
8. Report findings by severity with locations and concrete fixes. If fixes were requested, implement them within the existing direction and add focused tests.
9. Run the relevant component/E2E checks and `verify-changes`.
