import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { analyze, usePatients, patientsStore, type Patient, type Status } from "@/lib/patients";
import { PatientModal } from "@/components/mira/PatientModal";
import { PatientFormModal } from "@/components/mira/PatientFormModal";
import { ConfirmDialog } from "@/components/mira/ConfirmDialog";
import { PatientTable } from "./dashboard.index";

export const Route = createFileRoute("/dashboard/patients")({
  component: AllPatients,
});

const filters: Array<"All" | Status> = ["All", "Stable", "Borderline", "At Risk", "Unstable"];

function AllPatients() {
  const patients = usePatients();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [selected, setSelected] = useState<Patient | null>(null);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [deleting, setDeleting] = useState<Patient | null>(null);

  const filtered = useMemo(() => {
    return patients.filter((p) => {
      const matchesQ = !q || p.name.toLowerCase().includes(q.toLowerCase()) || p.email.toLowerCase().includes(q.toLowerCase());
      if (!matchesQ) return false;
      if (filter === "All") return true;
      return analyze(p).status === filter;
    });
  }, [patients, q, filter]);

  return (
    <div className="space-y-5">
      <div>
        <div className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground">Patient Records</div>
        <h1 className="font-display text-3xl font-bold text-ink mt-1">All Patients</h1>
        <p className="text-sm text-muted-foreground mt-1">{patients.length} total · live cohort evaluation.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[240px] flex items-center gap-2 rounded-full border bg-background px-4 py-2 text-sm">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or email…" className="bg-transparent outline-none w-full" />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition border ${
                filter === f ? "bg-ink text-white border-ink" : "bg-background text-muted-foreground hover:bg-secondary"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border bg-background overflow-hidden">
        <PatientTable
          patients={filtered}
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
