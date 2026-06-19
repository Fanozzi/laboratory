# Glass 3D Portfolio Design

## Goal

Build a personal portfolio site that acts as the main showcase for future standalone websites and experiments. The first version is a static frontend site where projects are added manually in code as structured data.

The site should feel like an interactive project lab rather than a resume page: cinematic, dimensional, polished, and suitable for showing work to friends and the creative/dev community.

## Direction

Selected visual direction: Dimensional Lab.

Selected structure: Cinematic Scroll Story.

Selected motion system: Cinematic 3D Lab.

Selected accent treatment: Warm Edge Light.

The experience is a dark glass/3D portfolio with a central 3D object, scroll-driven scene changes, translucent UI panels, and soft orange neon edge-light. Orange is not the dominant page color. It appears as a warm glow on glass edges, thin dividers, hover states, selected project states, small indicators, and key 3D highlights.

## Visual System

The base palette is graphite, near-black, soft charcoal, muted steel-blue reflections, and warm orange highlights. The UI should avoid a full cyberpunk neon look and avoid becoming a bright gallery. The intended feeling is strict, expensive, dimensional, and calm.

Glass panels use translucent backgrounds, subtle blur, thin borders, and controlled highlights. Cards and panels may tilt slightly in 3D space, but readable content should settle into clear front-facing states.

Typography should be modern and precise. Large type is reserved for the hero. Project cards, navigation, and metadata use compact sizing with strong hierarchy and no cramped text.

## Site Structure

### Hero / Lab Entrance

The hero introduces the portfolio with a central 3D scene, name or nickname, a short line about projects, and glass navigation. The 3D object slowly rotates, reacts subtly to pointer movement, and has soft orange edge-light.

### Featured Projects

Primary projects appear as large glass/3D cards. On scroll, they emerge from depth, rotate into place, and become readable. Each card links to a standalone site or project page.

### Project Timeline / Experiments

A denser section for smaller sites, experiments, prototypes, and tests. This lets the portfolio hold both finished pieces and process-oriented work.

### About / Signal

A short personal block that explains what the creator explores: web design, code, interfaces, experiments, and visual systems. It should be personal without sounding like a formal resume.

### Contact / Links

A bottom glass panel with links such as GitHub, Telegram, social profiles, or other destinations selected during implementation.

## Project Data Model

Projects are added manually in code. Use a structured data file, for example `src/data/projects.ts`, with fields like:

- `title`
- `description`
- `tags`
- `href`
- `preview`
- `status`
- `featured`

The first implementation should include starter sample projects that can be replaced with real work. The design should make it easy to add new standalone sites as portfolio items.

## Technical Approach

Use a Vite frontend project with Three.js for the 3D scene. The page is a single cinematic scroll experience.

Core modules:

- `ThreeScene`: renders the central 3D lab object, lighting, camera, pointer response, and warm orange edge-light.
- `ScrollController`: maps scroll progress to camera movement, object transforms, section transitions, and card reveal states.
- `ProjectCard`: renders featured project cards using data from the project list.
- `TimelineItem`: renders compact experiment entries.
- `GlassPanel`: reusable surface styling for translucent UI panels.

HTML/CSS UI should sit above the 3D canvas so text remains crisp and accessible. Three.js handles atmosphere and dimensional motion, not the body text itself.

## Motion

Motion should be cinematic but controlled. The site should not feel busy while reading.

Expected motion behaviors:

- Hero object has idle rotation and pointer parallax.
- Scroll shifts camera depth and object rotation.
- Featured project cards emerge from depth and settle into readable positions.
- Hover states use small tilt, warm edge-light, and shadow changes.
- Opening a project link may use a short transition overlay or glass expansion effect.
- Respect `prefers-reduced-motion` by reducing or disabling large transforms.

## Fallbacks

If WebGL or Three.js fails, the page must still show a polished 2D glass design with static gradients, soft orange highlights, and all content visible.

On low-power devices or small screens, reduce scene complexity and prioritize readability. The mobile experience should keep the glass/3D identity without depending on heavy effects.

## Testing And QA

Verify:

- The Vite app builds successfully.
- The page renders without a blank canvas.
- The 3D scene is visible and framed on desktop and mobile viewports.
- Scroll-driven animation updates smoothly.
- Text does not overlap or overflow cards/buttons.
- Project data can be updated manually without touching layout code.
- Reduced-motion mode remains usable.
- WebGL fallback still shows all content.

Use browser screenshots and interaction checks before considering the implementation complete.
