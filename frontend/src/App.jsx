import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const LABEL_META = {
  "false":       { color: "#f97316", bg: "#f9731618", bar: "#f97316", icon: "✕" },
  "true":        { color: "#22c55e", bg: "#22c55e18", bar: "#22c55e", icon: "✓" },
};

const LABEL_DISPLAY = {
  "false":       "False",
  "true":        "True",
};

export default function App() {
  const [statement, setStatement] = useState("");
  const [justification, setJustification] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!statement.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statement, justification }),
      });
      if (!res.ok) throw new Error((await res.json()).detail || "Server error");
      setResult(await res.json());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const topMeta = result ? LABEL_META[result.prediction] : null;

  return (
    <div style={styles.root}>
      {/* Grain overlay */}
      <div style={styles.grain} />

      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.badge}>FACT CHECK</div>
          <h1 style={styles.title}>Truth<span style={styles.titleAccent}>Meter</span></h1>
          <p style={styles.subtitle}>Powered by RoBERTa · Trained on LIAR2 · 6-class truthfulness analysis</p>
        </div>
        <div style={styles.ticker}>
          <span style={styles.tickerLabel}>LIVE</span>
          <span style={styles.tickerText}>AI-powered political statement analysis · 6-tier Truth-O-Meter · LIAR2 dataset · PolitiFact scale</span>
        </div>
      </header>

      {/* Main */}
      <main style={styles.main}>
        <div style={styles.card}>
          <div style={styles.cardLabel}>STATEMENT</div>
          <textarea
            style={styles.textarea}
            placeholder="Enter a political statement to fact-check..."
            value={statement}
            onChange={e => setStatement(e.target.value)}
            rows={4}
          />

          <div style={styles.cardLabel}>JUSTIFICATION <span style={styles.optional}>(optional — improves accuracy)</span></div>
          <textarea
            style={{ ...styles.textarea, minHeight: 72 }}
            placeholder="Add supporting context or evidence..."
            value={justification}
            onChange={e => setJustification(e.target.value)}
            rows={3}
          />

          <button
            style={{
              ...styles.button,
              ...(loading ? styles.buttonLoading : {}),
              ...(!statement.trim() ? styles.buttonDisabled : {}),
            }}
            onClick={handleSubmit}
            disabled={loading || !statement.trim()}
          >
            {loading ? (
              <span style={styles.buttonInner}>
                <Spinner /> ANALYSING...
              </span>
            ) : (
              "ANALYSE STATEMENT →"
            )}
          </button>

          {error && <div style={styles.error}>{error}</div>}
        </div>

        {/* Result */}
        {result && (
          <div style={{ ...styles.resultCard, borderColor: topMeta.color }}>
            {/* Verdict banner */}
            <div style={{ ...styles.verdictBanner, background: topMeta.bg, borderBottom: `1px solid ${topMeta.color}40` }}>
              <div style={styles.verdictLeft}>
                <div style={{ ...styles.verdictIcon, color: topMeta.color }}>{topMeta.icon}</div>
                <div>
                  <div style={styles.verdictLabel}>VERDICT</div>
                  <div style={{ ...styles.verdictText, color: topMeta.color }}>
                    {LABEL_DISPLAY[result.prediction].toUpperCase()}
                  </div>
                </div>
              </div>
              <div style={styles.verdictRight}>
                <div style={styles.confidenceLabel}>CONFIDENCE</div>
                <div style={{ ...styles.confidenceValue, color: topMeta.color }}>
                  {(result.confidence * 100).toFixed(1)}%
                </div>
              </div>
            </div>

            {/* Truth-O-Meter */}
            <div style={styles.meterSection}>
              <div style={styles.meterLabel}>TRUTH-O-METER BREAKDOWN</div>
              {result.scores.slice().reverse().map(s => (
                <div key={s.label} style={styles.meterRow}>
                  <div style={{
                    ...styles.meterName,
                    color: s.label === result.prediction
                      ? LABEL_META[s.label].color
                      : "#6b7280",
                    fontWeight: s.label === result.prediction ? 700 : 400,
                  }}>
                    {LABEL_DISPLAY[s.label]}
                  </div>
                  <div style={styles.meterBarWrap}>
                    <div
                      style={{
                        ...styles.meterBar,
                        width: `${(s.score * 100).toFixed(1)}%`,
                        background: s.label === result.prediction
                          ? LABEL_META[s.label].bar
                          : "#374151",
                        boxShadow: s.label === result.prediction
                          ? `0 0 12px ${LABEL_META[s.label].bar}80`
                          : "none",
                      }}
                    />
                  </div>
                  <div style={{
                    ...styles.meterPct,
                    color: s.label === result.prediction ? LABEL_META[s.label].color : "#4b5563",
                  }}>
                    {(s.score * 100).toFixed(1)}%
                  </div>
                </div>
              ))}
            </div>

            {/* Statement echo */}
            <div style={styles.statementEcho}>
              <div style={styles.echoLabel}>STATEMENT ANALYSED</div>
              <div style={styles.echoText}>"{statement}"</div>
            </div>
          </div>
        )}
      </main>

      <footer style={styles.footer}>
        TruthMeter · RoBERTa fine-tuned on LIAR2 · For research purposes only
      </footer>
    </div>
  );
}

