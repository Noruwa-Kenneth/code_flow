"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import {
  Apple,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Braces,
  CircleHelp,
  Code2,
  FileCode2,
  Github,
  LockKeyhole,
  Play,
  Sparkles,
  Terminal,
  Variable,
} from "lucide-react";
import {
  normalizeTraceSteps,
  traceCode,
  type TraceStep,
  type TraceValue,
} from "@/lib/trace";
import { explainMarkup, loadWebRefCatalog } from "@/lib/markup-guide";
import {
  explainExpressPatterns,
  simulateExpressBackend,
  type BackendScenario,
} from "@/lib/backend-simulator";
import { explainNestJs } from "@/lib/nestjs-analyzer";
import {
  authExample as authBackendExample,
  simulateAuthFlow,
} from "@/lib/auth-simulator";
import {
  explainReactTypeScript,
  type ReactScenario,
} from "@/lib/react-explainer";
import { simulateSql, sqlExample } from "@/lib/sql-simulator";
import { detectReader } from "@/lib/reader-registry";
import PreviewFrame from "@/components/PreviewFrame";
import BackendFlow from "@/components/BackendFlow";
import ReactFlow from "@/components/ReactFlow";
import SqlFlow from "@/components/SqlFlow";
import AIFlowPanel from "@/components/AIFlowPanel";
import PlaybackControls from "@/components/PlaybackControls";
import { explainJavaScriptFile } from "@/lib/javascript-walkthrough";
import type { AIExplanationStep } from "@/lib/ai-provider";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import { createHtmlLessonSnippet, getHtmlCourseTopicNumber, htmlCourseModules } from "@/lib/html-course";

type WorkspaceMode = "javascript" | "typescript" | "html-css" | "backend" | "react" | "sql";

const MonacoCodeEditor = dynamic(
  () => import("@/components/MonacoCodeEditor"),
  {
    ssr: false,
    loading: () => <div className="editor-fallback">Loading code editor…</div>,
  },
);

const example = `const balance = 100;
const purchase = 30;
const remaining = balance - purchase;

console.log("Balance after purchase:", remaining);

if (remaining > 0) {
  console.log("You still have money left.");
} else {
  console.log("Your balance is empty.");
}`;

const carsExample = `const cars = [];
cars[0] = "Saab";
cars[1] = "Volvo";
cars[2] = "BMW";`;

const authExample = `const savedUser = { email: "ken@example.com", password: "demo-pass" };
const request = { email: "ken@example.com", password: "demo-pass" };

function login(credentials) {
  if (credentials.email !== savedUser.email || credentials.password !== savedUser.password) {
    return { authenticated: false, message: "Email or password is incorrect." };
  }
  return { authenticated: true, message: "Welcome back, Ken." };
}

const loginResult = login(request);
console.log("Login:", loginResult.message);

function logout(session) {
  if (!session.authenticated) {
    return { authenticated: false, message: "There is no active session." };
  }
  return { authenticated: false, message: "You are logged out." };
}

const logoutResult = logout(loginResult);
console.log("Logout:", logoutResult.message);`;

const backendExample = `import express from "express";

const app = express();
app.use(express.json());

let nextId = 1;
const tasks = [];

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// List tasks
app.get("/api/tasks", (_req, res) => {
  res.json({ data: tasks });
});

// Create a task
app.post("/api/tasks", (req, res) => {
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";

  if (!title) {
    return res.status(400).json({ error: "title is required" });
  }

  const task = {
    id: nextId++,
    title,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  tasks.push(task);
  return res.status(201).json({ data: task });
});

// Centralized error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(\`Server running on http://localhost:\${PORT}\`);
});`;

const nestExample = `import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { AuthGuard } from "./auth.guard";
import { TasksService } from "./tasks.service";

@Controller("tasks")
@UseGuards(AuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  list() {
    return this.tasksService.findAll();
  }

  @Post()
  create(@Body() input: CreateTaskDto) {
    return this.tasksService.create(input);
  }
}`;

const reactExample = `import { useState, type FormEvent } from "react";

type TaskFormProps = {
  onCreate: (title: string) => void;
};

export function TaskForm({ onCreate }: TaskFormProps) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();

    if (!cleanTitle) {
      setMessage("Enter a task title");
      return;
    }

    onCreate(cleanTitle);
    setTitle("");
    setMessage("Task added");
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="task-title">Task title</label>
      <input
        id="task-title"
        value={title}
        onChange={(event) => setTitle(event.currentTarget.value)}
        placeholder="What needs doing?"
      />
      <button type="submit">Add task</button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}`;

const navbarHtml = `<header class="site-header">
  <a class="brand" href="#home" aria-label="CodeFlow home">
    <span class="brand-mark">C</span>
    <span>CodeFlow</span>
  </a>

  <nav class="nav-links" aria-label="Main navigation">
    <a href="#features">Features</a>
    <a href="#how-it-works">How it works</a>
    <a href="#pricing">Pricing</a>
  </nav>

  <a class="nav-cta" href="#start">Get started</a>
</header>`;

const navbarCss = `:root {
  color-scheme: light;
  font-family: Inter, system-ui, sans-serif;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: #f4f7fb;
}

.site-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  padding: 16px 6%;
  background: #ffffff;
  border-bottom: 1px solid #e5eaf0;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #172033;
  font-weight: 700;
  text-decoration: none;
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: #b8f27c;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 28px;
}

.nav-links a {
  color: #657287;
  text-decoration: none;
  font-size: 14px;
}

.nav-links a:hover {
  color: #172033;
}

.nav-cta {
  padding: 10px 15px;
  border-radius: 8px;
  background: #172033;
  color: #ffffff;
  font-size: 13px;
  font-weight: 650;
  text-decoration: none;
}

@media (max-width: 680px) {
  .nav-links {
    display: none;
  }
  .site-header {
    gap: 12px;
  }
}`;

const galleryHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Gallery</title>
</head>
<body>
  <div class="gallery">
    <div class="gallery-item" style="background: linear-gradient(135deg, #f093fb, #f5576c);">1</div>
    <div class="gallery-item tall" style="background: linear-gradient(135deg, #4facfe, #00f2fe);">2</div>
    <div class="gallery-item" style="background: linear-gradient(135deg, #43e97b, #38f9d7);">3</div>
    <div class="gallery-item wide" style="background: linear-gradient(135deg, #fa709a, #fee140);">4</div>
    <div class="gallery-item" style="background: linear-gradient(135deg, #a18cd1, #fbc2eb);">5</div>
    <div class="gallery-item" style="background: linear-gradient(135deg, #fccb90, #d57eeb);">6</div>
  </div>
</body>
</html>`;

const galleryCss = `* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  background: #0a0a0a;
  padding: 20px;
}

.gallery {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-auto-rows: 140px;
  gap: 12px;
  max-width: 600px;
  margin: 0 auto;
}

.gallery-item {
  border-radius: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  font-family: sans-serif;
  font-size: 28px;
  font-weight: bold;
  color: white;
  cursor: pointer;
  transition: transform 0.3s, box-shadow 0.3s;
}

.gallery-item:hover {
  transform: scale(1.05);
  box-shadow: 0 10px 30px rgba(0,0,0,0.4);
}

.gallery-item.tall {
  grid-row: span 2;
}

.gallery-item.wide {
  grid-column: span 2;
}`;

const galleryJavaScript = `const items = document.querySelectorAll('.gallery-item');

items.forEach(item => {
  item.addEventListener('click', () => {
    items.forEach(i => i.style.opacity = '0.4');
    item.style.opacity = '1';
    setTimeout(() => {
      items.forEach(i => i.style.opacity = '1');
    }, 1500);
  });
});`;
const typescriptExample = `interface User {
  id: number;
  email: string;
  displayName?: string;
}

type AuthResult = { ok: true; user: User } | { ok: false; reason: string };

