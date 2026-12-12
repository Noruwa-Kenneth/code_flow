"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import CodeFlowWorkspace from "@/components/workspace/CodeFlowWorkspace";
import type { WorkspaceMode } from "@/types/workspace";

const workspaceModes: WorkspaceMode[] = ["javascript", "typescript", "html-css", "backend", "react", "sql"];

export default function WorkspacePage() {
  return (
    <Suspense fallback={<main className="app-shell"><p className="empty-state">Opening CodeFlow workspace…</p></main>}>
      <WorkspaceRoute />
    </Suspense>
  );
}

function WorkspaceRoute() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedMode = searchParams.get("mode");
  const initialMode = workspaceModes.includes(requestedMode as WorkspaceMode)
    ? (requestedMode as WorkspaceMode)
    : "html-css";

  return <CodeFlowWorkspace initialMode={initialMode} onBack={() => router.push("/")} />;
}