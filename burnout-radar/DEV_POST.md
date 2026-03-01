---
title: "burnout.radar — I Built an Early Warning System Because No One Talks About the Slow Kind"
published: true
tags: devchallenge, weekendchallenge, react, mentalhealth
---

Last semester, a friend of mine failed two exams.

Not because she didn't study. Not because she didn't care. She studied more than anyone I know. But sometime in November, something quietly broke — and neither she nor anyone around her saw it coming. By the time it was visible, she'd already lost the semester.

She wasn't burned out in the dramatic way. She was burned out in the slow, invisible way. The kind where you tell everyone you're fine because you genuinely don't realize you're not.

I built **burnout.radar** because I don't want that to keep happening to people I know.

---

## What I Built

**burnout.radar** is a lightweight, non-medical web app that helps students detect burnout *before it hits* — by tracking four daily signals and surfacing drift patterns over 5 weeks.

> **Live demo**: [your-link-here]
> **GitHub**: [github.com/your-username/burnout-radar](https://github.com/your-username/burnout-radar)

---

## The Community

Students. Specifically the ones who don't see it coming.

There are two kinds of burnout. The **visible kind** is dramatic — a breakdown, a missed deadline, something forces a stop. The **slow kind** is invisible. Sleep drops from 7h to 6.5h to 6h. Workload goes from manageable to quietly unbearable. You answer "fine" every time someone asks. And then one day you realize you've been empty for two months — and the semester is over.

The students who need this most are the ones who will tell you they're fine.

---

## What It Does

### 📊 Daily Check-In (4 sliders, 30 seconds)
Log four signals daily: **sleep**, **perceived workload**, **mood**, and **stress**. The app computes a live **drift score** — compared to your personal baseline, not a generic average.

### 📉 5-Week Trend Detection
The core insight: **a single bad day is noise; three weeks of gradual decline is a signal.** The trends view visualizes each metric over 5 weeks and automatically flags when a signal has drifted more than 1 point in the wrong direction.

### 📓 Private Journal
Add daily notes linked to your mood. Sometimes putting words to it is the first step.

### 💡 Personalized Insights
Based on your current risk level (Stable 🟢 / Attention 🟡 / Alert 🔴), the app surfaces concrete, non-generic suggestions. Not "practice mindfulness." More like: *"Block one hour without screens tonight — not a negotiation."*

### 🔔 Discreet Mentor Alert
If your drift score enters the alert zone, you can trigger an anonymous notification to a mentor — no words needed, no conversation to initiate. Just a quiet signal that someone might need a check-in.

### ↓ Export Report
Download a weekly `.txt` summary of your patterns to share with a counselor or keep for yourself.

---

## Demo

![Today View](./screenshots/today.png)
*Daily check-in with live drift score and risk banner*

![Trends View](./screenshots/trends.png)
*5-week drift detection — the slow decline becomes visible*

![Insights View](./screenshots/insights.png)
*Personalized suggestions + discreet mentor alert*

---

## Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | React 18 + Vite | Reactive sliders, fast build |
| Styling | CSS-in-JS | Full control over "safe space" aesthetic |
| State | `useState` | Local for demo; Supabase-ready |
| Fonts | DM Sans + DM Mono | Warm, readable, non-clinical |
| Theme | Dark aurora gradient | Calm, non-alarming, introspective |

---

## The Algorithm (Transparent by Design)

```js
drift = (−sleep_normalized + workload_normalized − mood_normalized + stress_normalized) × 25
```

Compared to your personal 4-week baseline. Explainability matters — students should understand *why* they're seeing a warning.

- `0–35` → Stable 🟢
- `35–55` → Attention 🟡
- `55+` → Alert 🔴

---

## The Design Philosophy

I made this app feel *safe*, not clinical.

The aesthetic is dark with soft aurora gradients — calm, low-stimulation. Risk levels are always shown with context ("Stable — your balance is good") so they inform without triggering anxiety. The mentor alert is indirect by design: students who need help most are often least able to ask for it.

---

## What's Next

- Supabase backend — encrypted per-user persistence
- Weekly email digest with trend summary
- Cohort anonymized heatmap for advisors (which weeks is the whole promo struggling?)
- Academic calendar integration — pre-load exam dates
- Mobile PWA

---

## Reflection

The hardest part wasn't technical. It was figuring out where the line is between helpful and intrusive.

I don't want an app that makes students more anxious about their anxiety. I want one that catches the drift early enough that a single conversation — with a mentor, a friend, or yourself — is enough to course-correct.

My friend from the first paragraph? She's repeating the semester. I can't change that. But I can build something that maybe helps the next person.

---

*Submitted for the DEV Weekend Challenge — "Build for Your Community"*

**GitHub**: [github.com/your-username/burnout-radar](https://github.com/your-username/burnout-radar)

`#react` `#javascript` `#mentalhealth` `#studentwellbeing` `#devchallenge` `#weekendchallenge`

---

> ⚠️ burnout.radar is not a medical tool. If you or someone you know is in crisis, please contact a mental health professional or call your national crisis line.
