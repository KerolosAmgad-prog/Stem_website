import { readSession } from "@/lib/session";
import type {
  AttendancePage,
  AttendanceRecord,
  AttendanceSummary,
  LoginResponse,
  ParentToday,
  Student,
} from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";

async function request<T>(path: string, init: RequestInit = {}, authenticated = true): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const session = readSession();
  if (authenticated && session?.accessToken) headers.set("Authorization", `Bearer ${session.accessToken}`);
  const response = await fetch(`${API_BASE}${path}`, { ...init, headers, cache: "no-store" });
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = (await response.json()) as { detail?: string };
      if (body.detail) message = body.detail;
    } catch {
      // Keep the HTTP status message when the server returned no JSON.
    }
    throw new Error(message);
  }
  return (await response.json()) as T;
}

export const api = {
  login: (email: string, password: string) =>
    request<LoginResponse>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }, false),
  students: (search = "") =>
    request<Student[]>(`/students?page=1&page_size=100${search ? `&search=${encodeURIComponent(search)}` : ""}`),
  student: (id: string) => request<Student>(`/students/${id}`),
  createStudent: (student: Omit<Student, "id" | "created_at">) =>
    request<Student>("/students", { method: "POST", body: JSON.stringify(student) }),
  updateStudent: (id: string, student: Partial<Student>) =>
    request<Student>(`/students/${id}`, { method: "PUT", body: JSON.stringify(student) }),
  uploadStudentImage: (id: string, image: File) => {
    const form = new FormData();
    form.append("image", image);
    return request<Student>(`/students/${id}/profile-image`, { method: "POST", body: form });
  },
  attendanceToday: () => request<AttendanceRecord[]>("/attendance/today"),
  attendanceHistory: (query: URLSearchParams) => request<AttendancePage>(`/attendance?${query.toString()}`),
  attendanceSummary: () => request<AttendanceSummary>("/attendance/summary"),
  children: () => request<Student[]>("/parent/children"),
  childToday: (studentId: string) => request<ParentToday>(`/parent/children/${studentId}/attendance/today`),
  childHistory: (studentId: string) => request<AttendancePage>(`/parent/children/${studentId}/attendance?page=1&page_size=5`),
};

export function imageUrl(path: string | null) {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const origin = process.env.NEXT_PUBLIC_API_ORIGIN ?? "";
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}
