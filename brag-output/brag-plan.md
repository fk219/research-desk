# Brag Plan: ResearchDesk

## What is this app?
A research chat where the thread is the record: a LangChain agent searches the live web, the server captures the sources it was actually given, and every answer is stored as a reading note with numbered citations. Private documents get hybrid retrieval with a lexical gate — no paid embedding provider.

## The angle
Defensibility. `[2]` resolves to the page the model was actually shown, captured server-side at search time — not reconstructed from rendered text. And the precision is published, not claimed.

## Hook (first 2-3 seconds)
"Answers expire." — then the oxblood correction: "Records don't."

## Key moments (the middle)
- An answer streams into a note card while numbered source chips collect on the side, server-side.
- A citation card verifies: `[2]` flips to the actual source page — title, domain, "given to the model".
- The lexical gate: a chunk sharing no query term is rejected before cosine reranking; "precision 92.3% · unanswerable false-positives 0%".

## Outro / punchline
"ResearchDesk." then "The thread is the record."

## User flow worth showing
Ask → agent picks the query → server captures source cards → answer streams with `[n]` citations → citation resolves to the real page → stored as a reading note.

## Voiceover script
1. "Most answers evaporate. This one leaves a record." (~3.6s)
2. "The model searches the live web. The server captures the sources it was actually given." (~5s)
3. "Every citation resolves. Bracket two is the page — not a guess." (~4.2s)
4. "Private documents get hybrid retrieval, with a lexical gate. Measured, not claimed." (~5s)
5. "ResearchDesk. The thread is the record." (~3s)

## Tone
- Preset: polished
- Creative direction: a reading desk — cool paper, ink, hairline rules, one oxblood correction
- Interpretation: quiet editorial; numbered notes; verification is the drama

## Format: landscape — 1920×1080
## Duration: ~21s (flex to VO)

## Visual identity (from the project)
- Background: #e7e9e4 (paper); card #f7f8f5; deep #dde0d9
- Text: #15181b (ink); muted #5d6461
- Accent: #7a2e2e (oxblood), #1f5f5b (citation teal)
- Hairlines: #c9ccc3 / #afb4aa
- Display font: Fraunces (serif); Body: Karla; Mono: IBM Plex Mono
- Strongest visual element: the citation resolve — bracket number flips to the real source card

## Share copy (draft)
ResearchDesk: a research chat where the thread is the record. The model searches the live web, the server captures the sources it was actually given, and every citation resolves to a real page. Hybrid retrieval with a lexical gate — precision published, not claimed.

## Audio direction
- Role: quiet reading-room bed
- Music: happy-beats-business-moves-vol-6
- Music treatment: volume ~0.11, fade out last 1.5s
- Music cue guidance: detect via `npx hyperframes beats`; lock the citation resolve
- Audio-reactive treatment: none
- SFX posture: paper-soft ticks; one resolve flip
- Audio-coupled moments: source chips landing, citation flip, gate pass/reject
- Restraint rule: editorial restraint; the resolve flip is the one hit

## Captions (drops, bottom-left)
1. "Answers expire. Records don't."
2. "Sources captured server-side."
3. "[2] resolves to the page."
4. "The lexical gate. Measured."
5. "The thread is the record."

## Storyboard

### Scene 1 — Hook — 3.8s
Paper. Fraunces huge: "Most answers evaporate." A hairline strikes it; oxblood line lands: "This one leaves a record." VO 1. Caption 1.
Sequential/interaction: none
Audio intent: quiet open
Audio-coupled idea: strike tick
Music: low
Transition mood: soft → Scene 2

### Scene 2 — The capture — 5.2s
Kicker "READING NOTE 01". An answer card streams three Karla lines left-to-right as clipped bars. On the right, three numbered source chips land one by one: "[1] tavily · page", "[2] tavily · page", "[3] tavily · page". Sub-line: "captured server-side, at search time". VO 2. Caption 2.
Sequential/interaction: yes — bars stream, chips land
Audio intent: working energy
Audio-coupled idea: tick per chip
Music: continues
Transition mood: clean → Scene 3

### Scene 3 — The resolve — 4.4s
Kicker "VERIFY THE CITATION". A mono citation pill "[2]" sits on a card; it flips to a source card: title line, domain, teal check "given to the model". VO 3. Caption 3.
Sequential/interaction: yes — the flip
Audio intent: the payoff
Audio-coupled idea: flip sound
Music: continues
Transition mood: clean → Scene 4

### Scene 4 — The gate — 5.2s
Kicker "PRIVATE LIBRARY · HYBRID RETRIEVAL". Two chunk rows: one with no shared term gets an oxblood "reject" tag; one passing gets a teal "rerank" tag. Metric strip: "precision 92.3% · unanswerable false-positives 0%". VO 4. Caption 4.
Sequential/interaction: yes — reject, then pass, then metrics
Audio intent: factual
Audio-coupled idea: tick per verdict
Music: low
Transition mood: soft → Scene 5

### Scene 5 — Outro — 3.2s
"ResearchDesk." + "The thread is the record." VO 5. Caption 5. Music fades.
Sequential/interaction: none
Audio intent: resolution
Audio-coupled idea: low landing
Music: fades

**Music mood for this video:** quiet, reading-room
**Audio summary:** calm bed under narration; the citation resolve is the one hit.
