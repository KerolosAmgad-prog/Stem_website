"use client";

import { FormEvent, useEffect, useState } from "react";
import { ProtectedShell } from "@/components/protected-shell";
import { Badge, Button, Card, ErrorMessage, PageHeading } from "@/components/ui";
import { api, imageUrl } from "@/lib/api";
import type { Student } from "@/types";

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<Student | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadStudents(term = search) {
    try { setStudents(await api.students(term)); setError(""); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load students."); }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => void loadStudents(search), 220);
    return () => window.clearTimeout(timer);
  }, [search]);

  async function addStudent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setBusy(true);
    setError("");
    const form = new FormData(formElement);
    const image = form.get("image");
    try {
      const student = await api.createStudent({
        student_number: String(form.get("student_number")),
        first_name: String(form.get("first_name")),
        last_name: String(form.get("last_name")),
        class_name: String(form.get("class_name")),
        profile_image: null,
      });
      if (image instanceof File && image.size > 0) await api.uploadStudentImage(student.id, image);
      setShowForm(false);
      formElement.reset();
      await loadStudents("");
      setSearch("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not add this student.");
    } finally { setBusy(false); }
  }

  return <ProtectedShell role="MANAGER">
    <PageHeading eyebrow="SCHOOL DIRECTORY" title="Students" description="Manage your student register and view individual student details." action={<Button onClick={() => setShowForm((value) => !value)}>{showForm ? "Close form" : "+ Add student"}</Button>} />
    {error && <ErrorMessage>{error}</ErrorMessage>}
    {showForm && <Card className="form-card"><div className="section-head compact-head"><div><h2>Register a student</h2><p>Enter the student’s school details. A display image is optional.</p></div></div>
      <form className="student-form" onSubmit={addStudent}>
        <label>First name<input name="first_name" required maxLength={100} /></label><label>Last name<input name="last_name" required maxLength={100} /></label>
        <label>Student number<input name="student_number" required maxLength={50} /></label><label>Class<input name="class_name" required maxLength={100} /></label>
        <label className="file-field">Profile image <span>JPEG, PNG, WebP · up to 5 MB</span><input name="image" type="file" accept="image/jpeg,image/png,image/webp" /></label>
        <div className="form-actions"><Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button><Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save student"}</Button></div>
      </form>
    </Card>}
    <Card className="section-card directory-card">
      <div className="directory-toolbar"><div><div className="eyebrow">REGISTER</div><h2>All students <span className="count-chip">{students.length}</span></h2></div><label className="search-box"><span>⌕</span><input aria-label="Search students" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, class or number" /></label></div>
      {students.length === 0 ? <div className="empty-state"><div className="empty-icon">♙</div><strong>{search ? "No matching students" : "No students registered"}</strong><span>{search ? "Try another name, class, or student number." : "Add a student to start building your register."}</span></div> :
        <div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>STUDENT NUMBER</th><th>CLASS</th><th>PROFILE</th><th /></tr></thead><tbody>{students.map((student, index) => <tr key={student.id}>
          <td><div className="student-cell">{imageUrl(student.profile_image) ? <img className="student-avatar" src={imageUrl(student.profile_image)!} alt="" /> : <div className={`student-avatar avatar-color-${index % 4}`}>{student.first_name[0]}{student.last_name[0]}</div>}<strong>{student.first_name} {student.last_name}</strong></div></td>
          <td>{student.student_number}</td><td>{student.class_name}</td><td><Badge tone={student.profile_image ? "blue" : "neutral"}>{student.profile_image ? "Image added" : "No image"}</Badge></td>
          <td><Button variant="ghost" className="small-button" onClick={() => setSelected(student)}>Details <span>→</span></Button></td>
        </tr>)}</tbody></table></div>}
      <div className="table-foot"><span>Showing {students.length} students</span><span>Search updates as you type</span></div>
    </Card>
    {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><Card className="student-detail" onClick={(event) => event.stopPropagation()}>
      <button className="modal-close" aria-label="Close details" onClick={() => setSelected(null)}>×</button>
      <div className="detail-avatar-wrap">{imageUrl(selected.profile_image) ? <img src={imageUrl(selected.profile_image)!} alt={`${selected.first_name} ${selected.last_name}`} /> : <div className="student-avatar avatar-color-0">{selected.first_name[0]}{selected.last_name[0]}</div>}</div>
      <div className="eyebrow">STUDENT DETAILS</div><h2>{selected.first_name} {selected.last_name}</h2><p>{selected.class_name}</p>
      <div className="detail-meta"><span>Student number</span><strong>{selected.student_number}</strong></div><Button variant="secondary" onClick={() => setSelected(null)}>Done</Button>
    </Card></div>}
  </ProtectedShell>;
}
