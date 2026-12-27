# BrightBridge – Inclusive Learning Platform

**Project Title:** Computer-Based Learning Tool for Mentally Challenged Students  
**Tagline:** *"Every learner deserves a brighter future."*

---

## 1. Project Introduction

**BrightBridge** is an accessible, calm, browser-based inclusive learning platform designed to support students with intellectual and developmental disabilities in special schools and home learning environments. It emphasizes visual learning, optional audio-assisted instruction (browser Web Speech API), repetition, positive encouragement, and individualized pacing with zero external AI dependencies or paid APIs.

## 2. Problem Statement

Many educational websites overwhelm learners with flashing animations, dense text, strict countdown timers, complex navigation, or internet/API dependencies. Special-education learners benefit from predictable layouts, large touch targets, clear visual cues paired with optional read-aloud speech, unlimited retries, and simple progress tracking that teachers can review locally.

## 3. Objectives

- Provide an approachable, distraction-free learning interface with pastel colours and strong text contrast.
- Support visual learning, spoken instructions (Web Speech API with text-only fallback), and gentle repetition.
- Cover foundational academic concepts (Alphabets, Numbers, Colours, Shapes, Animals, Fruits & Vegetables) and respectful, age-appropriate Daily Life Skills.
- Offer interactive educational games without default time limits or penalties.
- Include a rule-based adaptive learning helper that suggests extra hints or easier/next difficulty levels while allowing teacher overrides.
- Persist progress locally in the browser using `localStorage` with zero external servers or sensitive data collection.

## 4. Features

- **Home Page:** BrightBridge branding, Student Mode, Teacher Mode, Continue Learning, Read Aloud welcome message, and Accessibility Settings.
- **Student Dashboard:** 10 large rounded module cards (Alphabet Learning, Number Learning, Colours, Shapes, Animals, Fruits and Vegetables, Daily Life Skills, Memory Games, Practice Activities, My Progress), learner switcher, and adaptive "Suggested Next" banner.
- **Alphabet Learning (A–Z):** Uppercase/lowercase letters, phonetic cue, picture example, sentence, Previous/Next + quick-jump strip, Read/Repeat audio, Mark Learned, and Identify-the-Letter quiz.
- **Number Learning (1–20):** Interactive tap-to-count objects, pronunciation, counting quiz, and visual addition & subtraction with difficulty levels (Easy: 1–5, Medium: 1–10, Challenging: 1–20).
- **Colours & Shapes:** 6 colours (Red, Blue, Green, Yellow, Orange, Purple) using **text labels, unique symbols, and pattern textures** so colour is never the sole cue; 5 shapes (Circle, Square, Triangle, Rectangle, Star) with SVG outlines and quizzes.
- **Animals & Fruits/Vegetables:** 12 animals with sounds/habitats and 12 fruits/vegetables with category filters, visual cards, audio, and identification quizzes.
- **Daily Life Skills:** 7 respectful step-by-step lessons (Brushing Teeth, Washing Hands, Wearing Clothes, Packing a School Bag, Greeting People, Keeping Surroundings Clean, Following a Daily Routine) with audio per step, check-off steps, and sequencing practice—configurable by teachers.
- **6 Interactive Educational Games:** Memory Card Matching, Match Numbers & Quantities, Identify the Correct Letter, Match Shapes, Identify Animals, and Daily Activity Sequence (all with Hint button, unlimited retries, optional gentle chimes, no timers).
- **Teacher Dashboard (Local Demo Interface):** Create/edit/delete demonstration student profiles, assign modules and Daily Life Skills lessons, inspect completion & quiz accuracy with Recharts visualizations, lock/override difficulty levels, export CSV reports, print reports, and reset student progress with confirmation.
- **Accessibility Settings:** Adjustable text size (Normal / Large / Extra Large), High-Contrast mode, Reduced Motion, Simplified Interface, Sound on/off, Speech speed (0.6×–1.3×), skip-to-content link, keyboard navigation (`Tab`, `Enter`/`Space`, `←`/`→`, `Esc`), and ARIA live feedback.
- **Error Prevention & Offline Readiness:** React `ErrorBoundary`, safe `localStorage` schema validation/corruption recovery, inline form validation, empty states, system font stacks, and local SVG illustrations so everything runs offline after installation.

## 5. Technology Stack

- **Frontend:** React 18 + Vite 6 (JavaScript, HTML5, CSS3)
- **Icons:** `lucide-react`
- **Charts:** `recharts`
- **Audio:** Browser Web Speech API (`SpeechSynthesis`) + gentle Web Audio API chimes (with text-only fallback)
- **Persistence:** Browser `localStorage` (versioned schema `brightbridge_state_v1`)
- **Testing:** `vitest`

