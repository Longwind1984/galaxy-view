# Galaxy View

A cinematic 3D graph view for [Obsidian](https://obsidian.md) — fly through your vault like NASA's [Eyes on Asteroids](https://eyes.nasa.gov/apps/asteroids/#/home).

[![Obsidian Downloads](https://img.shields.io/badge/dynamic/json?logo=obsidian&color=%237c3aed&label=downloads&query=%24%5B%22galaxy-view%22%5D.downloads&url=https%3A%2F%2Fraw.githubusercontent.com%2Fobsidianmd%2Fobsidian-releases%2Fmaster%2Fcommunity-plugin-stats.json)](https://obsidian.md/plugins?id=galaxy-view)
[![Latest Release](https://img.shields.io/github/v/release/Longwind1984/galaxy-view?color=46d4dc)](https://github.com/Longwind1984/galaxy-view/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Live 3D Demo](https://img.shields.io/badge/Live_3D_Demo-Try_in_Browser-0ea5e9)](https://ricksi.com/projects/galaxy-view)

> **[Try the Live Interactive 3D Demo in your browser →](https://ricksi.com/projects/galaxy-view)** · 中文文档见 [README.zh.md](README.zh.md)

<p align="center">
  <img src="docs/assets/hero-galaxy.jpg" alt="Galaxy View — 3D knowledge galaxy in Hubble deep space" width="100%" />
</p>

Your notes become a galaxy: luminous nodes colored by your graph groups, thin desaturated link filaments, a slowly rotating starfield, and a camera that glides instead of jumps. Beauty and playfulness are part of productivity.

<p align="center">
  <img src="docs/assets/galaxy-preview.gif" alt="Galaxy View 3D orbit preview" width="76%" />
</p>

### Visual Modes & Style Presets

<p align="center">
  <img src="docs/assets/presets-showcase.jpg" alt="Galaxy View presets — Hubble Deep Space, Spiral Aurora, Focus Mode, and Daylight Ink-on-Paper" width="100%" />
</p>

## Highlights

- **Fast on real vaults** — 3,000+ notes / 20,000+ links render at 60 fps in under 20 draw calls. Force layout runs in a Web Worker: zero main-thread jank, even while forming.
- **Cinematic camera** — click a note to fly to it (arrives off-axis and starts orbiting across its densest neighbor side), idle cruise with organic drift, and a GPU reveal animation that blooms your galaxy from the center on open.
- **Playable physics** — repulsion, link distance/strength, center pull, flatten, plus `coreGravity` and `spiral` forces that shape your vault into a bright galactic core with sweeping spiral arms. Drag any slider to watch the universe rearrange live.
- **Curved links & four-layer deep-space backdrop** — links arc away from the galactic core (`0` = straight); the backdrop splits into four independent layers: star shell, baked theme-tinted nebula veil, parallax drifting stars, and cluster mist.
- **Eight style presets & color themes** — Galaxy, Spiral, Orbits, Deep Field, Nebula, Minimal, Fireworks, and Supernova; hover to preview live, click to apply, or save and reorder your own presets. Pair with six built-in color palettes (Hubble, Neon, Sunset Film, Cyberpunk, Matrix, Aurora) or import your core 2D graph color groups (including quoted folder paths with spaces, `file:`, and `tag:` queries).
- **Focus mode** — selecting a note dims everything outside its 1st/2nd-degree neighborhood, illuminates its curved links at full saturation, and opens a draggable, collapsible card with backlinks, tags, and an excerpt.
- **Zoom-aware hierarchical labels** — optional map-like label mode (off by default): keeps major hubs named at overview distance and progressively reveals smaller notes as you zoom in, with CJK-aware collision avoidance and automatic focus/Tag Lens filtering.
- **Guided navigation** — **Wander** auto-cruises through important and long-unseen notes; **Connect two** flies along the shortest link path between any two notes.
- **Filter by clicking, not by typing** — the Filter section lists top-level folders with their live node color and count: click to hide, hover for *only*. Cross-cutting patterns (`-file:Index`) live in a collapsed search box underneath.
- **Tag Lens, tag colors & bounded hubs** — opt-in Tags section: click any of the top 12 tag chips to focus matching notes and links, color notes by primary tag, or add 5–50 top tag hubs. Zero tag overhead while disabled.
- **Markdown and Canvas in one graph** — `.md` notes and `.canvas` boards both appear in the graph; Canvas `file` cards link directly to vault files without exposing raw JSON as excerpts.
- **Two visual directions** — always-dark **Deep Space**, or **Match theme** with a dedicated warm **Daylight** ink-on-paper cartographic mode.
- **Mobile aware** — automatic mobile tier (top-1,500 nodes by degree, bottom-sheet cards, touch-optimized) stays smooth on iOS and Android.
- **Six-language UI** — English / 中文 / Deutsch / Italiano / Español / Português, auto-detected or switchable in-panel.

## Install

1. **Community Plugin Store (recommended)**: Open Obsidian → **Settings → Community plugins → Browse**, search for **`Galaxy View`**, install and enable.
2. **Via BRAT**: Add `Longwind1984/galaxy-view` in the BRAT plugin.
3. **Manual**: Download `main.js`, `manifest.json`, and `styles.css` from the [latest release](https://github.com/Longwind1984/galaxy-view/releases/latest) into `<vault>/.obsidian/plugins/galaxy-view/`, then enable it in Settings → Community plugins.

## Controls & Shortcuts

Click the **orbit icon** in the left ribbon, or run **`Open Galaxy View`** from the Command Palette.

| Action | Desktop Control |
| --- | --- |
| Orbit / Zoom | Left-drag / Scroll wheel |
| Pan | Right-drag, or `⌘` / `⇧` + Left-drag |
| Free flight | `W` `A` `S` `D` · `Q` / `E` (up / down) · hold `Shift` for ×3 speed |
| Select & orbit node | Click a star (double-click to open note) |
| Fly to selection / Overview / Cancel | `F` / `R` / `Esc` |
| Reset any slider | Double-click slider track |

## Usage Details

### Filter

The **Filter** section doubles as your folder color legend:

- **Click a folder** to hide its notes and links.
- **Hover → "only"** to isolate that folder; click again to restore.
- **Show all** restores all hidden folders in one click.
- Unresolved links and orphan notes toggles live in the same section.

Expand **By name** for cross-cutting path/filename patterns (case-insensitive, never reads note bodies):

| Query | Keeps |
| --- | --- |
| `Index` | path or filename contains "index" |
| `file:Index` | filename contains "index" |
| `path:Daily/` | path contains "daily/" |
| `-file:Index` | everything except matching filenames |
| `"star wars"` | phrase with spaces |
| `Index -path:Daily` | both terms (implicit AND) |

### Tags

Enable **Show tags** in the **Tags** section to reveal the top 12 tags ranked by note count:

- **Tag Lens**: click a chip to highlight matching notes and their connecting links; click again to clear. Selecting a single note temporarily overrides the Lens and restores it when cleared.
- **Tag colors**: colors tagged notes stably by their primary tag; untagged notes keep folder/imported colors.
- **Tag hubs**: adds the top **5–50** tags as hub nodes connected to their notes (off by default).
- **Reset tags**: clears Tag Lens and tag options without touching filters, presets, or camera.

### File Support

Markdown notes use Obsidian's resolved link index. For `.canvas` boards, Galaxy View parses `file` cards once on open and incrementally updates only changed canvases on edit, keeping navigation and file actions without showing raw JSON as note prose.

## FAQ

- **How do I enable the light "Ink on Paper" (Daylight) mode?**
  Switch **Visual mode** to **Match theme** (in the panel or plugin settings) while using a light Obsidian theme.
- **My 2D graph color groups have folder names with spaces or `tag:` rules — are they supported?**
  Yes. Click **Import 2D colors** under Appearance; quoted paths (`path:"Daily Notes"`), case-insensitive `path:`/`file:`, `tag:#...`, and `-` negations are matched top-to-bottom like core Graph View.
- **Does Galaxy View work on phones and large vaults?**
  Yes. Desktop vaults with 3,000+ notes run at 60 fps via aggregated GPU rendering and a Web Worker layout; mobile devices automatically switch to the mobile quality tier (top 1,500 most-linked nodes, bottom-sheet cards).

## Privacy

Zero network requests, zero telemetry. Galaxy View reads only your local vault graph and (optionally, read-only) color groups from `.obsidian/graph.json`.

## License

[MIT](LICENSE)
