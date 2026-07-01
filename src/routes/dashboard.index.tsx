import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Activity, AlertTriangle, CheckCircle2, Droplet, TrendingUp, Eye, Pencil, Trash2, ArrowUpRight } from "lucide-react";
import { analyze, age, usePatients, patientsStore, type Patient } from "@/lib/patients";
import { StatusPill } from "@/components/mira/StatusPill";
import { PatientModal } from "@/components/mira/PatientModal";
import { PatientFormModal } from "@/components/mira/PatientFormModal";
import { ConfirmDialog } from "@/components/mira/ConfirmDialog";

export const Route = createFileRoute("/dashboard/")({
  component: DashboardHome,
});

function DashboardHome() {
  const patients = usePatients();
  const [selected, setSelected] = useState<Patient | null>(null);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [deleting, setDeleting] = useState<Patient | null>(null);

  const stats = useMemo(() => {
    const analyzed = patients.map((p) => ({ p, a: analyze(p) }));
    const flagged = analyzed.filter(({ a }) => a.status === "At Risk" || a.status === "Unstable").length;
    const stable = analyzed.filter(({ a }) => a.status === "Stable").length;
    const avgGlucose = patients.length ? Math.round(patients.reduce((s, p) => s + p.glucose, 0) / patients.length) : 0;
    return { total: patients.length, flagged, stable, avgGlucose };
  }, [patients]);

  const recent = patients.slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground dark:text-slate-400">Clinical Overview</div>
          <h1 className="font-display text-3xl font-bold text-ink dark:text-white mt-1">Care Command Center</h1>
          <p className="text-sm text-muted-foreground dark:text-slate-300 mt-1">Live biomarker intelligence across your patient roster.</p>
        </div>
        <Link
          to="/dashboard/patients"
          className="inline-flex items-center gap-2 rounded-full border bg-background px-4 py-2 text-sm font-medium hover:bg-secondary transition"
        >
          View ledger <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricTile label="Total Patients" value={stats.total} icon={Activity} accent="bg-indigo/10 text-indigo border-indigo/20" trend="Live count" />
        <MetricTile label="Flagged Records" value={stats.flagged} icon={AlertTriangle} accent="bg-risk-soft text-risk border-risk/20" trend="Needs review" />
        <MetricTile label="Stable Records" value={stats.stable} icon={CheckCircle2} accent="bg-stable-soft text-stable border-stable/20" trend="Within range" />
        <MetricTile label="Avg Glucose" value={`${stats.avgGlucose} mg/dL`} icon={Droplet} accent="bg-cyan/10 text-cyan border-cyan/20" trend="Cohort mean" />
      </div>

      <div className="rounded-3xl border bg-background overflow-hidden dark:border-slate-700 dark:bg-slate-950/80">
        <div className="flex items-center justify-between px-6 py-4 border-b dark:border-slate-700">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink dark:text-white">Recent Patients Ledger</h2>
            <p className="text-xs text-muted-foreground dark:text-slate-300">Most recent records with live analysis.</p>
          </div>
          <div className="inline-flex items-center gap-2 text-xs text-muted-foreground dark:text-slate-300">
            <TrendingUp className="h-3.5 w-3.5 text-stable" /> Sync · just now
          </div>
        </div>
        <PatientTable
          patients={recent}
          onView={setSelected}
          onEdit={setEditing}
          onDelete={setDeleting}
        />
      </div>

      {selected && <PatientModal patient={selected} onClose={() => setSelected(null)} />}
      {editing && <PatientFormModal mode="edit" patient={editing} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!deleting}
        title={deleting ? `Delete ${deleting.name}?` : ""}
        description="This permanently removes the patient record. This action cannot be undone."
        confirmLabel="Delete Patient"
        tone="danger"
        onConfirm={() => {
          if (deleting) patientsStore.remove(deleting.id);
          setDeleting(null);
        }}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

function MetricTile({
  label, value, icon: Icon, accent, trend,
}: { label: string; value: string | number; icon: typeof Activity; accent: string; trend: string }) {
  return (
    <div className="rounded-3xl border bg-background p-5 hover:shadow-md transition relative overflow-hidden">
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br from-cyan/10 to-indigo/10 blur-2xl pointer-events-none" />
      <div className="relative flex items-start justify-between">
        <div className={`h-10 w-10 rounded-xl border grid place-items-center ${accent}`}>
          <Icon className="h-5 w-5" />
        </div>
        <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">{trend}</span>
      </div>
      <div className="relative mt-4 font-display text-3xl font-bold text-ink">{value}</div>
      <div className="relative text-xs text-muted-foreground mt-1">{label}</div>
    </div>
  );
}

export function PatientTable({
  patients,
  onView,
  onEdit,
  onDelete,
}: {
  patients: Patient[];
  onView: (p: Patient) => void;
  onEdit: (p: Patient) => void;
  onDelete: (p: Patient) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground bg-lab dark:bg-slate-950/80 dark:text-slate-400">
            <th className="px-6 py-3 font-medium">Patient Details</th>
            <th className="px-4 py-3 font-medium">Biomarkers</th>
            <th className="px-4 py-3 font-medium">Clinical Status</th>
            <th className="px-4 py-3 font-medium">Recorded</th>
            <th className="px-6 py-3 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {patients.map((p) => {
            const a = analyze(p);
            return (
              <tr key={p.id} className="border-t hover:bg-lab/60 transition dark:hover:bg-white/5">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl gradient-ai grid place-items-center text-white text-xs font-bold">
                      {p.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                    </div>
                    <div>
                      <div className="font-medium text-ink dark:text-white">{p.name}</div>
                      <div className="text-xs text-muted-foreground dark:text-slate-300">{age(p.dob)} yrs · {p.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="flex flex-wrap gap-1.5">
                    <BiomarkerChip label="Glu" value={`${p.glucose}`} status={a.flags.glucose} />
                    <BiomarkerChip label="Hb" value={`${p.haemoglobin}`} status={a.flags.haemoglobin} />
                    <BiomarkerChip label="Chol" value={`${p.cholesterol}`} status={a.flags.cholesterol} />
                  </div>
                </td>
                <td className="px-4 py-4"><StatusPill status={a.status} /></td>
                <td className="px-4 py-4 text-xs text-muted-foreground font-mono">
                  {new Date(p.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-1">
                    <button onClick={() => onView(p)} className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium hover:bg-secondary transition">
                      <Eye className="h-3.5 w-3.5" /> View
                    </button>
                    <button
                      onClick={() => onEdit(p)}
                      className="h-8 w-8 grid place-items-center rounded-lg border hover:bg-indigo/10 hover:text-indigo hover:border-indigo/30 transition"
                      title="Edit"
                      aria-label={`Edit ${p.name}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete(p)}
                      className="h-8 w-8 grid place-items-center rounded-lg border hover:bg-risk-soft hover:text-risk hover:border-risk/30 transition"
                      title="Delete"
                      aria-label={`Delete ${p.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
          {patients.length === 0 && (
            <tr><td colSpan={5} className="px-6 py-12 text-center text-sm text-muted-foreground">No patient records yet.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function BiomarkerChip({ label, value, status }: { label: string; value: string; status: ReturnType<typeof analyze>["flags"]["glucose"] }) {
  const cls =
    status === "At Risk" || status === "Unstable"
      ? "bg-risk-soft text-risk border-risk/30"
      : status === "Borderline"
      ? "bg-warn-soft text-warn border-warn/30"
      : "bg-stable-soft text-stable border-stable/30";
  return (
    <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-mono ${cls}`}>
      <span className="opacity-70">{label}</span> <span className="font-semibold">{value}</span>
    </span>
  );
}
