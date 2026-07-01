import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Sparkles, User, Mail, Calendar, Droplet, Heart, Activity, AlertCircle } from "lucide-react";
import { patientsStore } from "@/lib/patients";
import { validatePatient, todayISO, type ValidationErrors } from "@/lib/validation";

export const Route = createFileRoute("/dashboard/add")({
  component: AddPatient,
});

function AddPatient() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [form, setForm] = useState({
    name: "", dob: "", email: "",
    glucose: "", haemoglobin: "", cholesterol: "",
  });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((prev) => ({ ...prev, [k]: "" }));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validatePatient(form);
    if (Object.values(errs).some(Boolean)) {
      setErrors(errs);
      return;
    }
    setSubmitting(true);
    patientsStore.add({
      name: form.name.trim(),
      dob: form.dob,
      email: form.email.trim(),
      glucose: Number(form.glucose),
      haemoglobin: Number(form.haemoglobin),
      cholesterol: Number(form.cholesterol),
    });
    navigate({ to: "/dashboard/patients" });
  };

  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground">Registration</div>
        <h1 className="font-display text-3xl font-bold text-ink mt-1">Add New Patient</h1>
        <p className="text-sm text-muted-foreground mt-1">Capture demographics and baseline biomarkers — diagnostics will run on save.</p>
      </div>

      {hasErrors && (
        <div className="rounded-2xl border border-risk/30 bg-risk-soft/60 p-4 flex items-start gap-3 animate-fade-in">
          <AlertCircle className="h-5 w-5 text-risk shrink-0 mt-0.5" />
          <div className="text-sm text-ink">
            <div className="font-semibold text-risk">Please correct the highlighted fields.</div>
            <div className="text-xs text-muted-foreground mt-0.5">All fields are required for accurate analysis.</div>
          </div>
        </div>
      )}

      <form onSubmit={onSubmit} noValidate className="rounded-3xl border bg-background p-6 lg:p-8 space-y-8">
        <section>
          <SectionTitle index="01" title="Patient Identity" />
          <div className="grid sm:grid-cols-2 gap-4 mt-4">
            <Field icon={User} label="Full Name" placeholder="e.g. Sangappa Rao" value={form.name} onChange={set("name")} error={errors.name} required />
            <Field icon={Calendar} label="Date of Birth" type="date" max={todayISO()} value={form.dob} onChange={set("dob")} error={errors.dob} required />
            <Field icon={Mail} label="Email" type="email" placeholder="patient@clinic.io" value={form.email} onChange={set("email")} error={errors.email} required className="sm:col-span-2" />
          </div>
        </section>

        <div className="h-px bg-border" />

        <section>
          <SectionTitle index="02" title="Baseline Biomarkers" />
          <div className="grid sm:grid-cols-3 gap-4 mt-4">
            <Field icon={Droplet} label="Glucose" suffix="mg/dL" type="number" inputMode="decimal" min={20} max={600} value={form.glucose} onChange={set("glucose")} error={errors.glucose} placeholder="95" />
            <Field icon={Heart} label="Haemoglobin" suffix="g/dL" type="number" inputMode="decimal" step="0.1" min={2} max={25} value={form.haemoglobin} onChange={set("haemoglobin")} error={errors.haemoglobin} placeholder="14.0" />
            <Field icon={Activity} label="Cholesterol" suffix="mg/dL" type="number" inputMode="decimal" min={50} max={500} value={form.cholesterol} onChange={set("cholesterol")} error={errors.cholesterol} placeholder="180" />
          </div>
        </section>

        <div className="flex items-center justify-between flex-wrap gap-3 pt-2">
          <div className="text-xs text-muted-foreground inline-flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-cyan" />
            Biomarker analysis and clinical suggestions will be generated on save.
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="group relative inline-flex items-center gap-2 rounded-full gradient-ai px-6 py-3 text-sm font-semibold text-white glow-indigo transition hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70"
          >
            <span className="absolute inset-0 rounded-full gradient-ai blur-md opacity-50 group-hover:opacity-80 transition" />
            <span className="relative inline-flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              {submitting ? "Saving…" : "Save Patient & Run Diagnostics"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}

function SectionTitle({ index, title }: { index: string; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="font-mono text-xs text-muted-foreground">{index}</span>
      <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
      <div className="flex-1 h-px bg-border ml-2" />
    </div>
  );
}

function Field({
  icon: Icon, label, suffix, error, className = "", ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { icon: typeof User; label: string; suffix?: string; error?: string; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <div className="text-xs font-medium text-muted-foreground mb-1.5">{label}</div>
      <div
        className={`group flex items-center gap-2 rounded-xl border bg-lab px-3.5 py-2.5 focus-within:bg-background focus-within:ring-2 transition ${
          error
            ? "border-risk/50 focus-within:ring-risk/20"
            : "focus-within:border-indigo/40 focus-within:ring-indigo/15"
        }`}
      >
        <Icon className={`h-4 w-4 transition ${error ? "text-risk" : "text-muted-foreground group-focus-within:text-indigo"}`} />
        <input
          {...props}
          className="flex-1 bg-transparent outline-none text-sm text-ink placeholder:text-muted-foreground/60"
        />
        {suffix && <span className="text-xs font-mono text-muted-foreground">{suffix}</span>}
      </div>
      {error && <div className="mt-1 text-[11px] text-risk flex items-center gap-1"><AlertCircle className="h-3 w-3" /> {error}</div>}
    </label>
  );
}
