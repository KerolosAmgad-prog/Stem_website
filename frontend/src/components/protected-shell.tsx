"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { clearSession, readSession } from "@/lib/session";
import type { Role, User } from "@/types";

const managerLinks = [
  ["Overview", "/manager/dashboard", "◫"],
  ["Students", "/manager/students", "♙"],
  ["Attendance", "/manager/attendance", "◷"],
] as const;
const parentLinks = [
  ["My children", "/parent/dashboard", "♧"],
  ["Attendance history", "/parent/attendance", "◷"],
] as const;

export function ProtectedShell({ role, children }: { role: Role; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const session = readSession();
    if (!session) {
      router.replace("/login");
      return;
    }
    if (session.user.role !== role) {
      router.replace(session.user.role === "MANAGER" ? "/manager/dashboard" : "/parent/dashboard");
      return;
    }
    setUser(session.user);
    setReady(true);
  }, [role, router]);

  const links = role === "MANAGER" ? managerLinks : parentLinks;
  function logout() {
    clearSession();
    router.replace("/login");
  }

  if (!ready) return <div className="page-loading">Loading your school workspace…</div>;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" href={role === "MANAGER" ? "/manager/dashboard" : "/parent/dashboard"}>
          <span className="brand-mark">S</span>
          <span><strong>Schoolly</strong><small>ATTENDANCE PORTAL</small></span>
        </Link>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {links.map(([label, href, icon]) => (
            <Link key={href} className={`nav-link ${pathname === href ? "active" : ""}`} href={href}>
              <span className="nav-icon">{icon}</span>{label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><span className="help-dot" />
            <div><strong>Attendance is live</strong><small>Updates every few seconds</small></div>
          </div>
          <button className="nav-link logout-button" onClick={logout}><span className="nav-icon">↪</span>Sign out</button>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumb">School portal <span>/</span> {role === "MANAGER" ? "Manager" : "Parent"}</div>
          <div className="top-user"><div className="avatar">{user?.full_name.slice(0, 1).toUpperCase()}</div>
            <div><strong>{user?.full_name}</strong><small>{role === "MANAGER" ? "School manager" : "Parent account"}</small></div>
            <button className="mobile-logout" onClick={logout}>Sign out</button>
          </div>
        </header>
        <main className="content-area">{children}</main>
      </div>
    </div>
  );
}
