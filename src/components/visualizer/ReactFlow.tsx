"use client";

import { AnimatePresence, motion } from "motion/react";
import { Braces, MousePointer2, RefreshCw, Sparkles } from "lucide-react";
import type { ReactSnapshot } from "@/lib/trace";
import type { ReactScenario } from "@/engines/react/react-explainer";

const stages: { key: ReactSnapshot["phase"]; label: string }[] = [
  { key: "imports", label: "Imports" },
  { key: "types", label: "Types + props" },
  { key: "state", label: "State" },
  { key: "event", label: "Event" },
  { key: "render", label: "JSX render" },
  { key: "update", label: "Re-render" },
];
const scenarioLabel: Record<ReactScenario, string> = { preview: "COMPONENT PREVIEW", "submit-valid": "VALID SUBMIT", "submit-empty": "EMPTY SUBMIT" };
const phaseIndex = (phase?: ReactSnapshot["phase"]) => phase === "condition" ? 3 : Math.max(0, stages.findIndex((stage) => stage.key === phase));

export default function ReactFlow({ snapshot, scenario }: { snapshot?: ReactSnapshot; scenario: ReactScenario }) {
  const activeIndex = phaseIndex(snapshot?.phase);
  const titleValue = snapshot?.state.title;
  const messageValue = snapshot?.state.message;
  return (
    <article className="panel react-flow">
      <div className="panel-head"><div className="panel-title"><Sparkles size={15} /> React render flow</div><span className="chip">{scenarioLabel[scenario]}</span></div>
      <div className="react-track-area">
        <div className="react-track"><span className="react-track-line" /><motion.span className="react-packet" animate={{ left: `${activeIndex * 20}%` }} transition={{ type: "spring", stiffness: 170, damping: 22 }}><Braces size={13} /> {stages[activeIndex]?.label ?? "Component"}</motion.span></div>
        <div className="react-stages">{stages.map((stage, index) => <div className={snapshot && index <= activeIndex ? "react-stage active" : "react-stage"} key={stage.key}><span>{index + 1}</span><small>{stage.label}</small></div>)}</div>
      </div>
      <div className="react-preview-shell">
        <div className="react-preview-title"><span>COMPONENT PREVIEW</span><span><RefreshCw size={11} /> state drives this UI</span></div>
        <AnimatePresence mode="wait">
          <motion.div className="react-demo-card" key={`${scenario}-${snapshot?.phase ?? "start"}-${snapshot?.view ?? "empty"}`} initial={{ opacity: 0, y: 10, scale: .985 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: .22 }}>
            <div className="react-demo-heading">TaskForm <span>React component</span></div>
            <label htmlFor="react-sim-input">Task title</label>
            <input id="react-sim-input" readOnly value={typeof titleValue === "string" ? titleValue : scenario === "submit-valid" && !snapshot ? "Ship release" : ""} placeholder="What needs doing?" />
            <button type="button" className="react-demo-button"><MousePointer2 size={13} /> Add task</button>
            <AnimatePresence mode="wait">{typeof messageValue === "string" && messageValue ? <motion.p className={scenario === "submit-empty" ? "react-demo-message warning" : "react-demo-message"} key={messageValue} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>{messageValue}</motion.p> : null}</AnimatePresence>
          </motion.div>
        </AnimatePresence>
        <div className="react-component-tree"><b>{snapshot?.component ?? "TaskForm"}</b><span>└─ form</span><span>　├─ label + input</span><span>　├─ submit button</span><span>　└─ status message (conditional)</span></div>
      </div>
      <div className="react-flow-note">{snapshot?.view ?? "Step through the component to see props, state, event handlers, and JSX output."}</div>
      <div className="react-flow-safety">UI behavior is a guided simulation. CodeFlow does not mount or execute pasted React code.</div>
    </article>
  );
}
