# WE ARE THE WEATHER.
### Website #1 — Shourya · Climate Change & Youth Activism

An original, responsive, single-page digital editorial experience for a Year 10 English multimodality project. **No npm install, account, database, API key, build command, or admin rights are needed.** Upload the complete contents of this folder to a GitHub repository and deploy.

## How to publish on GitHub Pages

1. Create a new GitHub repository. Choose **Public** if you need classmates and your teacher to open the site without signing in. A GitHub Pages site is not private simply because its repo is private: check your plan's Pages access settings and site visibility carefully.
2. Upload everything **inside** this folder to the repository root, including `index.html`, `styles.css`, `app.js`, `assets/`, `.nojekyll`, `_headers`, and `.github/workflows/deploy.yml`. The `.github` folder starts with a dot and is hidden in some file viewers: don't forget it.
3. Commit to the `main` branch.
4. In GitHub, open **Settings → Pages → Build and deployment → Source → GitHub Actions**. If Actions are restricted, enable them for this repo as appropriate.
5. Open **Actions**, wait for the `Deploy static site to GitHub Pages` workflow to finish, and visit the URL reported by the completed deployment. On a personal repo it typically resembles `https://USERNAME.github.io/REPOSITORY/`. Use the actual link from your repository, not a guessed one.
6. Paste the **public site URL** (not the GitHub source-file URL) into the class assignment submission.

Changes to `main` automatically deploy again. If using GitHub's traditional `Deploy from a branch` option instead, the `.github` workflow can be removed and the branch-root deployment selected; don't enable both methods unless intentional.

### Offline or local preview

Double-click `index.html` for a basic preview. To more closely match production, serve the folder with any local HTTP server, such as `python3 -m http.server 8000`, then visit `http://localhost:8000`. There is no build step.

### File map

- `index.html` — semantic structure, real content, navigation, source links, CSP meta policy.
- `styles.css` — typography, four-token core colour system, bespoke responsive art direction, reduced-motion styling.
- `app.js` — interactive split comparison, mission planner, reality-check quiz, private notes, speech playback, motion enhancements.
- `assets/street-before.svg`, `assets/street-after.svg` — original vector illustrations, not stock images.
- `assets/social-card.svg`, `assets/favicon.svg` — branding graphics.
- `.github/workflows/deploy.yml` — static GitHub Pages workflow.
- `_headers` — **for hosts that support this convention, such as Cloudflare Pages**. GitHub Pages ignores this file as a header configuration.
- `SECURITY.md` — important deployment and privacy limitations.
- `ACTIVITY_3_REFLECTION_DRAFT.md` — editable model answers about this website, to adapt after inspecting the live site.

## Creative direction / Step 1

**Idea:** *Your street can look like two different futures. See the difference, then choose an action that belongs to you.*

**Audience:** Australian high school students aged roughly 13–18; secondary audience: teachers and community members.

**Emotion:** urgent, curious, constructive. The website avoids despair and guilt as motivational shortcuts.

**Type pairing:** Bebas Neue (large, editorial condensed display type) and DM Sans (clear, contemporary body text), with sensible system-font fallbacks.

**Four core colour tokens:**

| Token | Hex | Role |
| --- | --- | --- |
| `--background` | `#F1F0E8` | Warm, tactile paper surface |
| `--surface` | `#13241D` | Deep forest ink and section backgrounds |
| `--accent` | `#D9FB52` | Acid-chartreuse call to action and interactive states |
| `--muted` | `#536459` | Secondary ink; readable on light paper |

Illustration tints and alpha overlays are derived treatments, not new brand colours.

**Scroll choreography:**

1. **The signal:** kinetic condensed hero title / planetary orbital graphic / horizontal marquee.
2. **Evidence:** large, verifiable Australian warming figure / contrasting IPCC context / source links.
3. **The street:** dramatic dark editorial transition / draggable dual SVG layers / micro-explanations.
4. **The statement:** giant typographic manifesto bridging evidence to action.
5. **Action console:** category tabs / changeable original editorial illustration / save up to three missions.
6. **Reality check:** interactive true-or-false quiz, immediate explanations and final score.
7. **The manifesto:** expressive headline typography / user-activated native spoken audio.
8. **Field notes:** local-only writing board with deletion and browser persistence.
9. **Closing invitation:** visually striking call to action and cited source footer.

