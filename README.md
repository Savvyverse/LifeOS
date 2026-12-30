# LifeOS — Your life. In context.

> A minimalist, responsive, context-aware planning workspace built with React and Vite. It helps you understand what matters, spot capacity overload, recover when plans break, and stay consistent with streaks, focus tiers, and analytics.

---

## Key Features

### 1. Minimalist Interface & Light / Dark Themes
- Clean, collapsible dashboard modules so data stays hidden until you expand it.
- Built-in **Light** and **Dark** theme toggle (persisted in `localStorage`).
- **Real-time greeting banner** (`Good morning / afternoon / evening / night`) and a **live corner clock** with current date and time.
- **Multi-language support (i18n)** accessible from the top navigation bar.
- Optional **Web Audio API** sound effects (toggleable) and confetti feedback on milestones.

### 2. Cinematic Hero & Interactive Core
- Headline: **“Your life. In context.”**
- Interactive orbital visualization with animated nodes, smooth scroll-synced navigation, and direct entry into the dashboard.

### 3. Consequence-Aware Planner
- Highlights **Why this matters now** for your highest-priority commitments.
- Displays **deadline proximity**, **priority score (0–100)**, **dependency chain**, **time required**, and **projected consequence of delay**.
- Expandable weighting formula separating deterministic constraints from contextual reasoning.

### 4. Reality Check Engine
- Compares **available focus time**, **planned workload**, and **remaining buffer / overload** in real time.
- Interactive focus window controls (`+15m / -15m`) that dynamically update overload warnings.

### 5. Full-Page Adaptive Recovery Engine
- Opens in a dedicated full-page view (`Back to Dashboard` top bar).
- Diagnoses overloaded schedules and proposes concrete adjustments (`KEEP`, `−30 MIN`, `MOVED`).
- **Explicit approval required:** no schedule changes are applied until you click **Approve Recovery Plan**.

### 6. Schedule & Commitments Manager
- Interactive timeline and active commitments list with `All`, `Active`, `Missed`, `Done`, and `Critical` filters.
- Check/uncheck tasks, adjust block durations inline (`+15m / -15m`), and add or delete commitments.

### 7. Missed Task Insights
- Automatically detects when an incomplete task's scheduled window has passed today (plus a manual **Missed? / Active** toggle).
- Displays a dedicated insight card explaining:
  - **Why it matters for you** (reason, projected consequence, and deadline)
  - **Effort to complete** (core duration + catch-up buffer, effort level: `Light` / `Moderate` / `Heavy`, and suggested sprint breakdown)
- Quick **Recover in plan** and **Dismiss** actions directly on each missed task.

### 8. Focus Tier & Achievement Badges
- Progressive focus tiers based on total focus time and best streak: **Starter**, **Bronze**, **Silver**, **Gold**, **Platinum**, and **Diamond**.
- Custom metallic SVG **Tier Emblems** with hover zoom and tier-colored glow effects, displayed in both the **Profile** showcase and the **top navigation pill**.
- **6 unlockable achievement badges** tracking consistency, deep focus, plan realism, streaks, and social circle.

### 9. Full-Page Profile & Monthly Analytics
- Accessible from the **Profile** menu item or the navbar tier pill.
- Includes **Today vs Yesterday** comparison bars, **Monthly Focus Trend** SVG chart, **Monthly Activity Heatmap**, and the **Focus Badges & Tiers** card.

### 10. Contacts & Friends
- Streamlined into two sections:
  - **Friend List** — Leaderboard comparing you and accepted friends by **Streak**, **Tasks**, **Focus**, or **Realism**, with each person's Focus Tier badge.
  - **Suggestions** — One-click **Add** / **Accept** or dismiss actions for suggested friends and incoming requests.

### 11. Syllabus Planner (PDF Export)
- Turn syllabus topics into structured study blocks and export your syllabus plan as a downloadable **PDF** (powered by `jspdf`).

### 12. Local Accounts, Streaks & Auto-Save
- Sign up and log in locally to keep separate workspaces saved automatically in `localStorage` (with client-side salted password hashing).
- Daily check-ins and streaks increment when you add/complete tasks or habits.

---

## Tech Stack

- **Framework:** React 18 + Vite 6
- **Animation:** Framer Motion
- **Icons:** Lucide React
- **PDF Export:** jsPDF
- **Celebrations:** canvas-confetti
- **Audio:** Web Audio API (real-time synthesized UI sounds, zero external audio files)

---

## Running Locally

### Prerequisites
- Node.js 18+

```bash
# 1. Navigate to the frontend directory
cd lifeos-frontend

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open `http://localhost:5173` in your browser.

### Other Scripts
```bash
npm run build    # Build production bundle into dist/
npm run preview  # Preview the production build locally
```

---

## Deploying on Vercel

This project includes [vercel.json](vercel.json) (configured with SPA rewrites) and [.gitignore](.gitignore). No environment variables or API keys are required.

1. Push `lifeos-frontend` to a GitHub repository.
2. Open [vercel.com/new](https://vercel.com/new) and import the repository.
3. Verify the settings:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `./` (or `lifeos-frontend` if pushing the parent folder)
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Environment Variables:** None
4. Click **Deploy**.

Or deploy directly via CLI:
```bash
cd lifeos-frontend
npx vercel
```

---

## Important Note

This is a **frontend prototype** with browser-local persistence (`localStorage`). Planning explanations, recovery proposals, and friend suggestions use deterministic/sample client-side logic rather than a connected backend database or live LLM API.
