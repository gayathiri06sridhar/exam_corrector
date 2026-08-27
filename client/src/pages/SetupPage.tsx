import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { ArrowLeft, Check, FileText, FileUp, Gauge, Save, Sparkles } from "lucide-react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import { formatFileSize, toDataUrl, useExamWorkflow } from "@/lib/exam-workflow";
import { WorkflowLoading } from "@/components/WorkflowLoading";
import { trpc } from "@/lib/trpc";

const strictnessOptions = [
  { value: "easy" as const, label: "Easy", code: "ε", detail: "Credit conceptual understanding; be more forgiving of informal notation." },
  { value: "medium" as const, label: "Medium", code: "μ", detail: "Balance method, accuracy, and clear communication." },
  { value: "strict" as const, label: "Strict", code: "τ", detail: "Require precise terminology, evidence, and formal steps." },
];

export default function SetupPage() {
  const [, setLocation] = useLocation();
  const { data, access, isPreparingWorkspace, refresh } = useExamWorkflow();
  const updateConfig = trpc.workflow.updateConfig.useMutation();
  const uploadFile = trpc.workflow.uploadFile.useMutation();
  const [subject, setSubject] = useState("");
  const [strictness, setStrictness] = useState<"easy" | "medium" | "strict">("medium");
  const [criteria, setCriteria] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");

  useEffect(() => {
    if (!data) return;
    setSubject(data.workflow.subject);
    setStrictness(data.workflow.strictness);
    setCriteria(data.workflow.markingCriteria ?? "");
  }, [data]);

  if (isPreparingWorkspace || !data || !access) return <WorkflowLoading label="Loading question-paper configuration" />;
  const currentPaper = data.files.find(file => file.id === data.workflow.questionPaperFileId);
  const isSaving = updateConfig.isPending || uploadFile.isPending;

  const chooseFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;
    if (file.size > 5 * 1024 * 1024 || !["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFileError("Use a PDF, JPG, PNG, or WEBP file smaller than 5 MB.");
      return;
    }
    setFileError("");
    setSelectedFile(file);
  };

  const saveConfiguration = async (event: FormEvent) => {
    event.preventDefault();
    if (!subject.trim()) return toast.error("Add a subject before continuing.");
    if (!selectedFile && !currentPaper) return toast.error("Select the question paper before continuing.");
    try {
      await updateConfig.mutateAsync({ ...access, subject: subject.trim(), strictness, markingCriteria: criteria.trim() || undefined });
      if (selectedFile) {
        const dataUrl = await toDataUrl(selectedFile);
        await uploadFile.mutateAsync({ ...access, kind: "question_paper", originalName: selectedFile.name, mimeType: selectedFile.type, dataUrl });
      }
      await refresh();
      toast.success("Question-paper configuration saved.");
      setLocation("/students");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The question paper could not be stored.");
    }
  };

  return (
    <section className="setup-page">
      <Link className="back-link" href="/dashboard"><ArrowLeft size={16} /> Command Center</Link>
      <div className="page-heading compact"><div><div className="page-kicker"><span>02</span><i /> Source calibration</div><h1>Paper<br /><em>Setup.</em></h1></div><div className="technical-side-note"><Gauge size={18} /> SET EVALUATION SIGNAL</div></div>
      <p className="lead-copy">Upload the assessment source, establish the subject context, and choose the level of tolerance the review engine should simulate.</p>
      <form onSubmit={saveConfiguration} className="setup-layout">
        <article className="blueprint-panel source-panel">
          <div className="panel-label">INPUT A / QUESTION SOURCE</div><h2>Question paper</h2>
          <label className={`file-dropzone ${selectedFile || currentPaper ? "has-file" : ""}`}>
            <input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={chooseFile} />
            <div className="file-orbit"><FileUp size={28} /></div>
            <div>{selectedFile || currentPaper ? <><strong>{selectedFile?.name ?? currentPaper?.originalName}</strong><span>{selectedFile ? formatFileSize(selectedFile.size) : "stored in the assessment workspace"}</span></> : <><strong>Select question source</strong><span>PDF / JPG / PNG / WEBP · maximum 5 MB</span></>}</div>
            <b>{selectedFile || currentPaper ? "CHANGE" : "BROWSE"}</b>
          </label>
          {fileError ? <p className="form-error">{fileError}</p> : null}
          <div className="field-block"><label htmlFor="subject">Subject <span>REQUIRED</span></label><input id="subject" value={subject} onChange={event => setSubject(event.target.value)} placeholder="e.g. Advanced Calculus" required /></div>
          <div className="field-block"><label htmlFor="criteria">Marking criteria <span>OPTIONAL / ENABLES STRUCTURED AI REVIEW</span></label><textarea id="criteria" value={criteria} onChange={event => setCriteria(event.target.value)} placeholder="Paste concise marking criteria or key solution points. The prototype otherwise uses deterministic feedback." rows={5} /></div>
          <div className="storage-notice"><FileText size={16} /><span>Selected files are sent to server-side storage. Only protected file metadata is saved with this workflow.</span></div>
        </article>
        <article className="blueprint-panel settings-panel">
          <div className="panel-label">INPUT B / REVIEW TOLERANCE</div><h2>Evaluation settings</h2><p>Choose the expected reviewing posture for this assessment.</p>
          <fieldset className="strictness-fieldset"><legend>Strictness level</legend>{strictnessOptions.map(option => <label key={option.value} className={`strictness-option ${strictness === option.value ? "selected" : ""}`}><input type="radio" name="strictness" checked={strictness === option.value} onChange={() => setStrictness(option.value)} /><span className="strictness-code">{option.code}</span><span><b>{option.label}</b><small>{option.detail}</small></span>{strictness === option.value ? <Check size={17} /> : null}</label>)}</fieldset>
          <div className="ai-note"><Sparkles size={17} /><div><b>Structured review connection</b><p>When extracted answer content and marking criteria are present, the server requests schema-constrained teacher feedback. Otherwise, the prototype supplies deterministic results.</p></div></div>
          <button disabled={isSaving} type="submit" className="technical-primary-button setup-save">{isSaving ? "Saving assessment signal…" : <><Save size={17} /> Save and continue</>}</button>
        </article>
      </form>
    </section>
  );
}
