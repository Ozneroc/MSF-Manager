---
name: MSF Assistant
description: A Marvel Strike Force planning desk proofed like a comic page on press.
colors:
  paper: "#f3f4f1"
  paper-2: "#e9ebe6"
  paper-3: "#dcdfd8"
  ink: "#16181d"
  ink-2: "#4a4f59"
  ink-3: "#666b74"
  rule: "#cdd0c9"
  cyan: "#0093c9"
  cyan-ink: "#006a92"
  magenta: "#d6006f"
  magenta-ink: "#b8005f"
  yellow: "#f2c500"
  yellow-ink: "#7a5f00"
  on-magenta: "#ffffff"
  red: "#e0302a"
  green: "#2f9a4c"
  violet: "#5d3fa6"
  plate-paper: "#121317"
  plate-paper-2: "#1b1d22"
  plate-paper-3: "#262930"
  plate-ink: "#e8e9eb"
  plate-ink-2: "#a9adb6"
  plate-ink-3: "#868b95"
  plate-rule: "#31343c"
  plate-cyan: "#2fb4e6"
  plate-cyan-ink: "#5cc6ee"
  plate-magenta-ink: "#ff6eb0"
  plate-yellow: "#ffd230"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 85"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.15rem"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 85"
  figure:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.85rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.01em"
    fontFeature: "'tnum'"
    fontVariation: "'wdth' 90"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 800
    lineHeight: 1.15
    fontVariation: "'wdth' 85"
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.45
    fontFeature: "'tnum'"
  body-small:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.93rem"
    fontWeight: 400
    lineHeight: 1.45
    fontFeature: "'tnum'"
  note:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.86rem"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.79rem"
    fontWeight: 700
    letterSpacing: "0.06em"
    fontVariation: "'wdth' 75"
  tag:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.79rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "0.05em"
    fontVariation: "'wdth' 75"
rounded:
  hair: "2px"
  control: "3px"
  bar-tip: "4px"
spacing:
  hair: "2px"
  cell: "8px"
  row: "12px"
  block: "16px"
  gutter: "24px"
  section: "32px"
  page: "32px"
  page-compact: "16px"
components:
  button:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "5px 12px"
    height: "32px"
  button-hover:
    backgroundColor: "{colors.paper-2}"
  button-pressed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  button-primary:
    backgroundColor: "{colors.magenta}"
    textColor: "{colors.on-magenta}"
    rounded: "{rounded.control}"
    padding: "5px 12px"
    height: "32px"
  button-primary-hover:
    backgroundColor: "{colors.magenta-ink}"
  button-link:
    backgroundColor: "transparent"
    textColor: "{colors.magenta-ink}"
    padding: "0"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "5px 10px"
    height: "32px"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.ink-2}"
    typography: "{typography.note}"
    rounded: "{rounded.hair}"
    padding: "1px 6px"
  tag-act:
    backgroundColor: "{colors.magenta}"
    textColor: "{colors.on-magenta}"
    typography: "{typography.tag}"
    rounded: "{rounded.hair}"
    padding: "2px 6px"
  tag-ok:
    backgroundColor: "{colors.cyan}"
    textColor: "{colors.ink}"
    typography: "{typography.tag}"
    rounded: "{rounded.hair}"
    padding: "2px 6px"
  tag-time:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.ink}"
    typography: "{typography.tag}"
    rounded: "{rounded.hair}"
    padding: "2px 6px"
  tag-key:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.tag}"
    rounded: "{rounded.hair}"
    padding: "2px 6px"
  section-tab:
    textColor: "{colors.ink-2}"
    padding: "0 12px"
    height: "56px"
  section-tab-active:
    textColor: "{colors.ink}"
  sub-tab:
    textColor: "{colors.ink-2}"
    padding: "8px 10px"
  stat-tile:
    textColor: "{colors.ink}"
    typography: "{typography.figure}"
    padding: "10px 14px 12px"
  table-head:
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
    padding: "8px 10px 6px"
  table-cell:
    padding: "8px 10px"
  chart-tooltip:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.note}"
    padding: "6px 10px"
---

# Design System: MSF Assistant

## Overview

**Creative North Star: "The Press Proof"**

Every character and team is proofed like a comic page on press. The page is newsprint stock; key ink sets the text and the rules; the three process inks are not decoration but data roles, so a reader can tell what a mark means from its colour alone. Cyan is what the player owns, what has progressed, what is ready. Magenta is the one action to take. Yellow is time: events, deadlines, the demo, anything that needs attention. Nothing is guessed: a missing character prints as bare paper inside an outline, never as a dimmed guess.

