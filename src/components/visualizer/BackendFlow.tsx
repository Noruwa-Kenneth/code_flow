import { ArrowDown, ArrowUp, Boxes, Globe2, Server } from "lucide-react";
import type { BackendSnapshot } from "@/lib/trace";
import type { BackendScenario } from "@/engines/backend/backend-simulator";

const phaseProgress: Record<BackendSnapshot["phase"], number> = {
  setup: 0,
  request: 8,
  middleware: 30,
  route: 50,
  validation: 65,
  mutation: 78,
  response: 94,
  frontend: 100,
};

const scenarioNames: Record<BackendScenario, string> = {
  health: "GET /health",
  list: "GET /api/tasks",
  "create-valid": "POST /api/tasks · valid",
  "create-invalid": "POST /api/tasks · invalid",
  "login-valid": "POST login · success",
  "login-invalid": "POST login · rejected",
  logout: "POST logout",
};

export default function BackendFlow({ snapshot, scenario }: { snapshot?: BackendSnapshot; scenario: BackendScenario }) {
  const progress = snapshot ? phaseProgress[snapshot.phase] : 0;
  const isResponse = snapshot?.direction === "inbound";
  return (
    <article className="panel backend-flow">
      <div className="panel-head"><div className="panel-title"><Server size={15} /> Request flow</div><span className="chip">{snapshot?.analysisMode === "static" ? "STATIC READ" : snapshot ? scenarioNames[scenario] : "SIMULATION"}</span></div>
      <div className="backend-track-area">
        <div className="backend-track"><span className="backend-track-line" /><span className="backend-packet" style={{ left: `${progress}%` }}>{isResponse ? <ArrowDown size={13} /> : <ArrowUp size={13} />}{snapshot?.method ?? "REQUEST"}</span></div>
        <div className="backend-nodes">
          <div className={snapshot?.phase === "request" || snapshot?.phase === "frontend" ? "backend-node current" : "backend-node"}><Globe2 size={15} /><span>Browser</span></div>
          <div className={snapshot?.phase === "middleware" ? "backend-node current" : "backend-node"}><Boxes size={15} /><span>Middleware</span></div>
          <div className={["route", "validation", "mutation"].includes(snapshot?.phase ?? "") ? "backend-node current" : "backend-node"}><Server size={15} /><span>{snapshot?.routeName === "NestJS controller" ? "Controller" : "Express route"}</span></div>
          <div className={snapshot?.phase === "response" ? "backend-node current" : "backend-node"}><Globe2 size={15} /><span>Response</span></div>
        </div>
        <div className="backend-caption">{snapshot ? `${snapshot.method} ${snapshot.path} · ${snapshot.phase}${snapshot.analysisMode === "static" ? " · source analysis" : ""}` : "Choose a request scenario and run it to animate the journey."}</div>
      </div>
      <div className="backend-data-grid">
        <section className="backend-data-card"><div className="backend-data-title">{snapshot?.analysisMode === "static" ? "REQUEST INPUT REFERENCES" : "REQUEST BODY"}</div><pre>{snapshot?.analysisMode === "static" ? (snapshot.findings?.join("\n") || "No specific request input detected") : JSON.stringify(snapshot?.requestBody ?? {}, null, 2)}</pre></section>
        <section className="backend-data-card"><div className="backend-data-title">{snapshot?.analysisMode === "static" ? "RESPONSE CODE FOUND" : "RESPONSE"}{snapshot?.status ? ` · HTTP ${snapshot.status}` : ""}</div><pre>{snapshot?.analysisMode === "static" ? (snapshot.status ? `HTTP ${snapshot.status} appears in this route. Runtime branch not evaluated.` : "Source analysis does not produce a real response.") : snapshot?.responseBody ? JSON.stringify(snapshot.responseBody, null, 2) : "Waiting for response…"}</pre></section>
      </div>
      <section className="backend-memory"><div className="backend-data-title">{snapshot?.auth ? "AUTHENTICATION STATE" : snapshot?.analysisMode === "static" ? "DETECTED CODE PATTERNS" : "SIMULATED SERVER MEMORY"} {snapshot?.analysisMode !== "static" && !snapshot?.auth ? <span>nextId = {snapshot?.nextId ?? 1}</span> : null}</div>
        {snapshot?.auth ? <><div className="backend-task"><b>STATUS</b><span>{snapshot.auth.signedIn ? "Signed in (mock)" : "Signed out"}</span><span>{snapshot.auth.credentialStatus}</span></div><div className="backend-task"><b>TOKEN</b><span>{snapshot.auth.tokenState === "issued" ? "Mock token issued" : snapshot.auth.tokenState}</span><span>never real</span></div><div className="backend-task"><b>METHOD</b><span>{snapshot.auth.mechanisms.length ? snapshot.auth.mechanisms.join(" · ") : "password"}</span><span>detected</span></div></> : null}
        {snapshot?.analysisMode === "static" && snapshot.findings?.length ? snapshot.findings.map((finding) => <div className="backend-empty" key={finding}>• {finding}</div>) : null}
        {snapshot?.analysisMode === "static" ? <div className="backend-empty">No API request was executed. This panel shows patterns found in source code.</div> : null}
        {!snapshot?.auth && snapshot?.analysisMode !== "static" ? snapshot?.tasks.length ? snapshot.tasks.map((task) => <div className="backend-task" key={task.id}><b>#{task.id}</b><span>{task.title}</span><span>{task.completed ? "done" : "open"}</span></div>) : <div className="backend-empty">No tasks stored yet. A valid POST adds one in this walkthrough.</div> : null}
      </section>
      <div className="backend-safety">{snapshot?.analysisMode === "static" ? "Static source analysis only: runtime branches, database results, and tokens are not evaluated." : "Simulation only: CodeFlow does not start this server, access a database, or send network requests."}</div>
    </article>
  );
}
