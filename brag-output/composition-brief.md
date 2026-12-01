# Hyperframes Composition Brief: Dcode Labs website launch

## Objective
Create a 60-second corporate launch film for the new Dcode Labs website, with voiceover.

## Output
- Composition directory: `brag-output/composition/`
- Rendered video: `brag-output/brag.mp4`
- Format: landscape, 1920x1080, 30fps
- Duration: 60s (the user asked for "1 min"; this replaces the 15-25s default)

## Source Material
- Project root: `Dcode-Cloud-Website/`
- Primary files read: `src/app/page.tsx`, `src/sections/home-hero.tsx`, `stats-band.tsx`, `two-ways.tsx`, `before-after.tsx`, `works-with.tsx`, `closing-cta.tsx`, `src/lib/site.ts`, `src/lib/home.ts`, `src/lib/platform.ts`, `src/illustrations/payroll-run.tsx`, `src/app/globals.css`, `src/app/layout.tsx`
- Product name: Dcode Labs (the user chose this over the old "Dcode Cloud" logo wordmark, so no logo image is used)
- Strongest claim: "Start with payroll. Grow into an ERP."
- Key UI to recreate: the Payflow run, with the 7 RUN_STATES, a payslip and a balanced Zoho Books journal (212,750.00 = 212,750.00)
- Copy that must appear verbatim:
  - From spreadsheets to a system.
  - Start with payroll. / Grow into an ERP.
  - Built to be trusted with payroll. Engineered like it matters.
  - 6 / 7 / 0 / 2wk with their site labels
  - Built for how Sri Lankan companies already work
  - Software, SaaS and websites, built for you.
  - Tell us what you need built or fixed.
  - Book a Payflow demo

## Creative Direction
- Tone preset: polished, with app-store card reveals
- Creative direction: professional corporate software launch film with modern motion
- Interpretation: line-mask word rises, blur-in reveals and long holds. One accent colour (signal orange). Nothing loud.
- Hook: three spreadsheet files with mismatched rows fold into the site's heading.
- Outro: "Tell us what you need built or fixed.", then the Dcode Labs wordmark and the "Book a Payflow demo" pill. No URL, because the company doesn't own a domain yet.
- Avoid: generic SaaS language, invented numbers, real people or companies, any domain or email.

## Visual Identity
- Background #f5f4f1, card #ffffff, line #e5e3dd / #d1cec7
- Text #111317, body #3f3f46, muted #6b6b73, faint #a1a1aa
- Accent #c2410c, bright #f97316, soft #ffedd5. Dark band #111317 / #2b2f37.
- Status chips: green #0e9f6e family and amber #d97706 family, as on the site
- Fonts: Geist and Geist Mono (local woff2 copied from the project's Next.js package)

## Storyboard (global times)
1. Spreadsheets, 0–6.2: three files land, then fold into "From spreadsheets to a system."
2. Name, 5.8–12.9: "Dcode Labs" lands on the 6.56 beat, with the trace line and sub.
3. Modules, 12.6–22.0: hero headline. Payflow, CRM, Procurement and POS cards. The shared strip lights up.
4. Payflow, 21.7–36.7: 7-step run, payslip, approver click, lock, journal, Balanced, Paid.
5. Trust, 36.3–44.2: graphite band on the 36.55 beat, with 4 stats.
6. Works with, 43.8–47.8: heading and mono marquee.
7. Build, 47.3–55.9: heading on the 48.02 beat, 5 chips, 5-stage track.
8. End, 55.5–60.0: closing line, wordmark with the bell, CTA pill.

## Audio
- Role: steady corporate bed under a clear voice
- Music: happy-beats-business-moves-vol-12 at 0.3, ducked to 0.14 under the voice, fade-out 0.9s
- Music cue guidance: `<skill-dir>/assets/music/cues/happy-beats-business-moves-vol-12-by-ende-dot-app.music-cues.json`. Locks at 6.56, 36.55 and 48.02. The module cards follow the beat grid.
- Audio-reactive: the RMS of the music (0.2s steps) drives the opacity of the orange glow
- Voice: Kokoro af_heart, 9 lines in `assets/voice/` (spelled phonetically in the TTS input: "Dee-code", "E.R.P.", "A.P.I.T.", "sass")
- SFX: drop/card sounds on sheets and modules, a click on Approve, a drop on lock, glass on Balanced, a soft impact on the dark band and a bell on the wordmark
