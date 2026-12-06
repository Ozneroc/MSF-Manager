---
version: 1
slug: "src-app-layout-shell-shell-html"
primary_target: "src/app/layout/shell/shell.html"
related_targets: ["src/styles.scss","src/app/features"]
---

# Surface brief: MSF Assistant app (all routes)

Scope: the whole signed-in app (shell + every page) and the login page. Mode: Operate.
Audience: one MSF player planning on a computer next to the game, in day and evening sessions.
Task: decide what to farm, which teams to build, what events/War/Crucible/raids need.
Constraints: every feature, IT/EN text and data kept; i18n through `t`; 4 kB style budget per component; density must not drop; no "videogame" look; game terms in English.
Navigation may be restructured; old URLs keep working.

## Direction contract

THESIS: Every character and team proofed like a comic page on press: four process inks as data roles, one colour bar per team, nothing guessed. Refuses the dark-navy gamer dashboard with a red accent and cards everywhere.

OWN-WORLD: Cool newsprint stock (#f3f4f1) by day, plate-room black (#121317) by night (system preference + toggle). Key ink for text and rules; cyan = owned/progress/ready; magenta = the action to take; yellow = time, events, demo, attention. Hairline rules and 2px key rules divide regions; no card shadows, no gradients, no glow. Archivo with its width axis: condensed caps for labels, normal width for text, tabular figures everywhere. Raises: columns never move (fixed table columns, tabular figures; a change restyles the row, never the grid) — from split-flap; missing characters print unprinted (bare paper outlines, no ink) — from goods catalog; nothing labelled twice — from Saville; one scale for every comparison on a page — from botanical folio.

STORY: The player opens "Oggi", sees today's farming actions ranked with magenta action tags, focus teams as colour bars, account figures in one strip, news and data age beside them; then moves into Roster, Eventi, Squadre, Sviluppo for detail, always seeing where each fact comes from and how old it is.

FIRST VIEWPORT: 56px top bar with a four-ink mark, wordmark, five section tabs (magenta underline on the active one), sub-tabs beneath when a section has them; right side: Demo chip, IT/EN segmented control, Aggiorna, Accedi, commander. Page title with date; six-figure ruled strip; left 8 columns "Cosa farmare oggi" ranked table with step-wedge progress; right 4 columns news + data status; focus teams below as five-patch colour bars.

FORM: Press Proof (four-colour comic print production), position 3 of the grounded list; seed:1d485edb39099e26.

Signature move: the colour bar — each team's readiness as a strip of five patches, ink density = member readiness, unprinted outline = missing; farming rows carry a ten-cell step wedge on one shared scale.
Motion grammar: minimal; patches ink in (opacity/scale-x 160ms) on first render, honoring reduced motion.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