Strict compliance: **No paid APIs, no external AI services, no API keys, no external network assets, no backend database.**

## 6. System Architecture

```text
User (Student / Teacher)
        │
        ▼
React UI Layer (Pages & Modules) ──► Accessibility Context (data-* attributes on <html>)
        │
        ├──► Web Speech Hook (useSpeech.js) ──► Text-only fallback notice
        │
        ├──► Rule-Based Adaptive Engine (adaptive.js)
        │        (Accuracy, Hints, Difficulty Suggestions, Teacher Override)
        │
        └──► Safe Persistence Wrapper (storage.js) ──► Browser localStorage
                 (Validation, Corruption Recovery, CSV Export)
```

## 7. Folder Structure

```text
brightbridge/
├── public/
│   ├── favicon.svg
│   └── images/
│       └── welcome-bridge.svg
├── src/
│   ├── __tests__/
│   │   └── brightbridge.test.js
│   ├── components/
│   │   ├── AccessibilityModal.jsx
│   │   ├── ConfirmModal.jsx
│   │   ├── ErrorBoundary.jsx
│   │   ├── Header.jsx
│   │   ├── ModuleHeader.jsx
│   │   └── ShapeSvg.jsx
│   ├── data/
│   │   ├── alphabet.js
│   │   ├── animalsAndFruits.js
│   │   ├── coloursAndShapes.js
│   │   ├── dailySkills.js
│   │   └── numbers.js
│   ├── hooks/
│   │   └── useSpeech.js
│   ├── modules/
│   │   ├── AnimalsFruitsModule.jsx
│   │   ├── AlphabetModule.jsx
│   │   ├── ColoursShapesModule.jsx
│   │   ├── DailySkillsModule.jsx
│   │   ├── GamesHub.jsx
│   │   ├── NumbersModule.jsx
│   │   └── PracticeActivitiesPage.jsx
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── ProgressPage.jsx
│   │   ├── StudentDashboard.jsx
│   │   └── TeacherDashboard.jsx
│   ├── styles/
│   │   ├── components.css
│   │   └── theme.css
│   ├── utils/
│   │   ├── adaptive.js
│   │   └── storage.js
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 8. Installation & Execution Steps

Works on Windows and macOS with Node.js (v18+ recommended).

```bash
# 1. Install dependencies
npm install

# 2. Start the local development server
npm run dev
```

Open the application in your browser at:

```text
http://localhost:5173
```

(If port 5173 is already in use, Vite prints the actual available port in the terminal.)

### Production Build

```bash
npm run build
npm run preview
```

## 9. User Guide

- **Students:** Click **Student Mode** from the Home page, choose a large module card, tap **Read Aloud** / **Hear** for optional voice help, use **Hint** anytime, and visit **My Progress** to see stars and achievement badges.
- **Teachers:** Click **Teacher Mode** to switch between demonstration learners (Aarav, Maya, Rohan), add or edit local display-name profiles, assign modules or Daily Life Skills lessons, lock difficulty overrides, export CSV reports, print reports, or safely reset progress.
- **Accessibility:** Click **Accessibility** in the top bar anytime to adjust font size, high-contrast theme, reduced motion, simplified interface, sound toggle, and speech rate.

## 10. Testing Instructions

Run automated unit tests covering scoring, quiz choice generation, adaptive difficulty rules, sequence validation, profile validation, CSV escaping, and `localStorage` corruption recovery:

```bash
npm test
```

## 11. Known Limitations

- **Teacher Mode is a local demonstration interface**, not a secure authentication system. Do not store sensitive student or medical information.
- Voice availability and pronunciation quality depend on the browser and operating system's installed SpeechSynthesis voices. When unavailable, BrightBridge displays a clear text-only fallback banner.
- Progress is stored per browser/device via `localStorage` and does not sync across separate devices automatically.
- Accessibility features follow WCAG 2.2 AA principles where applicable, but formal WCAG compliance requires an independent human accessibility audit including assistive technology testing.
- BrightBridge is an educational practice tool and does not diagnose learners or make clinical/therapeutic claims.

## 12. Future Enhancements

- Optional Service Worker (PWA) for installable offline desktop/tablet use.
- Multi-language packs (e.g., Hindi, Spanish, Tamil) with matching voice selection.
- Custom picture upload (stored locally) so teachers can personalize Daily Life Skills cards with familiar classroom photos.
- Printable flashcard sheets generated from any module.
