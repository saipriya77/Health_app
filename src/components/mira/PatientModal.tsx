import { useEffect, useState } from "react";
import { X, Bot, FlaskConical, Heart, Droplet, Calendar, Mail, Sparkles, Pencil, Trash2 } from "lucide-react";
import { analyze, age, patientsStore, type Patient, type Status } from "@/lib/patients";
import { StatusPill } from "./StatusPill";
import { ConfirmDialog } from "./ConfirmDialog";
import { PatientFormModal } from "./PatientFormModal";

const flagColor: Record<Status, string> = {
  Stable: "border-stable/30 bg-stable-soft text-stable",
  Borderline: "border-warn/30 bg-warn-soft text-warn",
  "At Risk": "border-risk/40 bg-risk-soft text-risk",
  Unstable: "border-risk/40 bg-risk-soft text-risk",
};

function Metric({
  icon: Icon, label, value, unit, status, range,
}: { icon: typeof Heart; label: string; value: number; unit: string; status: Status; range: string }) {
  return (
    <div className={`rounded-2xl border p-4 ${flagColor[status]}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide opacity-80">
          <Icon className="h-3.5 w-3.5" /> {label}
        </div>
        <StatusPill status={status} />
      </div>
      <div className="mt-3 flex items-baseline gap-1">
        <span className="font-display text-3xl font-bold text-ink">{value}</span>
        <span className="text-xs text-muted-foreground">{unit}</span>
      </div>
      <div className="mt-1 text-[11px] text-muted-foreground">Normal: {range}</div>
    </div>
  );
}

export function PatientModal({ patient, onClose }: { patient: Patient; onClose: () => void }) {
  const a = analyze(patient);
  const unstable = a.status === "At Risk" || a.status === "Unstable";
  const [closing, setClosing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [openAiDiagnosis, setOpenAiDiagnosis] = useState<string[]>([]);
  const [openAiSuggestions, setOpenAiSuggestions] = useState<string[]>([]);
  const [openAiLoading, setOpenAiLoading] = useState(true);
  const [openAiError, setOpenAiError] = useState<string | null>(null);
  const [aiProvider, setAiProvider] = useState<string | null>(null);
  const handleClose = () => { setClosing(true); setTimeout(onClose, 150); };

  useEffect(() => {
    let cancelled = false;
    setOpenAiLoading(true);
    setOpenAiError(null);
    setOpenAiDiagnosis([]);
    setOpenAiSuggestions([]);

    fetch("/api/ai/remarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: patient.name,
        glucose: patient.glucose,
        haemoglobin: patient.haemoglobin,
        cholesterol: patient.cholesterol,
      }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const payload = await res.json().catch(() => null);
          throw new Error(payload?.error || res.statusText || "AI request failed");
        }
        const provider = res.headers.get("x-llm-provider");
        if (!cancelled) setAiProvider(provider);
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        if (Array.isArray(data.diagnosis)) setOpenAiDiagnosis(data.diagnosis);
        if (Array.isArray(data.suggestions)) setOpenAiSuggestions(data.suggestions);
      })
      .catch((err) => {
        if (cancelled) return;
        setOpenAiError(err?.message ?? "Unable to load AI suggestions.");
      })
      .finally(() => {
        if (!cancelled) setOpenAiLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [patient.name, patient.glucose, patient.haemoglobin, patient.cholesterol]);

  return (
    <>
      <div
        className={`fixed inset-0 z-50 grid place-items-center bg-ink/40 backdrop-blur-sm p-4 ${closing ? "animate-fade-out" : "animate-fade-in"}`}
        onClick={handleClose}
      >
        <div
          className={`relative w-full max-w-6xl max-h-[92vh] overflow-hidden rounded-3xl border bg-background shadow-2xl ${closing ? "animate-scale-out" : "animate-scale-in"}`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* header */}
          <div className="relative border-b bg-lab">
            <div className="absolute inset-0 grid-bg opacity-40" />
            <div className="relative flex items-start justify-between gap-4 p-6 flex-wrap">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-2xl gradient-ai grid place-items-center text-white font-display text-xl font-bold">
                  {patient.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold text-ink">{patient.name}</h2>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" /> {age(patient.dob)} yrs · {patient.dob}</span>
                    <span className="inline-flex items-center gap-1"><Mail className="h-3 w-3" /> {patient.email}</span>
                    <span>ID: <span className="font-mono text-ink">{patient.id.toUpperCase()}</span></span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusPill status={a.status} className="text-sm px-3 py-1.5" />
                <button
                  onClick={() => setEditing(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium hover:bg-secondary transition"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-risk/30 bg-risk-soft text-risk px-3 py-1.5 text-xs font-medium hover:bg-risk hover:text-white transition"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
                <button onClick={handleClose} className="h-9 w-9 grid place-items-center rounded-full hover:bg-secondary transition" aria-label="Close">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* body */}
          <div className="grid lg:grid-cols-2 max-h-[calc(92vh-120px)] overflow-y-auto">
            <div className="p-6 lg:border-r space-y-5">
              <div>
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  <FlaskConical className="h-3.5 w-3.5" /> Biomarker Report
                </div>
                <h3 className="font-display text-lg font-semibold mt-1">Clinical Measurements</h3>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <Metric icon={Droplet} label="Glucose" value={patient.glucose} unit="mg/dL" status={a.flags.glucose} range="70–99" />
                <Metric icon={Heart} label="Haemoglobin" value={patient.haemoglobin} unit="g/dL" status={a.flags.haemoglobin} range="12–16.5" />
                <Metric icon={Heart} label="Cholesterol" value={patient.cholesterol} unit="mg/dL" status={a.flags.cholesterol} range="< 200" />
                <div className="rounded-2xl border border-dashed bg-lab p-4 grid place-items-center text-center">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Composite Score</div>
                    <div className="font-display text-3xl font-bold text-ink mt-1">
                      {Math.max(0, 100 - (a.status === "Unstable" ? 55 : a.status === "At Risk" ? 35 : a.status === "Borderline" ? 18 : 4))}
                      <span className="text-base text-muted-foreground">/100</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border bg-card p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">Primary Diagnosis</div>
                  {openAiLoading ? (
                      <span className="text-[11px] text-slate-500">Loading analysis...</span>
                    ) : openAiError ? (
                      <span className="text-[11px] text-risk">Analysis issue</span>
                    ) : (
                      <span className="text-[11px] text-slate-500">{aiProvider ? aiProvider.toUpperCase() : 'ANALYSIS'}</span>
                    )}
                </div>
                <ul className="mt-2 space-y-2 text-sm text-ink">
                  {openAiLoading ? (
                    <li className="text-sm text-slate-500">Loading diagnosis...</li>
                  ) : openAiError ? (
                    <li className="text-sm text-risk">{openAiError}</li>
                  ) : openAiDiagnosis.length === 0 ? (
                    <li className="text-sm text-slate-500">No diagnosis returned.</li>
                  ) : (
                    openAiDiagnosis.map((d, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-indigo shrink-0" />
                        <span>{d}</span>
                      </li>
                    ))
                  )}
                </ul>
                {openAiError ? (
                  <div className="mt-3 rounded-xl border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-warning">
                    OpenAI error: {openAiError}
                  </div>
                ) : null}
              </div>
            </div>

            <div className={`p-6 ${unstable ? "bg-gradient-to-br from-cyan/5 via-background to-indigo/10" : "bg-lab"}`}>
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                <Bot className="h-3.5 w-3.5 text-indigo" /> Automated Clinical Suggestions
              </div>
              <h3 className="font-display text-lg font-semibold mt-1 flex items-center gap-2">
                Clinical Recommendations
                <Sparkles className="h-4 w-4 text-cyan" />
              </h3>

              <div className="mt-4 space-y-2.5">
                {openAiLoading ? (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-background/80 p-4 text-sm text-slate-500">
                    Generating recommendations...
                  </div>
                ) : openAiError ? (
                  <div className="rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm text-warning">
                    OpenAI error: {openAiError}
                  </div>
                ) : openAiSuggestions.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-background/80 p-4 text-sm text-slate-500">
                    No recommendations returned.
                  </div>
                ) : null}

                {openAiSuggestions.map((s, i) => (
                  <div
                    key={i}
                    className="group flex gap-3 rounded-xl border bg-background/80 backdrop-blur p-3.5 hover:border-indigo/40 hover:shadow-sm transition"
                    style={{ animation: `fade-in 0.3s ease-out ${i * 60}ms both` }}
                  >
                    <div className="h-7 w-7 shrink-0 rounded-lg gradient-ai grid place-items-center text-white text-xs font-bold">
                      {i + 1}
                    </div>
                    <p className="text-sm text-ink leading-relaxed">{s}</p>
                  </div>
                ))}
              </div>

              {unstable && (
                <div className="mt-5 rounded-2xl border border-risk/30 bg-risk-soft/60 p-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-risk">⚠ Clinical Priority</div>
                  <p className="mt-1 text-sm text-ink">
                    Patient flagged for accelerated follow-up. Consider in-person consultation within 72 hours.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {editing && (
        <PatientFormModal mode="edit" patient={patient} onClose={() => setEditing(false)} />
      )}

      <ConfirmDialog
        open={confirmDelete}
        title={`Delete ${patient.name}?`}
        description="This permanently removes the patient record and all associated biomarker history. This action cannot be undone."
        confirmLabel="Delete Patient"
        tone="danger"
        onConfirm={() => {
          patientsStore.remove(patient.id);
          setConfirmDelete(false);
          handleClose();
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}
