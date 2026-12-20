"use client";

import { useEffect, useState } from "react";
import { ProtectedShell } from "@/components/protected-shell";
import { Badge, Card, ErrorMessage, PageHeading } from "@/components/ui";
import { api } from "@/lib/api";
import type { AttendancePage as AttendancePageType, Student } from "@/types";

function timeOf(value: string) { return new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(new Date(value)); }
function dateOf(value: string) { return new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", day: "numeric" }).format(new Date(`${value}T12:00:00`)); }

export default function ParentAttendancePage() {
  const [children, setChildren] = useState<Student[]>([]);
  const [selected, setSelected] = useState("");
  const [history, setHistory] = useState<AttendancePageType | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const requestedStudent = new URLSearchParams(window.location.search).get("student");
    api.children().then((list) => {
      setChildren(list);
      setSelected((old) => list.some((child) => child.id === requestedStudent) ? requestedStudent! : old || list[0]?.id || "");
    }).catch((cause) => setError(cause instanceof Error ? cause.message : "Could not load your children."));
  }, []);

  useEffect(() => {
    if (!selected) { setHistory(null); return; }
    let alive = true;
    api.childHistory(selected).then((data) => { if (alive) { setHistory(data); setError(""); } }).catch((cause) => { if (alive) setError(cause instanceof Error ? cause.message : "Could not load attendance history."); });
    return () => { alive = false; };
  }, [selected]);

  const currentChild = children.find((child) => child.id === selected);
  return <ProtectedShell role="PARENT">
    <PageHeading eyebrow="FAMILY ATTENDANCE" title="Attendance history" description="Review your child’s check-in dates and arrival times." />
    {error && <ErrorMessage>{error}</ErrorMessage>}
    <Card className="section-card">
      <div className="directory-toolbar"><div><div className="eyebrow">LINKED STUDENTS</div><h2>{currentChild ? `${currentChild.first_name} ${currentChild.last_name}` : "Select a child"}</h2></div>
        {children.length > 1 && <label className="date-filter">Child<select value={selected} onChange={(event) => setSelected(event.target.value)}>{children.map((child) => <option key={child.id} value={child.id}>{child.first_name} {child.last_name}</option>)}</select></label>}
      </div>
      {!currentChild ? <div className="empty-state"><div className="empty-icon">◷</div><strong>No attendance history</strong><span>History appears after your child has checked in.</span></div> : history?.items.length ? <div className="table-wrap"><table><thead><tr><th>DATE</th><th>STUDENT</th><th>CLASS</th><th>CHECK-IN TIME</th><th>STATUS</th></tr></thead><tbody>{history.items.map((row) => <tr key={row.id}><td>{dateOf(row.attendance_date)}</td><td><strong>{row.student_name}</strong></td><td>{row.class_name}</td><td className="time-cell">{timeOf(row.check_in_at)}</td><td><Badge tone="green">Present</Badge></td></tr>)}</tbody></table></div> : <div className="empty-state"><div className="empty-icon">◷</div><strong>No attendance history</strong><span>History appears after your child has checked in.</span></div>}
      <div className="table-foot"><span>{history?.total ?? 0} recorded check-ins</span><span>Only your linked children are shown</span></div>
    </Card>
  </ProtectedShell>;
}
