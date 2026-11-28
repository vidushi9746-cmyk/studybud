# StudyBud 🌱

## 🚀 Live Demo

**Try StudyBud here:** [https://studybud-gules.vercel.app](https://studybud-gules.vercel.app)

**StudyBud** is an accessibility-first adaptive learning companion for students with disabilities and learning differences. It is powered by **Gemma 4** (`gemma-4-26b-a4b-it`) and Google's multimodal models via `@google/genai`, and built with **Next.js 16 (App Router)**, **React 19**, **TypeScript** and **Tailwind CSS v4**.

StudyBud turns lecture notes, textbook diagrams, PDFs and video or audio transcripts into a calm, multi-sensory learning experience. It is designed for students with dyslexia, ADHD, low vision, motor and hearing differences, and for screen-reader and keyboard-only users.

## ✨ Features at a Glance

1. **Unified multimodal material input**
   - **Pasted text**: paste lecture notes or load a sample lesson (for example Photosynthesis or Newton's Laws).
   - **PDF uploads**: fast text extraction with page numbers kept (`unpdf`). Scanned or image-only PDFs fall back to Gemma 4 OCR automatically (up to 20MB).
   - **Images and diagrams**: upload diagrams, textbook illustrations or handwritten notes (up to 10MB). StudyBud writes an editable short alt text and a full description, and extracts readable labels and text.
   - **Video lectures**: enter a video URL, check caption availability, and review or paste subtitle transcripts.
   - **Audio and video transcription**: lecture audio is transcribed by Google's `gemini-3.5-transcribe` on the free tier (WAV, MP3, M4A, WebM up to 15MB), using your existing `GEMINI_API_KEY`.
   - **Reviewable text**: students can check and edit all extracted text before studying.

2. **Accessible explanations**
   - Structured explanations in English, Hindi (हिन्दी), Kannada (ಕನ್ನಡ) or conversational Hinglish.
   - Optional **"Explain Simply"** mode with everyday comparisons.
   - **Rewrite tools**: shorter, simpler words, bullet points, step by step, or a mind map.
   - **Export**: plain text, large print or PDF, or copy to the clipboard.

3. **Read aloud**
   - Reads sentence by sentence and highlights the current word in a fixed "Now reading" bar.
   - Back, next and pause controls, a speed setting from 0.6x to 2x, and a voice picker.
   - Speech is cleaned first, so emojis, decorative symbols and Markdown are not read out. Words, numbered steps and maths are kept.

4. **Voice question input**
   - Students can dictate questions in their chosen language with the Web Speech API, and edit them before sending.

5. **Knowledge check quizzes**
   - Five multiple-choice questions based directly on the material, each tagged with the concept it tests.
   - **Quiz helpers**: hear the question read aloud, use two gentle hints (a nudge, then one wrong answer is ruled out), answer by voice ("option B", "the second one" or the answer itself), or press keys 1 to 4. Hints never change the score.

6. **Personalized adaptive revision**
   - Finds the concepts missed in quizzes and builds a focused revision lesson with fresh comparisons, memory hooks and self-check questions.

7. **Calm study flow**
   - A first-run "How do you like to read and learn?" dialog.
   - One clear next step at a time ("Step X of 4").
   - **Focus mode**, which hides everything except the current task.
   - A silent focus timer.
   - A weekly study rhythm with no streak pressure.

8. **Offline mode (installable app)**
   - After the first visit, StudyBud opens without internet and can be installed as an app.
   - The latest lesson and quiz are saved on the device ("Continue where you left off").
   - Quizzes, hints and read aloud keep working offline. New explanations and quizzes need internet, and a banner says so.

9. **Share progress with a parent, carer or teacher**
   - On the Progress tab, the student picks what to include: study days, quiz scores, ideas to practise and topics. Topics are off by default.
   - A preview shows exactly what will be shared before anything leaves the page.
   - The report can be copied, downloaded as `.txt`, printed or saved as PDF, sent through the device share menu, or shared as a private read-only link (`/shared`).
   - Notes and answers are never included.

10. **Privacy-conscious local storage**
    - Settings, lessons, quiz history, weak concepts and study history are stored only on the student's device (`localStorage`). There are no accounts and no server-side database.

---

## ♿ Accessibility

### Accessibility panel
Open it with the header button or press `A`. It includes:
- **Presets**: six reading-style presets, for example "Easy reading", "Low vision", "Calm focus" and "Keyboard only".
- **Themes**: light, dark, sepia and high contrast.
- **Fonts**: Lexend, Atkinson Hyperlegible and OpenDyslexic.
- **Text and spacing**: text size up to 200 percent, plus line, letter and word spacing sliders.
- **Reading and focus aids**: a reading ruler, calm mode and reduced motion.
- **Motor support**: large touch targets (at least 44px) and auto-scroll control.

### Keyboard and screen readers
- A skip link, proper landmarks and visible focus rings.
- Focus is kept inside open dialogs.
- Status changes are announced through live regions.
- **Keyboard shortcuts** (can be switched off): `?` help, `A` accessibility panel, `R` read aloud, `E` explain, `Q` quiz, `F` focus mode, `/` jump to the material box, `1` and `2` switch tabs.

### Layout
- Layouts reflow at 320px width with 200 percent text, with no sideways scrolling.

---

## 🔒 Privacy of Shared Progress Links

The shared report is stored inside the link itself, in the part after `#`. Browsers never send this part to a server, so the report is not stored or logged by StudyBud. Keep the following in mind:
- Anyone who has the link can read the report, and the shared page says so.
- The shared page is read-only. It cleans every field and shows text as plain text, so a tampered link cannot run code.
- A broken or edited link shows a friendly error message instead of a report.

---

## Audio Transcription & Google Free-Tier Details

### Model: `models/gemini-3.5-transcribe`
- **Supported Actions**: `['generateContent', 'countTokens']`
- **Context Limit**: 98,304 tokens
- **Modalities**: Audio (WAV, MP3, M4A, AAC, WebM, OGG) + Text
- **Free Tier Eligibility**: Zero-cost free-tier access via Google AI Studio using standard API keys. Does not require a paid billing account or credit card.
- **Performance**: Real speech transcribed verbatim in ~2.0 to 2.8 seconds on 25KB–220KB clips.

### Documented Free-Tier Quotas & Limits
- **Requests Per Minute (RPM)**: 10 to 15 RPM
- **Requests Per Day (RPD)**: 500 to 1,500 RPD (resets at midnight Pacific Time)
- **Tokens Per Minute (TPM)**: ~250,000 to 1,000,000 TPM (Audio consumes ~25 tokens/sec or ~1,500 tokens/min)
- **Official Documentation**:
  - [Google AI Studio Pricing](https://ai.google.dev/pricing)
  - [Gemini API Rate Limits](https://ai.google.dev/gemini-api/docs/rate-limits)

### Hackathon Demo Assessment & Safeguards
- **Sufficiency**: More than adequate for live hackathon demos with multiple students uploading 1–3 minute clips.
- **Safeguards**:
  - 15MB file-size limit enforced before processing.
  - Automatic fallback to manual transcript pasting and subtitle ingestion if free-tier rate limits (HTTP 429) are encountered.
  - Transparent error reporting for silent or corrupted recordings.

---

## Architecture & Tech Stack

- **Framework**: Next.js 16.4 (App Router, Turbopack) + React 19 + TypeScript
- **Model & SDK**: Google Gemma 4 (`gemma-4-26b-a4b-it`) + Gemini 3.5 Transcribe (`gemini-3.5-transcribe`) via `@google/genai`
- **Multimodal extraction**:
  - `unpdf` with page numbers kept, and a Gemma 4 OCR fallback
  - Gemma 4 vision for diagram descriptions, alt text and handwritten text OCR
  - Native Gemini 3.5 audio transcription
- **Styling**: Tailwind CSS v4 with four themes, controlled by a `data-theme` attribute. Accessibility settings are applied through CSS variables.
- **Fonts**: Lexend, Atkinson Hyperlegible and OpenDyslexic
- **Speech**: Web Speech API (`SpeechSynthesis` for read aloud, `SpeechRecognition` for voice questions and quiz answers), plus a speech cleaner (`cleanTextForSpeech`)
- **Offline**: service worker (`public/sw.js`), offline fallback page (`public/offline.html`) and web app manifest (`src/app/manifest.ts`). `/api/*` requests are never cached.
- **Testing**: Playwright + `@axe-core/playwright`

### Key files

| Path | Purpose |
| --- | --- |
| `src/app/page.tsx` | Main study page (input, explain, quiz, progress, focus mode) |
| `src/app/shared/page.tsx` | Read-only shared progress report page |
| `src/app/api/study/route.ts` | Explain, quiz (with hints), revise, transform and health actions |
| `src/app/api/extract/route.ts` | PDF, image (with alt text), video URL and audio extraction |
| `src/components/AccessibilityPanel.tsx`, `AccessibilityProvider.tsx` | Presets, themes, fonts, spacing and other settings |
| `src/components/Onboarding.tsx`, `NextStepCard.tsx`, `FocusTimer.tsx` | First-run setup and calm study flow |
| `src/components/TextToSpeech.tsx` | Sentence-by-sentence read aloud with word highlighting |
| `src/components/QuizPlayer.tsx` | Quiz with hints, read aloud, voice answers and keys 1 to 4 |
| `src/components/ImageDescription.tsx` | Editable alt text and full image description |
| `src/components/ShareProgress.tsx`, `ReportView.tsx` | Caregiver and teacher progress sharing |
| `src/components/OfflineSupport.tsx` | Service worker registration and offline banner |
| `src/lib/progressReport.ts` | Builds, encodes and safely decodes shared reports |
| `src/lib/answerMatcher.ts` | Matches spoken answers to quiz options |
| `src/lib/lastLesson.ts` | Saves and restores the latest lesson on the device |
| `e2e/` | Playwright accessibility and feature tests |

---

## Getting Started

### 1. Prerequisites
- Node.js 20+ installed
- A Google Gemini / Gemma API Key from [Google AI Studio](https://aistudio.google.com/)

### 2. Environment Configuration
Copy the example environment configuration file:
```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
# Google Gemini / Gemma API Key (server-side only)
GEMINI_API_KEY=your_gemini_api_key_here

# Gemma 4 Model ID for explanations and quizzes
GEMMA_MODEL=gemma-4-26b-a4b-it
```

### 3. Install Dependencies & Run
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to begin learning.

### 4. Production Build
```bash
npm run build
npm run start
```

### 5. Deployment
The app is deployed on Vercel. Every push to `main` triggers a new deployment. Set `GEMINI_API_KEY` and `GEMMA_MODEL` in the Vercel project's environment variables.

After a new deployment, returning visitors may need to reload once to get the new version, because the service worker keeps a copy of the app for offline use.

---

## API Endpoints

- **`POST /api/extract`**:
  - `type: "pdf"`: Extracts text with page numbers. Uses Gemma 4 OCR if the document is scanned.
  - `type: "image"`: Uses Gemma 4 vision to describe diagrams, shapes, labels and text. Also returns a short `altText`.
  - `type: "video_url"`: Checks the URL and handles transcript input.
  - `type: "audio"`: Transcribes audio with Google's `gemini-3.5-transcribe` on the free tier.
- **`POST /api/study`**:
  - `action: "explain"`: Writes an accessible explanation based on the chosen language, simple mode and weak concepts.
  - `action: "quiz"`: Writes 5 multiple-choice questions based on the material, each with a concept, an explanation and a `hint`.
  - `action: "revise"`: Writes a focused revision lesson for missed concepts.
  - `action: "transform"`: Rewrites an explanation (shorter, simpler words, bullets, step by step or mind map).
  - `action: "health"`: Returns model status without exposing keys.
- **`GET /api/study`**: Checks configuration and connection.

---

## Tests

```bash
npm run build
npx playwright install chromium   # first time only
npm run test:a11y
```

The Playwright suite (25 tests in `e2e/accessibility.spec.ts`, `e2e/extras.spec.ts` and `e2e/share.spec.ts`) checks the following. AI calls are mocked, so no API key is needed.
- axe-core WCAG 2.2 AA scans in all four themes and on every new screen
- Keyboard navigation, focus trapping in dialogs and 44px touch targets
- Reflow at 320px width with 200 percent text
- Offline mode and the saved-lesson card
- Quiz hints and voice answers
- Progress sharing, including protection against tampered links (XSS)

### Known limitations
- Automated tests catch a lot but not everything. Please also test with a real screen reader (NVDA, VoiceOver) and with disabled students.
- Voice input and voice answers need browser speech recognition (Chrome, Edge or Safari).
- AI-written image descriptions, hints and explanations can contain mistakes and should be checked.
- Offline mode has been tested in Chromium-based browsers.
- Read aloud uses the browser's built-in voices, so it cannot be exported as an audio file.
