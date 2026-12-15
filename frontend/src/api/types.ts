export interface UserMe {
  id: number;
  email: string;
  full_name: string;
  phone: string | null;
  role: "student" | "admin" | "super_admin";
  must_change_password: boolean;
  student_id: number | null;
}

export interface LoginRequest {
  identifier: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: "bearer";
  expires_in: number;
  refresh_token: string;
  must_change_password: boolean;
  role: string;
}

export interface ActivateRequest {
  token: string;
  enrollment_no: string;
  dob: string;
  new_password: string;
  accepted_terms: boolean;
}

export interface ActivateResponse {
  status: "activated";
}

export interface ActivateCheckResponse {
  valid: boolean;
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

export interface ChangePasswordResponse {
  message: string;
}

export interface ImportJobErrorRead {
  id: number;
  job_id: number;
  row_number: number;
  column_name: string | null;
  message: string;
  raw_row: Record<string, unknown> | null;
  created_at: string;
}

export interface StudentImportReport {
  total_rows: number;
  imported_rows: number;
  failed_rows: number;
  warnings: number;
  placed_flag_ignored: number;
  errors: ImportJobErrorRead[];
}

export interface ImportJobRead {
  id: number;
  kind: string;
  file_id: number;
  status: string;
  total_rows: number;
  success_rows: number;
  failed_rows: number;
  started_by_id: number;
  finished_at: string | null;
  created_at: string;
}