## Toolkit selection

Selected from the user's requested repositories, without force-fitting all twenty:

| Upstream project | How it is used |
| --- | --- |
| [greensock/GSAP](https://github.com/greensock/GSAP) | Actual GSAP API invoked for enhanced hero entrance easing when the pinned CDN asset is available. |
| [darkroomengineering/lenis](https://github.com/darkroomengineering/lenis) | Actual Lenis API invoked for optional smooth wheel scrolling on non-reduced-motion fine-pointer devices. |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Applied its design-system and contrast/responsiveness methodology; not shipped as runtime code. |
| [SandroHub013/awwwards-skill](https://github.com/SandroHub013/awwwards-skill) | Applied its design/usability/creativity/content scoring lens and one-signature-interaction discipline; not shipped as runtime code. |

**Why not Three.js, React Three Fiber, Barba, Lottie, Motion, Anime, etc.?** The signature split-street visualization is more accessible and lighter as original SVG. Introducing WebGL, multiple animation engines or an unnecessary React toolchain would make a classroom site slower and more fragile. The site therefore has **no WebGL dependency and no WebGL fallback requirement**.

The core site works without the third-party JavaScript libraries. External scripts are pinned to `gsap@3.13.0` and `lenis@1.3.27` and loaded only as optional enhancements. When scripts are unavailable, native scrolling and built-in CSS motion take over. Google Fonts are optional visually; system-font fallbacks still work.

## Real sourcing and accuracy

The following claims are sourced and linked directly from the site:

- **+1.59°C average Australian warming between 1910 and 2025:** [Bureau of Meteorology, Annual Statement 2025](https://www.bom.gov.au/climate/current/annual/aus/2025/).
- **1.1°C global warming in 2011–2020 relative to 1850–1900:** [IPCC AR6 Synthesis Report](https://report.ipcc.ch/ar6syr/headline.html).
- **Urban trees, shade and cooling as practical local adaptation:** [CRC for Water Sensitive Cities](https://watersensitivecities.org.au/urban-heat/); [ABC News, cooling Australian cities](https://www.abc.net.au/news/2024-10-27/urban-heat-islands-hottest-summer-on-record-cooling-cities/104477994).

The split-street illustration is a **qualitative illustration, not a measured study, prediction, proof of a temperature reduction or an accurate depiction of a specific real street**. Different warming figures are explicitly distinguished by geography, baseline and timeframe.

## What counts as multimodal?

- **Linguistic:** informative and persuasive headings, evidence, explanatory copy, source citations.
- **Visual:** typography, colour hierarchy, symbols, original city illustrations, data figures.
- **Spatial:** section sequencing, before/after layering, location-oriented story and responsive hierarchy.
- **Gestural:** dragging the street comparison, tab selection, mission saving, quiz responses and note creation.
- **Aural:** user-started browser speech synthesis of the manifesto, where supported.

## Key limitations / honest claims

- Notes and action plans are stored **only in the visitor's own browser's localStorage**. They are not publicly visible and do not sync between devices. Clearing browser data or using private browsing can remove them. There's no public comment section or moderation service.
- The speech feature depends on the browser's speech synthesis and available voices. Some environments may not support it. Reading the text remains a full alternative.
- Browser-native clipboard may require HTTPS or localhost. If copying is blocked, the plan remains on the page.
- The site does **not** directly plant trees, petition councils, publish social media posts or claim verified real-world impact. It suggests practical steps users can pursue.
- Repository code and deployed site should be reviewed in a real desktop and mobile browser before final submission; see `QA_REPORT.md`.

## Next two concepts (not built in this round)

- **Avi — `WHO AM I ONLINE?`** *The Impact of Social Media on Identity and Relationships.* A digital identity lab with interactive feed perspective-switching and media-literacy questions. A visual language completely separate from this climate editorial.
- **Nidhish — `THE PAUSE PROJECT`** *Bullying and Cyberbullying: Prevention and Support.* A branching bystander-decision experience with safe, realistic responses, help-seeking resources and anonymous self-reflection without public disclosures. A reassuring, accessible design, unlike this site's urgent tone.

These are concept assignments only. **Only Shourya's Website #1 is implemented in this archive.**
