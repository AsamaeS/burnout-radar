# 📡 burnout.radar

> Early burnout detection for students — before it hits.

**burnout.radar** is a lightweight, non-medical web app that helps students detect burnout *early*, by tracking four daily signals and surfacing drift patterns over 5 weeks.

Not "are you stressed today?" — but "are you sleeping 30 minutes less every week for a month?"

---

## 🎯 The Problem

There are two kinds of student burnout.

The **visible kind** is dramatic — a breakdown, a missed deadline, something forces a stop. Everyone sees it.

The **invisible kind** is slow. Sleep drops from 7h to 6.5h to 6h. Workload goes from heavy to quietly unbearable. You answer "fine" to every check-in. And then one day you realize you've been running on empty for two months — and the semester is almost over.

**burnout.radar targets the second kind.** By the time the first is visible, it's too late for early intervention.

---

## ✨ Features

| Feature | Description |
|---|---|
| **Daily Check-In** | 4 sliders (sleep, workload, mood, stress) — 30 seconds |
| **Drift Score** | Composite score computed from your personal baseline, not a generic average |
| **5-Week Trends** | Visual bar charts per metric with automatic drift detection |
| **Journal** | Private daily notes linked to your mood score |
| **Personalized Insights** | Suggestions based on your current risk level (Stable / Attention / Alert) |
| **Mentor Alert** | Discreet anonymous notification to a mentor or advisor — no words needed |
| **Export Report** | Download a weekly `.txt` summary of your patterns |

---

## 🖥️ Demo

Live: [your-demo-link]

| Today View | Trends | Insights |
|---|---|---|
| ![today](./screenshots/today.png) | ![trends](./screenshots/trends.png) | ![insights](./screenshots/insights.png) |

---

## 🚀 Getting Started

```bash
# Clone the repo
git clone https://github.com/your-username/burnout-radar.git
cd burnout-radar

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

Then open `http://localhost:5173`

---

## 🧮 The Algorithm

The drift score is transparent by design:

```
drift = (−sleep_normalized + workload_normalized − mood_normalized + stress_normalized) × 25
```

Each signal is compared to your personal 4-week baseline, not a population average. Explainability matters — students should understand *why* they're seeing a warning.

**Risk thresholds:**
- `0–35` → Stable 🟢
- `35–55` → Attention 🟡  
- `55+` → Alert 🔴

---

## 🛠️ Tech Stack

- **React 18** — component model fits reactive sliders perfectly
- **Vite** — fast dev & build
- **Pure CSS-in-JS** — zero UI library dependency, full aesthetic control
- **DM Sans + DM Mono** — warm, readable, non-clinical typography
- **In-memory state** — demo mode; Supabase-ready for real deployment

---

## 🗺️ Roadmap

- [ ] Supabase backend — encrypted per-user persistence
- [ ] Weekly email digest with trend summary
- [ ] Pattern fingerprinting (recurring stress peaks detection)
- [ ] Cohort anonymized heatmap for advisors
- [ ] Academic calendar integration (pre-load exam dates)
- [ ] Mobile PWA

---

## ⚠️ Disclaimer

burnout.radar is **not a medical tool**. It does not diagnose or treat any condition. If you or someone you know is in crisis:

- 🇫🇷 France: **3114** (Numéro National Prévention Suicide)
- 🌍 International: [findahelpline.com](https://findahelpline.com)

---

## 📄 License

MIT — use freely, build on it, help someone.

---

*Built for the [DEV Weekend Challenge](https://dev.to/devteam/weekend-challenge) — "Build for Your Community"*
