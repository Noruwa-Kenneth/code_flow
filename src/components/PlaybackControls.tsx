"use client";

import { FastForward, Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";

const speeds = [0.5, 1, 2, 3];

type Props = {
  isPlaying: boolean;
  currentStep: number;
  totalSteps: number;
  speed: number;
  progress: number;
  onTogglePlay: () => void;
  onStepForward: () => void;
  onStepBackward: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  onRunFull: () => void;
};

export default function PlaybackControls({ isPlaying, currentStep, totalSteps, speed, progress, onTogglePlay, onStepForward, onStepBackward, onReset, onSpeedChange, onRunFull }: Props) {
  const hasSteps = totalSteps > 0;
  return (
    <div style={{ padding: "12px 14px", borderTop: "1px solid var(--line)", background: "var(--panel2)" }}>
      <div aria-label="Walkthrough progress" style={{ height: 5, borderRadius: 99, overflow: "hidden", background: "#2a3442" }}>
        <div style={{ width: `${progress}%`, height: "100%", background: "var(--lime)", transition: "width 180ms ease" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", margin: "5px 1px 10px", color: "var(--muted)", fontSize: 10 }}><span>{hasSteps ? `Step ${currentStep + 1}` : "No steps yet"}</span><span>{totalSteps} total steps</span></div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 9 }}>
        <div className="head-actions">
          <button className="btn" onClick={onReset} disabled={!hasSteps} title="Restart from the first step" aria-label="Restart walkthrough"><RotateCcw size={13} /></button>
          <button className="btn" onClick={onStepBackward} disabled={!hasSteps || currentStep === 0} title="Step backward" aria-label="Step backward"><SkipBack size={13} /></button>
          <button className="btn btn-primary" onClick={onTogglePlay} disabled={!hasSteps} title={isPlaying ? "Pause playback" : "Play walkthrough"} aria-label={isPlaying ? "Pause walkthrough" : "Play walkthrough"}>{isPlaying ? <Pause size={13} /> : <Play size={13} fill="currentColor" />}</button>
          <button className="btn" onClick={onStepForward} disabled={!hasSteps || currentStep >= totalSteps - 1} title="Step forward" aria-label="Step forward"><SkipForward size={13} /></button>
          <button className="btn" onClick={onRunFull} disabled={!hasSteps} title="Show the complete final preview" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><FastForward size={13} /> Run Full</button>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4, color: "var(--muted)", fontSize: 10 }}><span style={{ marginRight: 3 }}>Speed</span>{speeds.map((option) => <button key={option} className={option === speed ? "btn btn-primary" : "btn"} onClick={() => onSpeedChange(option)} disabled={!hasSteps} style={{ minWidth: 37, padding: "4px 6px", fontSize: 9 }}>{option}x</button>)}</div>
      </div>
    </div>
  );
}
