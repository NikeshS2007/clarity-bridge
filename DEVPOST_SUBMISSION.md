# Devpost Submission Kit — ClarityBridge

Copy and paste these sections directly into your Devpost submission form on `code-for-change-global.devpost.com`.

---

## Project Name
**ClarityBridge**

## Tagline
Universal reading, plain-language, synchronized voice, live captioning, AAC, and ASL fingerspelling accessibility studio in one browser workspace.

## Inspiration
Critical information—hospital discharge papers, city utility relief notices, emergency storm alerts, and classroom science materials—is frequently written at college-level reading grades with dense jargon, harsh contrast, and no multimodal support. Existing tools force users to juggle separate browser extensions, paid text-to-speech apps, captioning tools, and AAC boards. We wanted to build a single, unified, zero-cost accessibility bridge that works instantly in any modern browser without accounts or API keys.

## What It Does
- **1-Click Accessibility Profiles**: Instantly switch between *Dyslexia Comfort*, *Low Vision (WCAG AAA)*, *Cognitive / Plain English*, and *Reduce Motion* presets.
- **FocusRead & Plain-Language Simplifier**: Adapts font family (`Lexend`, `Atkinson Hyperlegible`), letter/line spacing, reading measure (`ch`), Bionic fixation bolding, and a keyboard-navigable Focus Reading Ruler while translating complex jargon into plain English and reporting live Flesch-Kincaid readability metrics.
- **VoiceSync Read-Aloud**: Speaks documents aloud via Web Speech API with real-time word-by-word karaoke highlighting, speed/pitch controls, and voice selection.
- **CaptionPad**: Renders high-contrast live speech-to-text captions (plus a built-in simulated clinic demo mode), applies plain-language simplification in real time, and exports transcripts as `.txt`.
- **BridgeSpeak (AAC & ASL Studio)**: Lets non-verbal or situational users tap categorized quick-need cards to speak phrases aloud, project a Fullscreen Big Card, and animate any word/phrase as an A–Z ASL fingerspelling handshape sequence.

## How We Built It
- **Frontend**: React 19 + Vite 8 + `lucide-react` icons
- **Typography & Design System**: Custom CSS custom-property theme engine supporting 5 accessibility palettes (including Irlen-friendly Warm Cream and Okabe-Ito colorblind-safe mode) with `Lexend` and `Atkinson Hyperlegible` fonts.
- **Client-Side NLP & Accessibility Engine**: Custom syllable counter, Flesch-Kincaid grade analyzer, offset-aware document tokenizer, and offline jargon dictionary (`src/utils/readability.js`).
- **Browser Speech & Graphics**: Custom `useSpeechSync` hook wrapping `speechSynthesis` (`onboundary` + rate-calibrated fallback), `SpeechRecognition` for live captions, and a custom vector SVG ASL handshape renderer (`AslHandSvg.jsx`).

## Challenges We Ran Into
1. **Cross-Browser Word Highlighting**: Some system voices in `speechSynthesis` do not emit `onboundary` word events reliably. We solved this by pairing native `onboundary` tracking with an automatic rate-calibrated fallback timer if no boundary event arrives within 650ms.
2. **Testing Live Captions Without a Microphone**: Judges evaluating submissions often test in silent or mic-restricted environments, so we added a realistic word-by-word *Simulate Spoken Demo* stream alongside live microphone capture.

## Accomplishments That We're Proud Of
- Delivered a cohesive 3-module accessibility studio in under an hour with zero external backend dependencies or paid API keys.
- Verified WCAG-conscious keyboard navigation, skip links, `aria-live` regions, `prefers-reduced-motion` support, and clean production bundling.

## What's Next
- Expanding the plain-language dictionary and adding multi-language translation for community clinics.
- Adding PDF/URL extraction and PWA offline caching so mobile users can install ClarityBridge on their home screen.

---

## 60-Second Demo Video Script
1. **0:00–0:12 (Problem & Presets)**: Show *Hospital Discharge Instructions* in FocusRead. Click **Dyslexia Comfort** and **Low Vision** 1-click profiles to show instant visual adaptation.
2. **0:12–0:28 (Plain Language & VoiceSync)**: Click **Simplify Complex Terms**—point out Flesch-Kincaid grade dropping and jargon terms turning into plain English. Click **Read Aloud** to show real-time word-by-word highlighting.
3. **0:28–0:42 (CaptionPad)**: Switch to **CaptionPad**, click **Simulate Spoken Demo** (or live mic), and show plain-language captions streaming live + `Save .txt`.
4. **0:42–0:60 (BridgeSpeak AAC & Sign)**: Switch to **BridgeSpeak**, tap a medical AAC tile, open **Fullscreen Card**, then click **Fingerspell Phrase** and **Play Sequence** to animate the ASL SVG handshapes.

## Quick Free Hosting for Live Demo Link
Run `npm run build` (creates `dist/`), then deploy `dist/` in seconds via:
- **Netlify Drop**: Drag and drop the `dist` folder at `https://app.netlify.com/drop`
- **Vercel CLI**: `npx vercel --prod`
- **Cloudflare Pages**: `npx wrangler pages deploy dist`