function Spinner() {
  return (
    <span style={{
      display: "inline-block",
      width: 14,
      height: 14,
      border: "2px solid #ffffff40",
      borderTop: "2px solid #fff",
      borderRadius: "50%",
      animation: "spin 0.7s linear infinite",
    }} />
  );
}

const styles = {
  root: {
    minHeight: "100vh",
    background: "#090c10",
    color: "#e5e7eb",
    fontFamily: "'IBM Plex Mono', 'Courier New', monospace",
    position: "relative",
    overflowX: "hidden",
  },
  grain: {
    position: "fixed",
    inset: 0,
    backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E\")",
    pointerEvents: "none",
    zIndex: 0,
    opacity: 0.5,
  },
  header: {
    position: "relative",
    zIndex: 1,
    borderBottom: "1px solid #1f2937",
  },
  headerInner: {
    maxWidth: 720,
    margin: "0 auto",
    padding: "48px 24px 32px",
    textAlign: "center",
  },
  badge: {
    display: "inline-block",
    background: "#ef444420",
    color: "#ef4444",
    border: "1px solid #ef444440",
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: "0.2em",
    padding: "4px 12px",
    borderRadius: 2,
    marginBottom: 20,
  },
  title: {
    fontSize: "clamp(36px, 6vw, 64px)",
    fontFamily: "'Playfair Display', Georgia, serif",
    fontWeight: 900,
    margin: "0 0 12px",
    letterSpacing: "-1px",
    color: "#f9fafb",
  },
  titleAccent: {
    color: "#ef4444",
  },
  subtitle: {
    fontSize: 11,
    color: "#6b7280",
    letterSpacing: "0.05em",
    margin: 0,
  },
  ticker: {
    background: "#0f1319",
    borderTop: "1px solid #1f2937",
    padding: "8px 24px",
    display: "flex",
    alignItems: "center",
    gap: 16,
    overflow: "hidden",
  },
  tickerLabel: {
    background: "#ef4444",
    color: "#fff",
    fontSize: 9,
    fontWeight: 800,
    letterSpacing: "0.15em",
    padding: "2px 8px",
    borderRadius: 2,
    flexShrink: 0,
  },
  tickerText: {
    fontSize: 11,
    color: "#374151",
    whiteSpace: "nowrap",
    letterSpacing: "0.05em",
  },
  main: {
    position: "relative",
    zIndex: 1,
    maxWidth: 720,
    margin: "0 auto",
    padding: "40px 24px 80px",
    display: "flex",
    flexDirection: "column",
    gap: 24,
  },
  card: {
    background: "#0f1319",
    border: "1px solid #1f2937",
    borderRadius: 4,
    padding: 28,
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  cardLabel: {
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: "0.18em",
    color: "#6b7280",
  },
  optional: {
    color: "#374151",
    fontWeight: 400,
    letterSpacing: "0.05em",
    textTransform: "none",
  },
  textarea: {
    background: "#090c10",
    border: "1px solid #1f2937",
    borderRadius: 3,
    color: "#e5e7eb",
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: 14,
    lineHeight: 1.6,
    padding: "14px 16px",
    resize: "vertical",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
    transition: "border-color 0.2s",
  },
  button: {
    background: "#ef4444",
    color: "#fff",
    border: "none",
    borderRadius: 3,
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: 13,
    fontWeight: 700,
    letterSpacing: "0.12em",
    padding: "14px 28px",
    cursor: "pointer",
    marginTop: 4,
    transition: "background 0.2s, opacity 0.2s",
  },
  buttonLoading: {
    background: "#7f1d1d",
    cursor: "not-allowed",
  },
  buttonDisabled: {
    opacity: 0.4,
    cursor: "not-allowed",
  },
  buttonInner: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  error: {
    background: "#ef444415",
    border: "1px solid #ef444440",
    color: "#ef4444",
    fontSize: 13,
    padding: "10px 14px",
    borderRadius: 3,
  },
  resultCard: {
    background: "#0f1319",
    border: "1px solid",
    borderRadius: 4,
    overflow: "hidden",
  },
  verdictBanner: {
    padding: "20px 28px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  verdictLeft: {
    display: "flex",
    alignItems: "center",
    gap: 16,
  },
  verdictIcon: {
    fontSize: 32,
    fontWeight: 900,
    lineHeight: 1,
  },
  verdictLabel: {
    fontSize: 9,
    fontWeight: 700,
    letterSpacing: "0.2em",
    color: "#6b7280",
    marginBottom: 4,
  },
  verdictText: {
    fontSize: 28,
    fontFamily: "'Playfair Display', Georgia, serif",
    fontWeight: 900,
    letterSpacing: "0.02em",
  },
  verdictRight: {
    textAlign: "right",
  },
  confidenceLabel: {
    fontSize: 9,
    fontWeight: 700,
    letterSpacing: "0.2em",
    color: "#6b7280",
    marginBottom: 4,
  },
  confidenceValue: {
    fontSize: 36,
    fontWeight: 900,
    fontFamily: "'IBM Plex Mono', monospace",
    lineHeight: 1,
  },
  meterSection: {
    padding: "20px 28px",
    borderTop: "1px solid #1f2937",
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  meterLabel: {
    fontSize: 9,
    fontWeight: 700,
    letterSpacing: "0.2em",
    color: "#374151",
    marginBottom: 6,
  },
  meterRow: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  meterName: {
    fontSize: 11,
    letterSpacing: "0.05em",
    width: 110,
    flexShrink: 0,
    textTransform: "uppercase",
  },
  meterBarWrap: {
    flex: 1,
    background: "#1f2937",
    height: 6,
    borderRadius: 2,
    overflow: "hidden",
  },
  meterBar: {
    height: "100%",
    borderRadius: 2,
    transition: "width 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
  },
  meterPct: {
    fontSize: 11,
    fontWeight: 700,
    width: 48,
    textAlign: "right",
    flexShrink: 0,
  },
  statementEcho: {
    padding: "16px 28px",
    borderTop: "1px solid #1f2937",
    background: "#090c10",
  },
  echoLabel: {
    fontSize: 9,
    fontWeight: 700,
    letterSpacing: "0.2em",
    color: "#374151",
    marginBottom: 6,
  },
  echoText: {
    fontSize: 13,
    color: "#4b5563",
    lineHeight: 1.6,
    fontStyle: "italic",
  },
  footer: {
    position: "relative",
    zIndex: 1,
    textAlign: "center",
    padding: "20px 24px",
    borderTop: "1px solid #1f2937",
    fontSize: 10,
    color: "#374151",
    letterSpacing: "0.1em",
  },
};