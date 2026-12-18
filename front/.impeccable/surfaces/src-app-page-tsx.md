---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/app/matchs/page.tsx","src/app/ligues/page.tsx","src/app/ligues/[id]/page.tsx","src/app/admin/page.tsx","src/app/connexion/page.tsx","src/app/inscription/page.tsx","src/app/globals.css"]
---

# Whole front redesign — PronoLeague

- Mode: operate. The app screens lead; the landing page ships in the same world.
- Scope: `/`, `/connexion`, `/inscription`, `/ligues`, `/ligues/[id]`, `/matchs`, `/admin`, header,
  footer, tokens.
- Audience: a French friends' group on match night — phone at the deadline, laptop for the table.
- Job: see the fixtures, fill two score boxes before kickoff, check the league table.
- Proof: one real fixture case and the league table legible in the first viewport.
- Constraints: keep routes, behaviour, API contracts, French vouvoiement copy and rules R1–R8.
  One light paper theme (the album is paper). Approved comp: `.impeccable/mocks/approved/album.html`.
- Open decisions: none.

## Direction contract

THESIS: The league is a printed football album, not a glossy sports-betting dashboard and not a
neutral SaaS card list: numbered cases, printed score boxes and stamped states on paper.

OWN-WORLD: Album paper #F1EEE4, card #FAF8F1, ink #1C211E frames, one deep steel-blue field
#23394D, muted ochre #A8823F and #D9C28B trim, bottle-green #2E5C44 saved states, brick #9E3E2C
urgency. One sticker-slot module: numbered tab, double-ring team discs, ink-bordered score boxes,
hairline deadline rail; Alfa Slab One display for the album voice, Archivo for UI.

STORY: Friends create or join a league, see the week's cases and exactly how long is left, fill
two score boxes per case before kickoff, then watch a foil-gold leader emerge in the table.

FIRST VIEWPORT: Steel-blue band with the wordmark and league tabs; a paper page headed by the
album title, numbered fixture cases with score boxes and deadline rails, a right-hand paper panel
with the standings (leader in foil, members as numbered vignettes), the invite code and the 3/1/0
barème.

FORM: L'Album, candidate 5 of the grounded list, refined by the user's steer "less cartoony
colours"; approved as option 1 of the decision round; seed: cd2d42a4cd7c0128.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the
verdict, DESIGN.md, and every shipping raster carrying its provenance