async function loadUser(id: number): Promise<User | undefined> {
  const response = await fetch(\`/api/users/\${id}\`);
  if (!response.ok) return undefined;
  return (await response.json()) as User;
}

const formatGreeting = (user: User): string => \`Welcome, \${user.displayName ?? user.email}\`;
`;
const shownValue = (value: TraceValue) =>
  value === undefined
    ? "undefined"
    : typeof value === "string" || (value !== null && typeof value === "object")
      ? JSON.stringify(value)
      : String(value);

function AuthScreen({
  onBack,
  initialMode = "signup",
}: {
  onBack: () => void;
  initialMode?: "signup" | "login";
}) {
  const [mode, setMode] = useState<"signup" | "login">(initialMode);
  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState("");
  const [emailError, setEmailError] = useState("");
  const isSignup = mode === "signup";
  function submitEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();
    if (!value) {
      setEmailError("Enter your email address.");
      setFeedback("");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setEmailError("Enter a valid email address.");
      setFeedback("");
      return;
    }
    setEmailError("");
    setFeedback(
      "Front-end preview only. No account was created and no email was sent.",
    );
  }
  function changeMode() {
    setMode(isSignup ? "login" : "signup");
    setEmailError("");
    setFeedback("");
  }
  return (
    <main className="auth-page">
      <style>{`.auth-page{position:fixed;inset:0;z-index:1000;display:grid;grid-template-columns:minmax(370px,.9fr) minmax(400px,1.1fr);overflow:auto;background:#10151d;color:#edf2f7}.auth-form-side{display:flex;justify-content:center;align-items:center;padding:38px 30px;background:#111720}.auth-form-wrap{width:100%;max-width:380px}.auth-brand{display:flex;align-items:center;gap:9px;margin:0 0 38px;padding:0;border:0;background:none;color:#edf2f7;font-size:19px;font-weight:750}.auth-brand-icon{display:grid;place-items:center;width:36px;height:36px;border-radius:11px;background:#b8f27c;color:#18220e}.auth-eyebrow{margin:0 0 8px;color:#b8f27c;font-size:9px;font-weight:800;letter-spacing:.14em}.auth-form-wrap h1{margin:0;font-size:30px;letter-spacing:-.04em}.auth-subtitle{margin:8px 0 24px;color:#aeb8c7;font-size:12px}.auth-providers{display:grid;gap:9px}.auth-provider{height:43px;display:grid;grid-template-columns:24px 1fr 24px;align-items:center;padding:0 12px;border:1px solid #343e4c;border-radius:999px;background:#171e28;color:#eef2f7;font-size:11px}.auth-provider:hover{border-color:#b8f27c}.auth-provider-icon{display:grid;place-items:center}.auth-google-g{font-size:17px;font-weight:800;color:#8ab4f8}.auth-divider{display:flex;align-items:center;gap:12px;margin:18px 0;color:#8995a6;font-size:9px}.auth-divider span{height:1px;flex:1;background:#303a47}.auth-email-form{display:grid;gap:8px}.auth-email-form label{font-size:11px;font-weight:650}.auth-email-form input{height:43px;padding:0 14px;border:1px solid #3a4553;border-radius:999px;outline:0;background:#0d1219;color:#f1f5f9;font-size:12px}.auth-email-form input:focus{border-color:#b8f27c;box-shadow:0 0 0 2px #b8f27c22}.auth-email-form input[aria-invalid=true]{border-color:#ff7373}.auth-continue{height:43px;display:flex;align-items:center;justify-content:center;gap:8px;margin-top:4px;border:0;border-radius:999px;background:#b8f27c;color:#17200e;font-size:12px;font-weight:750}.auth-continue:hover{background:#c8f89b}.auth-error,.auth-feedback{margin:3px 2px;color:#ff9292;font-size:10px}.auth-feedback{color:#b8f27c;text-align:center;line-height:1.5}.auth-mode-switch{display:flex;justify-content:center;gap:5px;margin:18px 0;color:#aeb8c7;font-size:11px}.auth-mode-switch button,.auth-terms a{padding:0;border:0;background:none;color:#edf2f7;text-decoration:underline;text-underline-offset:3px}.auth-terms{margin:12px 0;color:#8995a6;text-align:center;font-size:9px;line-height:1.6}.auth-no-backend{display:flex;align-items:center;justify-content:center;gap:7px;margin:18px 0 12px;padding-top:13px;border-top:1px solid #303a47;color:#aeb8c7;font-size:10px}.auth-back-link{display:flex;align-items:center;justify-content:center;gap:4px;margin:auto;padding:4px;border:0;background:none;color:#b8f27c;font-size:10px}.auth-showcase{position:relative;display:flex;align-items:center;justify-content:center;min-height:100dvh;overflow:hidden;padding:44px;background:radial-gradient(ellipse at 70% 25%,#314728 0,transparent 42%),linear-gradient(145deg,#18221a,#111820 65%,#17202b)}.auth-showcase-content{position:relative;z-index:1;width:100%;max-width:490px}.auth-showcase-label{display:flex;align-items:center;gap:8px;color:#c5d2bc;font-size:9px;font-weight:750;letter-spacing:.12em}.auth-showcase-label i,.auth-step-dot{width:7px;height:7px;border-radius:50%;background:#b8f27c;box-shadow:0 0 12px #b8f27c88}.auth-showcase h2{margin:15px 0 9px;color:#f1f5ec;font-size:clamp(33px,4vw,54px);line-height:1.08;letter-spacing:-.05em}.auth-showcase-content>p{margin:0 0 28px;color:#b1bbaa;font-size:12px}.auth-code-card{overflow:hidden;border:1px solid #43513d;border-radius:14px;background:#10161fee;box-shadow:0 24px 90px #0006;transform:rotate(-1deg)}.auth-code-top{height:42px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;border-bottom:1px solid #2a3440;color:#95a2b2}.auth-code-top>span{display:flex;gap:5px}.auth-code-top>span i{width:7px;height:7px;border-radius:50%;background:#586474}.auth-code-top>span i:first-child{background:#ff7777}.auth-code-top>span i:nth-child(2){background:#edc86b}.auth-code-top>span i:nth-child(3){background:#84cf70}.auth-code-top small{margin-left:auto;margin-right:10px;font-size:9px}.auth-code-lines{display:grid;gap:10px;padding:18px 17px 16px}.auth-code-lines>span{display:flex;gap:15px;color:#e3eaf3;font:11px ui-monospace,monospace}.auth-code-lines b{color:#677486;font-size:9px;font-weight:500}.auth-code-lines code i{color:#c69ff5;font-style:normal}.auth-code-lines code em{color:#f2cb76;font-style:normal}.auth-step-card{display:flex;align-items:center;gap:10px;margin:0 13px 13px;padding:11px;border:1px solid #3d4c36;border-radius:9px;background:#1a2418}.auth-step-card>span:nth-child(2){display:grid;gap:3px}.auth-step-card small{color:#9faf91;font-size:8px}.auth-step-card b{color:#edf2e8;font-size:10px}.auth-step-card strong{margin-left:auto;color:#b8f27c;font:10px ui-monospace,monospace}.auth-prompt{display:flex;align-items:center;justify-content:space-between;margin-top:24px;padding:9px 10px 9px 15px;border:1px solid #ffffff26;border-radius:999px;background:#ffffff12;color:#d2d9ce;font-size:10px;backdrop-filter:blur(8px)}.auth-prompt-arrow{width:31px;height:31px;display:grid;place-items:center;border-radius:50%;background:#b8f27c;color:#19220f}.auth-showcase-footer{position:absolute;right:28px;bottom:22px;color:#809078;font-size:8px;letter-spacing:.16em}.auth-orbit{position:absolute;border:1px solid #d5efc012;border-radius:50%}.auth-orbit-one{width:620px;height:620px;right:-320px;top:-280px}.auth-orbit-two{width:420px;height:420px;left:-250px;bottom:-230px}@media(max-width:800px){.auth-page{grid-template-columns:1fr}.auth-showcase{display:none}.auth-form-side{min-height:100dvh;padding:30px 22px}.auth-form-wrap{max-width:390px}.auth-brand{margin-bottom:26px}}`}</style>
      <section className="auth-form-side" aria-labelledby="auth-title">
        <div className="auth-form-wrap">
          <button
            className="auth-brand"
            type="button"
            onClick={onBack}
            aria-label="CodeFlow home"
          >
            <span className="auth-brand-icon">
              <Braces size={21} />
            </span>
            <span>CodeFlow</span>
          </button>
          <p className="auth-eyebrow">YOUR CODE, YOUR WORKSPACE</p>
          <h1 id="auth-title">
            {isSignup ? "Create your account" : "Welcome back"}
          </h1>
          <p className="auth-subtitle">
            {isSignup
              ? "Save your walkthroughs and pick up where you left off."
              : "Log in to return to your CodeFlow workspace."}
          </p>
          <div className="auth-providers">
            {(["Google", "GitHub", "Apple"] as const).map((provider) => (
              <button
                className="auth-provider"
                key={provider}
                type="button"
                onClick={() => {
                  setEmailError("");
                  setFeedback(
                    `${provider} sign-in will be connected after you choose a backend.`,
                  );
                }}
              >
                <span className="auth-provider-icon">
                  {provider === "Google" ? (
                    <b className="auth-google-g">G</b>
                  ) : provider === "GitHub" ? (
                    <Github size={17} />
                  ) : (
                    <Apple size={17} />
                  )}
                </span>
                <span>Continue with {provider}</span>
                <span />
              </button>
            ))}
          </div>
          <div className="auth-divider" aria-hidden="true">
            <span />
            OR
            <span />
          </div>
          <form className="auth-email-form" onSubmit={submitEmail} noValidate>
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setEmailError("");
                setFeedback("");
              }}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? "auth-email-error" : undefined}
            />
            {emailError ? (
              <p className="auth-error" id="auth-email-error" role="alert">
                {emailError}
              </p>
            ) : null}
            <button className="auth-continue" type="submit">
              Continue <ArrowUp size={15} />
            </button>
          </form>
          {feedback ? (
            <p className="auth-feedback" role="status" aria-live="polite">
              {feedback}
            </p>
          ) : null}
          <p className="auth-mode-switch">
            <span>
              {isSignup ? "Already have an account?" : "Don’t have an account?"}
            </span>
            <button type="button" onClick={changeMode}>
              {isSignup ? "Log in" : "Create your account"}
            </button>
          </p>
          {isSignup ? (
            <p className="auth-terms">
              By signing up, you agree to our{" "}
              <a href="#terms">Terms of Service</a> and{" "}
              <a href="#privacy">Privacy Policy</a>.
            </p>
          ) : null}
          <p className="auth-no-backend">
            <LockKeyhole size={14} />
            <span>Front-end preview only · No backend connected</span>
          </p>
          <button className="auth-back-link" type="button" onClick={onBack}>
            Back to CodeFlow
          </button>
        </div>
      </section>
      <aside className="auth-showcase" aria-label="CodeFlow product preview">
        <div className="auth-orbit auth-orbit-one" />
        <div className="auth-orbit auth-orbit-two" />
        <div className="auth-showcase-content">
          <span className="auth-showcase-label">
            <i /> CODEFLOW WORKSPACE
          </span>
          <h2>
            Understand what
            <br />
            your code is doing.
          </h2>
          <p>Follow each step. See every change. Build with confidence.</p>
          <div className="auth-code-card" aria-hidden="true">
            <div className="auth-code-top">
              <span>
                <i />
                <i />
                <i />
              </span>
              <small>counter.js</small>
              <Braces size={15} />
            </div>
            <div className="auth-code-lines">
              <span>
                <b>01</b>
                <code>
                  <i>const</i> count = <em>0</em>;
                </code>
              </span>
              <span>
                <b>02</b>
                <code>increment.addEventListener(</code>
              </span>
              <span>
                <b>03</b>
                <code>
                  &nbsp;&nbsp;<i>"click"</i>, () =&gt; count++
                </code>
              </span>
              <span>
                <b>04</b>
                <code>);</code>
              </span>
            </div>
            <div className="auth-step-card">
              <span className="auth-step-dot" />
              <span>
                <small>STEP 03 · EVENT</small>
                <b>Counter value changes</b>
              </span>
              <strong>count: 1</strong>
            </div>
          </div>
          <div className="auth-prompt">
            <span>Ask CodeFlow to explain your next idea</span>
            <span className="auth-prompt-arrow">
              <ArrowUp size={17} />
            </span>
          </div>
        </div>
        <span className="auth-showcase-footer">CODE, MADE CLEAR</span>
      </aside>
    </main>
  );
}

