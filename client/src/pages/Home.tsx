import { FormEvent, useEffect, useState } from "react";
import { ArrowUpRight, Braces, GraduationCap, ScanLine } from "lucide-react";
import { useLocation } from "wouter";
import { usePrototypeSession } from "@/contexts/PrototypeSessionContext";

export default function Home() {
  const [, setLocation] = useLocation();
  const { session, signIn } = usePrototypeSession();
  const [teacherName, setTeacherName] = useState("");
  const [teacherEmail, setTeacherEmail] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (session) setLocation("/dashboard");
  }, [session, setLocation]);

  useEffect(() => {
    const isSampleSessionRequested = new URLSearchParams(window.location.search).get("mode") === "demo";
    if (!session && isSampleSessionRequested) {
      signIn({ teacherName: "Dr. Asha Raman", teacherEmail: "teacher@prototype.local" });
    }
  }, [session, signIn]);

  if (session) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!teacherEmail.includes("@")) {
      setError("Enter a valid school or institution email to start a simulated session.");
      return;
    }
    signIn({ teacherName, teacherEmail });
    setLocation("/dashboard");
  };

  return (
    <div className="sign-in-page">
      <div className="formula formula-one">∫<sub>0</sub><sup>1</sup> f(x) dx</div>
      <div className="formula formula-two">y = mx + c</div>
      <div className="formula formula-three">Σ score<sub>i</sub> / n</div>
      <div className="wireframe wireframe-cyan" aria-hidden="true" />
      <div className="wireframe wireframe-pink" aria-hidden="true" />

      <header className="sign-in-brand">
        <div className="brand-mark"><GraduationCap size={20} /></div>
        <div><p className="eyebrow">Assessment systems</p><p className="brand-name">Exam Corrector</p></div>
      </header>

      <main className="sign-in-layout">
        <section className="sign-in-intro">
          <div className="page-kicker"><span>α.01</span><i /> Teacher workspace</div>
          <h1>Assess answers<br /><em>with a clearer</em><br />signal.</h1>
          <p>Set up papers, organize submissions, and review structured evaluation signals in one deliberate workflow.</p>
          <div className="signal-list" aria-label="Product capabilities">
            <div><ScanLine size={17} /><span>Staged assessment pipeline</span></div>
            <div><Braces size={17} /><span>Structured teacher review</span></div>
          </div>
        </section>

        <section className="sign-in-card" aria-labelledby="sign-in-title">
          <div className="card-corner">SIMULATION<br />READY</div>
          <p className="eyebrow">Secure prototype access</p>
          <h2 id="sign-in-title">Enter workspace</h2>
          <p className="muted-copy">This demonstration stores a local session in this browser. No institutional login is required.</p>
          <form onSubmit={handleSubmit} className="technical-form">
            <label htmlFor="teacher-name">Teacher name <span>OPTIONAL</span></label>
            <input id="teacher-name" value={teacherName} onChange={event => setTeacherName(event.target.value)} placeholder="e.g. Dr. Asha Raman" autoComplete="name" />
            <label htmlFor="teacher-email">Institutional email <span>REQUIRED</span></label>
            <input id="teacher-email" value={teacherEmail} onChange={event => setTeacherEmail(event.target.value)} placeholder="teacher@institution.edu" type="email" autoComplete="email" required />
            {error ? <p className="form-error" role="alert">{error}</p> : null}
            <button className="technical-primary-button" type="submit">Start simulated session <ArrowUpRight size={18} /></button>
            <a className="sample-session-link" href="/?mode=demo">Try a sample session <ArrowUpRight size={14} /></a>
          </form>
        </section>
      </main>

      <footer className="sign-in-footer"><span>LOCAL SESSION / V1</span><span>OCR → ANALYSIS → REVIEW</span></footer>
    </div>
  );
}
