import { useState, type FormEvent } from "react";
import { X, Sparkles, User, Mail, Calendar, Droplet, Heart, Activity } from "lucide-react";
import { patientsStore, type Patient } from "@/lib/patients";
import { validatePatient, todayISO, type ValidationErrors } from "@/lib/validation";

type Mode = "edit" | "create";

export function PatientFormModal({
  mode,
  patient,
  onClose,
}: {
  mode: Mode;
  patient?: Patient;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    name: patient?.name ?? "",
    dob: patient?.dob ?? "",
    email: patient?.email ?? "",
    glucose: patient?.glucose?.toString() ?? "",
    haemoglobin: patient?.haemoglobin?.toString() ?? "",
    cholesterol: patient?.cholesterol?.toString() ?? "",
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const set =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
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
    const payload = {
      name: form.name.trim(),
      dob: form.dob,
      email: form.email.trim(),
      glucose: Number(form.glucose),
      haemoglobin: Number(form.haemoglobin),
      cholesterol: Number(form.cholesterol),
    };
    if (mode === "edit" && patient) {
      patientsStore.update(patient.id, payload);
    } else {
      patientsStore.add(payload);
    }
    setTimeout(onClose, 300);
  };

  return (
    <div
      className="fixed inset-0 z-[55] grid place-items-center bg-ink/50 backdrop-blur-sm p-4 animate-fade-in"
      onClick={onClose}
    >
      <form
        onSubmit={onSubmit}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl border bg-background shadow-2xl animate-scale-in"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-background/95 backdrop-blur px-6 py-4">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground">
              {mode === "edit" ? "Editing Record" : "New Registration"}
            </div>
            <h2 className="font-display text-xl font-bold text-ink">
              {mode === "edit" ? `Edit · ${patient?.name}` : "Add New Patient"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-9 w-9 grid place-items-center rounded-full hover:bg-secondary transition"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <section>
            <SectionTitle index="01" title="Patient Identity" />
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              <Field
                icon={User}
                label="Full Name"
                placeholder="e.g. Sangappa Rao"
                value={form.name}
                onChange={set("name")}
                error={errors.name}
                required
              />
              <Field
                icon={Calendar}
                label="Date of Birth"
                type="date"
                value={form.dob}
                onChange={set("dob")}
                error={errors.dob}
                max={todayISO()}
                required
              />
              <Field
                icon={Mail}
                label="Email"
                type="email"
                placeholder="patient@clinic.io"
                value={form.email}
                onChange={set("email")}
                error={errors.email}
                required
                className="sm:col-span-2"
              />
            </div>
          </section>

          <div className="h-px bg-border" />

          <section>
            <SectionTitle index="02" title="Baseline Biomarkers" />
            <div className="grid sm:grid-cols-3 gap-4 mt-4">
              <Field
                icon={Droplet}
                label="Glucose"
                suffix="mg/dL"
                type="number"
                inputMode="decimal"
                min={20}
                max={600}
                value={form.glucose}
                onChange={set("glucose")}
                error={errors.glucose}
                placeholder="95"
              />
              <Field
                icon={Heart}
                label="Haemoglobin"
                suffix="g/dL"
                type="number"
                inputMode="decimal"
                step="0.1"
                min={2}
                max={25}
                value={form.haemoglobin}
                onChange={set("haemoglobin")}
                error={errors.haemoglobin}
                placeholder="14.0"
              />
              <Field
                icon={Activity}
                label="Cholesterol"
                suffix="mg/dL"
                type="number"
                inputMode="decimal"
                min={50}
                max={500}
                value={form.cholesterol}
                onChange={set("cholesterol")}
                error={errors.cholesterol}
                placeholder="180"
              />
            </div>
          </section>

          <div className="flex items-center justify-between flex-wrap gap-3 pt-2">
            <div className="text-xs text-muted-foreground inline-flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-cyan" />
              Diagnostics will re-run on save.
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="group relative inline-flex items-center gap-2 rounded-full gradient-ai px-6 py-3 text-sm font-semibold text-white glow-indigo transition hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70"
            >
              <Sparkles className="h-4 w-4" />
              {submitting
                ? "Saving…"
                : mode === "edit"
                ? "Save Changes & Re-analyze"
                : "Save Patient & Run Diagnostics"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function SectionTitle({ index, title }: { index: string; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="font-mono text-xs text-muted-foreground">{index}</span>
      <h3 className="font-display text-base font-semibold text-ink">{title}</h3>
      <div className="flex-1 h-px bg-border ml-2" />
    </div>
  );
}

function Field({
  icon: Icon,
  label,
  suffix,
  error,
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  icon: typeof User;
  label: string;
  suffix?: string;
  error?: string;
  className?: string;
}) {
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
        <Icon
          className={`h-4 w-4 transition ${
            error ? "text-risk" : "text-muted-foreground group-focus-within:text-indigo"
          }`}
        />
        <input
          {...props}
          className="flex-1 bg-transparent outline-none text-sm text-ink placeholder:text-muted-foreground/60"
        />
        {suffix && <span className="text-xs font-mono text-muted-foreground">{suffix}</span>}
      </div>
      {error && <div className="mt-1 text-[11px] text-risk">{error}</div>}
    </label>
  );
}
