export type Role = "MANAGER" | "PARENT";

export interface User {
  id: string;
  full_name: string;
  role: Role;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Student {
  id: string;
  student_number: string;
  first_name: string;
  last_name: string;
  class_name: string;
  profile_image: string | null;
  created_at?: string;
}

export interface AttendanceRecord {
  id: string;
  event_id: string;
  student_id: string;
  student_name: string;
  student_number: string;
  class_name: string;
  device_id: string;
  attendance_date: string;
  check_in_at: string;
  recognition_confidence: number | null;
  liveness_score: number | null;
}

export interface AttendancePage {
  items: AttendanceRecord[];
  total: number;
  page: number;
  page_size: number;
}

export interface AttendanceSummary {
  attendance_date: string;
  total_students: number;
  present_students: number;
  absent_students: number;
  attendance_percentage: number;
}

export interface ParentToday {
  student_id: string;
  student_name: string;
  attendance_date: string;
  status: "PRESENT" | "NOT_RECORDED";
  check_in_at: string | null;
}