The surface is dense and ruled, a proof sheet rather than a dashboard of cards. Regions are divided by a 2px key rule on top and hairlines between rows; there are no boxes, no drop shadows, no gradients and no glow. Archivo's width axis does the typographic work: condensed caps for labels and heads, normal width for running text, tabular figures everywhere so columns never move. By day the stock is cool newsprint; by night it is the plate room, near-black with the same inks brightened for legibility. The theme follows the system preference unless the player pins it from the masthead.

The system refuses the dark-navy gamer dashboard with a red accent and cards everywhere. Game terms stay in English; the interface speaks Italian and English through the same layout, so no label may depend on a fixed text length.

**Key Characteristics:**
- Four process inks as data roles: cyan owned/progress, magenta action, yellow time/demo, key ink text and rules.
- Ruled proof sheet: 2px key rules head sections, 1px key rule tops blocks, hairlines divide rows.
- Archivo variable (wdth 62–125): condensed caps labels, normal-width text, tabular figures throughout.
- Two signature instruments: the ten-cell step wedge (progress) and the five-patch team colour bar (readiness).
- Unprinted outlines for missing or empty, never greyed fills.
- Flat: depth comes from ink density and rules, never from shadow.

## Colors

Four process inks on newsprint, with a few overprint hues reserved for game data.

### Primary
- **Process Magenta** (magenta): the action to take and nothing else. Primary buttons, "act" tags (PROMUOVI ORA), the active section-tab underline, the focus outline, checkbox and caret accents. Text in magenta uses **Magenta Ink** (magenta-ink) for contrast; in the plate room it lifts to plate-magenta-ink while the solid fill stays the same.

### Secondary
- **Process Cyan** (cyan): owned, progressed, ready. The step wedge, team colour-bar patches, every bar chart, "ok" tags, the diamond on star rows. Text in cyan uses **Cyan Ink** (cyan-ink). Charts are single-series cyan; hover deepens a bar to cyan-ink.

### Tertiary
- **Process Yellow** (yellow): time and attention. The Demo chip, event markers and "time" tags, text selection. Text uses **Yellow Ink** (yellow-ink), a dark ochre on newsprint; in the plate room the yellow itself is legible as text (plate-yellow).

### Neutral
- **Newsprint** (paper): the page in light mode. **Newsprint Shade** (paper-2) for hover fills and inline code; **Newsprint Deep** (paper-3) for the scrollbar thumb.
- **Key Ink** (ink): text, 2px section rules, 1px block rules, table-head underlines, pressed buttons, the chart tooltip.
- **Key Ink 70** (ink-2): secondary text, labels, inactive tabs, notes. **Key Ink 55** (ink-3): placeholders, input borders, chart baselines, missing-patch outlines.
- **Hairline** (rule): row dividers, chip borders, empty wedge cells, the colophon rule.
- **Plate Room** (plate-paper, plate-paper-2, plate-paper-3, plate-ink, plate-ink-2, plate-ink-3, plate-rule): the dark theme's stock and ink, applied by `prefers-color-scheme: dark` unless `data-theme="light"`, or forced by `data-theme="dark"`.
- **Overprints** (red, green, violet, plus the origin colours bio/mutant/mystic/skill/tech defined as custom properties): game data only: red stars, gear bands, origin markers. Never interface state.

### Named Rules
**The Ink Means Something Rule.** Every use of cyan, magenta or yellow carries its data role. If a mark is not owned/progress, action, or time, it is key ink or paper.

**The One Action Rule.** Magenta marks the action to take. A screen shows magenta on the primary button, on action tags and on the active tab, not on headings, borders or decoration.

