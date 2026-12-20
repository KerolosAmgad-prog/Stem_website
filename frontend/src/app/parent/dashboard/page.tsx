"use client";

import { useCallback, useEffect, useState } from "react";
import { ProtectedShell } from "@/components/protected-shell";
import { Badge, Card, ErrorMessage, Loading, PageHeading } from "@/components/ui";
import { api, imageUrl } from "@/lib/api";
import { readSession } from "@/lib/session";
import type { AttendancePage, ParentToday, Student } from "@/types";

interface ChildCardData { child: Student; today: ParentToday; recent: AttendancePage }
function timeOf(value: string | null) { return value ? new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(new Date(value)) : "—"; }
function dateOf(value: string) { return new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(new Date(`${value}T12:00:00`)); }

export default function ParentDashboardPage() {
  const [name, setName] = useState("there");
  const [children, setChildren] = useState<ChildCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const linkedChildren = await api.children();
      const statuses = await Promise.all(linkedChildren.map(async (child) => {
        const [today, recent] = await Promise.all([api.childToday(child.id), api.childHistory(child.id)]);
        return { child, today, recent };
      }));
      setChildren(statuses);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load your children’s attendance.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    setName(readSession()?.user.full_name.split(" ")[0] ?? "there");
    void refresh();
    const timer = window.setInterval(() => void refresh(), 4000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  return <ProtectedShell role="PARENT">
    <PageHeading eyebrow="FAMILY ATTENDANCE" title={`Welcome, ${name}`} description="Here’s the latest attendance update for your family." action={<div className="live-status"><span className="live-dot" />Updates every 4 sec</div>} />
    {error && <ErrorMessage>{error}</ErrorMessage>}
    {loading ? <Loading label="Loading your children’s attendance…" /> : children.length === 0 ? <Card className="empty-card"><div className="empty-icon">♧</div><h2>No linked children yet</h2><p>When the school links a student to your account, their attendance will appear here.</p></Card> :
      <div className="parent-child-list">{children.map(({ child, today, recent }) => <Card className="child-card" key={child.id}>
        <div className="child-card-head"><div className="child-profile">{imageUrl(child.profile_image) ? <img src={imageUrl(child.profile_image)!} alt="" /> : <div className="student-avatar avatar-color-2">{child.first_name[0]}{child.last_name[0]}</div>}<div><h2>{child.first_name} {child.last_name}</h2><p>{child.class_name} <span>·</span> {child.student_number}</p></div></div>
          <Badge tone={today.status === "PRESENT" ? "green" : "amber"}>{today.status === "PRESENT" ? "Present today" : "Not recorded"}</Badge></div>
        <div className="today-highlight"><div className={`today-icon ${today.status === "PRESENT" ? "checked" : "unchecked"}`}>{today.status === "PRESENT" ? "✓" : "◷"}</div><div><span className="eyebrow">TODAY’S CHECK-IN</span><strong>{today.status === "PRESENT" ? timeOf(today.check_in_at) : "Not recorded yet"}</strong><small>{today.status === "PRESENT" ? "Your child is checked in for today." : "We’ll update this when your child arrives."}</small></div><div className="today-date">{dateOf(today.attendance_date)}</div></div>
        <div className="recent-head"><div><div className="eyebrow">RECENT ACTIVITY</div><h3>Attendance history</h3></div><a className="text-link" href={`/parent/attendance?student=${child.id}`}>View all <span>→</span></a></div>
        {recent.items.length ? <div className="recent-list">{recent.items.slice(0, 3).map((record) => <div className="recent-row" key={record.id}><div className="recent-calendar">✓</div><div><strong>{dateOf(record.attendance_date)}</strong><small>{record.class_name}</small></div><span>{timeOf(record.check_in_at)}</span></div>)}</div> : <div className="history-empty">No past check-ins to show.</div>}
      </Card>)}</div>}
  </ProtectedShell>;
}
