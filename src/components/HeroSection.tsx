"use client";

import React from "react";
import Link from "next/link";
import {
  Code2,
  Database,
  Eye,
  GitBranch,
  Layers3,
  Sparkles,
  BookOpen,
  GraduationCap,
  Bug,
  Presentation,
} from "lucide-react";

interface StatItem {
  value: string;
  label: string;
}

type CodeFlowMode =
  | "javascript"
  | "typescript"
  | "html-css"
  | "backend"
  | "react"
  | "sql";

interface StartMode {
  mode: CodeFlowMode;
  short: string;
  title: string;
  topics: string;
  accentColor: string;
}
const START_MODES: StartMode[] = [
  {
    mode: "javascript",
    short: "JS",
    title: "JavaScript",
    topics: "Values · arrays · functions · control flow",
    accentColor: "#ebc625",
  },
  {
    mode: "typescript",
    short: "TS",
    title: "TypeScript",
    topics: "Types · interfaces · functions · classes",
    accentColor: "#7dd3fc",
  },
  {
    mode: "html-css",
    short: "WEB",
    title: "HTML + CSS + JavaScript",
    topics: "Markup · styles · page interactions",
    accentColor: "#c4a4ff",
  },
  {
    mode: "react",
    short: "RE",
    title: "React + TypeScript",
    topics: "Components · props · state · events",
    accentColor: "#5eead4",
  },
  {
    mode: "backend",
    short: "API",
    title: "Node.js backend",
    topics: "Express · NestJS patterns · auth flows",
    accentColor: "#fb7185",
  },
  {
    mode: "sql",
    short: "SQL",
    title: "Database + SQL",
    topics: "Queries · tables · simulated changes",
    accentColor: "#91baff",
  },
];
interface FeatureItem {
  title: string;
  description: string;
  accentColor: string;
  icon: React.ReactNode;
}

const STATS: StatItem[] = [
  { value: "6", label: "CodeFlow modes" },
  { value: "AI", label: "Inferred visual steps" },
  { value: "Step", label: "One line at a time" },
];

const FEATURES: FeatureItem[] = [
  {
    title: "Follow the code step by step",
    description:
      "Move through supported JavaScript with highlighted lines, variable snapshots, and console output.",
    accentColor: "#b8f27c",
    icon: <Code2 className="w-5 h-5" strokeWidth={1.8} />,
  },
  {
    title: "Understand page structure and styles",
    description:
      "Inspect HTML and CSS while the safe preview reveals markup and styling as you step through it.",
    accentColor: "#7dd3fc",
    icon: <Eye className="w-5 h-5" strokeWidth={1.8} />,
  },
  {
    title: "See data changes",
    description:
      "Review supported variable and array updates in the inspector without guessing what a value holds.",
    accentColor: "#c4a4ff",
    icon: <Layers3 className="w-5 h-5" strokeWidth={1.8} />,
  },
  {
    title: "Explore backend and auth flows",
    description:
      "Follow illustrative Express, authentication, and React flows without connecting a real service.",
    accentColor: "#5eead4",
    icon: <GitBranch className="w-5 h-5" strokeWidth={1.8} />,
  },
  {
    title: "See SQL changes against mock tables",
    description:
      "Follow supported SQL operations using mock rows; CodeFlow never connects to your database.",
    accentColor: "#fb7185",
    icon: <Database className="w-5 h-5" strokeWidth={1.8} />,
  },
  {
    title: "Animate an AI explanation",
    description:
      "Ask AI to turn a snippet into inferred state changes and flow stages, with uncertain values marked unknown.",
    accentColor: "#91baff",
    icon: <Sparkles className="w-5 h-5" strokeWidth={1.8} />,
  },
];

