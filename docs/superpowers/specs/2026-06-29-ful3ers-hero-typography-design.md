# Ful3ers Hero Typography Design

## Goal

Replace the generic portfolio identity with a memorable personal title: `3D лаборатория Ful3ers`. The title must preserve the existing dark glass and soft-orange 3D atmosphere while making `Ful3ers` a clear, interactive personal signature.

## Identity And Links

- Browser title: `3D лаборатория Ful3ers`.
- Header brand: `FUL3ERS / 3D LAB`.
- GitHub URL: `https://github.com/Fanozzi`.
- Telegram URL: `https://t.me/Ful3ers`.
- The `Ful3ers` word inside the hero heading links directly to Telegram in a new tab.
- External links use `rel="noreferrer"`.

## Hero Composition

The accessible heading name is `3D лаборатория Ful3ers`, implemented as one semantic `h1` with an explicit matching `aria-label` and three visual parts:

1. `3D`: Space Mono, compact and technical.
2. `лаборатория`: Unbounded, solid and architectural.
3. `Ful3ers`: Unbounded display lettering with an orange outline, a restrained glow, and its own interactive link.

The lines retain the selected Future Display composition. `Ful3ers` is visually distinct through outline, scale, spacing, and interaction rather than an unrelated decorative typeface.

## Interaction

- Default: transparent letter fill, warm-orange outline, subtle orange shadow.
- Hover: orange fill appears, glow becomes brighter, and the word moves slightly forward without shifting surrounding layout.
- Keyboard focus: a visible warm focus ring and underline remain readable against the 3D scene.
- Reduced motion: color and outline change without translation or animated glow.
- The link has the accessible name `Ful3ers в Telegram`; the explicit heading label prevents that extra context from changing the `h1` name.

## Typography Loading

- Load Manrope for body and interface text.
- Load Space Mono for technical labels and `3D`.
- Load Unbounded for `лаборатория`, `Ful3ers`, and the compact header identity.
- Use Google Fonts with preconnect hints and `display=swap` so text stays visible while fonts load.
- Preserve system fallbacks for offline or blocked-font environments.

## Responsive Behavior

- Use bounded `clamp()` sizes, not viewport-only scaling.
- Keep each title part on a controlled line at desktop sizes.
- At mobile widths, reduce line lengths and outline thickness while preserving all three parts.
- The title and focus decoration must not create horizontal overflow at 390 px.
- The fixed header brand must continue to fit beside or above the navigation at existing breakpoints.

## Scope

Change only the main portfolio identity, title typography, document metadata, and known contact URLs. Do not redesign project cards, story transitions, the 3D model, or the standalone project sites.

## Verification

- Unit tests assert the new accessible heading and both final contact URLs.
- Unit tests assert the hero nickname link targets Telegram and opens safely in a new tab.
- Source-level checks cover the browser title and declared font families.
- Playwright checks desktop and 390 px mobile layouts for no horizontal overflow.
- Existing build, unit, and e2e suites must remain green.
