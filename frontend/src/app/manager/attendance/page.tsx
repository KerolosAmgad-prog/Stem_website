"use client";

import { useEffect, useState } from "react";
import { ProtectedShell } from "@/components/protected-shell";
import { Badge, Card, ErrorMessage, PageHeading } from "@/components/ui";
import { api } from "@/lib/api";
import type { AttendancePage as AttendancePageType } from "@/types";

function todayValue() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
function timeOf(value: string) { return new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(new Date(value)); }

export default function ManagerAttendancePage() {
  const [day, setDay] = useState(todayValue);
  const [data, setData] = useState<AttendancePageType | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    const query = new URLSearchParams({ attendance_date: day, page: "1", page_size: "100" });
    api.attendanceHistory(query).then((result) => { if (alive) { setData(result); setError(""); } }).catch((cause) => { if (alive) setError(cause instanceof Error ? cause.message : "Could not load attendance history."); }).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [day]);

  return <ProtectedShell role="MANAGER">
    <PageHeading eyebrow="SCHOOL REGISTER" title="Attendance" description="Review check-ins for a day and filter your school’s attendance history." />
    {error && <ErrorMessage>{error}</ErrorMessage>}
    <Card className="section-card">
      <div className="directory-toolbar"><div><div className="eyebrow">DAILY HISTORY</div><h2>Check-in records</h2></div><label className="date-filter">Attendance date<input type="date" value={day} onChange={(event) => setDay(event.target.value)} /></label></div>
      {loading ? <div className="empty-state"><span className="spinner" />Loading records…</div> : data?.items.length ? <div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>STUDENT NUMBER</th><th>CLASS</th><th>DATE</th><th>CHECK-IN</th><th>STATUS</th></tr></thead><tbody>{data.items.map((row) => <tr key={row.id}><td><div className="student-cell"><div className="student-avatar avatar-color-1">{row.student_name.split(" ").map((x) => x[0]).slice(0, 2).join("")}</div><strong>{row.student_name}</strong></div></td><td>{row.student_number}</td><td>{row.class_name}</td><td>{new Date(`${row.attendance_date}T12:00:00`).toLocaleDateString()}</td><td className="time-cell">{timeOf(row.check_in_at)}</td><td><Badge tone="green">Present</Badge></td></tr>)}</tbody></table></div> : <div className="empty-state"><div className="empty-icon">◷</div><strong>No check-ins on this date</strong><span>Choose another date to view attendance history.</span></div>}
      <div className="table-foot"><span>{data?.total ?? 0} check-in{data?.total === 1 ? "" : "s"}</span><span>One check-in per student per school day</span></div>
    </Card>
  </ProtectedShell>;
}
