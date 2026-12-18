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
  simulateAuthFlow,
} from "@/engines/backend/auth-simulator";
import {
  explainReactTypeScript,
  type ReactScenario,
} from "@/engines/react/react-explainer";
import { simulateSql } from "@/engines/sql/sql-simulator";
import { detectReader } from "@/lib/readers/registry";
import PreviewFrame from "@/components/visualizer/PreviewFrame";
import BackendFlow from "@/components/visualizer/BackendFlow";
import ReactFlow from "@/components/visualizer/ReactFlow";
import SqlFlow from "@/components/visualizer/SqlFlow";
import AIFlowPanel from "@/components/visualizer/AIFlowPanel";
import PlaybackControls from "@/components/visualizer/PlaybackControls";
import HTMLHeadingsTutorial, { htmlHeadingLessonCode } from "@/components/lessons/HTMLHeadingsTutorial";
import { explainJavaScriptFile } from "@/engines/javascript/javascript-walkthrough";
import type { AIExplanationStep } from "@/lib/ai/provider";

import type { WorkspaceMode } from "@/types/workspace";


const MonacoCodeEditor = dynamic(
  () => import("@/components/editor/MonacoCodeEditor"),
  {
    ssr: false,
    loading: () => <div className="editor-fallback">Loading code editor…</div>,
  },
);

const shownValue = (value: TraceValue) =>
  value === undefined
    ? "undefined"
    : typeof value === "string" || (value !== null && typeof value === "object")
      ? JSON.stringify(value)
      : String(value);

const quoteLessonExplanations: Record<string, string> = {
  blockquote: "The <blockquote> element marks a quotation taken from another source. Browsers usually indent it to set it apart from nearby text. Its cite attribute can record the source URL, though browsers do not normally show that URL.",
  q: "The <q> element marks a short quotation inside a sentence. Browsers usually add quotation marks automatically, so the HTML does not need to type them itself.",
  abbr: "The <abbr> element identifies an abbreviation. Its title attribute can provide the full meaning, often shown as a tooltip when someone hovers over the abbreviation.",
  address: "The <address> element represents contact details for the author or owner of the page or article. Use it for relevant contact information, rather than every ordinary street address.",
  cite: "The <cite> element identifies the title of a creative work, such as a book, film, song, or paper. It identifies the work's title, not the person who said a quotation.",
  bdo: "The <bdo> element overrides the normal text direction. dir=\"ltr\" means left to right and dir=\"rtl\" means right to left; it changes display direction, not the words' meaning or language.",
  b: "The <b> element makes text look bold so it stands out. It adds no extra importance or meaning; use it for visual attention alone.",
  strong: "The <strong> element marks text as important, serious, or urgent. Browsers usually show it in bold, and assistive technology can convey that importance.",
  i: "The <i> element presents text in an alternate voice or mood, such as a technical term or foreign phrase. It usually appears italic, without adding emphasis by itself.",
  em: "The <em> element adds emphasis to the words. Browsers usually render it in italics, and screen readers can communicate the emphasis.",
  mark: "The <mark> element highlights text that is relevant in this context. Browsers commonly give it a yellow background.",
  small: "The <small> element represents side comments or fine print, such as copyright or disclaimer text, and is usually displayed smaller.",
  del: "The <del> element represents text removed from a document. Browsers commonly draw a line through it; pair it with <ins> to show a revision.",
  ins: "The <ins> element represents text added to a document. Browsers commonly underline it; together with <del>, it makes edits visible.",
  sub: "The <sub> element lowers text below the baseline, as the 2 in H₂O. It is useful for chemical formulas and some mathematical notation.",
  sup: "The <sup> element raises text above the baseline, as the 2 in 5². It is used for powers, footnote marks, and ordinal notation.",
};

function getQuoteLessonExplanation(source: string, line: number) {
  const relevantLine = source.split("\n")[line - 1] ?? "";
  const tag = relevantLine?.match(/<(blockquote|q|abbr|address|cite|bdo)\b/i)?.[1].toLowerCase();
  return tag ? quoteLessonExplanations[tag] : undefined;
}

