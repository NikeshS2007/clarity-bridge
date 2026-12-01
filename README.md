# ClarityBridge — Universal Reading, Voice, Captions & Sign Accessibility Studio

Built for **Code for Change Global** (`code-for-change-global.devpost.com`).

ClarityBridge is a 100% client-side, privacy-first web accessibility studio designed for people with **dyslexia, low vision, visual stress (Irlen syndrome), cognitive load, hearing loss, or situational/non-verbal speech needs**. It runs entirely in the browser with zero external API keys, zero tracking, and instant offline-ready responsiveness.

## Key Modules

1. **FocusRead & VoiceSync**
   - **Accessible Typography & Visual Stress Themes**: Switch between `Lexend` (reading fluency), `Atkinson Hyperlegible` (low vision), `System Sans`, and `JetBrains Mono`, paired with 5 themes (`Clean Light`, `Warm Cream`, `Soft Sage`, `High Contrast WCAG AAA`, and `Colorblind Safe Okabe-Ito`).
   - **Bionic Fixation Bold & Focus Reading Ruler**: Boldens optimal word prefixes and dims surrounding paragraphs with arrow-key (`↑` / `↓`) or click navigation.
   - **Plain-Language Jargon Simplifier**: Computes real-time Flesch-Kincaid grade level and translates dense medical, civic, legal, and STEM jargon into plain English with an interactive glossary.
   - **Synchronized VoiceSync Read-Aloud**: Uses the Web Speech API (`speechSynthesis`) with real-time word-by-word highlighting (native `onboundary` plus a rate-calibrated fallback timer).

2. **CaptionPad (Live Captions & Plain-English Speech Filter)**
   - Live speech-to-text captions via the Web Speech Recognition API, plus a built-in **Simulate Spoken Demo** stream for devices without a microphone.
   - Automatically simplifies complex spoken jargon into high-contrast large captions, with 1-click `.txt` transcript export.

3. **BridgeSpeak (AAC Phrase Builder & ASL Fingerspelling Studio)**
   - One-tap Augmentative & Alternative Communication (AAC) sentence builder across Medical, Communication, and Daily Navigation categories.
   - **Fullscreen Big Card** mode for noisy environments or non-verbal communication.
   - **ASL Fingerspelling Visualizer**: Animated A–Z SVG handshape sequence with adjustable pace (`Slow Learner`, `Standard`, `Fluent`) and interactive alphabet inspection.

## Run Locally

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```
