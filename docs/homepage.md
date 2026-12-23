# Homepage world

The live homepage is `src/sections/PortfolioWorld.tsx`. It mounts the vanilla engine in `src/scroll-world/mountScrollWorld.ts`.

## Mount lifecycle

1. `PortfolioWorld` renders a skip link and a `#sw-top` container.
2. On mount it builds seven sections and six connector clips.
3. `mountScrollWorld(container, config)` injects engine CSS, builds the scroll track, and returns `{ destroy }`.
4. On unmount, `destroy()` tears the engine down.

The React tree does not own the scroll animation after mount. The engine writes DOM and drives video/still crossfades from scroll position.

## Sections

| Order | Id | Media slug | Topic |
| --- | --- | --- | --- |
| 1 | `terminal` | `01_terminal` | Prompt / network |
| 2 | `code` | `02_code_to_system` | Code to system |
| 3 | `architecture` | `03_architecture` | Architecture |
| 4 | `infra` | `04_invisible_infra` | Infrastructure |
| 5 | `ai` | `05_ai_engineer` | AI engineering |
| 6 | `projects` | `06_projects` | Shipped work |
| 7 | `contact` | `07_contact` | Contact |

Each section points at:

- `/scroll-world/stills/still_{slug}.png`
- `/scroll-world/vid/{slug}.mp4`
- mobile variants with a `-m` suffix

Connectors are `conn_01_02` through `conn_06_07`. If a clip 404s, the engine falls back to stills.

## Engine config from PortfolioWorld

- Brand: Nur Wachid → `#/world`
- Extra nav link: Blog → `/blog`
- CTA: email
- `diveScroll`, `connScroll`, and `crossfade` control how long each camera move lasts
- Atmosphere particles are on

Mobile detection uses coarse pointer or viewport width `<= 860px`. `prefers-reduced-motion: reduce` disables particle seeding and other motion.

## Assets

Media lives in `public/scroll-world/`. Brand marks live in `public/brand/` and the favicon set in `public/`.

## Unused 3D world

`src/lego/` can build an instanced brick landscape with Three.js and GSAP ScrollTrigger. `LegoWorld` lazy-loads `createLegoWorld`, and falls back when WebGL is missing or reduced motion is requested. `App` does not mount it. Treat it as retained experiment code unless a later change wires it back in.

Older chapter components under `src/sections/` (`Hero`, `Architecture`, `Projects`, and the rest) are likewise unused by the current route table.
