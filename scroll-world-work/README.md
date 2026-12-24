# Scroll-World Portfolio Variant

7-scene isometric clay-diorama camera flythrough. The React scaffold is already
wired into the app at `#/world` (click "Scroll World ↗" in the top nav). This
doc tells you exactly what goes where and which commands re-run the stills and
video render chains once the external CLIs are authenticated.

---

## 0. Quick smoke test (no rendering required)

```bash
# From the repo root
npm run dev
# Visit http://localhost:3000/#/world
# Expected: page loads, top nav dots appear, 7 "sections" of empty dark canvas
# are reachable by scrolling. Copy (eyebrow / title / body / tags) overlays fade
# in/out per scene. Because no real stills or MP4s are present yet, each scene
# falls back to still-only crossfade between the TRAE placeholders. The scroll
# scrub engine itself works regardless of asset availability.

# To confirm the engine correctly falls back for missing clips, watch the
# browser network tab on /scroll-world/vid/*.mp4 — every request 404s and the
# engine still scrolls smoothly. This is intentional and correct.
```

---

## 1. Asset slot layout

Drop files into these EXACT filenames. The engine in
`src/scroll-world/mountScrollWorld.ts` will 404-fallback gracefully for anything
missing, so you can fill the slots incrementally (one still at a time, then one
clip at a time) and the page keeps working.

### 1a. Posters / stills — `public/scroll-world/stills/`

Desktop 16:9 (wide) — target resolution 1920×1080 PNG or WebP:

```
still_01_terminal.png
still_02_code_to_system.png
still_03_architecture.png
still_04_invisible_infra.png
still_05_ai_engineer.png
still_06_projects.png
still_07_contact.png
```

Mobile native 9:16 portrait — target 1080×1920 PNG or WebP:

```
still_01_terminal-m.png
still_02_code_to_system-m.png
still_03_architecture-m.png
still_04_invisible_infra-m.png
still_05_ai_engineer-m.png
still_06_projects-m.png
still_07_contact-m.png
```

> Note: the 7 `still_*.png` files that currently sit in `stills/` are TRAE
> placeholder 1832×1832 JPEGs mis-named `.png` (byte-identical across all 7,
> md5 `19a0b822edb11957055e4588c2159058`). Overwrite them. They are fine for
> verifying the engine scrolls, but do not ship them.

### 1b. Video clips — `public/scroll-world/vid/`

Each file must be a H.264 MP4, **no audio track**, `+faststart` (moov atom at
front). Section 5 has the exact `ffmpeg` encode line.

Desktop 16:9 chain (13 clips = 7 dives + 6 connectors):

```
01_terminal.mp4              dive-in   — wide establishing → scene interior
02_code_to_system.mp4
03_architecture.mp4
04_invisible_infra.mp4
05_ai_engineer.mp4
06_projects.mp4
07_contact.mp4

conn_01_02.mp4               connector — pulls back out of 01, glides, dives into 02
conn_02_03.mp4
conn_03_04.mp4
conn_04_05.mp4
conn_05_06.mp4
conn_06_07.mp4
```

Mobile native 9:16 chain (another 13 clips, same filenames with `-m` suffix):

```
01_terminal-m.mp4
02_code_to_system-m.mp4
03_architecture-m.mp4
04_invisible_infra-m.mp4
05_ai_engineer-m.mp4
06_projects-m.mp4
07_contact-m.mp4

conn_01_02-m.mp4
conn_02_03-m.mp4
conn_03_04-m.mp4
conn_04_05-m.mp4
conn_05_06-m.mp4
conn_06_07-m.mp4
```

**Total clips after full render: 26 MP4s.**

---

## 2. Higgsfield — stills generation (7 wide + 7 mobile = 14 stills)

### 2a. Fix auth (current blocker)

The CLI is installed globally (`higgsfield 1.1.26`) but not authenticated.

