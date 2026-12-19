# ModelHub Web: design system as implemented

This file describes the design in the source at `4056e5b3723b90ff039aa8acbc111d35b8505c88`, which is the source of the published `dist/` (CID `bafybeih2up7nbko4fpad6ffaixzua76mvivjk34fjskaa5blwgcoxcfckq`). The publication job changed nothing in this design. Known inconsistencies are listed in [docs/publication/REPORT.md](docs/publication/REPORT.md#design-review-better-interface-design-critic-probe), not here.

## Overview

ModelHub is a read-only explorer for model records on Ethereum Sepolia. It is for people who check model provenance: slugs, owners, commit hashes, manifests and file digests. The look is a dense dark console. A near-black canvas holds slightly lighter panels with 1 px hairline borders. Lime is the single accent, used for links, selection, focus and "verified" signals. Identifiers are set in monospace and wrap anywhere instead of being truncated, unless they are collapsed behind a "Show full …" button.

These rules apply across the system:

- Content sits in one centered column.
- Secondary text is muted grey.
- Every interactive control is at least 44 × 44 px.

The explorer hero, with its orbit art and eyebrow, belongs to `#/` only. It is not a pattern for other pages.

## Colors

Defined in `src/base.css:1-12` (`:root`) and used through these custom properties or literal hex values:

| Token / value | Job | Where |
| --- | --- | --- |
| `#10131b` (root `background`) | Page canvas, also `theme-color` in `index.html` | `src/base.css:4` |
| `--panel: #171a23` | Surfaces: buttons, tabs, badges, notices, card sections, `pre` | `src/base.css:11`, `src/ui/ui.css` |
| `#141720` | Empty-state panel fill | `src/base.css` `.empty-panel` |
| `#f4f5f7` (root `color`) | Primary text, active nav item | `src/base.css:3` |
| `--muted: #969baa` | Secondary text, labels, `dt`, disabled controls, copy status | `src/base.css:8` |
| `#a5a9b5` | Intro paragraphs | `.intro` |
| `#777d8b` | Footer text | `footer` |
| `--line: #292d38` | Hairline borders and dividers | `src/base.css:9` |
| `#333846`, `#343945`, `#3b3f4a` | Slightly stronger borders: network pill, registry label, dashed empty panel, chain-id divider | `src/base.css` |
| `--lime: #c5f277` | Accent: links, slugs, selected tab, focus ring, status dot, file sizes, brand mark | `src/base.css:10` |
| `#14180f` / `#10131b` | Text on lime: brand mark and core, file-picker button | `src/base.css`, `src/views/files/files.css` |
| `#8e7837` border, `#282319` fill, `#f0d98a` text | Warning and frozen notices, `.files-warning` text | `src/ui/ui.css:143`, `src/base.css` `.frozen-notice` |
| `var(--danger, #c0392b)` | Explorer errors and the unverified-card rule. `--danger` is not defined, so the fallback renders | `src/views/explorer/explorer.css:8,13` |
| `var(--border, #444)` | Explorer card border. `--border` is not defined, so the fallback renders | `src/views/explorer/explorer.css:10` |

There is one theme and it is dark. There is no light theme. Under `forced-colors: active`, borders become `ButtonText` and selection and focus use `Highlight` (`src/ui/ui.css:208-212`).

## Typography

Families:

- **Body:** `system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif` (`src/base.css:2`).
- **Display (brand, h1, section h2, empty-panel headings):** `'Arial', sans-serif`, with tight negative tracking: h1 −2.9px, brand and h2 −0.8px.
- **Identifiers, chain id, eyebrow, footer, registry label:** `ui-monospace, SFMono-Regular, Consolas, monospace`. `.ui-identifier` turns ligatures off and wraps anywhere.
- **Hero core glyph:** `'Space Grotesk'`. No font file is bundled, so it renders in a fallback face.

No web fonts are loaded and the bundle contains no font files.

The kit scale in `src/ui/ui.css:2-11` is the one to reuse:

| Token | Size | Use |
| --- | --- | --- |
| `--ui-text-xs` | .75rem | Badges, slug hint, copy status |
| `--ui-text-sm` | .875rem | Buttons, tabs, identifiers, notices, files view text |
| `--ui-text-md` | 1rem | Kit body (`.ui-kit`), file names (`.files-view h4`, monospace 600) |
| `--ui-text-lg` | 1.25rem | Slugs, card-section headings |
| `--ui-text-xl` | 1.5rem | Markdown h2 |
| `--ui-text-2xl` | 1.75rem | Markdown h1 |

Weights: `--ui-weight-normal` 400, `--ui-weight-medium` 500 (buttons, tabs, badges), `--ui-weight-strong` 600 (slugs, headings, `strong`). Kit line height is 1.5, headings use 1.25–1.3, and intros use 1.7.

The page chrome in `src/base.css` uses its own pixel sizes, outside the kit scale:

- h1: `clamp(38px, 5vw, 58px)`, 42px under 640px
- section h2: 25px, 22px under 640px
- staking h1: `clamp(34px, 4vw, 46px)`
- intro: 14px, 13px under 640px
- nav: 13px, 12px under 640px
- network pill: 12px, 11px under 640px
- chain id, registry label: 11px
- eyebrow, read-only label, footer: 10px, footer 9px under 640px

New views should use the kit tokens, not add more pixel sizes.

## Layout

- **Shell** (`src/base.css` `.app-shell`, `.topbar`, `main`, `footer`): a column flex at full height. The top bar is 76px tall with a bottom hairline, side padding `clamp(20px, 6vw, 88px)` and a 52px gap. It holds the brand, then the nav, then the network pill pushed right with `margin-left: auto`. `main` is centered with `max-width: 1240px` and the same clamp padding.
- **Page tops:** explorer and staking 50px, model page 28px. The staking page narrows to `max-width: 850px`.
- **Explorer grid** (`src/views/explorer/explorer.css:9`): `repeat(auto-fill, minmax(min(22rem, 100%), 1fr))` with a 1rem gap. Filters and lookup are wrapping flex rows with a .75rem gap.
- **Model card** (`src/views/card/card.css`): a column flex with a 1.25rem gap and 1.5rem padding. Sections are panels with 1rem padding, a 1px `--line` border and .5rem radius. Fields are a grid that collapses to one column under 640px.
- **Files view** (`src/views/files/files.css`): 1.5rem block padding. `.files-row` is a wrapping flex row with a `.5rem 1rem` gap. Each shard is a panel with a .75rem radius.
- **Spacing** uses rem steps in the kit and views (.25, .375, .5, .625, .75, 1, 1.25, 1.5rem) and ad-hoc pixel values in `base.css`.

Breakpoints:

- **≤ 640px:**
  - The top bar is 65px with 18px padding, and the brand shrinks to 17px.
  - `main` padding becomes 20px.
  - The hero art goes absolute at 24% opacity behind the copy, and h1 becomes 42px.
  - Model-card padding becomes `1rem 0`.
- **≤ 480px:** the top bar wraps. The brand and network pill share the first row, and the nav takes a 40px second row (`src/base.css:80-85`).
- **≤ 360px:** notices pad .75rem and tabs .5rem inline (`src/ui/ui.css:203-206`).

The tab list scrolls horizontally (`overflow-x: auto`) instead of wrapping. Long identifiers wrap with `overflow-wrap: anywhere`. No horizontal page overflow appeared at 320, 390, 1280 or 1440 (see REPORT.md).

## Elevation & Depth

The surfaces are flat: there are no drop shadows on panels. Depth comes from tone (canvas `#10131b`, then `--panel`) and 1px borders. The only shadows are glows on lime elements:

- the status dot: `0 0 12px #c5f27755`
- the hero core: `0 0 45px #c5f27733`
- the nodes: a 1px ring and an animated pulse, only under `prefers-reduced-motion: no-preference`
- the selected-tab underline: `inset 0 -2px var(--lime)`

## Shapes

| Radius | Used on |
| --- | --- |
| .375rem (6px) | Kit buttons, tabs, badges, copy textarea, file-picker button |
| .5rem (8px) | Notices, card sections, explorer cards, Markdown `pre` |
| .75rem (12px) | File shards |
| 5px / 7px / 9px / 10px / 12px / 20px | Registry label / frozen notice / brand mark / empty panel / panel icon / hero core (`src/base.css`) |
| 999px | Network pill |

Notices carry a 3px lime start border. The frozen notice's start border is 6px. The unverified explorer card has a 3px danger left rule. Empty panels use a dashed border.

## Components

Exported from `src/ui/index.ts`. Each wraps itself in `.ui-kit`, which resets tracking and casing so a component placed inside a heading does not inherit them.

- **Button** (`.ui-button`, `src/ui/ui.css:34-51`): a panel fill, a `--line` border and a lime border on hover. When disabled it shows muted text and a `not-allowed` cursor. Focus is a 2px lime outline with a 3px offset.
- **Tabs** (`Tabs`, `src/ui/Tabs.tsx`, `.ui-tablist` / `.ui-tab` / `.ui-tabpanel`): ARIA tabs with `aria-selected`. The model page's Model card / Files / Reputation tabs are links (`a.ui-tab`) marked with `aria-current='page'` and routed by hash (`#/model/<id>`, `#/model/<id>/files`). The selected state has a lime border, lime text and a lime underline.
- **CopyButton** (`src/ui/CopyButton.tsx`): a Copy button with a polite status. If the clipboard is refused, it falls back to a manual textarea (`.ui-copy-manual`).
- **Address, HashText, SlugWithOwner** (`src/ui/Identity.tsx`): monospace identifiers. `HashText` shows `0x1234…abcd` with "Show full … hash" and Copy. `SlugWithOwner` renders the lime underlined slug link, the owner address and the hint "slugs are first-come and prove nothing".
- **RelationBadge, RegistryLabel** (`.ui-badge`, `.ui-registry-label`): small bordered chips. A badge has lime text, and the `unknown` relation is muted with a dashed border.
- **Notice** (`src/ui/Feedback.tsx`, `.ui-notice` with tones `info`, `warning`, `frozen`): a bordered panel. A text label for the tone ("Info", "Warning", "Frozen") is always shown, so meaning never relies on color alone.
- **AsyncState** (`src/ui/Feedback.tsx`): a loading state with muted text, an error state (a warning Notice titled "Unable to load data" plus a Retry button), and a partial-results state (an info Notice plus an optional Retry).
- **Markdown** (`src/ui/LazyMarkdown.tsx` lazily loads `src/ui/Markdown.tsx`): READMEs rendered with GFM. Headings use the kit scale, tables scroll in `.ui-table-scroll`, and links are lime and underlined.
- **Page patterns** (not exported): the top bar with the network pill (`src/App.tsx`, `src/base.css`), the explorer card (`src/views/explorer`), the empty panel with an icon (`.empty-panel`), the frozen notice (`.frozen-notice`), and the file shard with a "Check local file" picker (`src/views/files`).

## Do's and Don'ts

- Do build new views inside `main` from kit components and the `--ui-text-*` tokens. Put containers on `--panel` with a 1px `--line` border and a .5rem radius.
- Do use lime only for interactive or verified states: links, the selected tab, focus, verified sizes. Use `--muted` for labels and secondary facts.
- Do show identifiers in full, or with "Show full" and Copy. Never cut them with an ellipsis alone.
- Do keep controls at least 44px, and keep any route a hash route (`#/…`) so the site works under `/ipfs/<CID>/`.
- Don't add new pixel font sizes, another accent color, drop shadows on panels, or web fonts. Any of these would change the bundle and need a new release record (`release/README.md`).
- To add a page:
  1. Add a hash route in `src/ui/router.ts`.
  2. Add a view folder under `src/views/<name>/` with an `index.tsx` and a small CSS file that uses the existing tokens.
  3. Add a nav link in the top bar.
  4. Wrap the data loading in `AsyncState`.
  5. Rebuild, then run `node release/record.mjs`, then `node release/verify.mjs`.
