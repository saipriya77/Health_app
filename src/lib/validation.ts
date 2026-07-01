export type ValidationErrors = Record<string, string>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type PatientInput = {
  name: string;
  dob: string;
  email: string;
  glucose: string | number;
  haemoglobin: string | number;
  cholesterol: string | number;
};

export const BIOMARKER_RANGES = {
  glucose: { min: 20, max: 600, label: "Glucose (mg/dL)" },
  haemoglobin: { min: 2, max: 25, label: "Haemoglobin (g/dL)" },
  cholesterol: { min: 50, max: 500, label: "Cholesterol (mg/dL)" },
} as const;

export function validatePatient(input: PatientInput): ValidationErrors {
  const errors: ValidationErrors = {};

  const name = String(input.name ?? "").trim();
  if (!name) errors.name = "Full name is required.";
  else if (name.length < 2) errors.name = "Name must be at least 2 characters.";
  else if (name.length > 80) errors.name = "Name must be under 80 characters.";

  const email = String(input.email ?? "").trim();
  if (!email) errors.email = "Email is required.";
  else if (!EMAIL_RE.test(email)) errors.email = "Enter a valid email address.";

  const dob = String(input.dob ?? "").trim();
  if (!dob) {
    errors.dob = "Date of birth is required.";
  } else {
    const d = new Date(dob);
    if (Number.isNaN(d.getTime())) {
      errors.dob = "Enter a valid date.";
    } else {
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      if (d.getTime() > today.getTime()) {
        errors.dob = "Date of birth cannot be in the future.";
      } else {
        const minYear = 1900;
        if (d.getFullYear() < minYear) errors.dob = `Year must be ${minYear} or later.`;
      }
    }
  }

  (["glucose", "haemoglobin", "cholesterol"] as const).forEach((k) => {
    const raw = input[k];
    if (raw === "" || raw === null || raw === undefined) {
      errors[k] = `${BIOMARKER_RANGES[k].label} is required.`;
      return;
    }
    const n = Number(raw);
    if (!Number.isFinite(n)) {
      errors[k] = `${BIOMARKER_RANGES[k].label} must be numeric.`;
      return;
    }
    if (n <= 0) {
      errors[k] = `${BIOMARKER_RANGES[k].label} must be greater than zero.`;
      return;
    }
    const { min, max } = BIOMARKER_RANGES[k];
    if (n < min || n > max) {
      errors[k] = `${BIOMARKER_RANGES[k].label} must be between ${min} and ${max}.`;
    }
  });

  return errors;
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}