```bash
higgsfield auth login
# → browser opens at file:///home/wachid/higgsfield-auth-3990797525/sign-in.html
# Complete OAuth in the browser, then confirm it stuck:
higgsfield workspace list
# Expected: prints one or more workspaces with <id> / <name>
# If the above errors "No workspace selected" even after OAuth, run:
higgsfield workspace set <workspace_id_from_list_above>
# Then confirm:
higgsfield model get gpt_image_2
```

### 2b. Render 7 wide stills (landscape 16:9, gpt_image_2)

For each scene, run one command and save the output to the slot in 1a.
Prompt files live in `prompts/still_{slug}.txt`.

```bash
# Example for scene 01 (terminal). Repeat the pattern for slugs 01…07.
SLUG=01_terminal
PROMPT="$(cat scroll-world-work/prompts/still_${SLUG}.txt)"
higgsfield image generate \
  --model gpt_image_2 \
  --aspect-ratio 16:9 \
  --size 2k \
  --prompt "$PROMPT" \
  --out "public/scroll-world/stills/still_${SLUG}.png"

# Slug list (match exact filenames from section 1a):
#   01_terminal
#   02_code_to_system
#   03_architecture
#   04_invisible_infra
#   05_ai_engineer
#   06_projects
#   07_contact
```

### 2c. Render 7 mobile portrait stills (9:16)

Same prompts, different aspect ratio. Save to the `-m.png` slot:

```bash
SLUG=01_terminal
PROMPT="$(cat scroll-world-work/prompts/still_${SLUG}.txt)"
higgsfield image generate \
  --model gpt_image_2 \
  --aspect-ratio 9:16 \
  --size 2k \
  --prompt "$PROMPT" \
  --out "public/scroll-world/stills/still_${SLUG}-m.png"
```

> 14 stills total is 14 `gpt_image_2` credits. Check remaining credits with
> `higgsfield workspace get` before running.

---

## 3. Monid — seamless video chain (Seedance 2.0, 1080p)

### 3a. Auth + balance check

Deferred in the interview. Exact steps:

```bash
# 1. Go to https://monid.ai/dashboard/api-keys  →  copy a new or existing key.
# 2. Paste interactively:
monid keys add
# → prompts "Enter API key:" — paste, enter.
# 3. Confirm it worked:
monid keys list
# Expected: one key, active.
monid balance
# Budget: ~$74 USD covers the 26-clip Standard 1080p chain (13 wide + 13 mobile)
# with 15% re-roll headroom.
```

### 3b. Render desktop (wide, 16:9, 1080p, seedance_2_0 standard)

**7 dives + 6 connectors = 13 clips.** Per the skill seam law:

- Connector `conn_i_{i+1}` **starts** from the **last frame** of dive `i`
- Connector `conn_i_{i+1}` **ends** at the **first frame** of dive `i+1`

Use the dive prompt files at `prompts/dive_{slug}.txt` and connector prompt
files at `prompts/conn_{a}_{b}.txt`.

```bash
# --- 7 DIVE CLIPS (start from first-frame still, camera dive in) ---
# Each dive uses the wide still you generated in step 2b as the first frame,
# camera: dive-in / pull back out (architecture B per interview).

SLUG=01_terminal
PROMPT="$(cat scroll-world-work/prompts/dive_${SLUG}.txt)"
monid generate \
  --model seedance_2_0 \
  --resolution 1080p \
  --aspect-ratio 16:9 \
  --prompt "$PROMPT" \
  --start-image "public/scroll-world/stills/still_${SLUG}.png" \
  --out "public/scroll-world/vid/${SLUG}.raw.mp4"

# Run for slugs: 01_terminal, 02_code_to_system, 03_architecture,
#                04_invisible_infra, 05_ai_engineer, 06_projects, 07_contact.

# --- 6 CONNECTOR CLIPS (seam-locked) ---
# For connector conn_A_B you MUST lock the endpoints with --start-image /
# --end-image using the LAST frame of dive_A and the FIRST frame of dive_B.
# Extract them with ffmpeg BEFORE generating the connector (see 3c below).
#
# Then:
A=01; B=02
PROMPT="$(cat scroll-world-work/prompts/conn_${A}_${B}.txt)"
monid generate \
  --model seedance_2_0 \
  --resolution 1080p \
  --aspect-ratio 16:9 \
  --prompt "$PROMPT" \
  --start-image "/tmp/dive_${A}_last.png" \
  --end-image   "/tmp/dive_${B}_first.png" \
  --out "public/scroll-world/vid/conn_${A}_${B}.raw.mp4"
```