**The Solid Ink Takes Dark Type Rule.** Text on solid cyan or yellow is the light-theme ink (#16181d) in both themes; text on solid magenta is white in both themes.

## Typography

**Display Font:** Archivo (variable, weight 100–900, width 62–125%), self-hosted in `public/fonts`, with system-ui fallback.
**Body Font:** Archivo, normal width.
**Label Font:** Archivo at 75% width, uppercase.

**Character:** One family, three widths. Condensed caps read as press furniture (slug lines, plate labels); the normal width keeps Italian and English running text comfortable; heavy condensed heads hold dense rows without wasting a line.

### Hierarchy
- **Display** (800, 2rem, 1.15, width 85%): the page title (h1), one per page, with a one-line subtitle or dateline in ink-2 beneath.
- **Headline** (800, 1.15rem, width 85%): section titles set on a 2px key rule, with an optional right-aligned link on the same baseline.
- **Figure** (700, 1.85rem, width 90%): the value in a stat tile of the figures strip.
- **Title** (800, 1rem, width 85%): h3, team and group names.
- **Body** (400, 14px root, 1.45): running text and table cells; page-header paragraphs cap at 78ch.
- **Body small** (0.93rem) and **Note** (0.86rem): secondary lines, source lines, hints, the colophon.
- **Label** (700, 0.79rem, width 75%, 0.06em, uppercase, ink-2): table heads, figure labels, news group heads.
- **Tag** (800, 0.79rem, width 75%, 0.05em, uppercase): action tags only.

### Named Rules
**The Columns Never Move Rule.** Tabular figures are on globally (`font-variant-numeric: tabular-nums`). A change restyles a row; it never reflows the grid.

**The Width Is the Voice Rule.** Hierarchy comes from Archivo's width and weight, not from new families or a size ladder. Labels go condensed and small; never set long text condensed.

## Layout

The page is a proof sheet: a sticky 56px masthead with a 2px key rule beneath, then content capped at 1440px with 32px page padding (16px at ≤1080px), a 24px gutter, and a colophon on a hairline at the foot.

- **Masthead:** four-ink mark and wordmark, seven section tabs (Bacheca, Da fare, Roster, Eventi, Squadre, Sviluppo, Grafici), then the session cluster pushed right (Demo tag, IT/EN segmented pair, theme toggle, Aggiorna, Accedi, commander). At ≤1360px button labels and commander text hide, leaving icons with accessible names. At ≤1100px tab padding and masthead gaps tighten; at ≤1080px the masthead becomes two rows and the section tabs move to a full-bleed scrolling strip under a hairline.
- **Sub-tabs:** a section with several pages shows sub-tabs under a hairline directly below the masthead; the active sub-tab takes a 2px key underline. At ≤640px they scroll sideways.
- **Page header:** title and subtitle on the left, page actions bottom-aligned on the right, 20px below.
- **Figures strip:** stat tiles in a ruled grid, 6 columns, 3 at ≤1100px, 2 at ≤640px; a three-figure strip keeps three columns.
- **Two-column pages:** the dashboard sets an 8-column ranked table beside a 4-column news and data-status column; teams below run as colour-bar rows.
- **Sections:** 32px above each rule head, 14px below. Table cells pad 8px 10px.
- **Segmented controls** wrap on desktop and scroll sideways at ≤640px, never breaking into rows on phones.

**The One Scale Rule.** Every comparison on a page shares one scale: all step wedges on a page measure the same quantity, all bars in a chart share one baseline. Rows with no shared measure carry no wedge (the dashboard "today" rows mix shard counts with level and gear upgrades, so they show none).

## Elevation & Depth

Flat. There are no drop shadows, gradients or glows anywhere. Depth is conveyed by ink density (a colour-bar patch inks from 18% to 82% cyan, solid when done) and by rule weight (2px key over 1px key over hairline). The only floating element is the chart tooltip, a solid key-ink block with no shadow; the sticky masthead separates by its 2px rule and paper fill.

Inset box-shadows are used as printed outlines, not as elevation: a 1.5px key ring on default tags, a 1px hairline ring on empty wedge cells and quiet tags, a 1px ink-3 ring on missing colour-bar patches.

**The Ink, Not Air Rule.** Nothing lifts off the page. If a region needs separation, give it a rule; if a mark needs emphasis, give it ink.

## Shapes

Near-square. Controls (buttons, inputs, selects) round to 3px; chips, tags, avatars and the gear badge to 2px; joined controls (segmented, IT/EN) square their inner corners so only the outer ends round. Bar-chart bars round only their tip (4px) and sit flush on a 1px baseline. Wedge cells and colour-bar patches are square-cornered with 2–3px gaps, like a printer's control strip. The brand mark is four 6×16px bars of cyan, magenta, yellow and key.

## Components

### Buttons
Key-ink outlines, plainly typeset.
- **Shape:** 3px corners, 32px minimum height, 5px 12px padding, 600 weight, 6px gap to an icon.
- **Default:** transparent with a 1px key border; hover fills paper-2 (120ms ease-out).
- **Pressed / active:** solid key ink with paper text (segmented choices, IT/EN).
- **Primary:** solid magenta, white text; hover deepens to magenta-ink. One per region: the action.
- **Link button:** no box, magenta-ink underlined text, turns key ink on hover.
- **Icon button:** 32px square, an authored 24×24 line icon (1.8 stroke) with title and aria-label.
- **Focus:** a 2px magenta outline, 2px offset, on every focusable element.

### Segmented control
Joined buttons sharing borders (−1px overlap); the pressed one is inked solid. Optional counts sit at 70% opacity. Scrolls sideways at ≤640px.

### Chips and tags
- **Chip:** 1px hairline border, 2px corners, ink-2 note text; neutral metadata.
- **Tag:** condensed heavy caps in one ink each: act (magenta, white text), ok (cyan), time (yellow), key (solid ink), quiet (hairline ring), default (1.5px key ring).

### Blocks (cards)
A block is a key rule, not a box: 1px key border on top, 12px above the content, no background, no radius, no shadow.

### Inputs / Fields
- **Style:** paper fill, 1px ink-3 border, 3px corners, 32px minimum height, 5px 10px padding; magenta caret.
- **Hover:** border goes key ink. **Focus:** the global magenta outline.
- **Checkbox / radio:** native, 16px, magenta accent.

### Navigation
- **Section tabs:** ink-2 600-weight text at full masthead height; hover goes key ink; the active tab is key ink with a 3px magenta underline sitting on the masthead rule.
- **Sub-tabs:** ink-2 text, 8px 10px padding; active takes a 2px key underline on the hairline.

### Data tables
Ruled, fixed columns: condensed caps heads in ink-2 over a 1px key rule, rows divided by hairlines, cells 8px 10px, middle-aligned, numbers in tabular figures.

### Step Wedge (signature)
Progress as ten cells with 2px gaps, inked left to right, the last one partly. Inked portion is solid cyan; the cell behind it is an 18% cyan tint; untouched cells are unprinted hairline outlines. Default height 10px, minimum width 80px; `--bar-color` may re-ink it. Exposes `role="progressbar"` with value and max.

### Team Colour Bar (signature)
One patch per team member, 3px gaps, 24px tall. Ink density is member readiness (cyan mixed into paper from 18% to 82%); a member with nothing left to do prints solid; a missing member is an unprinted ink-3 outline. Patches ink in once on first render (opacity and scale-x, 160ms, cubic-bezier(0.16, 1, 0.3, 1)); reduced motion collapses it.

### Figures strip and stat tile
Stat tiles (label in condensed caps, figure, a note-size hint) in a ruled grid: 1px key rule on top, hairline below and between tiles.

### Bar chart
Single-series cyan bars, as rows (name column, bar from a shared left baseline, value at the tip) or as a column histogram (200px plot on a bottom baseline). Hover or focus deepens a bar to cyan-ink and shows the key-ink tooltip; every chart carries a collapsible table view with right-aligned figures.

### Source line
A note-size line stating where a fact comes from and how old it is, with a status word in cyan-ink (good), yellow-ink (warn) or magenta-ink (bad). Compact mode clamps to one line.

### Game marks
Star rows (yellow and red filled stars, hairline outlines when off, a cyan diamond), the gear badge (hairline box with an 8px band square in the tier's colour, condensed heavy tier text), character avatars (2px corners, initials in condensed heavy white when there is no portrait).

## Do's and Don'ts

### Do:
- **Do** give every ink a data role: cyan for owned/progress/ready, magenta for the action, yellow for time and attention, key ink for text and rules.
- **Do** head sections with a 2px key rule and top blocks with a 1px key rule; divide rows with hairlines.
- **Do** use the ten-cell step wedge for progress, with one shared scale per page; leave rows without a shared measure unwedged.
- **Do** print missing or empty as an unprinted outline (ink-3 or hairline ring) with no fill.
- **Do** set labels and table heads in Archivo condensed caps (0.79rem, 75% width, 0.06em) and keep tabular figures on.
- **Do** keep charts single-series cyan, with a tooltip and a table view.
- **Do** use the authored line icons (24×24, 1.8 stroke) with a visible or accessible label.
- **Do** honour both themes: test every new surface on newsprint and in the plate room.

### Don't:
- **Don't** use drop shadows, gradients or glows; inset outlines are the only box-shadow.
- **Don't** wrap content in filled or bordered cards; a block is a rule on top.
- **Don't** use magenta, cyan or yellow decoratively or for headings.
- **Don't** use red, green, violet or the origin colours for interface state; they belong to game data.
- **Don't** let a change reflow a table: restyle the row, keep columns fixed.
- **Don't** label a value twice (a figure's label plus a unit word repeating it).
- **Don't** introduce a second typeface; vary Archivo's width and weight instead.
