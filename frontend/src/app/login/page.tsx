"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { saveSession } from "@/lib/session";
import { Button } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await api.login(email, password);
      saveSession(result.access_token, result.user);
      router.replace(result.user.role === "MANAGER" ? "/manager/dashboard" : "/parent/dashboard");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign in. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-decoration decoration-one" /><div className="login-decoration decoration-two" />
      <section className="login-panel">
        <div className="brand login-brand"><span className="brand-mark">S</span><span><strong>Schoolly</strong><small>ATTENDANCE PORTAL</small></span></div>
        <div className="login-copy"><div className="eyebrow">WELCOME BACK</div><h1>Your school day,<br /><span>all in one place.</span></h1><p>Sign in to see attendance, students, and the moments that matter.</p></div>
        <form className="login-form" onSubmit={submit}>
          <label>Email address<input autoComplete="username" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@school.com" required /></label>
          <label>Password<input autoComplete="current-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required /></label>
          {error && <div className="error-message" role="alert">{error}</div>}
          <Button type="submit" disabled={busy} className="login-submit">{busy ? "Signing in…" : "Sign in securely"}<span>→</span></Button>
        </form>
        <div className="login-foot"><span className="secure-icon">✓</span>Private and secure access for your school community</div>
      </section>
      <aside className="login-aside"><div className="aside-orb orb-a" /><div className="aside-orb orb-b" />
        <div className="aside-content"><div className="aside-kicker"><span /> LIVE SCHOOL ATTENDANCE</div><h2>Every arrival<br />counts.</h2><p>Keep your school and families connected with a clear view of the day.</p>
          <div className="aside-preview"><div className="preview-head"><div><span className="preview-label">TODAY’S CHECK-INS</span><strong>Morning arrivals</strong></div><span className="live-pill"><i /> LIVE</span></div>
            <div className="preview-row"><div className="preview-person p-one">AA</div><div className="preview-name"><strong>Ahmed Ali</strong><small>Grade 5A · 07:30 AM</small></div><span className="preview-check">✓</span></div>
            <div className="preview-row"><div className="preview-person p-two">MH</div><div className="preview-name"><strong>Mariam Hassan</strong><small>Grade 3B · 07:36 AM</small></div><span className="preview-check">✓</span></div>
          </div>
        </div>
        <div className="aside-footer">A calmer way to start the school day <span>✳</span></div>
      </aside>
    </main>
  );
}
