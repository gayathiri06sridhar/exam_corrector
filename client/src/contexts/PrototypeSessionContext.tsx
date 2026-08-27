import { createContext, useContext, useMemo, useState } from "react";

export type SimulatedTeacherSession = {
  teacherName: string;
  teacherEmail: string;
  workflowId: string;
  workspaceKey: string;
};

type SessionContextValue = {
  session: SimulatedTeacherSession | null;
  signIn: (input: Pick<SimulatedTeacherSession, "teacherName" | "teacherEmail">) => void;
  signOut: () => void;
};

const SESSION_STORAGE_KEY = "exam-corrector.simulated-session.v1";
const PrototypeSessionContext = createContext<SessionContextValue | null>(null);

function createId() {
  return crypto.randomUUID();
}

function readSession(): SimulatedTeacherSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as SimulatedTeacherSession;
    if (!session.teacherEmail || !session.workflowId || !session.workspaceKey) return null;
    return session;
  } catch {
    return null;
  }
}

export function PrototypeSessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<SimulatedTeacherSession | null>(readSession);

  const value = useMemo<SessionContextValue>(() => ({
    session,
    signIn: ({ teacherName, teacherEmail }) => {
      const nextSession = {
        teacherName: teacherName.trim() || "Teacher",
        teacherEmail: teacherEmail.trim().toLowerCase(),
        workflowId: createId(),
        workspaceKey: createId(),
      };
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
      setSession(nextSession);
    },
    signOut: () => {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      setSession(null);
    },
  }), [session]);

  return <PrototypeSessionContext.Provider value={value}>{children}</PrototypeSessionContext.Provider>;
}

export function usePrototypeSession() {
  const context = useContext(PrototypeSessionContext);
  if (!context) throw new Error("usePrototypeSession must be used within PrototypeSessionProvider");
  return context;
}