const AUDIENCES = [
  {
    title: "Beginners",
    description:
      "Paste a small JavaScript or web snippet and follow each highlighted line with a plain-language explanation.",
    accentColor: "#b8f27c",
    icon: <BookOpen className="w-5 h-5" />,
  },
  {
    title: "Students",
    description:
      "Review supported values, branches, output, and mock SQL changes while practicing a concept step by step.",
    accentColor: "#7dd3fc",
    icon: <GraduationCap className="w-5 h-5" />,
  },
  {
    title: "Developers",
    description:
      "Get oriented in AI-generated code and inspect illustrative React, API, and authentication flows before adapting them.",
    accentColor: "#c4a4ff",
    icon: <Bug className="w-5 h-5" />,
  },
  {
    title: "Teachers",
    description:
      "Use playback and line highlighting to explain a snippet in class, with mock service flows that need no live backend.",
    accentColor: "#5eead4",
    icon: <Presentation className="w-5 h-5" />,
  },
];

const HOW_STEPS = [
  {
    number: "01",
    title: "Choose a code mode",
    description:
      "Start with JavaScript, TypeScript, HTML/CSS/JavaScript, React, Node.js backend patterns, or SQL.",
    icon: <Code2 className="w-5 h-5" />,
    accentColor: "#b8f27c",
  },
  {
    number: "02",
    title: "Add your snippet",
    description:
      "Paste the code you want to understand. For web code, preview the page as HTML and CSS are explored.",
    icon: <Eye className="w-5 h-5" />,
    accentColor: "#7dd3fc",
  },
  {
    number: "03",
    title: "Explain or animate",
    description:
      "Use a manual reader where available, or ask AI to infer a visual walkthrough from your snippet.",
    icon: <Sparkles className="w-5 h-5" />,
    accentColor: "#c4a4ff",
  },
  {
    number: "04",
    title: "Follow each step",
    description:
      "Track highlighted code, plain-language explanations, preview changes, and simulated state at your own pace.",
    icon: <Layers3 className="w-5 h-5" />,
    accentColor: "#5eead4",
  },
];
const TRUST_BADGES: string[] = [
  "No install needed",
  "Step-by-step playback",
  "No live database required",
];

