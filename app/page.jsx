"use client";
import { useState } from "react";

const customStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,400;1,700&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');

  .font-playfair { font-family: 'Playfair Display', Georgia, serif; }

  @keyframes fadeSlideUp {
    from { opacity: 0; transform: translateY(18px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes dividerExpand {
    from { width: 0; }
    to   { width: 7rem; }
  }
  @keyframes shimmer {
    0%, 100% { opacity: 0.35; }
    50%       { opacity: 1; }
  }
  @keyframes dotPulse {
    0%, 80%, 100% { transform: scale(0.5); opacity: 0.25; }
    40%            { transform: scale(1.15); opacity: 1; }
  }

  .anim-eyebrow  { opacity: 0; animation: fadeSlideUp 0.65s ease 0s      forwards; }
  .anim-title    { opacity: 0; animation: fadeSlideUp 0.9s  cubic-bezier(0.16,1,0.3,1) 0.1s  forwards; }
  .anim-subtitle { opacity: 0; animation: fadeSlideUp 0.65s ease 0.32s   forwards; }
  .anim-divider  { width: 0;   animation: dividerExpand 1.3s cubic-bezier(0.16,1,0.3,1) 0.5s  forwards; }

  .anim-card-1   { opacity: 0; animation: fadeSlideUp 0.6s ease 0ms   forwards; }
  .anim-card-2   { opacity: 0; animation: fadeSlideUp 0.6s ease 150ms forwards; }
  .anim-card-3   { opacity: 0; animation: fadeSlideUp 0.6s ease 300ms forwards; }
  .anim-synthesis{ opacity: 0; animation: fadeSlideUp 0.6s ease 500ms forwards; }

  .anim-shimmer  { animation: shimmer 1.8s ease-in-out infinite; }
  .dot-1 { animation: dotPulse 1.4s ease-in-out 0s   infinite; }
  .dot-2 { animation: dotPulse 1.4s ease-in-out 0.2s infinite; }
  .dot-3 { animation: dotPulse 1.4s ease-in-out 0.4s infinite; }

  .border-b-only {
    border: none;
    border-bottom: 1px solid rgba(26,26,26,0.2);
    border-radius: 0;
    background: #faf8f4;
  }
  .border-b-only:focus {
    outline: none;
    border-bottom-color: #c9922a;
  }
`;

const MODELS = [
  { key: "claude",  label: "Claude 3.5 Sonnet", name: "CLAUDE",  dotColor: "#d4956a" },
  { key: "gpt",     label: "GPT-4o",             name: "GPT-4O",  dotColor: "#4a6fa5" },
  { key: "gemini",  label: "Gemini 2.5 Flash",    name: "GEMINI",  dotColor: "#4a7c59" },
];

const CARD_ANIMS = ["anim-card-1", "anim-card-2", "anim-card-3"];

function AgentLoadingRow({ model, status }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className="w-2 h-2 rounded-full shrink-0"
        style={{ backgroundColor: model.dotColor }}
      />
      <span
        className={`text-sm font-medium text-[#1a1a1a] ${status === "loading" ? "anim-shimmer" : ""}`}
        style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
      >
        {model.label}
      </span>
      {status === "loading" && (
        <span className="flex items-center gap-1 ml-1">
          <span className="w-1.5 h-1.5 rounded-full inline-block dot-1" style={{ backgroundColor: "#c9922a" }} />
          <span className="w-1.5 h-1.5 rounded-full inline-block dot-2" style={{ backgroundColor: "#c9922a" }} />
          <span className="w-1.5 h-1.5 rounded-full inline-block dot-3" style={{ backgroundColor: "#c9922a" }} />
        </span>
      )}
      {status === "done" && (
        <span
          className="text-xs font-medium tracking-wide ml-1"
          style={{ color: "#4a7c59", fontFamily: "'DM Sans', system-ui, sans-serif" }}
        >
          Complete
        </span>
      )}
    </div>
  );
}

function AgentCard({ model, data, error, animClass }) {
  const base = `${animClass} bg-white border border-[#e8e4de] rounded-lg p-8 flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-md cursor-default`;

  if (error) {
    return (
      <div className={base}>
        <div className="flex items-center gap-2 mb-6">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: model.dotColor }} />
          <span className="text-xs font-semibold tracking-[0.15em] text-[#8a8480] uppercase"
            style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
            {model.name}
          </span>
        </div>
        <p className="text-sm text-red-600" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
          <span className="font-semibold">Error:</span> {error}
        </p>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className={base}>
      <div className="flex items-center gap-2 mb-8">
        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: model.dotColor }} />
        <span className="text-xs font-semibold tracking-[0.15em] text-[#8a8480] uppercase"
          style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
          {model.name}
        </span>
      </div>

      <div className="space-y-6 flex-1" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
        <div>
          <p className="text-[10px] font-semibold tracking-[0.2em] uppercase mb-2" style={{ color: "#c9922a" }}>
            Target Customer
          </p>
          <p className="text-sm text-[#1a1a1a] leading-relaxed">{data.targetCustomer}</p>
        </div>
        <div>
          <p className="text-[10px] font-semibold tracking-[0.2em] uppercase mb-2" style={{ color: "#c9922a" }}>
            Competitors
          </p>
          <ul className="space-y-1.5">
            {Array.isArray(data.competitors)
              ? data.competitors.map((c, i) => (
                  <li key={i} className="text-sm text-[#1a1a1a] flex items-start gap-2">
                    <span className="shrink-0 mt-0.5 text-[#8a8480]">–</span>
                    <span className="leading-relaxed">{c}</span>
                  </li>
                ))
              : <li className="text-sm text-[#8a8480]">N/A</li>}
          </ul>
        </div>
        <div>
          <p className="text-[10px] font-semibold tracking-[0.2em] uppercase mb-2" style={{ color: "#c9922a" }}>
            GTM Strategy
          </p>
          <p className="text-sm text-[#1a1a1a] leading-relaxed">{data.gtmStrategy}</p>
        </div>
        <div>
          <p className="text-[10px] font-semibold tracking-[0.2em] uppercase mb-2" style={{ color: "#c9922a" }}>
            Confidence Note
          </p>
          <p className="text-xs italic leading-relaxed text-[#8a8480]">{data.confidenceNote}</p>
        </div>
      </div>

      <div className="mt-8 h-px" style={{ backgroundColor: model.dotColor }} />
    </div>
  );
}