### 3c. Extract seam frames for connector endpoints

Do this **after** rendering all 7 dive clips (3b), and **before** rendering any
connector clip. This gives you the `--start-image` and `--end-image` inputs so
connectors frame-match on both sides.

```bash
# First frame of each dive = start image for the connector FROM this dive? No —
# connector FROM dive i uses LAST frame of dive_i as start, then FIRST frame of
# dive_{i+1} as end. So we need both.

for SLUG in 01_terminal 02_code_to_system 03_architecture 04_invisible_infra 05_ai_engineer 06_projects 07_contact; do
  # Total frame count:
  N=$(ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=nb_read_frames -of csv=p=0 "public/scroll-world/vid/${SLUG}.raw.mp4")
  LAST=$((N - 1))
  ffmpeg -y -i "public/scroll-world/vid/${SLUG}.raw.mp4" -vf "select=eq(n\,0)"    -frames:v 1 "/tmp/dive_${SLUG}_first.png"
  ffmpeg -y -i "public/scroll-world/vid/${SLUG}.raw.mp4" -vf "select=eq(n\,${LAST})" -frames:v 1 "/tmp/dive_${SLUG}_last.png"
done
```

### 3d. Mobile native 9:16 chain

Rinse + repeat section 3b with `--aspect-ratio 9:16`, using the `-m.png` mobile
stills. Save clips to the `-m.raw.mp4` slots, then encode → `-m.mp4`.

Prompt files are the same 7 dive prompts + 6 connector prompts — the
art direction doesn't change, only composition / crop (isometric clay dioramas
re-compose naturally to portrait).

---

## 4. ffmpeg — encode masters for browser scrubbing

The engine seeks `<video>` up to 60 Hz on every scroll frame. The encode must
be:
- H.264 **Constrained Baseline** profile for hardware decode everywhere
- **GOP = 8** so intra-only seeking never lags > 8 frames
- x264 CRF 20 (visually lossless for clay renders, good bitrate)
- **No audio track** — engine leaves `<video muted>` on iOS anyway
- **+faststart** moov atom at front so blob URL is seekable immediately

```bash
# Wide master (1080p 16:9). Run for every *.raw.mp4 in vid/ before upload:
IN="public/scroll-world/vid/01_terminal.raw.mp4"
OUT="${IN/.raw.mp4/.mp4}"
ffmpeg -y -i "$IN" \
  -c:v libx264 \
  -profile:v baseline -level 3.1 \
  -pix_fmt yuv420p \
  -g 8 -keyint_min 8 \
  -crf 20 \
  -vf "unsharp=3:3:1.0:3:3:0.0" \
  -movflags +faststart \
  -an -sn -dn \
  "$OUT"
# After confirming $OUT plays, rm the .raw.mp4.
```

For mobile 9:16 masters the **exact same line** works — `-an -profile baseline
-g 8 -crf 20 -faststart` are universal. Input aspect ratio is preserved
automatically.

Post-encode smoke test per clip:
```bash
# 1. Exact duration (no audio):
ffprobe -v error -show_entries stream=codec_type,duration,width,height -of compact "$OUT"
# Expected: 1 video stream, w×h matches target aspect, no audio stream.
# 2. Scrub to 67% and seek back instantly — no frozen frames:
ffplay -autoexit -ss 4 -t 0.5 "$OUT"
```

---

