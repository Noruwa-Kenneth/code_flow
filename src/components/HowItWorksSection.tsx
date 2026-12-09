"use client";

import React from "react";
import { Code2, Play, ChevronRight } from "lucide-react";

interface StepCard {
  stepNumber: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  highlighted?: boolean;
}

const STEPS: StepCard[] = [
  {
    stepNumber: 1,
    title: "Choose a mode and add code",
    description:
      "Paste a snippet in JavaScript, TypeScript, HTML + CSS + JavaScript, React + TypeScript, Node.js backend, or SQL. Available walkthroughs depend on the selected mode.",
    icon: (
      <Code2
        className="w-6 h-6 text-[rgb(184,242,124)]"
        strokeWidth={1.8}
      />
    ),
  },
  {
    stepNumber: 2,
    title: "Click Explain code",
    description:
      "CodeFlow analyzes your snippet with its manual reader where available, or creates an AI-assisted visual explanation. It does not run your project or connect to live services.",
    icon: (
      <Play
        className="w-6 h-6 text-[rgb(184,242,124)]"
        strokeWidth={1.8}
      />
    ),
  },
  {
    stepNumber: 3,
    title: "Step through the walkthrough",
    description:
      "Use the playback controls to follow highlighted code, explanations, preview changes, and simulated state. What you see depends on the selected code mode.",
    icon: (
      <ChevronRight
        className="w-6 h-6 text-[rgb(184,242,124)]"
        strokeWidth={1.8}
      />
    ),
    highlighted: true,
  },
];

export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="max-w-[1220px] mx-auto px-6 sm:px-10 py-20 lg:py-24"
    >
      {/* Section Header */}
      <div className="text-center max-w-[540px] mx-auto mb-14">
        <h2 className="text-[36px] sm:text-[42px] font-extrabold tracking-[-0.025em] text-white leading-tight">
          How it works
        </h2>
        <p className="text-[14.5px] sm:text-[15px] text-[#7E879A] mt-2.5">
          Three steps from pasted code to a clearer explanation.
        </p>
      </div>

      {/* 3-Card Row with Desktop Connector Lines */}
      <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-5 items-stretch">
        {STEPS.map((step) => (
          <div
            key={step.stepNumber}
            className="relative flex flex-col pt-3.5"
          >
         

            {/* Step Number Pill Straddling Top Edge */}
            <div className="relative z-10 flex justify-center -mb-3.5">
              <span className="w-7 h-7 rounded-full bg-[rgb(184,242,124)] text-[#0D1017] text-[12px] font-extrabold flex items-center justify-center shadow-sm">
                {step.stepNumber}
              </span>
            </div>

            {/* Card Body */}
            <div
              className={`flex-1 rounded-[12px] bg-[#141822] px-7 pt-9 pb-8 text-center flex flex-col items-center transition-colors border border-[#222836] hover:border-[rgb(184,242,124)] `}
            >
              <div className="mb-4 flex items-center justify-center">
                {step.icon}
              </div>

              <h3 className="text-[16px] font-bold text-white mb-3">
                {step.title}
              </h3>

              <p className="text-[13px] text-[#8892A6] leading-[1.65] max-w-[300px]">
                {step.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}