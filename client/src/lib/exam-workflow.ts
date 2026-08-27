import { useEffect, useMemo, useState } from "react";
import { trpc } from "@/lib/trpc";
import { usePrototypeSession } from "@/contexts/PrototypeSessionContext";

export const MAXIMUM_UPLOAD_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_EXAM_FILE_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

export function useExamWorkflow() {
  const { session } = usePrototypeSession();
  const utils = trpc.useUtils();
  const [hasBootstrapped, setHasBootstrapped] = useState(false);
  const access = useMemo(() => session ? ({ workflowId: session.workflowId, workspaceKey: session.workspaceKey }) : null, [session]);
  const query = trpc.workflow.get.useQuery(access ?? { workflowId: "missing-workspace", workspaceKey: "missing-workspace-key" }, { enabled: Boolean(access && hasBootstrapped), retry: false });
  const bootstrap = trpc.workflow.bootstrap.useMutation({
    onSuccess: () => {
      setHasBootstrapped(true);
      utils.workflow.get.invalidate();
    },
  });

  useEffect(() => {
    if (!access || !session || hasBootstrapped || bootstrap.isPending) return;
    bootstrap.mutate({ ...access, teacherName: session.teacherName, teacherEmail: session.teacherEmail });
  }, [access, bootstrap, hasBootstrapped, session]);

  return {
    ...query,
    access,
    isPreparingWorkspace: Boolean(access) && (!hasBootstrapped || query.isLoading || bootstrap.isPending),
    refresh: () => utils.workflow.get.invalidate(),
  };
}

export async function toDataUrl(file: File) {
  if (!ACCEPTED_EXAM_FILE_TYPES.includes(file.type)) {
    throw new Error("Choose a PDF, JPG, PNG, or WEBP file.");
  }
  if (file.size > MAXIMUM_UPLOAD_BYTES) {
    throw new Error("Use a file smaller than 5 MB for this prototype.");
  }
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("The selected file could not be read."));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}