## 5. Scrub-engine seam QA checklist

After all 26 encoded clips are in their slots, run `npm run dev`, visit
`/#/world` with DevTools open, and verify:

- [ ] Network tab: **NO 404s** on `/scroll-world/**` — all 26 MP4s + 14 PNGs 200 OK
- [ ] Console: clean (no `SW:` warnings about missing clipMobile or stillMobile)
- [ ] Scroll through from top to bottom slowly — at each of the 6 seam crossover
      points (terminal→code, code→arch, arch→infra, infra→ai, ai→projects,
      projects→contact) the connector endpoint frame matches the next dive's
      first frame visually (no jump, no color shift, no camera flip).
- [ ] Resize browser to ≤860px wide, reload, scroll again — engine uses
      `clipMobile` / `stillMobile` portrait slots, copy padding respects
      `safe-area-inset-bottom`.
- [ ] Toggle OS-level `prefers-reduced-motion` on (Chrome DevTools → Rendering
      → Emulate CSS media feature prefers-reduced-motion). Reload. Expected:
      engine never fetches a single MP4; scroll dissolves only between PNG
      stills; hint wheel and atmospheric particle divs never animate.
- [ ] Contact scene CTA buttons: "Email me" → `mailto:wachid@outlook.com`.
      "Go to portfolio" + brand mark (top-left NW) + top-right CTA
      ("View portfolio →") all navigate to `/` (root hash, SPA default).

---

## 6. Troubleshooting — known blockers as of this scaffold

| Symptom | Cause | Fix |
|---|---|---|
| `higgsfield workspace list` → "No workspace selected" after OAuth | Browser auth completed but the CLI listener didn't capture the workspace pick | `higgsfield workspace set <explicit_id_from_dashboard>` |
| `monid balance` → "No active API key" | User deferred key setup in the interview | Section 3a |
| Browser scrolls but all scenes are blank black + the overlay copy is correct | All `still_*.png` are TRAE placeholder bug images that won't decode (byte-identical md5 19a0…) | Re-render with higgsfield per section 2 |
| `<video>` is seekable but freezes mid-scrub on a mobile device | GOP is too large or moov isn't at front | Re-encode with section 4 line exactly (GOP=8, +faststart) |
| iOS Safari: videos show black on first touch until you tap twice | iOS needs a user-gesture-primed `play()→pause()` before `currentTime` seek | Engine already does this on first `touchstart` that lands on `#sw-top`; if you see this, confirm the video element still has `muted playsinline webkit-playsinline` (engine injects these at mount) |
| `npm run build` still works but the Scroll World page 404s in production | `base` in `vite.config.ts` (via `VITE_PUBLIC_URL`) changed and asset paths are no longer root-relative | The engine uses absolute paths (`/scroll-world/…`) — if hosting under a subpath, prefix the `STILLS` and `VID` constants in `src/sections/PortfolioWorld.tsx` with `import.meta.env.BASE_URL`. |

---

## 7. Rendered-credit budget recap

User-chosen configuration during interview (for reference, no action needed here):

| Line item | Quantity | Unit cost (est, Standard seedance_2_0) | Subtotal |
|---|---|---|---|
| Wide dives 1080p | 7 | $3.00 | $21.00 |
| Wide connectors 1080p | 6 | $3.00 | $18.00 |
| Mobile dives 1080p 9:16 | 7 | $2.50 | $17.50 |
| Mobile connectors 9:16 | 6 | $2.50 | $15.00 |
| **Raw total (video)** | 26 | | **$71.50** |
| Wide + mobile stills (gpt_image_2) | 14 | 1 credit ea. | 14 credits |
| 15% contingency re-roll headroom | — | +15% of $71.50 | +$10.72 |
| **Recommended minimum account balance to start** | | | **~$82.22** |

Rerun `monid balance` right before the generate pass to confirm — prices are
pulled from Monid at render time, so re-check the Monid dashboard if anything
moved since this doc was written.