function AgreementBadge({ agreement }) {
  if (agreement === "all")
    return (
      <span
        className="text-xs font-medium px-2.5 py-1 rounded-full border"
        style={{
          backgroundColor: "rgba(201,146,42,0.1)",
          color: "#c9922a",
          borderColor: "rgba(201,146,42,0.3)",
          fontFamily: "'DM Sans', system-ui, sans-serif",
        }}
      >
        Consensus
      </span>
    );
  if (agreement === "split")
    return (
      <span
        className="text-xs font-medium px-2.5 py-1 rounded-full border"
        style={{
          backgroundColor: "rgba(138,132,128,0.1)",
          color: "#8a8480",
          borderColor: "rgba(138,132,128,0.3)",
          fontFamily: "'DM Sans', system-ui, sans-serif",
        }}
      >
        Diverges
      </span>
    );
  return (
    <span
      className="text-xs font-medium px-2.5 py-1 rounded-full border border-red-200 bg-red-50 text-red-500"
      style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
    >
      No Agreement
    </span>
  );
}

export default function Home() {
  const [idea, setIdea] = useState("");
  const [loading, setLoading] = useState(false);
  const [agentStatus, setAgentStatus] = useState({ claude: "idle", gpt: "idle", gemini: "idle" });
  const [result, setResult] = useState(null);
  const [globalError, setGlobalError] = useState(null);

  async function runResearch() {
    if (!idea.trim()) return;
    setLoading(true);
    setResult(null);
    setGlobalError(null);
    setAgentStatus({ claude: "loading", gpt: "loading", gemini: "loading" });

    try {
      const res = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Request failed");
      setAgentStatus({ claude: "done", gpt: "done", gemini: "done" });
      setResult(json);
    } catch (err) {
      setGlobalError(err.message);
      setAgentStatus({ claude: "idle", gpt: "idle", gemini: "idle" });
    } finally {
      setLoading(false);
    }
  }

  const progress = loading ? 60 : result ? 100 : 0;

  return (
    <main
      className="min-h-screen px-6 py-20"
      style={{ backgroundColor: "#faf8f4", color: "#1a1a1a", fontFamily: "'DM Sans', system-ui, sans-serif" }}
    >
      <style>{customStyles}</style>
      <div className="max-w-5xl mx-auto">

        {/* ── Header ── */}
        <header className="text-center mb-16">
          <p
            className="anim-eyebrow text-xs font-semibold tracking-[0.28em] uppercase mb-6"
            style={{ color: "#8a8480" }}
          >
            Three Minds. One Answer.
          </p>
          <h1 className="anim-title font-playfair text-7xl font-bold leading-tight mb-6" style={{ color: "#1a1a1a" }}>
            AI Market{" "}
            <span className="font-playfair" style={{ color: "#c9922a", fontStyle: "italic" }}>
              Research
            </span>
          </h1>
          <p
            className="anim-subtitle text-base max-w-lg mx-auto leading-relaxed"
            style={{ color: "#8a8480" }}
          >
            Parallel analysis from three AI models — Claude, GPT-4o, and Gemini — synthesized into one authoritative recommendation.
          </p>
          <div className="mt-10 flex justify-center">
            <div
              className="anim-divider"
              style={{ height: "1px", backgroundColor: "#c9922a" }}
            />
          </div>
        </header>

        {/* ── Input ── */}
        <section className="max-w-2xl mx-auto mb-16">
          <label
            className="block text-xs font-semibold tracking-[0.18em] uppercase mb-3"
            style={{ color: "#8a8480" }}
          >
            Your Business Idea
          </label>
          <textarea
            className="border-b-only w-full py-3 text-sm leading-relaxed resize-none placeholder-[#8a8480] transition-colors duration-300"
            style={{ color: "#1a1a1a", fontFamily: "'DM Sans', system-ui, sans-serif" }}
            rows={3}
            placeholder="e.g. A SaaS platform that uses AI to automate invoice processing for small accounting firms..."
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            disabled={loading}
          />

          {loading && (
            <div className="mt-8 space-y-4">
              {MODELS.map((m) => (
                <AgentLoadingRow key={m.key} model={m} status={agentStatus[m.key]} />
              ))}
            </div>
          )}

          <div className="flex justify-end mt-6">
            <button
              onClick={runResearch}
              disabled={loading || !idea.trim()}
              className="px-7 py-2.5 rounded-full text-sm font-semibold tracking-wide transition-all duration-300 hover:scale-[1.04] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
              style={{
                backgroundColor: "#1a1a1a",
                color: "#faf8f4",
                fontFamily: "'DM Sans', system-ui, sans-serif",
              }}
              onMouseEnter={(e) => { if (!e.currentTarget.disabled) e.currentTarget.style.backgroundColor = "#c9922a"; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#1a1a1a"; }}
            >
              {loading ? "Running..." : "Run Research"}
            </button>
          </div>
        </section>

        {/* ── Global Error ── */}
        {globalError && (
          <div
            className="max-w-2xl mx-auto mb-12 pl-4 text-sm"
            style={{ borderLeft: "2px solid #f87171", color: "#dc2626" }}
          >
            <span className="font-semibold">Error:</span> {globalError}
          </div>
        )}

        {/* ── Results ── */}
        {result && (
          <>
            {/* Agent Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              {MODELS.map((m, i) => (
                <AgentCard
                  key={m.key}
                  model={m}
                  data={result.reports[m.key]?.data}
                  error={result.reports[m.key]?.error}
                  animClass={CARD_ANIMS[i]}
                />
              ))}
            </div>

            {/* Synthesis */}
            <div
              className="anim-synthesis rounded-lg p-10 border"
              style={{ backgroundColor: "#ffffff", borderColor: "#e8e4de" }}
            >
              <div className="mb-10">
                <h2
                  className="font-playfair text-5xl italic mb-2"
                  style={{ color: "#1a1a1a" }}
                >
                  Synthesis
                </h2>
                <p
                  className="text-xs font-semibold tracking-[0.18em] uppercase"
                  style={{ color: "#8a8480" }}
                >
                  By Claude
                </p>
              </div>

              {result.synthesis.error ? (
                <p className="text-sm text-red-600">
                  <span className="font-semibold">Synthesis error:</span> {result.synthesis.error}
                </p>
              ) : result.synthesis.data ? (
                <div className="space-y-7">
                  {/* Consensus Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <p className="text-[10px] font-semibold tracking-[0.18em] uppercase" style={{ color: "#8a8480" }}>
                          Customer Segment
                        </p>
                        <AgreementBadge agreement={result.synthesis.data.customerAgreement} />
                      </div>
                      <p className="text-sm text-[#1a1a1a] leading-relaxed">{result.synthesis.data.customerConsensus}</p>
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <p className="text-[10px] font-semibold tracking-[0.18em] uppercase" style={{ color: "#8a8480" }}>
                          GTM Strategy
                        </p>
                        <AgreementBadge agreement={result.synthesis.data.gtmAgreement} />
                      </div>
                      <p className="text-sm text-[#1a1a1a] leading-relaxed">{result.synthesis.data.gtmConsensus}</p>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-[10px] font-semibold tracking-[0.18em] uppercase mb-2" style={{ color: "#8a8480" }}>
                        Competitor Landscape
                      </p>
                      <p className="text-sm text-[#1a1a1a] leading-relaxed">{result.synthesis.data.competitorNote}</p>
                    </div>
                  </div>

                  {/* Conflicts */}
                  {result.synthesis.data.conflicts?.length > 0 && (
                    <div className="pl-5" style={{ borderLeft: "2px solid rgba(138,132,128,0.3)" }}>
                      <p className="text-[10px] font-semibold tracking-[0.18em] uppercase mb-3" style={{ color: "#8a8480" }}>
                        Conflicts & Divergences
                      </p>
                      <ul className="space-y-2">
                        {result.synthesis.data.conflicts.map((c, i) => (
                          <li key={i} className="text-sm flex items-start gap-2.5" style={{ color: "#8a8480" }}>
                            <span className="shrink-0 mt-0.5">–</span>
                            <span className="leading-relaxed">{c}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Divider */}
                  <div className="h-px" style={{ backgroundColor: "#e8e4de" }} />

                  {/* Final Recommendation */}
                  <div className="pl-6 py-1" style={{ borderLeft: "4px solid #c9922a" }}>
                    <p className="text-[10px] font-semibold tracking-[0.2em] uppercase mb-4" style={{ color: "#c9922a" }}>
                      Final Recommendation
                    </p>
                    <blockquote
                      className="font-playfair text-xl italic leading-relaxed"
                      style={{ color: "#1a1a1a" }}
                    >
                      {result.synthesis.data.recommendation}
                    </blockquote>
                  </div>
                </div>
              ) : null}
            </div>
          </>
        )}

      </div>
    </main>
  );
}
