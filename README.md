# Jibby Pilates & Yoga

> A minimalist, mobile-first Progressive Web App (PWA) for Pilates & Yoga workout routines with audio timers, visual vector guides, offline-first LocalStorage & Firestore synchronization, and zero-cost Firebase Hosting deployment.

---

## Features

* **Minimalist, Mindful Aesthetic:** Soft neutral hues (`#FAF8F5`), serene typography, glassmorphism cards, and sage green accents designed for a calm practice environment.
* **Progressive Web App (PWA):** Installable on iOS/Android home screens with service worker offline precaching (`vite-plugin-pwa`).
* **Web Audio API Sound Synthesizer:** Pure synthetic audio chimes for 3-second countdown beeps, pose start tones, rest period start, and session completion fanfares with zero external audio file dependencies.
* **Workout Builder (Home View):**
  * Reorder stretches with simple up/down controls.
  * Adjust global exercise duration (15s, 30s, 45s, 60s, 90s) and rest durations (0s–20s).
  * Per-pose custom time duration sliders.
  * Extensible exercise library with search and category filtering.
  * Local routine preset saving (`storage.ts`).
* **Distraction-Free Active Player View:**
  * Fullscreen countdown timer with animated circular SVG progress ring.
  * High-contrast vector illustrations (`/public/poses/*.svg`) and pose descriptions.
  * "Up Next" preview banner for upcoming stretches and rest phases.
  * Playback controls (Play, Pause, Skip, Previous, Exit).
* **Firebase Auth & Local Fallback:** Google Sign-In support (`signInWithPopup`). Automatically operates 100% offline in Local Storage mode when environment variables are omitted.

---

## Core Tech Stack

* **Frontend Framework:** React 18 + TypeScript + Vite 6
* **Styling:** Tailwind CSS 3 + Lucide React Icons
* **PWA Engine:** `vite-plugin-pwa` + Service Worker + Web Manifest
* **State & Audio:** LocalStorage API + Web Audio API Synthesizer
* **Backend & Hosting:** Firebase Auth & Hosting (Spark Plan, $0/month)

---

## Project Structure

```text
james-pilates-app/
├── public/
│   ├── favicon.svg             # Application lotus icon
│   ├── pwa-192x192.png         # PWA home screen icon (192x192)
│   ├── pwa-512x512.png         # PWA home screen icon (512x512)
│   └── poses/                  # Scalable SVG vector stretch illustrations
│       ├── cat-cow.svg
│       ├── childs-pose.svg
│       ├── kneeling-lunge-left.svg
│       ├── kneeling-lunge-right.svg
│       ├── glute-stretch-left.svg
│       ├── glute-stretch-right.svg
│       ├── seated-butterfly.svg
│       ├── downward-dog.svg
│       └── chest-stretch.svg
├── src/
│   ├── components/
│   │   ├── ActiveWorkout.tsx   # Fullscreen timer player view
│   │   ├── AddPoseModal.tsx    # Library selection modal
│   │   ├── Header.tsx          # Navigation header & auth bar
│   │   ├── RoutineLibraryModal.tsx # Preset routine management
│   │   └── WorkoutBuilder.tsx  # Interactive routine editor
│   ├── context/
│   │   └── AuthContext.tsx     # Firebase Google authentication provider
│   ├── data/
│   │   └── stretches.json      # Modular exercise dataset (9 core poses)
│   ├── types/
│   │   └── index.ts            # TypeScript interfaces
│   ├── utils/
│   │   ├── audio.ts            # Web Audio API sound synthesizer
│   │   └── storage.ts          # LocalStorage persistence manager
│   ├── App.tsx
│   ├── firebase.ts             # Firebase Auth & Firestore init
│   ├── index.css               # Tailwind directives & design tokens
│   └── main.tsx
├── .firebaserc                 # Firebase CLI target project ID
├── DEPLOYMENT.md               # Detailed hosting & domain instructions
├── firebase.json               # Firebase Hosting configuration
├── package.json
├── tailwind.config.js
└── vite.config.ts
```

---

## Getting Started (Local Development)

### 1. Prerequisites
- Node.js (v18 or v20+)
- npm (v9+)

### 2. Installation
Clone the repository and install dependencies:
```bash
git clone https://github.com/your-username/james-pilates-app.git
cd james-pilates-app
npm install
```

### 3. Environment Setup (Optional)
If you wish to enable Google Sign-In, create a `.env.local` file in the root directory:
```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=james-pilates-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=james-pilates-app
VITE_FIREBASE_STORAGE_BUCKET=james-pilates-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```
*(Note: If environment variables are omitted, the app automatically runs in Local Storage mode offline).*

### 4. Run Development Server
Start the local Vite development server:
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:5173`.

---

## Building & Production Preview

### 1. Type Check & Build
Compile TypeScript and bundle assets with Vite:
```bash
npm run build
```
This generates the optimized production bundle in `dist/` along with PWA service worker files (`sw.js`).

### 2. Preview Production Build Locally
Serve the static production bundle locally to test PWA caching and timers:
```bash
npm run preview
```
Open `http://localhost:4173`.

---

## Deploying to Production (Firebase Hosting)

### Quick One-Command Deploy
Run the automated build & deployment script:
```bash
npm run deploy
```

### Manual Deployment Steps
1. **Log in to Firebase CLI:**
   ```bash
   npx firebase login
   ```
2. **Build the production bundle:**
   ```bash
   npm run build
   ```
3. **Deploy to Firebase Hosting:**
   ```bash
   npx firebase deploy --project james-pilates-app
   ```

Your app will instantly be live at:
- `https://james-pilates-app.web.app`
- `https://james-pilates-app.firebaseapp.com`

---

## Custom Domain Setup (`pilates.jibbyjames.com`)

1. **Firebase Console Configuration:**
   - Go to [Firebase Console](https://console.firebase.google.com/) > Project `james-pilates-app` > **Hosting**.
   - Click **Add Custom Domain** and enter `pilates.jibbyjames.com`.
2. **Cloudflare DNS Configuration:**
   - Add the `A` records provided by Firebase to Cloudflare DNS for `pilates.jibbyjames.com`.
   - Set Proxy Status to **DNS Only** (Grey Cloud) during SSL certificate issuance.
3. For step-by-step DNS details, consult [DEPLOYMENT.md](file:///c:/Users/James/Documents/Dev/james-pilates-app/DEPLOYMENT.md).

---

## Adding New Poses to the Library

To add a new pose to the application:
1. Drop your vector SVG or image file into `/public/poses/your-pose-name.svg`.
2. Append a new pose object to `src/data/stretches.json`:
```json
{
  "id": "your-pose-name",
  "name": "Your Custom Pose Name",
  "category": "Target Muscle Area",
  "description": "Clear step-by-step description of the stretch.",
  "defaultDuration": 45,
  "imagePath": "/poses/your-pose-name.svg"
}
```
3. Save the file! The new pose will automatically populate in the "Add Stretch" library modal.

---

## License

MIT License. Designed with care for mindful wellness.
