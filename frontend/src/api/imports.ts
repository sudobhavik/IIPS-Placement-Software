import { apiFetch } from "./client";
import type { StudentImportReport, ImportJobRead, ImportJobErrorRead } from "./types";

export async function importStudents(file: File): Promise<StudentImportReport> {
  const formData = new FormData();
  formData.append("upload_file", file);
  return apiFetch<StudentImportReport>("/import/students", {
    method: "POST",
    body: formData,
  });
}

export async function getImportJob(jobId: number): Promise<ImportJobRead> {
  return apiFetch<ImportJobRead>(`/import/jobs/${jobId}`);
}

export async function getImportJobErrors(jobId: number): Promise<ImportJobErrorRead[]> {
  return apiFetch<ImportJobErrorRead[]>(`/import/jobs/${jobId}/errors`);
}