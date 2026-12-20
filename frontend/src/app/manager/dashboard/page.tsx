"use client";

import { useCallback, useEffect, useState } from "react";
import { ProtectedShell } from "@/components/protected-shell";
import { Badge, Card, ErrorMessage, Loading, PageHeading } from "@/components/ui";
import { api } from "@/lib/api";
import type { AttendanceRecord, AttendanceSummary } from "@/types";

function timeOf(value: string) {
  return new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

export default function ManagerDashboardPage() {
  const [summary, setSummary] = useState<AttendanceSummary | null>(null);
  const [rows, setRows] = useState<AttendanceRecord[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [stats, attendance] = await Promise.all([api.attendanceSummary(), api.attendanceToday()]);
      setSummary(stats);
      setRows(attendance);
      setError("");
      setLastUpdated(new Date());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load attendance data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 4000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  return <ProtectedShell role="MANAGER">
    <PageHeading eyebrow="SCHOOL OVERVIEW" title="Good morning" description="Here’s how attendance is shaping up across your school today." action={<div className="live-status"><span className="live-dot" />Live updates <span className="live-divider">·</span> every 4 sec</div>} />
    {error && <ErrorMessage>{error}</ErrorMessage>}
    <section className="stats-grid">
      <Card className="stat-card"><div className="stat-top"><span>Total students</span><span className="stat-icon stat-blue">♙</span></div><strong className="stat-value">{summary?.total_students ?? "—"}</strong><small>Registered at your school</small></Card>
      <Card className="stat-card"><div className="stat-top"><span>Present today</span><span className="stat-icon stat-green">✓</span></div><strong className="stat-value">{summary?.present_students ?? "—"}</strong><small className="positive-copy">Checked in so far</small></Card>
      <Card className="stat-card"><div className="stat-top"><span>Absent today</span><span className="stat-icon stat-amber">◷</span></div><strong className="stat-value">{summary?.absent_students ?? "—"}</strong><small>Not yet checked in</small></Card>
      <Card className="stat-card"><div className="stat-top"><span>Attendance rate</span><span className="stat-icon stat-violet">↗</span></div><strong className="stat-value">{summary ? `${summary.attendance_percentage}%` : "—"}</strong><small>Of all registered students</small></Card>
    </section>

    <Card className="section-card">
      <div className="section-head"><div><div className="eyebrow">LIVE REGISTER</div><h2>Today’s attendance</h2><p>New check-ins appear automatically as students arrive.</p></div><Badge tone="green">{rows.length} present</Badge></div>
      {loading && rows.length === 0 ? <Loading label="Loading today’s register…" /> : rows.length === 0 ? <div className="empty-state"><div className="empty-icon">◷</div><strong>No arrivals yet</strong><span>New attendance will show here when a student checks in.</span></div> :
        <div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>STUDENT NUMBER</th><th>CLASS</th><th>CHECK-IN TIME</th><th>STATUS</th></tr></thead><tbody>
          {rows.map((row, index) => <tr key={row.id}><td><div className="student-cell"><div className={`student-avatar avatar-color-${index % 4}`}>{row.student_name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</div><strong>{row.student_name}</strong></div></td><td>{row.student_number}</td><td>{row.class_name}</td><td className="time-cell">{timeOf(row.check_in_at)}</td><td><Badge tone="green">Present</Badge></td></tr>)}
        </tbody></table></div>}
      <div className="table-foot"><span>{lastUpdated ? `Last refreshed ${timeOf(lastUpdated.toISOString())}` : "Connecting to attendance service…"}</span><span>Live polling enabled</span></div>
    </Card>
    <div className="dashboard-note"><span>✦</span> Attendance is recorded once per student per school day. The first check-in time is preserved.</div>
  </ProtectedShell>;
}
