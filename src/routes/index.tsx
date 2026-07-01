import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Activity, Brain, Users, ArrowRight, ShieldCheck, Sparkles, Stethoscope, HeartPulse, Moon, Sun } from "lucide-react";
import { MiraLogo } from "@/components/mira/MiraLogo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MIRA — Medical Intelligence Robotic Automation" },
      { name: "description", content: "Intelligent health monitoring system that stores patient records, generates health insights, and provides clinical decision support." },
      { property: "og:title", content: "MIRA — Medical Intelligence Robotic Automation" },
      { property: "og:description", content: "Clinical decision support for patient biomarker analysis." },
    ],
  }),
  component: Welcome,
});

function Welcome() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const saved = window.localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") {
      setTheme(saved);
      return;
    }
    if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      setTheme("dark");
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      {/* medical ambient layers */}
      <div className="absolute inset-0 opacity-90 pointer-events-none" style={{ background: "radial-gradient(circle at top left, rgba(6, 182, 212, 0.18), transparent 28%), radial-gradient(circle at bottom right, rgba(99, 102, 241, 0.16), transparent 24%), radial-gradient(circle at 80% 20%, rgba(56, 189, 248, 0.08), transparent 18%)" }} />
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />
      <div className="absolute left-8 top-28 h-24 w-24 rounded-3xl border border-cyan/30 bg-cyan/10 blur-2xl pointer-events-none" />
      <div className="absolute right-10 bottom-28 h-28 w-28 rounded-3xl border border-indigo/30 bg-indigo/10 blur-2xl pointer-events-none" />
      <div className="absolute -top-40 -right-40 h-[560px] w-[560px] rounded-full bg-cyan/25 blur-3xl pointer-events-none animate-mira-float" />
      <div className="absolute -bottom-40 -left-40 h-[560px] w-[560px] rounded-full bg-indigo/25 blur-3xl pointer-events-none animate-mira-float" style={{ animationDelay: "1.5s" }} />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 h-[300px] w-[700px] rounded-full bg-cyan/10 blur-3xl pointer-events-none" />

      {/* animated ECG line */}
      <svg
        className="absolute left-0 right-0 top-[58%] w-full h-32 opacity-40 pointer-events-none"
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="ecg" x1="0" x2="1">
            <stop offset="0%" stopColor="var(--cyan)" stopOpacity="0" />
            <stop offset="50%" stopColor="var(--cyan)" />
            <stop offset="100%" stopColor="var(--indigo)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0 60 L200 60 L230 60 L240 30 L260 90 L280 20 L300 60 L500 60 L530 60 L545 35 L560 85 L575 25 L590 60 L800 60 L835 60 L850 30 L865 90 L885 25 L900 60 L1200 60"
          fill="none"
          stroke="url(#ecg)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-ecg-pulse"
        />
      </svg>

      <header className="relative z-10 mx-auto max-w-7xl flex items-center justify-between px-6 py-5">
        <MiraLogo />
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setTheme((current) => (current === "light" ? "dark" : "light"))}
            className="relative h-9 w-9 grid place-items-center rounded-full border hover:bg-secondary transition"
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
          <div className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-stable animate-mira-pulse" />
              All Systems Operational
            </span>
            <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> HIPAA-Aligned</span>
            <span className="font-mono text-xs">v2.4.1</span>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-6 pt-12 pb-24 text-center">
        <h1 className="mt-6 font-display text-5xl md:text-7xl font-bold tracking-tight text-ink leading-[1.05]">
          MIRA
          <span className="block mt-2 text-3xl md:text-5xl font-semibold">
            <span className="text-gradient-ai">Medical Intelligence</span> Robotic Automation
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base md:text-lg text-muted-foreground leading-relaxed">
          Revolutionizing patient care — an intelligent health monitoring system designed to store patient records,
          generate AI-backed health insights, and provide clinical decision support.
        </p>

        <div className="mt-10 flex items-center justify-center gap-3 flex-wrap">
          <Link
            to="/dashboard"
            className="group relative inline-flex items-center gap-2 rounded-full gradient-ai px-7 py-3.5 text-sm font-semibold text-white glow-indigo transition hover:scale-[1.03] active:scale-[0.98]"
          >
            <span className="absolute inset-0 rounded-full gradient-ai blur-lg opacity-60 group-hover:opacity-90 transition" />
            <span className="relative">Enter Dashboard</span>
            <ArrowRight className="relative h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>
          <a href="#features" className="inline-flex items-center gap-2 rounded-full border bg-background/80 backdrop-blur px-6 py-3.5 text-sm font-medium text-ink hover:bg-secondary transition">
            <Stethoscope className="h-4 w-4" /> Clinician Tour
          </a>
        </div>

        {/* floating biomarker pills */}
        <div className="mt-12 flex justify-center gap-3 flex-wrap">
          {[
            { l: "Glucose", v: "92 mg/dL", c: "text-stable" },
            { l: "Hb", v: "14.2 g/dL", c: "text-cyan" },
            { l: "Cholesterol", v: "178 mg/dL", c: "text-indigo" },
          ].map((b, i) => (
            <div
              key={b.l}
              className="rounded-full border bg-background/80 backdrop-blur px-4 py-2 text-xs font-mono flex items-center gap-2 animate-mira-float"
              style={{ animationDelay: `${i * 0.4}s` }}
            >
              <HeartPulse className={`h-3.5 w-3.5 ${b.c}`} />
              <span className="text-muted-foreground">{b.l}</span>
              <span className="text-ink font-semibold">{b.v}</span>
            </div>
          ))}
        </div>

        <div id="features" className="mt-20 grid md:grid-cols-3 gap-5 text-left">
          <FeatureCard icon={Activity} tag="01 · MONITORING" title="Real-time Analytics" desc="Live biomarker streams with automatic threshold detection across Glucose, Haemoglobin and Cholesterol." accent="cyan" />
          <FeatureCard icon={Brain} tag="02 · INTELLIGENCE" title="Health Insights" desc="Composite risk scoring and dynamic clinical suggestions tailored to each patient's biomarker profile." accent="indigo" />
          <FeatureCard icon={Users} tag="03 · RECORDS" title="Patient Management" desc="Unified ledger with one-tap registration, search, edit and audit-friendly decision history." accent="cyan" />
        </div>

        <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
          {[
            ["12,480", "Patients Analyzed"],
            ["99.2%", "Diagnostic Recall"],
            ["3.4s", "Avg Analysis Time"],
            ["24/7", "Clinical Uptime"],
          ].map(([v, l]) => (
            <div key={l} className="rounded-2xl border bg-background/70 backdrop-blur px-4 py-4 hover:border-cyan/40 transition">
              <div className="font-display text-2xl font-bold text-ink">{v}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{l}</div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

function FeatureCard({
  icon: Icon, tag, title, desc, accent,
}: { icon: typeof Activity; tag: string; title: string; desc: string; accent: "cyan" | "indigo" }) {
  return (
    <div className="group relative rounded-3xl border bg-background/70 backdrop-blur p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden">
      <div className={`absolute inset-x-0 -top-px h-px ${accent === "cyan" ? "bg-cyan" : "bg-indigo"} opacity-50`} />
      <div className={`absolute -right-10 -bottom-10 h-32 w-32 rounded-full ${accent === "cyan" ? "bg-cyan/10" : "bg-indigo/10"} blur-2xl group-hover:scale-150 transition-transform duration-500`} />
      <div className={`relative h-12 w-12 rounded-2xl grid place-items-center text-white ${accent === "cyan" ? "bg-cyan" : "bg-indigo"} group-hover:animate-mira-float`}>
        <Icon className="h-6 w-6" />
      </div>
      <div className="relative mt-5 text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground">{tag}</div>
      <h3 className="relative mt-1.5 font-display text-xl font-semibold text-ink">{title}</h3>
      <p className="relative mt-2 text-sm text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  );
}