function getColorLessonExplanation(source: string, line: number) {
  const currentLine = source.split("\n")[line - 1] ?? "";
  const declaration = currentLine.match(/\b(background-color|background|border-color|border|color)\s*:\s*([^;]+)/i);
  if (!declaration) return undefined;

  const [, property, value] = declaration;
  const propertyNote = property.toLowerCase().startsWith("background")
    ? "This background color fills the area behind the element's content."
    : property.toLowerCase().startsWith("border")
      ? "The border declaration styles an element's outline; its color is one part of that shorthand."
      : "The color property sets the foreground color, usually the text color.";
  const formatNote = /rgba\(/i.test(value) || /hsla\(/i.test(value)
    ? "The final alpha value controls transparency from 0 (transparent) to 1 (opaque)."
    : /^\s*#[\da-f]{8}\b/i.test(value)
      ? "This 8-digit HEXA value uses #RRGGBBAA; the last two digits set transparency."
      : /^\s*#[\da-f]{6}\b/i.test(value)
        ? "This 6-digit HEX value uses pairs for red, green, and blue."
        : /hsl\(/i.test(value)
          ? "HSL means hue, saturation, and lightness. Hue selects the color; the percentages set intensity and brightness."
          : /rgb\(/i.test(value)
            ? "RGB combines red, green, and blue channel values from 0 to 255. Equal channel values produce gray."
            : "This named color is a predefined CSS color value, such as RoyalBlue, Coral, or AliceBlue.";
  return `${propertyNote} ${formatNote}`;
}

function getLinksLessonExplanation(source: string, line: number) {
  const currentLine = source.split("\n")[line - 1] ?? "";
  if (/target=["']_blank["']/.test(currentLine)) return 'target="_blank" asks the browser to open the destination in a new tab. rel="noopener noreferrer" adds protections when opening an external page.';
  if (/rel=["']noopener noreferrer["']/.test(currentLine)) return 'rel="noopener noreferrer" limits the new page’s access to the opening page and avoids passing referrer details.';
  if (/subject=/.test(currentLine)) return 'The subject query parameter adds a prefilled subject to the email link. Spaces are URL encoded as %20.';
  if (/href=["']mailto:/.test(currentLine)) return 'mailto: in href asks the browser to open the visitor’s email application with this address as the recipient.';
  if (/href=["']tel:/.test(currentLine)) return 'tel: creates a phone link. On a supported device, selecting it can start a call to this number.';
  if (/\sdownload(?:\s|>)/.test(currentLine)) return 'The download attribute tells the browser this linked file is intended to be downloaded. The browser may also consider the file origin and server settings.';
  if (/<img\b/.test(currentLine)) return 'An image nested inside an anchor becomes part of the clickable link. alt describes the image, and width sets its displayed width.';
  if (/href=["']#[\w-]+/.test(currentLine)) return 'A #fragment link points to the element whose id has the same name. The browser moves to that section.';
  if (/\sid=["']/.test(currentLine)) return 'This id names the destination section. It must match the fragment after # in the link href.';
  if (/href=["']https?:/.test(currentLine)) return 'This absolute URL points to a page on another website. CodeFlow displays the example without navigating away from the safe preview.';
  if (/href=["'][^"']+\.html/.test(currentLine)) return 'This relative href points to another HTML file in the project. Its path is resolved from the current page’s folder.';
  if (/<a\b/.test(currentLine)) return 'The <a> element creates a hyperlink. Its href attribute tells the browser where the link should take the visitor.';
  return undefined;
}

function getImageLessonExplanation(source: string, line: number) {
  const currentLine = source.split("\n")[line - 1] ?? "";
  if (/<picture\b|<\/picture/i.test(currentLine)) return "The <picture> element groups alternative image sources. The browser evaluates its source candidates and uses the nested img as the fallback.";
  if (/<source\b/i.test(currentLine)) return "A <source> element offers an alternative image file or media condition to its parent <picture>. It does not display an image by itself.";
  if (/srcset=/.test(currentLine)) return "srcset lists image candidates. Width descriptors such as 400w must match the actual pixel width of each file.";
  if (/sizes=/.test(currentLine)) return "sizes tells the browser how much layout width the image is expected to occupy at different viewport sizes.";
  if (/loading=[\"']lazy[\"']/.test(currentLine)) return "loading=lazy lets the browser defer this image until it is close to the visible area. It is best for off-screen images.";
  if (/loading=[\"']eager[\"']/.test(currentLine)) return "loading=eager requests that the browser load this image without lazy-loading deferral.";
  if (/decoding=/.test(currentLine)) return "decoding is a browser hint for when image decoding should happen. async allows decoding away from the main rendering path where possible.";
  if (/object-fit/.test(currentLine)) return "object-fit controls how the image is fitted inside its box. cover fills and may crop; contain keeps the entire image visible.";
  if (/aspect-ratio/.test(currentLine)) return "aspect-ratio sets the preferred width-to-height proportion of the image box.";
  if (/float\s*:/.test(currentLine)) return "float moves the image to one side so surrounding text can flow around it. Flexbox or Grid is usually better for larger layouts.";
  if (/max-width\s*:\s*100%/.test(currentLine)) return "max-width: 100% prevents the image from overflowing its container on narrower screens.";
  if (/height\s*:\s*auto/.test(currentLine)) return "height: auto preserves the image's intrinsic proportions as its width changes.";
  if (/alt=[\"'][\"']/.test(currentLine)) return "An empty alt attribute marks this image as decorative, so assistive technology can skip it.";
  if (/alt=/.test(currentLine)) return "The alt attribute gives a text alternative for the image. Describe its meaningful content or the action of a linked image.";
  if (/title=/.test(currentLine)) return "title provides optional extra information, sometimes shown as a tooltip. It does not replace alt text.";
  if (/width=|height=/.test(currentLine)) return "Explicit image dimensions help the browser reserve the correct space before the image finishes loading, reducing layout shifts.";
  if (/src=/.test(currentLine)) return "src identifies the image resource. The browser loads the referenced image separately from the HTML document.";
  if (/<img\b/i.test(currentLine)) return "The img element embeds an image. It is a void element, so it has no closing tag; provide useful alt text and a valid source.";
  if (/<figcaption\b/i.test(currentLine)) return "figcaption supplies a caption for the content grouped by its parent figure.";
  if (/<figure\b/i.test(currentLine)) return "figure groups self-contained content, such as an image, with an optional caption.";
  if (/<a\b/i.test(currentLine) && /href=/.test(currentLine)) return "The anchor makes its contents a link. When it wraps an image, the image becomes clickable.";
  return undefined;
}


function getTableLessonExplanation(source: string, line: number) {
  const currentLine = source.split("\n")[line - 1] ?? "";
  if (/<caption\\b/i.test(currentLine)) return "The caption gives the table a short, visible title so readers can understand what this dataset represents.";
  if (/<colgroup\\b/i.test(currentLine)) return "colgroup collects column specifications. Place it after an optional caption and before the table's row groups.";
  if (/<col\\b/i.test(currentLine)) return "col defines styling information for one or more columns. Its span attribute controls how many columns the specification covers.";
  if (/<thead\\b|<tbody\\b|<tfoot\\b/i.test(currentLine)) return "This semantic row group separates the table header, main records, or summary rows, making the table easier to organize and style.";
  if (/colspan=/.test(currentLine)) return "colspan makes this cell occupy the specified number of columns. Do not add extra cells in the same row for columns already covered.";
  if (/rowspan=/.test(currentLine)) return "rowspan makes this cell extend vertically across the specified number of rows. Check the remaining cells so the grid stays aligned.";
  if (/scope=["']colgroup["']|scope=["']rowgroup["']/.test(currentLine)) return "scope identifies a header for a group of columns or rows, helping assistive technology interpret complex table relationships.";
  if (/scope=["']col["']/.test(currentLine)) return "scope=col identifies this th as a heading for its column.";
  if (/scope=["']row["']/.test(currentLine)) return "scope=row identifies this th as a heading for its row.";
  if (/<th\\b/i.test(currentLine)) return "th creates a header cell. Use it for labels that describe a row or column, rather than ordinary data.";
  if (/<td\\b/i.test(currentLine)) return "td creates a data cell. Its content belongs to the row and column where this cell appears.";
  if (/<tr\\b/i.test(currentLine)) return "tr creates one horizontal row in the table. Its cells should follow the same column structure as the other rows.";
  if (/<table\\b/i.test(currentLine)) return "table is the container for related tabular data. Use it for data relationships, not for general page layout.";
  if (/border-collapse\\s*:/.test(currentLine)) return "border-collapse controls adjacent cell borders: collapse joins them, while separate keeps them independent.";
  if (/border-spacing\\s*:/.test(currentLine)) return "border-spacing sets the gap between cells and only applies when border-collapse is separate.";
  if (/padding(?:-[a-z]+)?\\s*:/.test(currentLine)) return "Padding creates space inside each cell, between its content and border. It is different from the gap between cells.";
  if (/overflow-x\\s*:\\s*auto/.test(currentLine)) return "overflow-x:auto lets the table wrapper scroll horizontally when the table is wider than the available screen.";
  if (/min-width\\s*:/.test(currentLine)) return "min-width gives the table a minimum readable width. Inside a scrollable wrapper, narrow screens can scroll instead of squeezing every column.";
  if (/nth-child\\(/.test(currentLine)) return "nth-child selects cells or rows by their position. It is often used to create alternating zebra stripes.";
  if (/:hover/.test(currentLine)) return "The hover pseudo-class highlights a row while a pointer is over it. Do not rely on hover alone to communicate essential information.";
  if (/text-align\\s*:/.test(currentLine)) return "text-align controls horizontal alignment of content inside table cells.";
  if (/vertical-align\\s*:/.test(currentLine)) return "vertical-align controls how content is positioned vertically within a table cell.";
  if (/border-radius\\s*:/.test(currentLine)) return "border-radius rounds corners. A fully rounded table outline may need additional targeting of the outermost cells.";
  if (/width\\s*:|height\\s*:/.test(currentLine)) return "This dimension rule controls table or cell sizing. Row height can still expand when content needs more space.";
  if (/border\\s*:/.test(currentLine)) return "The border shorthand sets the border width, style, and color around the selected table cells.";
  return undefined;
}

function getPathOrFaviconLessonExplanation(source: string, line: number, lesson: "resources" | "favicon") {
  const currentLine = source.split("\n")[line - 1] ?? "";
  if (lesson === "favicon") {
    if (/<link\b/i.test(currentLine) && /rel=["']icon["']/.test(currentLine)) return 'A <link rel="icon"> in the document head tells the browser which favicon resource belongs to this page.';
    if (/sizes=/.test(currentLine)) return 'The sizes attribute describes the icon size provided by this file so the browser can choose an appropriate favicon.';
    if (/type=["']image\//.test(currentLine)) return 'The type attribute identifies the image format. PNG, SVG, and ICO are common favicon formats.';
    if (/href=/.test(currentLine)) return 'This href is a path to an icon file. It must match the favicon file location in the project.';
  }
  if (lesson === "resources") {
    if (/\.\.\//.test(currentLine) && /(?:src|href|\.\.\/)/.test(currentLine)) return '../ moves up one parent folder before resolving the rest of this relative path.';
    if (/\.\.\/\.\.\//.test(currentLine)) return '../../ moves up two parent folders before continuing to the resource.';
    if (/src=/.test(currentLine)) return 'The src attribute gives the browser the resource path, here the location of an image. The path is resolved from this HTML file.';
    if (/href=/.test(currentLine)) return 'This href contains a relative resource path. The browser resolves it from the current HTML file’s folder.';
    if (/https?:\/\//.test(currentLine)) return 'An absolute URL includes the full web address; a relative path is resolved from the current page.';
    if (/^\s*\/images/.test(currentLine)) return 'A leading slash makes this root-relative: the path starts at the website root.';
  }
  return undefined;
}

export default function CodeFlowWorkspace({ onBack, initialMode }: { onBack: () => void; initialMode: WorkspaceMode }) {
  const [code, setCode] = useState("");
  const [typescriptCode, setTypescriptCode] = useState("");
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>(initialMode);
  const [splitRatio, setSplitRatio] = useState(19);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">(
    "desktop",
  );
  const [previewWidth, setPreviewWidth] = useState(1024);
  const [previewHeight, setPreviewHeight] = useState(480);
  const [htmlCode, setHtmlCode] = useState("");
  const [activeHtmlLesson, setActiveHtmlLesson] = useState<"headings" | "text" | "quotes" | "formatting" | "colors" | "links" | "resources" | "favicon" | "images" | "tables" | null>(null);
  const [activeHtmlLessonNote, setActiveHtmlLessonNote] = useState("");
  const [cssCode, setCssCode] = useState("");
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
  const lessonExplanation = step && activeHtmlLesson === "images"
    ? getImageLessonExplanation(step.file === "css" ? cssCode : htmlCode, step.line)
    : step && activeHtmlLesson === "tables"
      ? getTableLessonExplanation(step.file === "css" ? cssCode : htmlCode, step.line)
      : step && activeHtmlLesson === "links"
      ? getLinksLessonExplanation(step.file === "css" ? cssCode : htmlCode, step.line)
      : step && (activeHtmlLesson === "resources" || activeHtmlLesson === "favicon")
        ? getPathOrFaviconLessonExplanation(step.file === "css" ? cssCode : htmlCode, step.line, activeHtmlLesson)
        : step && activeHtmlLesson === "colors"
          ? getColorLessonExplanation(step.file === "css" ? cssCode : htmlCode, step.line)
          : step && (activeHtmlLesson === "quotes" || activeHtmlLesson === "formatting")
            ? getQuoteLessonExplanation(htmlCode, step.line)
            : undefined;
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
    "--center-pane": `${77 - splitRatio}fr`,
  } as CSSProperties & { "--left-pane": string; "--center-pane": string };

  function resizeSplit(event: ReactPointerEvent<HTMLDivElement>) {
    if (!isDraggingSplit.current || !workspaceRef.current) return;
    const bounds = workspaceRef.current.getBoundingClientRect();
    const ratio = ((event.clientX - bounds.left) / bounds.width) * 100;
    setSplitRatio(Math.min(44, Math.max(14, ratio)));
  }
  function stopSplitResize() {
    isDraggingSplit.current = false;
  }
  function keyboardResize(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setSplitRatio((ratio) => Math.max(14, ratio - 3));
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setSplitRatio((ratio) => Math.min(44, ratio + 3));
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
  function loadHtmlTutorialCode(source: string, lesson: "headings" | "text" | "quotes" | "formatting" | "colors" | "links" | "resources" | "favicon" | "images", styles = "", lessonNote = "", exampleLanguage = "html") {
    setWorkspaceMode("html-css");
    setActiveHtmlLesson(lesson);
    setActiveHtmlLessonNote(lessonNote);
    if (exampleLanguage === "css") {
      setHtmlCode("");
      setCssCode(source);
      setActiveFile("css");
    } else {
      setHtmlCode(source);
      setCssCode(styles);
      setActiveFile("html");
    }
    setCode("");
    setSteps([]);
    setCurrent(0);
    setError("");
    setReaderNotice("");
    setHasRun(false);
    setHasRunFull(false);
    setIsAiTrace(false);
    setIsPlaying(false);
    requestAnimationFrame(() => workspaceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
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
    <main className="app-shell">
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
            <div className="head-actions" />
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
          aria-valuemin={14}
          aria-valuemax={44}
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
                      ? "Paste or write JavaScript, then select Analyze code."
                      : workspaceMode === "typescript"
                        ? "Paste TypeScript, then select Read TypeScript for a static syntax walkthrough."
                        : workspaceMode === "backend"
                          ? "Choose a request scenario and simulate it to see how Express handles it."
                          : workspaceMode === "react"
                            ? "Choose a UI scenario, then explain the component to follow its types, state, events, and rendered JSX."
                            : workspaceMode === "sql"
                              ? "Paste a supported query to inspect mock rows, or use Explain with AI for a dialect-aware walkthrough."
                              : "Select Explain code to follow each HTML element and CSS rule while watching the preview.")}
              </p>
              {activeHtmlLessonNote ? (
                <div className="lesson-step-note lesson-reading-note">
                  <strong>LESSON NOTES</strong>
                  <div style={{ maxHeight: 180, overflowY: "auto", whiteSpace: "pre-wrap", marginTop: 8 }}>
                    {activeHtmlLessonNote}
                  </div>
                </div>
              ) : null}
              {lessonExplanation ? (
                <p className="lesson-step-note">{lessonExplanation}</p>
              ) : null}
            </div>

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
              <article className="panel inspect-panel html-output-panel">
                <div className="panel-head">
                  <div className="panel-title"><Terminal size={15} /> Console output</div>
                  <span className="chip">LOG</span>
                </div>
                <div className="inspect-content">
                  {step?.output.length ? step.output.map((line, index) => (
                    <div className="console-row" key={`${index}-${line}`}>{line || "(empty line)"}</div>
                  )) : <div className="empty-state">Preview interactions and printed output appear here.</div>}
                </div>
              </article>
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
      <div className="visualizer-controls">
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
      </div>
      </section>
      
      <div className="notice">
        {workspaceMode === "javascript" ? (
          <>
            <strong>Manual mode:</strong> The walkthrough supports simple
            variables, assignments, arithmetic, objects, named functions,
            returns, if/else, and console.log(). Authentication walkthroughs
            use mock data only. Calls to external services are never run.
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

      {workspaceMode === "html-css" ? (
        <HTMLHeadingsTutorial onLoadCode={loadHtmlTutorialCode} />
      ) : null}
    </main>
  );
}