export default function HeroSection({
  onStart,
  onSelectMode,
}: {
  onStart: () => void;
  onSelectMode: (mode: CodeFlowMode) => void;
}) {
  return (
    <div className="bg-[#0D1017] text-white">
      <section className="max-w-[1220px] mx-auto px-6 sm:px-10 pt-14 pb-24 lg:pt-20 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* LEFT COLUMN (6 cols) */}
          <div className="lg:col-span-6 flex flex-col items-start">
            {/* Main Heading */}
            <h1 className="text-[46px] sm:text-[58px] xl:text-[64px] font-extrabold leading-[1.06] tracking-[-0.03em] mb-6">
              <span className="block text-white">See how</span>
              <span className="block gradient-text">your code works.</span>
            </h1>

            {/* Subtitle */}
            <p className="text-[#94A3B8] text-[16px] sm:text-[17px] leading-[1.65] max-w-[500px] mb-9 font-normal">
              Paste JavaScript, TypeScript, HTML/CSS, React, backend, or SQL
              snippets. Step through supported behavior, inspect safe
              simulations, or ask AI for an illustrated explanation.
            </p>

            {/* Supported CodeFlow modes */}
            <div className="flex flex-col gap-3 w-full max-w-[460px] mb-10">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectMode("javascript")}
                  className="inline-flex items-center justify-center gap-2 bg-[#b8f27c] hover:bg-[#c4eb9b] active:scale-[0.99] text-[#0D1017] font-semibold text-[14px] px-5 py-3 rounded-[8px] transition-all cursor-pointer"
                >
                  <span> JavaScript</span>
                  <span aria-hidden="true">→</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectMode("html-css")}
                  className="inline-flex items-center justify-center gap-2 bg-[#141822] hover:bg-[#1B202E] border border-[#262C3D] hover:border-[#384158] text-white font-semibold text-[14px] px-5 py-3 rounded-[8px] transition-all cursor-pointer"
                >
                  <span>HTML+CSS</span>
                  <span aria-hidden="true">→</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectMode("react")}
                  className="inline-flex items-center justify-center gap-2 bg-[#141822] hover:bg-[#1B202E] border border-[#262C3D] hover:border-[#384158] text-white font-semibold text-[14px] px-5 py-3 rounded-[8px] transition-all cursor-pointer"
                >
                  <span>React</span>
                  <span aria-hidden="true">→</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectMode("typescript")}
                  className="inline-flex items-center justify-center gap-2 bg-[#141822] hover:bg-[#1B202E] border border-[#262C3D] hover:border-[#384158] text-white font-semibold text-[14px] px-5 py-3 rounded-[8px] transition-all cursor-pointer"
                >
                  <span>TypeScript</span>
                  <span aria-hidden="true">→</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectMode("backend")}
                  className="inline-flex items-center justify-center gap-2 bg-[#141822] hover:bg-[#1B202E] border border-[#262C3D] hover:border-[#384158] text-white font-semibold text-[14px] px-5 py-3 rounded-[8px] transition-all cursor-pointer"
                >
                  <span>NodeJs</span>
                  <span aria-hidden="true">→</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectMode("sql")}
                  className="inline-flex items-center justify-center gap-2 bg-[#141822] hover:bg-[#1B202E] border border-[#262C3D] hover:border-[#384158] text-white font-semibold text-[14px] px-5 py-3 rounded-[8px] transition-all cursor-pointer"
                >
                  <span>SQL+Database</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>

            {/* Bottom Trust Checkmarks */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-[#5E677A] font-medium">
              {TRUST_BADGES.map((badge) => (
                <span key={badge} className="inline-flex items-center gap-1.5">
                  <span className="text-[#4F5869]">✓</span>
                  <span>{badge}</span>
                </span>
              ))}
            </div>
          </div>

          {/* RIGHT COLUMN (6 cols) */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            {/* Top Stats Banner Card */}
            <div className="bg-[#141822] border border-[#222836] rounded-[12px] py-6 px-4 grid grid-cols-3 divide-x divide-[#222836]">
              {STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="flex flex-col items-center justify-center text-center px-2"
                >
                  <span className="text-[28px] sm:text-[32px] font-extrabold text-[#b8f27c] leading-tight tracking-tight">
                    {stat.value}
                  </span>
                  <span className="text-[12px] text-[#6E778A] font-medium mt-1">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>

      <section
        id="features"
        className="max-w-[1220px] mx-auto w-full px-6 sm:px-10 py-16 lg:py-20 scroll-mt-24"
      >
        <div className="max-w-2xl mx-auto mb-10 text-center">
          <p className="text-[#b8f27c] text-xs font-bold tracking-[.16em] uppercase mb-3">
            A clearer way to explore code
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {" "}
            <span className="block text-white">Understand what</span>
            <span className="block gradient-text">your code is doing.</span>
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-7 text-[#94A3B8]">
            CodeFlow pairs code reading with safe previews, guided simulations,
            and AI-inferred visual steps.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 gap-4">
          {FEATURES.map((feature) => (
            <article
              key={feature.title}
              className="group rounded-xl bg-[#141822] p-4 border border-border hover:border-border-hover transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-accent/5"
            >
              <span
                className="mb-3 grid h-9 w-9 place-items-center rounded-lg"
                style={{
                  color: feature.accentColor,
                  backgroundColor: `${feature.accentColor}1a`,
                }}
              >
                {feature.icon}
              </span>
              <h3 className="text-[14px] font-bold text-white">
                {feature.title}
              </h3>
              <p className="mt-2 text-[10px] leading-6 text-[#94A3B8]">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section
        id="how-it-works"
        className="border-y border-[#1E2732] bg-[#10151D] scroll-mt-24"
      >
        <div className="max-w-[1220px] mx-auto px-6 sm:px-10 py-16 lg:py-20">
          <div className="max-w-2xl mx-auto mb-10 text-center">
            <p className="text-[#b8f27c] text-xs font-bold tracking-[.16em] uppercase mb-3">
              From pasted snippet to clear walkthrough
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              How CodeFlow works
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-7 text-[#94A3B8]">
              Choose one of CodeFlow’s readers, then follow an explanation and
              visual steps designed for that kind of code.
            </p>
          </div>
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 gap-4">
            {HOW_STEPS.map((step) => (
              <article
                key={step.number}
                className="group rounded-xl bg-[#141822] p-5 border border-border hover:border-border-hover transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-accent/5"
              >
                <span
                  className="mb-4 grid h-9 w-9 place-items-center rounded-lg"
                  style={{
                    color: step.accentColor,
                    backgroundColor: `${step.accentColor}1a`,
                  }}
                >
                  {step.icon}
                </span>
                <p
                  className="text-[10px] font-bold tracking-[.14em]"
                  style={{ color: step.accentColor }}
                >
                  STEP {step.number}
                </p>
                <h3 className="mt-2 text-[13px] font-bold text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-[11px] leading-6 text-[#94A3B8]">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
          <p className="mt-6 text-center text-xs leading-5 text-[#8793A4]">
            Backend, authentication, and database walkthroughs use illustrative
            or mock state; CodeFlow does not connect to live services.
          </p>
        </div>
      </section>

      <section
        id="who-its-for"
        className="border-y border-[#1E2732] bg-[#10151D] scroll-mt-24"
      >
        <div className="max-w-[1220px] mx-auto px-6 sm:px-10 py-16 lg:py-20">
          <div className="max-w-2xl mx-auto mb-10 text-center">
            <p className="text-[#b8f27c] text-xs font-bold tracking-[.16em] uppercase mb-3">
              Who CodeFlow is for
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Built for learners at every level
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-7 text-[#94A3B8]">
              Whether you are reading your first snippet or explaining one to
              someone else, see the steps and state that matter.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 gap-4">
            {AUDIENCES.map((audience) => (
              <article
                key={audience.title}
                className="group rounded-xl bg-[#141822] p-5 border border-border hover:border-border-hover transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-accent/5"
              >
                <span
                  className="mb-4 grid h-10 w-10 place-items-center rounded-lg"
                  style={{
                    color: audience.accentColor,
                    backgroundColor: `${audience.accentColor}1a`,
                  }}
                >
                  {audience.icon}
                </span>
                <h3 className="text-[15px] font-bold">{audience.title}</h3>
                <p className="mt-2 text-[13px] leading-6 text-[#94A3B8]">
                  {audience.description}
                </p>
              </article>
            ))}
          </div>
          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex items-center gap-2 rounded-lg bg-[#b8f27c] px-5 py-3 text-sm font-bold text-[#0D1017] transition hover:bg-[#c4eb9b]"
            >
              Open the CodeFlow workspace <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </section>

      <section
        id="get-started"
        className="border-t border-[#1E2732] scroll-mt-24"
      >
        <div className="max-w-[1220px] mx-auto px-6 sm:px-10 py-16 lg:py-20">
          <div className="max-w-3xl mx-auto mb-10 text-center">
            <p className="text-[#b8f27c] text-xs font-bold tracking-[.16em] uppercase mb-3">
              Start learning with CodeFlow
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Choose your mode and start learning
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-7 text-[#94A3B8]">
              Choose a reader to open the workspace. Each mode explains or
              simulates the code it supports.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {START_MODES.map((item) => (
              
<Link
  href={`/workspace?mode=${item.mode}`}
  key={item.mode}
  className="group min-h-[160px] rounded-xl bg-transparent p-4 text-center border border-[#30394A] transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl focus-visible:outline-none focus-visible:ring-2"
  style={{
    "--card-accent": item.accentColor,
    "--card-shadow": `${item.accentColor}35`,
  } as React.CSSProperties}
  onMouseEnter={(e) => {
    e.currentTarget.style.borderColor = item.accentColor;
    e.currentTarget.style.boxShadow = `0 12px 35px ${item.accentColor}25, 0 0 18px ${item.accentColor}20`;
  }}
  onMouseLeave={(e) => {
    e.currentTarget.style.borderColor = "#30394A";
    e.currentTarget.style.boxShadow = "none";
  }}
>
                <span
                  className="mx-auto mb-3 grid  place-items-center rounded-xl text-3xl font-extrabold"
                  style={{ color: item.accentColor }}
                >
                  {item.short}
                </span>
                <span className="block text-lg font-bold text-white">
                  {item.title}
                </span>
                <span className="mt-2 block text-xs leading-5 text-[#7E899B]">
                  {item.topics}
                </span>
                <span className="mt-4 inline-block text-sm font-semibold text-[#b8f27c] group-hover:text-[#c4eb9b]">
                  Start with {item.title} <span aria-hidden="true">→</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
