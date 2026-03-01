import { useState, useEffect } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────
const MOCK_HISTORY = [
  { week: "S-4", sleep: 7.5, workload: 4, mood: 7, stress: 3, note: "" },
  { week: "S-3", sleep: 7.0, workload: 5, mood: 6, stress: 4, note: "" },
  { week: "S-2", sleep: 6.2, workload: 7, mood: 5, stress: 6, note: "Examens partiels + rendu projet" },
  { week: "S-1", sleep: 5.5, workload: 8, mood: 4, stress: 7, note: "Deadline mémoire + soutenance blanche" },
];

const SUGGESTIONS = {
  low: [
    "Continue comme ça — tu gères bien l'équilibre 💚",
    "Profite du weekend pour recharger sans culpabilité",
    "Ta régularité dans le sommeil est un atout réel — ne la sacrifie pas",
  ],
  medium: [
    "Bloque une heure sans écran ce soir — pas une négociation",
    "Parle à quelqu'un de ta charge de travail, même 5 minutes",
    "Essaie la technique Pomodoro : 25 min focus, 5 min pause, répète",
    "Une promenade de 15 min peut reset ta concentration mieux que du café",
  ],
  high: [
    "Prends rendez-vous avec ton responsable pédagogique cette semaine",
    "Réévalue tes priorités — tout n'est pas urgent, vraiment",
    "Permets-toi une vraie pause. Pas changer d'écran. Une vraie.",
    "Contacte discrètement un mentor ou un ami de confiance",
    "Dors. Les décisions se prennent mieux quand on est reposé.",
  ],
};

const RISK_CONFIG = {
  low:    { label: "Stable",    color: "#4ade80", bg: "rgba(74,222,128,0.08)",   emoji: "🟢", desc: "Ton équilibre est bon. Continue à surveiller." },
  medium: { label: "Attention", color: "#fbbf24", bg: "rgba(251,191,36,0.08)",   emoji: "🟡", desc: "Des signaux de fatigue apparaissent. Agis tôt." },
  high:   { label: "Alerte",   color: "#f87171", bg: "rgba(248,113,113,0.08)",   emoji: "🔴", desc: "Risque de burnout détecté. Ne reste pas seul·e avec ça." },
};

const PHASES_EMOJIS = ["😴", "😐", "😟", "😰", "💀"];

// ─── Utils ────────────────────────────────────────────────────────────────────
function getRisk({ sleep, workload, mood, stress }) {
  const drift = (-sleep / 10 + workload / 10 - mood / 10 + stress / 10) * 2.5;
  if (drift < 1.2) return "low";
  if (drift < 2.2) return "medium";
  return "high";
}

function computeDriftScore({ sleep, workload, mood, stress }) {
  return Math.min(100, Math.round((-sleep / 10 + workload / 10 - mood / 10 + stress / 10) * 25 + 20));
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function Slider({ value, onChange, min, max, step = 0.5, color, label, leftLabel, rightLabel, icon }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div style={{ marginBottom: 22 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 7, alignItems: "center" }}>
        <span style={{ fontSize: 13, color: "#94a3b8" }}>{icon} {label}</span>
        <span style={{ fontSize: 20, fontWeight: 700, color, fontFamily: "'DM Mono', monospace" }}>{value}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        style={{ width: "100%", appearance: "none", height: 4, borderRadius: 2, outline: "none", cursor: "pointer",
          background: `linear-gradient(to right, ${color} 0%, ${color} ${pct}%, #1e293b ${pct}%, #1e293b 100%)` }} />
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
        <span style={{ fontSize: 10, color: "#334155" }}>{leftLabel}</span>
        <span style={{ fontSize: 10, color: "#334155" }}>{rightLabel}</span>
      </div>
    </div>
  );
}

