"use client";

import dynamic from "next/dynamic";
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
import { explainMarkup, loadWebRefCatalog } from "@/engines/html-css/markup-guide";
import {
  explainExpressPatterns,
  simulateExpressBackend,
  type BackendScenario,
} from "@/engines/backend/backend-simulator";
import { explainNestJs } from "@/engines/backend/nestjs-analyzer";
import {
  authExample as authBackendExample,
  simulateAuthFlow,
} from "@/engines/backend/auth-simulator";
import {
  explainReactTypeScript,
  type ReactScenario,
} from "@/engines/react/react-explainer";
import { simulateSql, sqlExample } from "@/engines/sql/sql-simulator";
import { detectReader } from "@/lib/readers/registry";
import PreviewFrame from "@/components/visualizer/PreviewFrame";
import BackendFlow from "@/components/visualizer/BackendFlow";
import ReactFlow from "@/components/visualizer/ReactFlow";
import SqlFlow from "@/components/visualizer/SqlFlow";
import AIFlowPanel from "@/components/visualizer/AIFlowPanel";
import PlaybackControls from "@/components/visualizer/PlaybackControls";
import { explainJavaScriptFile } from "@/engines/javascript/javascript-walkthrough";
import type { AIExplanationStep } from "@/lib/ai/provider";
import { courseCatalog, type CourseLesson } from "@/components/lessons/course-catalog";

import type { WorkspaceMode } from "@/types/workspace";


const MonacoCodeEditor = dynamic(
  () => import("@/components/editor/MonacoCodeEditor"),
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

export default function CodeFlowWorkspace({ onBack, initialMode }: { onBack: () => void; initialMode: WorkspaceMode }) {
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
  const [selectedLessonTitle, setSelectedLessonTitle] = useState("");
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
    setSelectedLessonTitle("");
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
  function loadCourseLesson(lesson: CourseLesson) {
    setSelectedLessonTitle(lesson.title);
    if (workspaceMode === "html-css") {
      setHtmlCode(lesson.html ?? "");
      setCssCode(lesson.css ?? "");
      setCode(lesson.code ?? "");
      setActiveFile(lesson.html ? "html" : lesson.css ? "css" : "javascript");
    } else if (workspaceMode === "javascript") setCode(lesson.code ?? "");
    else if (workspaceMode === "typescript") setTypescriptCode(lesson.code ?? "");
    else if (workspaceMode === "backend") {
      setBackendCode(lesson.code ?? "");
      setBackendScenario(lesson.id === "api-route" ? "health" : lesson.id === "api-authz" ? "login-valid" : "create-valid");
    }
    else if (workspaceMode === "react") {
      setReactCode(lesson.code ?? "");
      setReactScenario("preview");
    }
    else setSqlCode(lesson.code ?? "");
    setSteps([]);
    setCurrent(0);
    setHasRun(false);
    setHasRunFull(false);
    setIsAiTrace(false);
    setIsPlaying(false);
    setError("");
    setReaderNotice("");
    requestAnimationFrame(() => workspaceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }
  function resetSelectedLessonTitle() {
    const lesson = courseCatalog[workspaceMode].modules.flatMap((module) => module.lessons).find((item) => item.title === selectedLessonTitle);
    if (lesson) loadCourseLesson(lesson);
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
                  <span className="chip max-w-56 truncate" title={selectedLessonTitle || "Choose a lesson below"}>
                    {selectedLessonTitle || "Choose a lesson below"}
                  </span>
                  {selectedLessonTitle ? <button className="btn" onClick={resetSelectedLessonTitle}>Reset lesson</button> : null}
                </>
              ) : selectedLessonTitle ? (
                <>
                  <span className="chip max-w-56 truncate" title={selectedLessonTitle}>{selectedLessonTitle}</span>
                  <button className="btn" onClick={resetSelectedLessonTitle}>Reset lesson</button>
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
              {selectedLessonTitle ? (
                <div className="stack-label">LESSON &nbsp; {selectedLessonTitle}</div>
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

      <section className="mt-8 rounded-xl border border-[#252E3A] bg-[#111720] p-5 sm:p-7" aria-labelledby="course-lessons-title">
        <div className="mb-5">
          <p className="text-xs font-bold uppercase tracking-[.14em] text-[#b8f27c]">CodeFlow guided course</p>
          <h2 id="course-lessons-title" className="mt-2 text-xl font-bold text-white">{courseCatalog[workspaceMode].title}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#94A3B8]">{courseCatalog[workspaceMode].scope} Choose a lesson to load its example into the editor, then explain and step through it.</p>
          {workspaceMode === "html-css" ? <a href="/lesson/understanding-the-web" className="mt-3 inline-flex items-center gap-2 rounded-lg border border-[#b8f27c]/40 bg-[#b8f27c]/10 px-3 py-2 text-xs font-semibold text-[#b8f27c] transition hover:bg-[#b8f27c]/20">Open interactive web foundations lesson <span aria-hidden="true">→</span></a> : null}
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          {courseCatalog[workspaceMode].modules.map((module) => (
            <details key={module.title} className="group rounded-lg border border-[#30394A] bg-[#0D1017]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 font-semibold text-white marker:hidden"><span>{module.title}</span><span className="shrink-0 text-xs font-normal text-[#8793A4]">{module.lessons.length} lessons</span></summary>
              <ol className="grid gap-2 px-3 pb-3">
                {module.lessons.map((lesson) => {
                  const isSelected = selectedLessonTitle === lesson.title;
                  return <li key={lesson.id}><button type="button" onClick={() => loadCourseLesson(lesson)} aria-pressed={isSelected} className={`flex w-full flex-col gap-1 rounded-md px-3 py-3 text-left transition-colors ${isSelected ? "bg-[#b8f27c]/15 text-[#b8f27c]" : "bg-[#171e28] text-[#C8D2E0] hover:bg-[#202a36] hover:text-white"}`}><span className="text-sm font-semibold">{lesson.title}</span><span className="text-xs leading-5 text-[#94A3B8]">{lesson.objective}</span><span className="mt-1 text-xs text-[#b8f27c]">Load lesson into engine →</span></button></li>;
                })}
              </ol>
            </details>
          ))}
        </div>
        {selectedLessonTitle ? <aside className="mt-4 rounded-lg border border-[#30394A] bg-[#0D1017] p-4" aria-live="polite">{courseCatalog[workspaceMode].modules.flatMap((module) => module.lessons).filter((lesson) => lesson.title === selectedLessonTitle).map((lesson) => <div key={lesson.id}><h3 className="font-semibold text-white">Lesson plan: {lesson.title}</h3><ol className="mt-2 grid gap-1 text-sm leading-6 text-[#C8D2E0]">{lesson.walkthrough.map((item, index) => <li key={item}><span className="mr-2 text-[#b8f27c]">{index + 1}.</span>{item}</li>)}</ol><p className="mt-3 text-sm leading-6 text-[#94A3B8]"><strong className="text-white">Try it:</strong> {lesson.practice}</p></div>)}</aside> : null}
      </section>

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

