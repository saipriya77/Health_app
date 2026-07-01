import { useSyncExternalStore } from "react";
import { getPatientStorage } from "./storage";

export type Status = "Stable" | "Borderline" | "At Risk" | "Unstable";

export type Patient = {
  id: string;
  name: string;
  dob: string;
  email: string;
  glucose: number;     // mg/dL
  haemoglobin: number; // g/dL
  cholesterol: number; // mg/dL
  createdAt: string;
  updatedAt?: string;
};

export type Analysis = {
  status: Status;
  diagnosis: string[];
  suggestions: string[];
  flags: { glucose: Status; haemoglobin: Status; cholesterol: Status };
};

export function analyze(p: Patient): Analysis {
  const flags = {
    glucose: glucoseStatus(p.glucose),
    haemoglobin: haemoglobinStatus(p.haemoglobin),
    cholesterol: cholesterolStatus(p.cholesterol),
  };
  const diagnosis: string[] = [];
  const suggestions: string[] = [];

  if (flags.glucose === "At Risk") {
    diagnosis.push(`Elevated fasting glucose (${p.glucose} mg/dL) — hyperglycemia indicators detected.`);
    suggestions.push(
      "Initiate daily blood-sugar tracking (fasting + post-meal) for 14 days.",
      "Adopt low-glycemic meal guidelines: leafy greens, legumes, whole grains; avoid refined sugars.",
      "Schedule an HbA1c screening within 7 days to confirm glycemic trend.",
      "Recommend 30 min/day moderate aerobic activity (brisk walk, cycling).",
    );
  } else if (flags.glucose === "Borderline") {
    diagnosis.push(`Borderline glucose (${p.glucose} mg/dL) — pre-diabetic risk window.`);
    suggestions.push("Reduce refined-carb intake; monitor fasting glucose weekly.");
  }

  if (flags.cholesterol === "At Risk") {
    diagnosis.push(`High total cholesterol (${p.cholesterol} mg/dL) — elevated cardiovascular risk.`);
    suggestions.push(
      "Prescribe low-sodium, omega-3 rich diet (salmon, flaxseed, walnuts).",
      "Order full lipid profile (LDL/HDL/Triglycerides) for stratification.",
      "Schedule cardio evaluation + resting ECG within 2 weeks.",
      "Recommend 150 min/week structured cardiovascular exercise.",
    );
  } else if (flags.cholesterol === "Borderline") {
    diagnosis.push(`Borderline cholesterol (${p.cholesterol} mg/dL).`);
    suggestions.push("Reduce saturated fats; re-test lipid panel in 90 days.");
  }

  if (flags.haemoglobin === "At Risk") {
    diagnosis.push(`Abnormal haemoglobin (${p.haemoglobin} g/dL) — possible anemia / oxygen-transport deficit.`);
    suggestions.push(
      "Iron-rich dietary plan: spinach, lentils, red meat, fortified cereals.",
      "Order complete blood count (CBC) + ferritin panel as follow-up.",
      "Evaluate for chronic blood loss or B12/folate deficiency.",
    );
  } else if (flags.haemoglobin === "Borderline") {
    diagnosis.push(`Borderline haemoglobin (${p.haemoglobin} g/dL).`);
    suggestions.push("Increase dietary iron + Vitamin C absorption pairing.");
  }

  let status: Status = "Stable";
  const values = Object.values(flags);
  if (values.includes("At Risk")) status = values.filter((v) => v === "At Risk").length >= 2 ? "Unstable" : "At Risk";
  else if (values.includes("Borderline")) status = "Borderline";

  if (diagnosis.length === 0) diagnosis.push("All biomarkers within normal clinical range. Continue routine monitoring.");
  if (suggestions.length === 0) suggestions.push("Maintain current lifestyle. Re-evaluate biomarkers in 6 months.");

  return { status, diagnosis, suggestions, flags };
}

function glucoseStatus(v: number): Status {
  if (v >= 126) return "At Risk";
  if (v >= 100) return "Borderline";
  if (v < 70) return "At Risk";
  return "Stable";
}
function haemoglobinStatus(v: number): Status {
  if (v < 11 || v > 17.5) return "At Risk";
  if (v < 12 || v > 16.5) return "Borderline";
  return "Stable";
}
function cholesterolStatus(v: number): Status {
  if (v >= 240) return "At Risk";
  if (v >= 200) return "Borderline";
  return "Stable";
}

// ---------- store ----------
let state: Patient[] = [];
const listeners = new Set<() => void>();

const persist = () => {
  try {
    void getPatientStorage().save(state);
  } catch {
    /* ignore */
  }
};

const emit = () => {
  persist();
  listeners.forEach((l) => l());
};

const hydrateFromStorage = (stored: Patient[] | Promise<Patient[]>) => {
  if (stored instanceof Promise) {
    void stored.then((next) => {
      if (Array.isArray(next)) {
        state = next;
        emit();
      }
    });
    return;
  }

  if (Array.isArray(stored)) {
    state = stored;
    emit();
  }
};

if (typeof window !== "undefined") {
  hydrateFromStorage(getPatientStorage().load());
}

function uuidv4() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export const patientsStore = {
  get: () => state,
  subscribe: (l: () => void) => { listeners.add(l); return () => listeners.delete(l); },
  add: (p: Omit<Patient, "id" | "createdAt">) => {
    const now = new Date().toISOString();
    const generatedId = uuidv4();
    state = [{ ...p, id: generatedId, createdAt: now, updatedAt: now }, ...state];
    emit();
  },
  update: (id: string, patch: Partial<Patient>) => {
    state = state.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p));
    emit();
  },
  remove: (id: string) => {
    state = state.filter((p) => p.id !== id);
    emit();
  },
  /** Replace the entire dataset — useful when an async storage adapter resolves. */
  hydrate: (next: Patient[]) => {
    state = next;
    listeners.forEach((l) => l());
  },
};

export function usePatients() {
  return useSyncExternalStore(patientsStore.subscribe, patientsStore.get, patientsStore.get);
}

export function age(dob: string) {
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return 0;
  const diff = Date.now() - d.getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25)));
}