function MiniBar({ value, max, color }) {
  return (
    <div style={{ height: 3, background: "#1e293b", borderRadius: 2, overflow: "hidden", marginTop: 4 }}>
      <div style={{ width: `${(value / max) * 100}%`, height: "100%", background: color, borderRadius: 2, transition: "width 0.5s ease" }} />
    </div>
  );
}

function Card({ children, style = {}, borderColor }) {
  return (
    <div style={{ background: "rgba(15,23,42,0.8)", border: `1px solid ${borderColor || "#1e293b"}`, borderRadius: 16, backdropFilter: "blur(12px)", ...style }}>
      {children}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function BurnoutRadar() {
  const [view, setView] = useState("today");
  const [today, setToday] = useState({ sleep: 6.5, workload: 5, mood: 6, stress: 4 });
  const [todayNote, setTodayNote] = useState("");
  const [history, setHistory] = useState(MOCK_HISTORY);
  const [saved, setSaved] = useState(false);
  const [alertSent, setAlertSent] = useState(false);
  const [mentorEmail, setMentorEmail] = useState("");
  const [showMentorModal, setShowMentorModal] = useState(false);
  const [journalEntries, setJournalEntries] = useState([
    { date: "2026-02-20", text: "Grosse semaine. Le projet de groupe est en retard et je commence à mal dormir.", mood: 4 },
    { date: "2026-02-14", text: "Semaine correcte. J'ai réussi à faire une vraie pause ce weekend.", mood: 7 },
  ]);
  const [newJournalEntry, setNewJournalEntry] = useState("");

  const riskLevel = getRisk(today);
  const risk = RISK_CONFIG[riskLevel];
  const driftScore = computeDriftScore(today);
  const allHistory = [...history, { week: "Auj.", ...today, note: todayNote }];

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
      * { box-sizing: border-box; margin: 0; padding: 0; }
      input[type=range] { -webkit-appearance: none; appearance: none; }
      input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 18px; height: 18px; border-radius: 50%; background: white; box-shadow: 0 2px 8px rgba(0,0,0,0.4); cursor: pointer; }
      ::-webkit-scrollbar { width: 3px; } ::-webkit-scrollbar-thumb { background: #334155; border-radius: 2px; }
      .btn { border: none; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.2s; }
      .btn:hover { filter: brightness(1.1); } .btn:active { transform: scale(0.97); }
      .nav-btn { background: none; border: none; cursor: pointer; font-family: 'DM Sans', sans-serif; padding: 8px 16px; border-radius: 8px; transition: all 0.2s; }
      @keyframes fadeUp { from { opacity:0; transform: translateY(10px); } to { opacity:1; transform: translateY(0); } }
      .fade-up { animation: fadeUp 0.35s ease forwards; }
      @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
      input, textarea { font-family: 'DM Sans', sans-serif; outline: none; }
      textarea { resize: vertical; }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const handleSave = () => {
    setHistory(prev => [...prev.slice(-3), { week: "S-1", ...today, note: todayNote }]);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleAddJournal = () => {
    if (!newJournalEntry.trim()) return;
    setJournalEntries(prev => [{
      date: new Date().toISOString().split("T")[0],
      text: newJournalEntry,
      mood: today.mood,
    }, ...prev]);
    setNewJournalEntry("");
  };

  const handleExport = () => {
    const report = [
      "# burnout.radar — Rapport Hebdomadaire",
      `Date: ${new Date().toLocaleDateString("fr-FR")}`,
      `Statut: ${risk.label} (${driftScore}/100)`,
      "",
      "## Métriques du jour",
      `- Sommeil: ${today.sleep}h`,
      `- Charge de travail: ${today.workload}/10`,
      `- Humeur: ${today.mood}/10`,
      `- Stress: ${today.stress}/10`,
      "",
      "## Historique 5 semaines",
      ...allHistory.map(h => `- ${h.week}: sommeil ${h.sleep}h | humeur ${h.mood} | stress ${h.stress}`),
      "",
      "## Journal",
      ...journalEntries.map(j => `[${j.date}] ${j.text}`),
    ].join("\n");
    const blob = new Blob([report], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "burnout-radar-report.txt"; a.click();
  };

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", background: "#020617", minHeight: "100vh", color: "#e2e8f0", position: "relative", overflow: "hidden" }}>

      {/* Aurora background */}
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }}>
        <div style={{ position: "absolute", top: "-20%", left: "-10%", width: "60%", height: "60%", background: "radial-gradient(ellipse, rgba(139,92,246,0.12) 0%, transparent 70%)", borderRadius: "50%" }} />
        <div style={{ position: "absolute", bottom: "-10%", right: "-10%", width: "50%", height: "50%", background: "radial-gradient(ellipse, rgba(56,189,248,0.08) 0%, transparent 70%)", borderRadius: "50%" }} />
        <div style={{ position: "absolute", top: "40%", right: "20%", width: "30%", height: "30%", background: "radial-gradient(ellipse, rgba(248,113,113,0.06) 0%, transparent 70%)", borderRadius: "50%" }} />
      </div>

      {/* Header */}
      <header style={{ position: "relative", zIndex: 10, padding: "0 24px", borderBottom: "1px solid #0f172a" }}>
        <div style={{ maxWidth: 960, margin: "0 auto", height: 58, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <span style={{ fontSize: 18, fontWeight: 700, background: "linear-gradient(135deg, #a78bfa, #60a5fa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>burnout</span>
            <span style={{ fontSize: 18, fontWeight: 300, color: "#334155" }}>.radar</span>
            <span style={{ marginLeft: 10, fontSize: 11, color: "#334155", fontFamily: "'DM Mono', monospace" }}>v1.0 • student edition</span>
          </div>
          <nav style={{ display: "flex", gap: 2 }}>
            {[["today","Aujourd'hui"],["trends","Tendances"],["journal","Journal"],["insights","Conseils"]].map(([v, label]) => (
              <button key={v} className="nav-btn" onClick={() => setView(v)}
                style={{ color: view === v ? "#a78bfa" : "#475569", background: view === v ? "rgba(167,139,250,0.1)" : "transparent", fontSize: 13, fontWeight: view === v ? 600 : 400 }}>
                {label}
              </button>
            ))}
          </nav>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: risk.color, boxShadow: `0 0 8px ${risk.color}`, animation: riskLevel === "high" ? "pulse 1.2s infinite" : "none" }} />
            <span style={{ fontSize: 13, color: risk.color, fontWeight: 600 }}>{risk.label}</span>
            <button className="btn" onClick={handleExport} style={{ marginLeft: 8, padding: "5px 12px", background: "rgba(100,116,139,0.1)", border: "1px solid #1e293b", borderRadius: 6, color: "#64748b", fontSize: 12 }}>
              ↓ Export
            </button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 960, margin: "0 auto", padding: "28px 24px", position: "relative", zIndex: 10 }}>

        {/* ── TODAY ── */}
        {view === "today" && (
          <div className="fade-up">
            {/* Risk banner */}
            <Card style={{ padding: "18px 24px", marginBottom: 24 }} borderColor={risk.color + "44"}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                <div style={{ width: 46, height: 46, borderRadius: 12, background: risk.color + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
                  {risk.emoji}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 700, color: risk.color, fontSize: 15, marginBottom: 2 }}>Niveau de risque : {risk.label}</p>
                  <p style={{ fontSize: 13, color: "#64748b" }}>{risk.desc}</p>
                </div>
                <div style={{ textAlign: "center", minWidth: 80 }}>
                  <div style={{ fontSize: 36, fontWeight: 700, color: risk.color, fontFamily: "'DM Mono', monospace", lineHeight: 1 }}>{driftScore}</div>
                  <div style={{ fontSize: 10, color: "#475569", marginTop: 2 }}>DRIFT SCORE /100</div>
                </div>
                {riskLevel === "high" && (
                  <button className="btn" onClick={() => setShowMentorModal(true)}
                    style={{ padding: "8px 16px", background: "rgba(248,113,113,0.12)", border: "1px solid rgba(248,113,113,0.3)", borderRadius: 10, color: "#f87171", fontSize: 13, fontWeight: 600 }}>
                    🔔 Alerter un mentor
                  </button>
                )}
              </div>
            </Card>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              {/* Sliders */}
              <Card style={{ padding: 28 }}>
                <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4, color: "#e2e8f0" }}>Comment tu vas aujourd'hui ?</h2>
                <p style={{ fontSize: 12, color: "#475569", marginBottom: 24 }}>Sois honnête — 30 secondes suffisent.</p>
                <Slider label="Sommeil" icon="😴" value={today.sleep} onChange={v => setToday(p=>({...p,sleep:v}))} min={3} max={10} step={0.5} color="#60a5fa" leftLabel="3h" rightLabel="10h+" />
                <Slider label="Charge de travail" icon="📚" value={today.workload} onChange={v => setToday(p=>({...p,workload:v}))} min={1} max={10} step={1} color="#f87171" leftLabel="Légère" rightLabel="Écrasante" />
                <Slider label="Humeur" icon="💭" value={today.mood} onChange={v => setToday(p=>({...p,mood:v}))} min={1} max={10} step={1} color="#4ade80" leftLabel="Au fond" rightLabel="Au top" />
                <Slider label="Stress" icon="⚡" value={today.stress} onChange={v => setToday(p=>({...p,stress:v}))} min={1} max={10} step={1} color="#fbbf24" leftLabel="Zéro" rightLabel="Maximal" />

                <textarea value={todayNote} onChange={e => setTodayNote(e.target.value)} placeholder="Note du jour (optionnel) — une deadline, un exam, quelque chose de difficile..." rows={2}
                  style={{ width: "100%", padding: "10px 12px", background: "#0f172a", border: "1px solid #1e293b", borderRadius: 10, color: "#e2e8f0", fontSize: 13, marginBottom: 14 }} />

                <button className="btn" onClick={handleSave}
                  style={{ width: "100%", padding: 13, background: saved ? "rgba(74,222,128,0.12)" : "linear-gradient(135deg, #7c3aed, #2563eb)", border: saved ? "1px solid rgba(74,222,128,0.3)" : "none", borderRadius: 12, color: saved ? "#4ade80" : "#fff", fontWeight: 700, fontSize: 15 }}>
                  {saved ? "✓ Journée enregistrée" : "Enregistrer ma journée"}
                </button>
              </Card>

              {/* Stats */}
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {[
                  { label: "Sommeil", value: today.sleep, max: 10, unit: "h", color: "#60a5fa", trendVal: today.sleep - history[history.length-1].sleep, goodUp: true },
                  { label: "Charge travail", value: today.workload, max: 10, unit: "/10", color: "#f87171", trendVal: today.workload - history[history.length-1].workload, goodUp: false },
                  { label: "Humeur", value: today.mood, max: 10, unit: "/10", color: "#4ade80", trendVal: today.mood - history[history.length-1].mood, goodUp: true },
                  { label: "Stress", value: today.stress, max: 10, unit: "/10", color: "#fbbf24", trendVal: today.stress - history[history.length-1].stress, goodUp: false },
                ].map(m => {
                  const isGood = m.goodUp ? m.trendVal >= 0 : m.trendVal <= 0;
                  return (
                    <Card key={m.label} style={{ padding: "14px 18px", display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
                          <span style={{ fontSize: 13, color: "#475569" }}>{m.label}</span>
                          <div style={{ display: "flex", alignItems: "baseline", gap: 3 }}>
                            <span style={{ fontSize: 20, fontWeight: 700, color: m.color, fontFamily: "'DM Mono', monospace" }}>{m.value}</span>
                            <span style={{ fontSize: 11, color: "#334155" }}>{m.unit}</span>
                          </div>
                        </div>
                        <MiniBar value={m.value} max={m.max} color={m.color} />
                      </div>
                      <div style={{ fontSize: 12, color: isGood ? "#4ade80" : "#f87171", fontWeight: 700, minWidth: 42, textAlign: "right" }}>
                        {m.trendVal > 0 ? "↑" : m.trendVal < 0 ? "↓" : "→"} {Math.abs(m.trendVal).toFixed(1)}
                      </div>
                    </Card>
                  );
                })}

                {/* Burnout emoji scale */}
                <Card style={{ padding: "16px 18px" }}>
                  <p style={{ fontSize: 11, color: "#475569", marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>Échelle de dérive</p>
                  <div style={{ display: "flex", gap: 6, alignItems: "flex-end" }}>
                    {PHASES_EMOJIS.map((e, i) => (
                      <div key={i} style={{ flex: 1, textAlign: "center" }}>
                        <div style={{ fontSize: driftScore >= i * 20 ? 22 : 16, opacity: driftScore >= i * 20 ? 1 : 0.25, transition: "all 0.4s" }}>{e}</div>
                        <div style={{ height: 3, background: driftScore >= i * 20 ? risk.color : "#1e293b", borderRadius: 2, marginTop: 6 }} />
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* ── TRENDS ── */}
        {view === "trends" && (
          <div className="fade-up">
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>5 semaines de données</h2>
            <p style={{ fontSize: 14, color: "#475569", marginBottom: 28 }}>La dérive est invisible jour par jour. Elle ne l'est plus sur 5 semaines.</p>

            {[
              { key: "sleep", label: "Sommeil (heures)", color: "#60a5fa", max: 10, goodUp: true },
              { key: "mood",  label: "Humeur (/10)",     color: "#4ade80", max: 10, goodUp: true },
              { key: "workload", label: "Charge (/10)",  color: "#f87171", max: 10, goodUp: false },
              { key: "stress",   label: "Stress (/10)",  color: "#fbbf24", max: 10, goodUp: false },
            ].map(metric => {
              const vals = allHistory.map(d => d[metric.key]);
              const drifting = metric.goodUp ? vals[vals.length-1] < vals[0] - 1 : vals[vals.length-1] > vals[0] + 1;
              return (
                <Card key={metric.key} style={{ padding: 24, marginBottom: 16 }} borderColor={drifting ? "#f8717133" : "#1e293b"}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontWeight: 600, color: "#e2e8f0", fontSize: 15 }}>{metric.label}</span>
                      {drifting && <span style={{ fontSize: 11, color: "#f87171", background: "rgba(248,113,113,0.12)", padding: "2px 8px", borderRadius: 4, fontWeight: 600 }}>⚠ Dérive</span>}
                    </div>
                    <span style={{ fontSize: 12, color: metric.color, fontFamily: "'DM Mono', monospace", fontWeight: 600 }}>
                      {vals[0]} → {vals[vals.length-1]}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 80 }}>
                    {allHistory.map((d, i) => {
                      const pct = (d[metric.key] / metric.max) * 100;
                      const isToday = i === allHistory.length - 1;
                      return (
                        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
                          <span style={{ fontSize: 10, color: metric.color, fontFamily: "'DM Mono', monospace" }}>{d[metric.key]}</span>
                          <div title={d.note || ""} style={{ width: "100%", height: `${Math.max(pct, 6)}%`, background: isToday ? metric.color : metric.color + "55", borderRadius: "3px 3px 0 0", border: isToday ? `1px solid ${metric.color}` : "none", cursor: d.note ? "help" : "default" }} />
                          <span style={{ fontSize: 10, color: "#334155" }}>{d.week}</span>
                        </div>
                      );
                    })}
                  </div>
                  {allHistory.some(d => d.note) && (
                    <p style={{ fontSize: 11, color: "#334155", marginTop: 8 }}>💬 Survole les barres pour voir les notes</p>
                  )}
                </Card>
              );
            })}
          </div>
        )}

        {/* ── JOURNAL ── */}
        {view === "journal" && (
          <div className="fade-up">
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Journal de bord</h2>
            <p style={{ fontSize: 14, color: "#475569", marginBottom: 24 }}>Mettre des mots dessus, ça aide. Même trois phrases.</p>

            <Card style={{ padding: 22, marginBottom: 20 }}>
              <p style={{ fontSize: 12, color: "#475569", marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>Nouvelle entrée — aujourd'hui · humeur {today.mood}/10</p>
              <textarea value={newJournalEntry} onChange={e => setNewJournalEntry(e.target.value)}
                placeholder="Qu'est-ce qui pèse le plus en ce moment ? Qu'est-ce qui s'est passé cette semaine ?"
                rows={4} style={{ width: "100%", padding: "12px 14px", background: "#0f172a", border: "1px solid #1e293b", borderRadius: 10, color: "#e2e8f0", fontSize: 14 }} />
              <button className="btn" onClick={handleAddJournal}
                style={{ marginTop: 12, padding: "10px 20px", background: "rgba(167,139,250,0.15)", border: "1px solid rgba(167,139,250,0.3)", borderRadius: 10, color: "#a78bfa", fontWeight: 700, fontSize: 14 }}>
                Ajouter au journal →
              </button>
            </Card>

            {journalEntries.map((entry, i) => (
              <Card key={i} style={{ padding: 20, marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <span style={{ fontSize: 12, color: "#475569", fontFamily: "'DM Mono', monospace" }}>{entry.date}</span>
                  <span style={{ fontSize: 13, color: "#4ade80" }}>humeur {entry.mood}/10</span>
                </div>
                <p style={{ fontSize: 15, color: "#cbd5e1", lineHeight: 1.7 }}>{entry.text}</p>
              </Card>
            ))}
          </div>
        )}

        {/* ── INSIGHTS ── */}
        {view === "insights" && (
          <div className="fade-up">
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Conseils personnalisés</h2>
            <p style={{ fontSize: 14, color: "#475569", marginBottom: 24 }}>Basés sur tes patterns, pas sur des généralisations.</p>

            <Card style={{ padding: 22, marginBottom: 20 }} borderColor={risk.color + "44"}>
              <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                <span style={{ fontSize: 32 }}>{riskLevel === "low" ? "🧘" : riskLevel === "medium" ? "⚡" : "🆘"}</span>
                <div>
                  <p style={{ fontWeight: 700, fontSize: 15, color: risk.color, marginBottom: 6 }}>
                    {riskLevel === "low" ? "Tu gères bien — continue" : riskLevel === "medium" ? "Des signaux à ne pas ignorer" : "C'est le moment d'agir"}
                  </p>
                  <p style={{ fontSize: 14, color: "#475569", lineHeight: 1.6 }}>
                    {riskLevel === "low" ? "Ton score de dérive est faible. La prévention, c'est aussi ça." : riskLevel === "medium" ? "La dérive est visible sur 3 semaines. Ces choses s'aggravent si on ne les adresse pas tôt." : "Accumulation de fatigue sur plusieurs semaines. Ce n'est pas une faiblesse — c'est de la biologie."}
                  </p>
                </div>
              </div>
            </Card>

            <div style={{ display: "grid", gap: 12, marginBottom: 24 }}>
              {SUGGESTIONS[riskLevel].map((s, i) => (
                <Card key={i} style={{ padding: "16px 20px", display: "flex", gap: 14, alignItems: "flex-start" }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(167,139,250,0.12)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>
                    {["💤","🗣️","⏱️","🚶","📅","🔄","🌿"][i % 7]}
                  </div>
                  <p style={{ fontSize: 15, color: "#cbd5e1", lineHeight: 1.6 }}>{s}</p>
                </Card>
              ))}
            </div>

            {/* Mentor alert */}
            <Card style={{ padding: 24 }} borderColor="#7c3aed44">
              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <span style={{ fontSize: 24 }}>🔔</span>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: 6, color: "#a78bfa" }}>Alerte discrète à un mentor</h3>
                  <p style={{ fontSize: 14, color: "#475569", marginBottom: 16, lineHeight: 1.6 }}>
                    Parfois on n'a pas les mots. Cette fonctionnalité envoie une notification anonyme à ton mentor — sans avoir besoin d'expliquer.
                  </p>
                  {alertSent ? (
                    <div style={{ padding: "12px 16px", background: "rgba(74,222,128,0.08)", border: "1px solid rgba(74,222,128,0.2)", borderRadius: 10, color: "#4ade80", fontSize: 14, fontWeight: 600 }}>
                      ✓ Alerte envoyée. Tu n'es pas seul·e.
                    </div>
                  ) : (
                    <div style={{ display: "flex", gap: 10 }}>
                      <input value={mentorEmail} onChange={e => setMentorEmail(e.target.value)} placeholder="Email du mentor / responsable"
                        style={{ flex: 1, padding: "10px 14px", background: "#0f172a", border: "1px solid #1e293b", borderRadius: 10, color: "#e2e8f0", fontSize: 14 }} />
                      <button className="btn" onClick={() => { if (mentorEmail) setAlertSent(true); }}
                        style={{ padding: "10px 20px", background: "rgba(167,139,250,0.15)", border: "1px solid rgba(167,139,250,0.3)", borderRadius: 10, color: "#a78bfa", fontWeight: 700, fontSize: 14 }}>
                        Envoyer
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            <p style={{ fontSize: 12, color: "#1e293b", marginTop: 24, textAlign: "center", lineHeight: 1.7 }}>
              burnout.radar n'est pas un outil médical. Si tu traverses une crise,<br />
              parle à un professionnel ou appelle le <strong style={{ color: "#334155" }}>3114</strong> (numéro national prévention suicide, France).
            </p>
          </div>
        )}
      </main>

      {/* Mentor modal */}
      {showMentorModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, backdropFilter: "blur(8px)" }}
          onClick={e => e.target === e.currentTarget && setShowMentorModal(false)}>
          <Card style={{ maxWidth: 440, width: "100%", padding: 32 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: "#a78bfa" }}>🔔 Alerter discrètement</h3>
            <p style={{ fontSize: 14, color: "#475569", marginBottom: 20, lineHeight: 1.7 }}>
              Ton mentor recevra : <em style={{ color: "#64748b" }}>"Un étudiant de ta liste montre des signes de fatigue importante. Un check-in discret serait apprécié."</em><br />
              Ton nom ne sera pas transmis.
            </p>
            <input value={mentorEmail} onChange={e => setMentorEmail(e.target.value)} placeholder="Email du mentor"
              style={{ width: "100%", padding: "12px 14px", background: "#0f172a", border: "1px solid #1e293b", borderRadius: 10, color: "#e2e8f0", fontSize: 14, marginBottom: 12 }} />
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn" onClick={() => setShowMentorModal(false)}
                style={{ flex: 1, padding: 12, border: "1px solid #1e293b", borderRadius: 10, color: "#475569", fontSize: 14 }}>Annuler</button>
              <button className="btn" onClick={() => { if (mentorEmail) { setAlertSent(true); setShowMentorModal(false); setView("insights"); } }}
                style={{ flex: 2, padding: 12, background: "rgba(167,139,250,0.15)", border: "1px solid rgba(167,139,250,0.3)", borderRadius: 10, color: "#a78bfa", fontWeight: 700, fontSize: 14 }}>
                Envoyer →
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