function CodeFlowWorkspace({ onBack, initialMode }: { onBack: () => void; initialMode: WorkspaceMode }) {
  const [code, setCode] = useState("");
  const [typescriptCode, setTypescriptCode] = useState("");
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>(initialMode);
  const [splitRatio, setSplitRatio] = useState(50);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">(
    "desktop",
  );
  const [previewWidth, setPreviewWidth] = useState(1024);
  const [previewHeight, setPreviewHeight] = useState(480);
  const [htmlCode, setHtmlCode] = useState("");
  const [cssCode, setCssCode] = useState("");
  const [selectedHtmlLesson, setSelectedHtmlLesson] = useState("");
  const [backendCode, setBackendCode] = useState("");
  const [backendScenario, setBackendScenario] =
    useState<BackendScenario>("create-valid");
  const [reactCode, setReactCode] = useState("");
  const [reactScenario, setReactScenario] = useState<ReactScenario>("preview");
  const [sqlCode, setSqlCode] = useState("");
  const [activeFile, setActiveFile] = useState<"html" | "css" | "javascript">(
    "html",
  );
  const [steps, setSteps] = useState<TraceStep[]>([]);
  const [current, setCurrent] = useState(0);
  const [error, setError] = useState("");
  const [readerNotice, setReaderNotice] = useState("");
  const [hasRun, setHasRun] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isAiTrace, setIsAiTrace] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [hasRunFull, setHasRunFull] = useState(false);
  const editorRef = useRef<
    import("monaco-editor").editor.IStandaloneCodeEditor | null
  >(null);
  const decorationsRef = useRef<string[]>([]);
  const workspaceRef = useRef<HTMLElement | null>(null);
  const isDraggingSplit = useRef(false);
  const step = steps[current];
  const editorValue =
    workspaceMode === "javascript"
      ? code
      : workspaceMode === "typescript"
        ? typescriptCode
        : workspaceMode === "backend"
          ? backendCode
          : workspaceMode === "react"
            ? reactCode
            : workspaceMode === "sql"
              ? sqlCode
              : activeFile === "html"
                ? htmlCode
                : activeFile === "css"
                  ? cssCode
                  : code;
  const isNestBackend =
    workspaceMode === "backend" &&
    (/from\s+["']@nestjs\//.test(backendCode) ||
      /@(?:Controller|Module|Injectable)\s*\(/.test(backendCode));
  const isAuthBackend =
    workspaceMode === "backend" &&
    !isNestBackend &&
    /\/(?:auth\/)?(?:login|logout|signin|sign-in)|bcrypt|argon2|jwt\.(?:sign|verify|decode)|req\.session|res\.cookie|passport\.authenticate|oauth|openid|accessToken|refreshToken|authGuard|requireAuth/i.test(
      backendCode,
    );
  const editorLanguage =
    workspaceMode === "html-css"
      ? activeFile
      : workspaceMode === "typescript" ||
          workspaceMode === "react" ||
          isNestBackend
        ? "typescript"
        : workspaceMode === "sql"
          ? "sql"
          : "javascript";
  const lineCount = useMemo(
    () => editorValue.split("\n").length,
    [editorValue],
  );
  const splitStyle = {
    "--left-pane": `${splitRatio}fr`,
    "--right-pane": `${100 - splitRatio}fr`,
  } as CSSProperties & { "--left-pane": string; "--right-pane": string };

  function resizeSplit(event: ReactPointerEvent<HTMLDivElement>) {
    if (!isDraggingSplit.current || !workspaceRef.current) return;
    const bounds = workspaceRef.current.getBoundingClientRect();
    const ratio = ((event.clientX - bounds.left) / bounds.width) * 100;
    setSplitRatio(Math.min(68, Math.max(32, ratio)));
  }
  function stopSplitResize() {
    isDraggingSplit.current = false;
  }
  function keyboardResize(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setSplitRatio((ratio) => Math.max(32, ratio - 3));
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setSplitRatio((ratio) => Math.min(68, ratio + 3));
    }
  }
  function choosePreviewDevice(device: "desktop" | "mobile") {
    setPreviewDevice(device);
    setPreviewWidth(device === "desktop" ? 1024 : 390);
    setPreviewHeight(device === "desktop" ? 480 : 640);
  }

  useEffect(() => {
    if (
      step?.file === "html" ||
      step?.file === "css" ||
      step?.file === "javascript"
    )
      setActiveFile(step.file);
  }, [step]);

  useEffect(() => {
    if (!editorRef.current) return;
    if (
      !step ||
      (workspaceMode === "html-css" && step.file && step.file !== activeFile)
    ) {
      decorationsRef.current = editorRef.current.deltaDecorations(
        decorationsRef.current,
        [],
      );
      return;
    }
    decorationsRef.current = editorRef.current.deltaDecorations(
      decorationsRef.current,
      [
        {
          range: {
            startLineNumber: step.line,
            startColumn: 1,
            endLineNumber: step.line,
            endColumn: 1,
          },
          options: {
            isWholeLine: true,
            className: "code-line",
            glyphMarginClassName: "trace-glyph",
          },
        },
      ],
    );
    editorRef.current.revealLineInCenter(step.line);
  }, [step, activeFile, workspaceMode]);

  useEffect(() => {
    if (!isPlaying || !steps.length || current >= steps.length - 1) return;
    const timer = window.setTimeout(
      () =>
        setCurrent((stepIndex) => Math.min(steps.length - 1, stepIndex + 1)),
      1000 / playbackSpeed,
    );
    return () => window.clearTimeout(timer);
  }, [isPlaying, current, steps.length, playbackSpeed]);

  useEffect(() => {
    if (isPlaying && steps.length > 0 && current >= steps.length - 1) {
      setIsPlaying(false);
    }
  }, [isPlaying, current, steps.length]);
  async function analyze() {
    setIsAiTrace(false);
    setIsPlaying(false);
    setHasRunFull(false);
    try {
      if (workspaceMode === "html-css") {
        await loadWebRefCatalog();
        const markupSteps = explainMarkup(htmlCode, cssCode);
        let javascriptSteps: TraceStep[] = [];
        if (code.trim()) {
          try {
            javascriptSteps = traceCode(code).map((item) => ({
              ...item,
              file: "javascript",
              evidence: { mode: "controlled-simulation" },
            }));
          } catch {
            javascriptSteps = explainJavaScriptFile(code).map((item) => ({
              ...item,
              evidence: { mode: "static-analysis" },
            }));
          }
        }
        const combinedSteps = [...markupSteps, ...javascriptSteps];
        const traced = normalizeTraceSteps(combinedSteps, "javascript", {
          mode: "static-analysis",
        });
        setSteps(traced);
        setCurrent(0);
        setActiveFile(
          traced[0]?.file === "html" ||
            traced[0]?.file === "css" ||
            traced[0]?.file === "javascript"
            ? traced[0].file
            : "html",
        );
        setError("");
        setHasRun(true);
        return;
      }
      if (workspaceMode === "typescript") {
        const response = await fetch("/api/typescript", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: typescriptCode }),
        });
        const data = (await response.json()) as {
          steps?: TraceStep[];
          error?: string;
        };
        if (!response.ok)
          throw new Error(
            data.error || "The TypeScript snippet could not be read.",
          );
        setSteps(
          normalizeTraceSteps(data.steps ?? [], "typescript", {
            mode: "static-analysis",
          }),
        );
        setCurrent(0);
        setError("");
        setHasRun(true);
        return;
      }
      if (workspaceMode === "backend") {
        if (isNestBackend) {
          const result = explainNestJs(backendCode);
          setSteps(
            normalizeTraceSteps(result, "nestjs", { mode: "static-analysis" }),
          );
          setCurrent(0);
          setError("");
          setHasRun(true);
          return;
        }
        if (
          isAuthBackend &&
          ["login-valid", "login-invalid", "logout"].includes(backendScenario)
        ) {
          const canGuideLogin =
            /bcrypt\.(?:compare|compareSync)\s*\(|argon2\.verify\s*\(|verifyPassword\s*\(/i.test(
              backendCode,
            );
          const canGuideLogout =
            /res\.clearCookie|req\.session\.(?:destroy|delete)|logout|revoke|invalidate/i.test(
              backendCode,
            );
          if (
            (backendScenario === "logout" && canGuideLogout) ||
            (backendScenario !== "logout" && canGuideLogin)
          ) {
            const result = simulateAuthFlow(
              backendCode,
              backendScenario as "login-valid" | "login-invalid" | "logout",
            );
            setSteps(
              normalizeTraceSteps(result, "express", {
                mode: "controlled-simulation",
              }),
            );
          } else {
            const result = explainExpressPatterns(backendCode);
            setSteps(
              normalizeTraceSteps(result, "express", {
                mode: "static-analysis",
              }),
            );
          }
          setCurrent(0);
          setError("");
          setHasRun(true);
          return;
        }
        const result = simulateExpressBackend(backendCode, backendScenario);
        setSteps(
          normalizeTraceSteps(result, "express", {
            mode: "controlled-simulation",
          }),
        );
        setCurrent(0);
        setError("");
        setHasRun(true);
        return;
      }
      if (workspaceMode === "react") {
        const result = explainReactTypeScript(reactCode, reactScenario);
        setSteps(
          normalizeTraceSteps(result, "tsx", { mode: "controlled-simulation" }),
        );
        setCurrent(0);
        setError("");
        setHasRun(true);
        return;
      }
      if (workspaceMode === "sql") {
        const result = simulateSql(sqlCode);
        setSteps(
          normalizeTraceSteps(result, "sql", { mode: "controlled-simulation" }),
        );
        setCurrent(0);
        setError("");
        setHasRun(true);
        return;
      }
      try {
        const result = traceCode(code);
        setSteps(
          normalizeTraceSteps(result, "javascript", {
            mode: "controlled-simulation",
          }),
        );
      } catch {
        const result = explainJavaScriptFile(code);
        setSteps(
          normalizeTraceSteps(result, "javascript", {
            mode: "static-analysis",
          }),
        );
      }
      setCurrent(0);
      setError("");
      setHasRun(true);
    } catch (cause) {
      setSteps([]);
      setCurrent(0);
      setHasRun(true);
      setError(
        cause instanceof Error
          ? cause.message
          : "Something went wrong while analyzing this code.",
      );
    }
  }

  async function explainWithAi() {
    setIsAiLoading(true);
    setIsAiTrace(false);
    setError("");
    setSteps([]);
    setHasRun(false);
    setIsPlaying(false);
    setHasRunFull(false);
    const language =
      workspaceMode === "javascript"
        ? "JavaScript"
        : workspaceMode === "typescript"
          ? "TypeScript"
          : workspaceMode === "html-css"
            ? activeFile === "html"
              ? "HTML"
              : activeFile === "css"
                ? "CSS"
                : "JavaScript"
            : workspaceMode === "backend"
              ? isNestBackend
                ? "NestJS with TypeScript"
                : "Node.js with Express"
              : workspaceMode === "react"
                ? "React with TypeScript TSX"
                : "SQL";
    try {
      const response = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: editorValue, language }),
      });
      const data = (await response.json()) as {
        steps?: AIExplanationStep[];
        error?: string;
      };
      if (!response.ok)
        throw new Error(
          data.error || "The AI explanation could not be created.",
        );
      if (!Array.isArray(data.steps) || !data.steps.length)
        throw new Error("The AI did not return any walkthrough steps.");
      const aiSteps: TraceStep[] = data.steps.map((item) => ({
        line: item.line,
        kind: item.kind,
        title: item.title,
        explanation: item.explanation,
        variables: Object.fromEntries(
          item.variables.map(({ name, value }) => [name, value]),
        ),
        output: item.output,
        callStack: item.callStack,
        aiVisual: item.visual,
        ...(workspaceMode === "html-css"
          ? {
              file:
                item.file === "html" ||
                item.file === "css" ||
                item.file === "javascript"
                  ? item.file
                  : activeFile,
            }
          : {}),
      }));
      const traceLanguage =
        workspaceMode === "typescript"
          ? "typescript"
          : workspaceMode === "html-css"
            ? activeFile
            : workspaceMode === "backend"
              ? isNestBackend
                ? "nestjs"
                : "express"
              : workspaceMode === "react"
                ? "tsx"
                : workspaceMode === "sql"
                  ? "sql"
                  : "javascript";
      const traced = normalizeTraceSteps(aiSteps, traceLanguage, {
        mode: "ai-inference",
      });
      setSteps(traced);
      setCurrent(0);
      setHasRun(true);
      setIsAiTrace(true);
      const firstFile = traced[0]?.file;
      if (
        workspaceMode === "html-css" &&
        (firstFile === "html" ||
          firstFile === "css" ||
          firstFile === "javascript")
      )
        setActiveFile(firstFile);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "The AI explanation failed. Try again.",
      );
    } finally {
      setIsAiLoading(false);
    }
  }
  function loadExample(source = example) {
    setCode(source);
    setError("");
    setSteps([]);
    setCurrent(0);
    setHasRun(false);
    setIsAiTrace(false);
  }
  function clearCode() {
    if (workspaceMode === "javascript") setCode("");
    else if (workspaceMode === "typescript") setTypescriptCode("");
    else if (workspaceMode === "backend") setBackendCode("");
    else if (workspaceMode === "react") setReactCode("");
    else if (workspaceMode === "sql") setSqlCode("");
    else if (activeFile === "html") setHtmlCode("");
    else if (activeFile === "css") setCssCode("");
    else setCode("");
    setError("");
    setSteps([]);
    setCurrent(0);
    setHasRun(false);
    setIsAiTrace(false);
    setIsPlaying(false);
    setHasRunFull(false);
  }
  function switchMode(
    mode:
      | "javascript"
      | "typescript"
      | "html-css"
      | "backend"
      | "react"
      | "sql",
  ) {
    setWorkspaceMode(mode);
    setSteps([]);
    setCurrent(0);
    setError("");
    setHasRun(false);
    setIsAiTrace(false);
    setIsPlaying(false);
    setHasRunFull(false);
    if (mode === "html-css") setActiveFile("html");
  }
  function updateEditor(value: string) {
    if (workspaceMode === "javascript") setCode(value);
    else if (workspaceMode === "typescript") setTypescriptCode(value);
    else if (workspaceMode === "backend") setBackendCode(value);
    else if (workspaceMode === "react") setReactCode(value);
    else if (workspaceMode === "sql") setSqlCode(value);
    else if (activeFile === "html") setHtmlCode(value);
    else if (activeFile === "css") setCssCode(value);
    else setCode(value);
  }
  function loadHtmlLesson(title: string) {
    const snippet = createHtmlLessonSnippet(title);
    setSelectedHtmlLesson(title);
    setHtmlCode(snippet.html);
    setCssCode(snippet.css);
    setCode(snippet.javascript);
    setActiveFile("html");
    setSteps([]);
    setCurrent(0);
    setHasRun(false);
    setHasRunFull(false);
    setIsAiTrace(false);
    setIsPlaying(false);
    setError("");
    requestAnimationFrame(() => workspaceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }
  function resetSelectedHtmlLesson() {
    if (selectedHtmlLesson) loadHtmlLesson(selectedHtmlLesson);
  }
  function resetNavbar() {
    setHtmlCode(navbarHtml);
    setCssCode(navbarCss);
    setCode("");
    setActiveFile("html");
    setSteps([]);
    setCurrent(0);
    setHasRun(false);
    setHasRunFull(false);
    setIsPlaying(false);
    setError("");
  }
  function loadGalleryDemo() {
    setHtmlCode(galleryHtml);
    setCssCode(galleryCss);
    setCode(galleryJavaScript);
    setActiveFile("html");
    setSteps([]);
    setCurrent(0);
    setHasRun(false);
    setHasRunFull(false);
    setIsPlaying(false);
    setIsAiTrace(false);
    setError("");
  }
  function autoDetectReader() {
    const source =
      workspaceMode === "html-css"
        ? activeFile === "html"
          ? htmlCode
          : activeFile === "css"
            ? cssCode
            : code
        : editorValue;
    const detected = detectReader(source);
    setReaderNotice(
      `${detected.label} · ${detected.confidence} confidence. ${detected.note}`,
    );
    setError("");
    setSteps([]);
    setCurrent(0);
    setHasRun(false);
    setIsAiTrace(false);
    setIsPlaying(false);
    setHasRunFull(false);
    if (detected.reader === "unsupported") {
      setError(detected.note);
      return;
    }
    if (detected.reader === "javascript") {
      setCode(source);
      setActiveFile("javascript");
      setWorkspaceMode("html-css");
      return;
    }
    if (detected.reader === "typescript") {
      setTypescriptCode(source);
      setWorkspaceMode("typescript");
      return;
    }
    if (detected.reader === "express") {
      const authDetected =
        /\/(?:auth\/)?(?:login|logout|signin|sign-in)|bcrypt|argon2|jwt\.(?:sign|verify|decode)|req\.session|res\.cookie|passport\.authenticate|oauth|openid|accessToken|refreshToken|authGuard|requireAuth/i.test(
          source,
        );
      setBackendCode(source);
      setBackendScenario(authDetected ? "login-valid" : "create-valid");
      setWorkspaceMode("backend");
      return;
    }
    if (detected.reader === "nestjs") {
      setBackendCode(source);
      setWorkspaceMode("backend");
      return;
    }
    if (detected.reader === "react") {
      setReactCode(source);
      setWorkspaceMode("react");
      return;
    }
    if (detected.reader === "sql") {
      setSqlCode(source);
      setWorkspaceMode("sql");
      return;
    }
    if (detected.reader === "html-css") {
      if (
        /<(?:!doctype\s+html|html|head|body|header|nav|main|section|div|form|button|input|a|p|h[1-6])\b/i.test(
          source,
        )
      ) {
        const styleBlocks = [
          ...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi),
        ].map((match) => match[1]);
        const scriptBlocks = [
          ...source.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi),
        ].map((match) => match[1]);
        setHtmlCode(
          source
            .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
            .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ""),
        );
        if (styleBlocks.length) setCssCode(styleBlocks.join("\n\n"));
        setCode(scriptBlocks.join("\n\n"));
        setActiveFile("html");
      } else if (activeFile === "javascript") {
        setCode(source);
      } else {
        setCssCode(source);
        setActiveFile("css");
      }
      setWorkspaceMode("html-css");
    }
  }

  return (
    <main
      className={
        workspaceMode === "html-css"
          ? "app-shell app-shell-with-html-lessons"
          : "app-shell"
      }
    >
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">
            <Braces size={17} strokeWidth={2.5} />
          </span>
          CodeFlow<span className="brand-sub">CODE, MADE CLEAR</span>
          <button
            type="button"
            className="auth-entry"
            style={{
              marginLeft: 12,
              padding: "6px 10px",
              border: "1px solid var(--line)",
              borderRadius: 7,
              background: "var(--panel2)",
              color: "var(--text)",
              fontSize: 11,
            }}
            onClick={onBack}
          >
            Home
          </button>
        </div>
        <div className="top-meta">
          <span>
            <i className="online-dot" />
            Manual + AI modes
          </span>
          <span>
            {workspaceMode === "javascript"
              ? "JavaScript · Starter"
              : workspaceMode === "typescript"
                ? "TypeScript · syntax reader"
                : workspaceMode === "backend"
                  ? isNestBackend
                    ? "NestJS · static analysis"
                    : isAuthBackend
                      ? "Express · auth walkthrough"
                      : "Node.js · Express API"
                  : workspaceMode === "react"
                    ? "React · TypeScript TSX"
                    : workspaceMode === "sql"
                      ? "SQL · mock database"
                      : "HTML + CSS + JavaScript"}
          </span>
          <CircleHelp size={16} />
        </div>
      </header>

      <section className="hero">
        <div>
          <div className="eyebrow">Your code, unpacked</div>
          <h1>
            {workspaceMode === "javascript"
              ? "See what your code is doing."
              : workspaceMode === "typescript"
                ? "Read TypeScript step by step."
                : workspaceMode === "backend"
                  ? isNestBackend
                    ? "Follow a NestJS controller."
                    : isAuthBackend
                      ? "Watch authentication state change."
                      : "Follow an API through the server."
                  : workspaceMode === "react"
                    ? "See how a React component responds."
                    : workspaceMode === "sql"
                      ? "Watch queries change a table."
                      : "See how HTML, CSS, and JavaScript work together."}
          </h1>
          <p>
            {workspaceMode === "javascript"
              ? "Step through a JavaScript snippet and follow every change, one step at a time."
              : workspaceMode === "typescript"
                ? "Explore TypeScript declarations, types, functions, classes, and control flow without running the code."
                : workspaceMode === "backend"
                  ? isNestBackend
                    ? "Read controller decorators, guards, request data, services, and auth patterns."
                    : isAuthBackend
                      ? "Step through mock login success, login failure, or logout using patterns found in the pasted code."
                      : "Trace Express middleware, routes, request inputs, authentication, and responses."
                  : workspaceMode === "react"
                    ? "Follow TypeScript types, React state, user events, and the UI they render."
                    : workspaceMode === "sql"
                      ? "Trace SELECT, INSERT, UPDATE, and DELETE against a safe mock table."
                      : "Step through page structure, styling, and JavaScript code in one workspace."}
          </p>
        </div>
        <div className="mode-switch">
          <button
            className={
              workspaceMode === "javascript"
                ? "mode-button active"
                : "mode-button"
            }
            onClick={() => switchMode("javascript")}
          >
            JavaScript
          </button>
          <button
            className={
              workspaceMode === "typescript"
                ? "mode-button active"
                : "mode-button"
            }
            onClick={() => switchMode("typescript")}
          >
            TypeScript
          </button>
          <button
            className={
              workspaceMode === "html-css"
                ? "mode-button active"
                : "mode-button"
            }
            onClick={() => switchMode("html-css")}
          >
            HTML + CSS + JavaScript
          </button>
          <button
            className={
              workspaceMode === "backend" ? "mode-button active" : "mode-button"
            }
            onClick={() => switchMode("backend")}
          >
            Node.js backend
          </button>
          <button
            className={
              workspaceMode === "react" ? "mode-button active" : "mode-button"
            }
            onClick={() => switchMode("react")}
          >
            React + TS
          </button>
          <button
            className={
              workspaceMode === "sql" ? "mode-button active" : "mode-button"
            }
            onClick={() => switchMode("sql")}
          >
            Database + SQL
          </button>
        </div>
      </section>

      <section
        id="engine-workspace"
        className="workspace"
        ref={workspaceRef}
        style={{ ...splitStyle, display: "grid", visibility: "visible" }}
      >
        <article className="panel editor-panel">
          <div className="panel-head">
            <div className="panel-title">
              <Code2 size={15} /> Code editor{" "}
              <span className="chip">
                {workspaceMode === "javascript"
                  ? "JavaScript"
                  : workspaceMode === "typescript"
                    ? "TYPESCRIPT"
                    : workspaceMode === "backend"
                      ? isNestBackend
                        ? "NESTJS"
                        : isAuthBackend
                          ? "AUTH"
                          : "EXPRESS"
                      : workspaceMode === "react"
                        ? "TSX"
                        : workspaceMode === "sql"
                          ? "SQL"
                          : activeFile.toUpperCase()}
              </span>
            </div>
            <div className="head-actions">
              {workspaceMode === "javascript" ? (
                <>
                  <button
                    className="btn"
                    onClick={() => loadExample(carsExample)}
                  >
                    Cars array demo
                  </button>
                  <button className="btn" onClick={() => loadExample()}>
                    Basic demo
                  </button>
                  <button
                    className="btn"
                    onClick={() => loadExample(authExample)}
                  >
                    Login demo
                  </button>
                  <button
                    className="btn"
                    onClick={() =>
                      loadExample(
                        authExample.replace(
                          'const request = { email: "ken@example.com", password: "demo-pass" };',
                          'const request = { email: "ken@example.com", password: "wrong-pass" };',
                        ),
                      )
                    }
                  >
                    Rejected login
                  </button>
                </>
              ) : workspaceMode === "html-css" ? (
                <>
                  <span className="chip max-w-56 truncate" title={selectedHtmlLesson || "Choose a lesson below"}>
                    {selectedHtmlLesson || "Choose a lesson below"}
                  </span>
                  {selectedHtmlLesson ? <button className="btn" onClick={resetSelectedHtmlLesson}>Reset lesson</button> : null}
                </>
              ) : workspaceMode === "typescript" ? (
                <button
                  className="btn"
                  onClick={() => {
                    setTypescriptCode(typescriptExample);
                    setSteps([]);
                    setCurrent(0);
                    setHasRun(false);
                    setIsAiTrace(false);
                    setError("");
                  }}
                >
                  Load TS demo
                </button>
              ) : workspaceMode === "backend" ? (
                <>
                  <button
                    className="btn"
                    onClick={() => {
                      setBackendCode(authBackendExample);
                      setBackendScenario("login-valid");
                      setSteps([]);
                      setCurrent(0);
                      setHasRun(false);
                      setError("");
                    }}
                  >
                    Load auth demo
                  </button>
                  <button
                    className="btn"
                    onClick={() => {
                      setBackendCode(
                        isNestBackend
                          ? nestExample
                          : isAuthBackend
                            ? authBackendExample
                            : backendExample,
                      );
                      if (!isNestBackend)
                        setBackendScenario(
                          isAuthBackend ? "login-valid" : "create-valid",
                        );
                      setSteps([]);
                      setCurrent(0);
                      setHasRun(false);
                      setError("");
                    }}
                  >
                    {isNestBackend
                      ? "Reset NestJS"
                      : isAuthBackend
                        ? "Reset auth"
                        : "Reset Express"}
                  </button>
                </>
              ) : workspaceMode === "react" ? (
                <button
                  className="btn"
                  onClick={() => {
                    setReactCode(reactExample);
                    setSteps([]);
                    setCurrent(0);
                    setHasRun(false);
                    setError("");
                  }}
                >
                  Reset React demo
                </button>
              ) : (
                <button
                  className="btn"
                  onClick={() => {
                    setSqlCode(sqlExample);
                    setSteps([]);
                    setCurrent(0);
                    setHasRun(false);
                    setError("");
                  }}
                >
                  Reset SQL demo
                </button>
              )}
            </div>
          </div>
          {workspaceMode === "html-css" ? (
            <div className="file-tabs">
              <button
                className={
                  activeFile === "html" ? "file-tab active" : "file-tab"
                }
                onClick={() => setActiveFile("html")}
              >
                index.html
              </button>
              <button
                className={
                  activeFile === "css" ? "file-tab active" : "file-tab"
                }
                onClick={() => setActiveFile("css")}
              >
                styles.css
              </button>
              <button
                className={
                  activeFile === "javascript" ? "file-tab active" : "file-tab"
                }
                onClick={() => setActiveFile("javascript")}
              >
                script.js
              </button>
              <span className="file-hint">
                {activeFile === "html"
                  ? "Page structure"
                  : activeFile === "css"
                    ? "Visual styling"
                    : "JavaScript behavior"}
              </span>
            </div>
          ) : null}
          {workspaceMode === "backend" && isAuthBackend ? (
            <div className="file-tabs backend-scenarios">
              <span className="file-hint">Guided auth scenario:</span>
              {(
                [
                  ["login-valid", "Login succeeds"],
                  ["login-invalid", "Login fails"],
                  ["logout", "Logout"],
                ] as const
              ).map(([scenario, label]) => (
                <button
                  key={scenario}
                  className={
                    backendScenario === scenario
                      ? "file-tab active"
                      : "file-tab"
                  }
                  onClick={() => {
                    setBackendScenario(scenario);
                    setSteps([]);
                    setCurrent(0);
                    setHasRun(false);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : workspaceMode === "backend" && !isNestBackend ? (
            <div className="file-tabs backend-scenarios">
              <span className="file-hint">Simulate request:</span>
              {(
                [
                  ["create-valid", "POST valid"],
                  ["create-invalid", "POST invalid"],
                  ["list", "GET tasks"],
                  ["health", "GET health"],
                ] as const
              ).map(([scenario, label]) => (
                <button
                  key={scenario}
                  className={
                    backendScenario === scenario
                      ? "file-tab active"
                      : "file-tab"
                  }
                  onClick={() => {
                    setBackendScenario(scenario);
                    setSteps([]);
                    setCurrent(0);
                    setHasRun(false);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : workspaceMode === "backend" ? (
            <div className="file-tabs">
              <span className="file-hint">
                NestJS static walkthrough · decorators and providers
              </span>
            </div>
          ) : null}
          {workspaceMode === "react" ? (
            <div className="file-tabs react-scenarios">
              <span className="file-hint">Simulate UI:</span>
              {(
                [
                  ["preview", "Preview"],
                  ["submit-valid", "Submit valid"],
                  ["submit-empty", "Submit empty"],
                ] as const
              ).map(([scenario, label]) => (
                <button
                  key={scenario}
                  className={
                    reactScenario === scenario ? "file-tab active" : "file-tab"
                  }
                  onClick={() => {
                    setReactScenario(scenario);
                    setSteps([]);
                    setCurrent(0);
                    setHasRun(false);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : null}
          {workspaceMode === "sql" ? (
            <div className="file-tabs">
              <span className="file-hint">
                SQL runs against a mock tasks table
              </span>
            </div>
          ) : null}
          <div className="reader-detect-row">
            <button className="btn" onClick={autoDetectReader}>
              Auto-detect snippet
            </button>
            <span>{readerNotice}</span>
          </div>
          {error && (
            <div className="error-banner" role="alert">
              {error}
            </div>
          )}
          <div className="editor-slot">
            <MonacoCodeEditor
              code={editorValue}
              language={editorLanguage}
              onCodeChange={updateEditor}
              onMount={(instance) => {
                editorRef.current = instance;
              }}
            />
          </div>
          <div className="editor-foot">
            <span>
              <FileCode2
                size={13}
                style={{ display: "inline", verticalAlign: "-2px" }}
              />{" "}
              &nbsp;{lineCount} lines
              {workspaceMode === "html-css"
                ? ` · ${activeFile.toUpperCase()}`
                : workspaceMode === "backend"
                  ? isNestBackend
                    ? " · static analysis"
                    : isAuthBackend
                      ? " · guided simulation"
                      : " · simulated or static"
                  : workspaceMode === "react"
                    ? " · TSX walkthrough"
                    : workspaceMode === "sql"
                      ? " · mock table only"
                      : ""}
            </span>
            <div className="head-actions">
              <button className="btn" onClick={clearCode}>
                Clear
              </button>
              <button
                className="btn"
                onClick={explainWithAi}
                disabled={isAiLoading || !editorValue.trim()}
                title="Uses the configured AI model to create an animated explanation; the code is not executed."
              >
                {isAiLoading
                  ? "Asking AI…"
                  : workspaceMode === "javascript"
                    ? "Animate with AI"
                    : "Explain with AI"}
              </button>
              <button className="btn btn-primary" onClick={analyze}>
                <Play
                  size={12}
                  fill="currentColor"
                  style={{ display: "inline", verticalAlign: "-2px" }}
                />{" "}
                &nbsp;
                {workspaceMode === "html-css"
                  ? "Explain web snippet"
                  : workspaceMode === "backend"
                    ? isNestBackend
                      ? "Explain NestJS"
                      : isAuthBackend
                        ? "Run auth scenario"
                        : "Simulate / explain API"
                    : workspaceMode === "react"
                      ? "Explain component"
                      : workspaceMode === "sql"
                        ? "Run simulation"
                        : "Analyze code"}
              </button>
            </div>
          </div>
        </article>

        <div
          className="workspace-splitter"
          role="separator"
          aria-label="Resize code editor and preview panels"
          aria-orientation="vertical"
          aria-valuemin={32}
          aria-valuemax={68}
          aria-valuenow={Math.round(splitRatio)}
          tabIndex={0}
          onPointerDown={(event) => {
            isDraggingSplit.current = true;
            event.currentTarget.setPointerCapture(event.pointerId);
            event.preventDefault();
          }}
          onPointerMove={resizeSplit}
          onPointerUp={stopSplitResize}
          onPointerCancel={stopSplitResize}
          onKeyDown={keyboardResize}
        >
          <span />
        </div>

        <div
          className={
            workspaceMode === "html-css"
              ? "right-column preview-mode"
              : "right-column"
          }
          style={
            workspaceMode === "html-css"
              ? { gridTemplateRows: `minmax(235px, 1fr) ${previewHeight}px` }
              : undefined
          }
        >
          <article className="panel step-panel">
            <div className="panel-head">
              <div className="panel-title">
                <Sparkles size={15} /> Step explanation
              </div>
              <span className="chip">
                {step?.kind.toUpperCase() ?? (hasRun ? "COMPLETE" : "READY")}
              </span>
            </div>
            <div className="step-info">
              <span>
                {step
                  ? `Line ${step.line}${step.kind === "backend" ? " · EXPRESS" : step.file ? ` · ${step.file.toUpperCase()}` : ` · ${step.kind}`}`
                  : hasRun && !error
                    ? "Walkthrough complete"
                    : "Waiting for code"}
              </span>
              <span className="step-evidence">
                {step?.trace?.evidence.mode === "controlled-simulation"
                  ? "SIMULATED"
                  : step?.trace?.evidence.mode === "static-analysis"
                    ? "STATIC ANALYSIS"
                    : step?.trace?.evidence.mode === "ai-inference"
                      ? "AI INFERENCE"
                      : ""}
              </span>
              <span className="step-index">
                {step ? `${current + 1} / ${steps.length}` : "—"}
              </span>
            </div>
            <div
              className="step-body"
              data-trace-event={step?.trace?.event}
              data-animation={step?.trace?.animation.action}
              style={
                {
                  "--trace-duration": `${step?.trace?.animation.durationMs ?? 0}ms`,
                } as CSSProperties
              }
            >
              <div className="step-kicker">
                {step
                  ? `STEP ${String(current + 1).padStart(2, "0")}`
                  : "START HERE"}
              </div>
              {selectedHtmlLesson && workspaceMode === "html-css" ? (
                <div className="stack-label">HTML LESSON &nbsp; {selectedHtmlLesson}</div>
              ) : null}
              {step?.callStack.length ? (
                <div className="stack-label">
                  CALL STACK &nbsp; global → {step.callStack.join(" → ")}
                </div>
              ) : null}
              <h2>
                {step?.title ??
                  (hasRun && !error
                    ? "You’re all caught up"
                    : "Your walkthrough starts here")}
              </h2>
              <p>
                {step?.explanation ??
                  (hasRun && !error
                    ? "Use the controls to review the explanation, or edit the code and analyze it again."
                    : workspaceMode === "javascript"
                      ? "Paste a short JavaScript snippet or load an example, then select Analyze code."
                      : workspaceMode === "typescript"
                        ? "Paste TypeScript, then select Read TypeScript for a static syntax walkthrough."
                        : workspaceMode === "backend"
                          ? "Choose a request scenario and simulate it to see how Express handles it."
                          : workspaceMode === "react"
                            ? "Choose a UI scenario, then explain the component to follow its types, state, events, and rendered JSX."
                            : workspaceMode === "sql"
                              ? "Run supported examples against mock rows, or use Explain with AI for a dialect-aware walkthrough."
                              : "Select Explain code to follow each HTML element and CSS rule while watching the preview.")}
              </p>
            </div>
            <PlaybackControls
              isPlaying={isPlaying}
              currentStep={current}
              totalSteps={steps.length}
              speed={playbackSpeed}
              progress={
                steps.length > 1
                  ? (current / (steps.length - 1)) * 100
                  : steps.length
                    ? 100
                    : 0
              }
              onTogglePlay={() => {
                setHasRunFull(false);
                if (current >= steps.length - 1) setCurrent(0);
                setIsPlaying((playing) => !playing);
              }}
              onStepForward={() => {
                setIsPlaying(false);
                setHasRunFull(false);
                setCurrent((value) => Math.min(steps.length - 1, value + 1));
              }}
              onStepBackward={() => {
                setIsPlaying(false);
                setHasRunFull(false);
                setCurrent((value) => Math.max(0, value - 1));
              }}
              onReset={() => {
                setIsPlaying(false);
                setHasRunFull(false);
                setCurrent(0);
              }}
              onSpeedChange={setPlaybackSpeed}
              onRunFull={() => {
                setIsPlaying(false);
                setCurrent(Math.max(0, steps.length - 1));
                setHasRunFull(true);
              }}
            />
          </article>

          {workspaceMode === "html-css" ? (
            <>
              <PreviewFrame
                html={htmlCode}
                css={cssCode}
                javascript={code}
                activeFile={activeFile}
                activeLine={step?.line ?? 0}
                isExplaining={Boolean(step) && !hasRunFull}
                started={steps.length > 0}
                showFull={hasRunFull}
                stepNumber={current + 1}
                totalSteps={steps.length}
                device={previewDevice}
                previewWidth={previewWidth}
                previewHeight={previewHeight}
                onDeviceChange={choosePreviewDevice}
                onWidthChange={setPreviewWidth}
                onHeightChange={setPreviewHeight}
              />
              {isAiTrace ? (
                <AIFlowPanel
                  steps={steps}
                  current={current}
                  onSelect={(index) => {
                    setCurrent(index);
                    setHasRunFull(false);
                    setIsPlaying(false);
                  }}
                />
              ) : null}
            </>
          ) : isAiTrace ? (
            <AIFlowPanel
              steps={steps}
              current={current}
              onSelect={(index) => {
                setCurrent(index);
                setHasRunFull(false);
                setIsPlaying(false);
              }}
            />
          ) : workspaceMode === "backend" ? (
            <BackendFlow snapshot={step?.backend} scenario={backendScenario} />
          ) : workspaceMode === "react" ? (
            <ReactFlow snapshot={step?.react} scenario={reactScenario} />
          ) : workspaceMode === "sql" ? (
            <SqlFlow snapshot={step?.sql} />
          ) : (
            <div className="inspectors">
              <article className="panel inspect-panel">
                <div className="panel-head">
                  <div className="panel-title">
                    <Variable size={15} /> Variables
                  </div>
                  <span className="chip">
                    {step ? Object.keys(step.variables).length : 0}
                  </span>
                </div>
                <div className="inspect-content">
                  {step && Object.keys(step.variables).length ? (
                    Object.entries(step.variables).map(([name, value]) => (
                      <div className="variable-row" key={name}>
                        <span className="variable-name">{name}</span>
                        <span className="variable-value">
                          {shownValue(value)}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="empty-state">
                      Variable values will appear here as the code runs.
                    </div>
                  )}
                </div>
              </article>
              <article className="panel inspect-panel">
                <div className="panel-head">
                  <div className="panel-title">
                    <Terminal size={15} /> Console output
                  </div>
                  <span className="chip">LOG</span>
                </div>
                <div className="inspect-content">
                  {step?.output.length ? (
                    step.output.map((line, index) => (
                      <div className="console-row" key={`${index}-${line}`}>
                        {line || "(empty line)"}
                      </div>
                    ))
                  ) : (
                    <div className="empty-state">
                      Printed output will appear here.
                    </div>
                  )}
                </div>
              </article>
            </div>
          )}
        </div>
      </section>

      {workspaceMode === "html-css" ? (
        <section className="mt-8 rounded-xl border border-[#252E3A] bg-[#111720] p-5 sm:p-7" aria-labelledby="html-lessons-title">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[.14em] text-[#b8f27c]">HTML + CSS + JavaScript course</p>
            <h2 id="html-lessons-title" className="mt-2 text-xl font-bold text-white">Choose a lesson to load into the engine</h2>
            <p className="mt-2 text-sm leading-6 text-[#94A3B8]">Selecting a topic loads an editable example into the Web editor. Press Explain web snippet, then step through its explanation and preview.</p>
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            {htmlCourseModules.map((module, moduleIndex) => (
              <details key={module.title} className="group rounded-lg border border-[#30394A] bg-[#0D1017]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 font-semibold text-white marker:hidden">
                  <span>{module.title}</span><span className="shrink-0 text-xs font-normal text-[#8793A4]">{module.topics.length} lessons</span>
                </summary>
                <ol className="grid gap-2 px-3 pb-3 sm:grid-cols-2">
                  {module.topics.map((topic, topicIndex) => {
                    const topicNumber = getHtmlCourseTopicNumber(moduleIndex, topicIndex);
                    const isSelected = selectedHtmlLesson === topic;
                    return <li key={topic}><button type="button" onClick={() => loadHtmlLesson(topic)} aria-pressed={isSelected} className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors ${isSelected ? "bg-[#b8f27c]/15 text-[#b8f27c]" : "bg-[#171e28] text-[#C8D2E0] hover:bg-[#202a36] hover:text-white"}`}><span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#b8f27c]/10 text-xs font-bold text-[#b8f27c]">{topicNumber}</span><span>{topic}</span></button></li>;
                  })}
                </ol>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      <div className="notice">
        {workspaceMode === "javascript" ? (
          <>
            <strong>Manual mode:</strong> The walkthrough supports simple
            variables, assignments, arithmetic, objects, named functions,
            returns, if/else, and console.log(). Login examples use mock data
            only. Calls to external libraries, databases, and servers are never
            run.
          </>
        ) : workspaceMode === "typescript" ? (
          <>
            <strong>TypeScript syntax reader:</strong> Parses TypeScript using
            the TypeScript compiler and explains recognized syntax. It does not
            type-check imported dependencies or execute code.
          </>
        ) : workspaceMode === "html-css" ? (
          <>
            <strong>Interactive web walkthrough:</strong> HTML and CSS appear
            step by step. JavaScript runs only when its step is reached or you
            choose Run Full, inside an isolated preview with external
            connections and resource loading blocked.
          </>
        ) : workspaceMode === "backend" ? (
          <>
            <strong>
              {isNestBackend
                ? "Static analysis:"
                : isAuthBackend
                  ? "Guided authentication simulation:"
                  : "Safe backend walkthrough:"}
            </strong>{" "}
            {isNestBackend
              ? "NestJS decorators and source patterns are explained without creating a server, running guards, or sending requests."
              : isAuthBackend
                ? "Login outcomes use mock credentials, and token/session state is illustrative. CodeFlow does not run the route, verify a real user, or issue a usable token."
                : "The included Express task API uses mock request scenarios; other Express snippets are analyzed without creating a server or contacting APIs and databases."}
          </>
        ) : workspaceMode === "react" ? (
          <>
            <strong>Guided simulation:</strong> React state and UI scenarios are
            represented in the visualizer; pasted components are not mounted or
            executed.
          </>
        ) : (
          <>
            <strong>SQL reader:</strong> The built-in simulator supports a
            subset of SQL against mock tables. For other dialects, use Explain
            with AI for a dialect-aware, best-effort walkthrough. No query is
            sent to a real database.
          </>
        )}
      </div>
    </main>
  );
}

export default function HomePage() {
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [selectedMode, setSelectedMode] = useState<WorkspaceMode>("html-css");
  const [authMode, setAuthMode] = useState<"signup" | "login" | null>(null);

  if (authMode)
    return (
      <AuthScreen initialMode={authMode} onBack={() => setAuthMode(null)} />
    );
  if (workspaceOpen)
    return <CodeFlowWorkspace initialMode={selectedMode} onBack={() => setWorkspaceOpen(false)} />;

  return (
    <div className="min-h-screen bg-[#0D1017] text-white flex flex-col">
      <Navbar
        onSignIn={() => setAuthMode("login")}
        onSignUp={() => setAuthMode("signup")}
        onTryFree={() => setWorkspaceOpen(true)}
      />
      <main className="flex-1">
        <HeroSection
          onStart={() => setWorkspaceOpen(true)}
          onSelectMode={(mode) => {
            setSelectedMode(mode);
            setWorkspaceOpen(true);
          }}
        />
      </main>
     
<footer className="border-t border-[#1E2732] bg-[#0D1017]">
  <div className="mx-auto max-w-[1220px] px-6 py-6 sm:px-10">

    {/* Main footer content */}
    <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

      {/* Brand */}
      <div className="lg:col-span-2">
        <Link
            href="#home"
            className="text-[20px] tracking-tight flex items-center select-none"
          >
            <span
              className="mr-2 grid h-8 w-8 place-items-center rounded-[9px] bg-[#b8f27c] text-[15px] font-bold text-[#15200c]"
              aria-hidden="true"
            >
              {" "}
              <span className="auth-brand-icon">
                <Braces size={21} />
              </span>
            </span>
            <span className="font-bold text-white">Code</span>
            <span className="font-normal text-white">Flow</span>
          </Link>

        <p className="max-w-sm text-xs leading-7 text-[#8793A4]">
          Stop guessing what your code does. Learn programming
          by seeing every step, understanding every change, and
          building real confidence.
        </p>

        <p className="mt-2 text-xs font-medium text-[#b8f27c]">
          See what your code is doing.
        </p>
      </div>

      {/* Explore */}
      <div>
        <h3 className="mb-5 text-sm font-bold text-white">
          Explore
        </h3>
        <ul className="space-y-3 text-xs text-[#8793A4]">
          <li><a href="#how-it-works" className="transition hover:text-[#b8f27c]">Overview</a></li>
          <li><a href="#features" className="transition hover:text-[#b8f27c]">Benefits</a></li>
          <li><a href="#get-started" className="transition hover:text-[#b8f27c]">Start Learning</a></li>
        </ul>
      </div>

      {/* Learning */}
      <div>
        <h3 className="mb-5 text-sm font-bold text-white">
          Learning
        </h3>
        <ul className="space-y-3 text-xs text-[#8793A4]">
          <li><a href="#get-started" className="transition hover:text-[#b8f27c]">JavaScript</a></li>
          <li><a href="#get-started" className="transition hover:text-[#b8f27c]">TypeScript</a></li>
          <li><a href="#get-started" className="transition hover:text-[#b8f27c]">React</a></li>
          <li><a href="#get-started" className="transition hover:text-[#b8f27c]">Backend Development</a></li>
        </ul>
      </div>

    </div>

    {/* Footer bottom */}
    <div className="mt-14 flex flex-col gap-4 border-t border-[#1E2732] pt-6 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">

      <p className="text-xs text-[#657287]">
        © {new Date().getFullYear()} CodeFlow. All rights reserved.
      </p>

      <p className="text-xs text-[#657287]">
        Built for developers who love understanding how things work.
      </p>

    </div>

  </div>
</footer>

    </div>
  );
}
