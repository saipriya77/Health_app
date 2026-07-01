import { supabaseAdapter } from "./supabaseAdapter";
import type { Patient } from "./patients";
/**
 * PatientStorageAdapter — storage backend adapter.
 *
 * The app currently uses Supabase for patient persistence.
 */
export interface PatientStorageAdapter {
  load(): Patient[] | Promise<Patient[]>;
  save(patients: Patient[]): void | Promise<void>;
}

let adapter: PatientStorageAdapter = supabaseAdapter;

export function setPatientStorage(next: PatientStorageAdapter) {
  adapter = next;
}
export function getPatientStorage(): PatientStorageAdapter {
  return adapter;
}
