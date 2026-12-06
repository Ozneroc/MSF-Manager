# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One player: the owner, using MSF Assistant for their own Marvel Strike Force account. They use it mainly on a computer, next to the game, in longer planning sessions.

## Product Purpose

MSF Assistant helps one player decide where to invest in Marvel Strike Force. It reads the player's roster, inventory and events through the official MSF API, in read-only mode, and answers planning questions:

- what to farm, and how far each character is from the goal;
- which teams to build or complete;
- what the current events, War, Crucible and raids require of the roster.

Success means better decisions about farming and teams, with less time spent cross-checking guides, sheets and blog posts.

## Positioning

- Personal and read-only. It runs in the browser with Scopely OAuth and has no server in between.
- It combines live roster data with hand-kept game knowledge: character sources, meta teams, War counters and team guides, each dated and marked by reliability.
- It works in Italian and English.

## Operating Context

The player opens it alongside the game on a computer. Typical sessions are planning sessions:

- review the farming ranking and set goals;
- check focus teams and team completion;
- look at events and their requirements;
- plan War, Crucible and raid squads with no repeated characters.

Manual game data goes stale as the game changes, so the app shows when each set of facts was last checked. A demo mode with mock data lets the app run without an account.

## Capabilities and Constraints

- Angular 21 single-page app with standalone components, signals and zoneless change detection.
- Data comes from the MSF API, which is in beta. The API is read-only: nothing in the game can be claimed or bought through it.
- The interface is in Italian and English, switched at runtime. Every interface text goes through the i18n layer.
- Each component has a 4 kB style budget.
- Pages: Bacheca (dashboard), Roster, character detail, Eventi (events), Squadre (squads), Guerra (War), team from roster, team from meta, Farming, Personaggi chiave (key characters), Analisi (analysis).
- Game terminology stays in English (character, team and trait names, game modes).

## Evidence on Hand

- Research reports in `reports/`, with links to their sources.
- Knowledge base in `docs/knowledge-base.md`.
- Hand-kept data in `src/app/core/data/`.
- No testimonials or user metrics exist, and none should be invented.

## Product Principles

1. Planning over noise: every screen answers an investment decision.
2. Honest data: show where each fact comes from and how old it is. Never present an estimate as a fact.
3. The player's own roster first: advice is computed on what the player owns, not on a generic tier list.
4. Read-only and private: no server, and no action on the account.
