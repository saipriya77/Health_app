import type { PatientStorageAdapter } from "./storage";
import type { Patient } from "./patients";
import { supabase } from "./supabase";

export const supabaseAdapter: PatientStorageAdapter = {
  async load() {
    try {
      if (!supabase) return [];

      const { data, error } = await supabase
        .from("patients")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Supabase load error:", error.message || error);
        return [];
      }

      if (!data) return [];

      return data.map((row: any) => ({
        id: row.id,
        name: row.name,
        dob: row.dob,
        email: row.email,
        glucose: row.glucose,
        haemoglobin: row.haemoglobin,
        cholesterol: row.cholesterol,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      })) as Patient[];
    } catch (err) {
      console.error("Supabase load exception:", err);
      return [];
    }
  },

  async save(patients) {
    try {
      if (!supabase) return;

      const validPatients = patients.filter((patient) => {
        return Boolean(patient?.id && patient?.name && patient?.dob && patient?.email);
      });

      const { error } = await supabase.from("patients").upsert(
        validPatients.map((patient) => ({
          id: patient.id,
          name: patient.name,
          dob: patient.dob,
          email: patient.email,
          glucose: patient.glucose,
          haemoglobin: patient.haemoglobin,
          cholesterol: patient.cholesterol,
          created_at: patient.createdAt,
          updated_at: patient.updatedAt ?? patient.createdAt,
        })),
        { onConflict: "id" }
      );

      if (error) {
        console.error("Supabase save error:", error.message || error);
        throw error;
      }
    } catch (err) {
      console.error("Supabase save exception:", err);
      throw err;
    }
  },
};
