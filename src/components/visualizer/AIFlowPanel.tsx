"use client";

import type { TraceStep } from "@/lib/trace";
import { AnimatePresence, motion } from "motion/react";

export default function AIFlowPanel({ steps, current, onSelect }: { steps: TraceStep[]; current: number; onSelect: (index: number) => void }) {
  const active = steps[current];
  const visual = active?.aiVisual;
  const path = visual?.path?.length ? visual.path : [visual?.subject || "Source", "State", "Result"];
  return (
    <article className="panel inspect-panel ai-flow-panel" style={{ minHeight: 250 }}>
      <div className="panel-head"><div className="panel-title">AI animation</div><span className="chip">{steps.length} STEPS</span></div>
      <div className="ai-current-scene">
        <div className="ai-scene-heading"><span>STEP {String(current + 1).padStart(2, "0")} · {visual?.action ?? "other"}</span><small>AI-INFERRED · NOT EXECUTED</small></div>
        <AnimatePresence mode="wait">
          <motion.div key={`${active?.line}-${current}`} className="ai-scene-content" initial={{ opacity: 0, y: 10, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.24 }}>
            <h3>{active?.title ?? "Waiting for AI animation"}</h3>
            <div className="ai-motion-track" aria-label={path.join(" then ")}>
              {path.map((stage, index) => <span className="ai-motion-node" key={`${stage}-${index}`}><i />{stage}</span>)}
              {path.length > 1 ? <motion.i className="ai-motion-packet" animate={{ left: ["5%", "95%"] }} transition={{ duration: 1.5, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }} /> : null}
            </div>
            {visual?.action === "branch" ? <div className="ai-branch-scene"><div className="ai-condition-node">{visual.subject || "Condition"}<small>{visual.outcome === "unknown" ? "outcome unknown" : `outcome ${visual.outcome}`}</small></div><span className={visual.outcome === "true" ? "ai-branch active" : "ai-branch"}>True</span><span className={visual.outcome === "false" ? "ai-branch active" : "ai-branch"}>False</span></div> : <div className="ai-state-scene"><span className="ai-state-name">{visual?.subject || "Current state"}</span><motion.div key={`before-${current}`} className="ai-state-value" initial={{ opacity: 0.35, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }}>{visual?.before && visual.before !== "unknown" ? visual.before : "State before: unknown"}</motion.div><motion.span className="ai-state-arrow" animate={{ x: [0, 5, 0] }} transition={{ duration: 0.9, repeat: Infinity }}>→</motion.span><motion.div key={`after-${current}`} className="ai-state-value ai-state-after" initial={{ opacity: 0.35, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 0.12 }}>{visual?.after && visual.after !== "unknown" ? visual.after : "State after: unknown"}</motion.div></div>}
            {active ? <p>{active.explanation}</p> : null}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="inspect-content ai-step-list">
        <div style={{ color: "var(--muted)", fontSize: 10, padding: "2px 4px 8px" }}>Select a step or use playback to animate the AI’s inferred sequence.</div>
        {steps.map((item, index) => (
          <button key={`${item.line}-${index}`} onClick={() => onSelect(index)} aria-current={index === current ? "step" : undefined} style={{ display: "grid", gridTemplateColumns: "36px 1fr", gap: 8, textAlign: "left", padding: "8px 9px", borderRadius: 7, border: `1px solid ${index === current ? "#718958" : "var(--line)"}`, background: index === current ? "#202c19" : "var(--panel2)", color: "var(--text)", cursor: "pointer" }}>
            <span style={{ color: index === current ? "var(--lime)" : "var(--muted)", font: "10px ui-monospace, monospace" }}>L{item.line}</span>
            <span style={{ fontSize: 10, lineHeight: 1.4 }}>{item.title}</span>
          </button>
        ))}
      </div>
      <div style={{ padding: "0 14px 12px", color: "var(--muted)", fontSize: 9 }}>AI-generated state transitions are illustrative; runtime values may differ.</div>
    </article>
  );
}
