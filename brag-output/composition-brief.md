# Hyperframes Composition Brief: ResearchDesk

## Objective
Create a short launch-style brag video for ResearchDesk with voiceover and captions.

## Output
- Composition directory: `E:\FKodeLabs\Portfolio Projects\ResearchDesk\brag-output\composition\`
- Rendered video: `E:\FKodeLabs\Portfolio Projects\ResearchDesk\brag-output\brag.mp4`
- Format: landscape — 1920×1080
- Duration: ~21s (flex to VO; never past 25s)

## Source Material
- Project root: `E:\FKodeLabs\Portfolio Projects\ResearchDesk`
- Primary files read: `README.md`, `docs/case-study.md`, `frontend/src/app/index.css`
- Product name: ResearchDesk
- Tagline / strongest claim: "The thread is the record" — citations resolve to the page the model was actually given
- Key UI or visual moment to recreate: reading-note card with numbered sources; the `[2]` citation resolve
- Copy that must appear verbatim:
  - "The thread is the record."
  - "[2]" / "given to the model"
  - "precision 92.3% · unanswerable false-positives 0%"

## Creative Direction
- Tone preset: polished
- Creative direction: a reading desk — cool paper, ink, hairline rules, one oxblood correction
- Interpretation: quiet editorial; numbered notes; verification is the drama
- Angle: defensibility — captured server-side, resolved to real pages, precision published
- Hook: "Answers expire." → "Records don't."
- Outro: "ResearchDesk. The thread is the record."
- Avoid: chat-app clichés, invented metrics, abstract filler

## Visual Identity
- Background: #e7e9e4; card #f7f8f5; deep #dde0d9
- Text: #15181b; muted #5d6461
- Accent: #7a2e2e (oxblood), #1f5f5b (citation teal)
- Hairlines: #c9ccc3
- Display font: Fraunces; Body: Karla; Mono: IBM Plex Mono
- Visual references: reading notes, numbered citations, library index cards

## Storyboard
1. Hook — 3.8s — "Most answers evaporate." struck; "This one leaves a record."
2. The capture — 5.2s — note card streams; three source chips land
3. The resolve — 4.4s — "[2]" flips to the source card
4. The gate — 5.2s — lexical gate reject/rerank; metric strip
5. Outro — 3.2s — "ResearchDesk." / "The thread is the record."

## Audio
- Audio role: quiet reading-room bed
- Audio arc: quiet → working → resolve hit → factual → fade
- Music: `assets/music/happy-beats-business-moves-vol-6-by-ende-dot-app.mp3`
- Music treatment: volume ~0.11, fade out last 1.5s
- Music cue guidance: detect via `npx hyperframes beats`; lock the citation resolve
- Audio-reactive treatment: none
- Audio-coupled moments:
  - Scene 1 — strike tick
  - Scene 2 — tick per source chip
  - Scene 3 — flip
  - Scene 4 — tick per verdict
  - Scene 5 — low landing
- SFX selection guidance: paper-soft; one flip hit
- SFX analysis guidance: brag skill `assets/sfx/sfx-analysis.md`
- Audio files: music → `composition/assets/music/`; VO → `composition/assets/voiceover.wav`

## Voiceover
- Enabled. `af_heart` via `npx hyperframes tts`; script in brag-plan.md

## Captions
- Five drops bottom-left synced to VO (text in brag-plan.md § Captions)

## Hyperframes Instructions
Load `hyperframes`, `hyperframes-registry`, `hyperframes-cli`, `media-use`.

Requirements:
- Real UI recreation: reading-note card + citation resolve
- Text readable; floors honored
- 15–25s; flex to VO
- Music/SFX layer; music ducks
- Beat locks: citation flip + first chip land (±0.15s)
- No audio-reactive
- `hyperframes check` before render — fix every error including contrast
- Local only
