"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Code2,
  Eye,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";

const Editor = dynamic(() => import("@/components/editor/MonacoCodeEditor"), {
  ssr: false,
  loading: () => <div className="p-5 text-sm text-slate-400">Loading editor…</div>,
});

const starterCode = \`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My First Web Document</title>
</head>
<body>
  <h1>My First Heading</h1>
  <h2>A smaller heading</h2>
  <p>My first paragraph.</p>
  <p>HTML gives this page its structure.</p>
  <a href="https://example.com">Visit an example website</a>
  <img
    src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='120'%3E%3Crect width='100%25' height='100%25' fill='%23e5f4d7'/%3E%3Ctext x='50%25' y='54%25' text-anchor='middle' font-family='Arial' font-size='18' fill='%232b4420'%3EMy first image%3C/text%3E%3C/svg%3E"
    alt="A simple green placeholder illustration"
    width="320"
    height="120"
  >
</body>
</html>\`;

type StepInfo = { title: string; explanation: string; label: string };

function explainLine(source: string, index: number): StepInfo {
  const line = source.trim();
  if (!line) return { title: "A readable pause", explanation: "A blank line has no effect on the page. It separates related parts of the document so the source is easier to scan.", label: "Whitespace" };
  if (/<!doctype/i.test(line)) return { title: "Declare the document type", explanation: "The doctype tells the browser this document uses HTML5. Put it at the very beginning so the browser uses standards mode.", label: "DOCTYPE" };
  if (/<html\b/i.test(line)) return { title: "Open the HTML document", explanation: "The html element is the root of the document. Everything on the page belongs inside this element. The lang attribute identifies the document language.", label: "Root element" };
  if (/<head\b/i.test(line)) return { title: "Open the document head", explanation: "The head contains information about the page, such as its title and character encoding. Most of this information is not displayed in the page itself.", label: "Document head" };
  if (/<meta.*charset/i.test(line)) return { title: "Choose the character encoding", explanation: "UTF-8 supports letters and symbols from many languages, helping text display correctly.", label: "Metadata" };
  if (/<meta.*viewport/i.test(line)) return { title: "Make the page adapt to screens", explanation: "The viewport setting helps the browser size the page to the device width, especially on phones.", label: "Metadata" };
  if (/<title\b/i.test(line)) return { title: "Set the browser tab title", explanation: "The title element names the document. You normally see this text in the browser tab, bookmarks, and search results—not as the page's main heading.", label: "Page title" };
  if (/<\/head/i.test(line)) return { title: "Close the head", explanation: "The head section is complete. The browser has read the document information that belongs before the visible content.", label: "Closing tag" };
  if (/<body\b/i.test(line)) return { title: "Start the visible webpage", explanation: "The body contains the content that visitors see and interact with in the browser window.", label: "Document body" };
  if (/<h1\b/i.test(line)) return { title: "Add the main heading", explanation: "An h1 is the main heading for this page. Use it to describe the page's primary topic.", label: "Heading" };
  if (/<h[2-6]\b/i.test(line)) return { title: "Add a lower-level heading", explanation: "Headings h2 through h6 organize sections beneath the main heading. Choose a level based on the document outline, not just the size you want.", label: "Heading" };
  if (/<p\b/i.test(line)) return { title: "Write a paragraph", explanation: "The p element marks a paragraph of text. The browser supplies basic paragraph layout by default.", label: "Paragraph" };
  if (/<a\b/i.test(line)) return { title: "Create a link", explanation: "The a element creates a hyperlink. Its href attribute gives the destination. This preview keeps navigation inside the sandbox, so use the link as an example rather than leaving the lesson.", label: "Link + href" };
  if (/<img\b/i.test(line)) return { title: "Place an image", explanation: "The img element embeds an image. It is a void element, so it does not need a closing tag. Its src points to the image and alt describes it for people who cannot see it.", label: "Image" };
  if (/^\s*src=/i.test(source)) return { title: "Point to the image file", explanation: "The src attribute tells the browser which image resource to display. This example uses a small embedded illustration so the preview works without an internet connection.", label: "src attribute" };
  if (/^\s*alt=/i.test(source)) return { title: "Describe the image with alt text", explanation: "Alternative text communicates the image's meaning when it cannot be seen, including for screen-reader users. Write a useful description rather than a filename.", label: "alt attribute" };
  if (/^\s*(width|height)=/i.test(source)) return { title: "Set the image dimensions", explanation: "Width and height provide the image's intended dimensions. Supplying them helps the browser reserve space before the image is displayed.", label: "Image dimensions" };
  if (/<\/body/i.test(line)) return { title: "Finish the page content", explanation: "The closing body tag marks the end of the visible content in this document.", label: "Closing tag" };
  if (/<\/html/i.test(line)) return { title: "Complete the HTML document", explanation: "The closing html tag finishes the root element. Your first web document now has a complete HTML structure.", label: "Closing tag" };
  if (line === ">") return { title: "Finish the image element", explanation: "The opening img tag is complete. The browser can now use its attributes to place the image in the document.", label: "Image element" };
  return { title: "Read this part of the markup", explanation: "This line contributes to the document structure. HTML elements and their attributes tell the browser what each piece of content represents.", label: "HTML markup" };
}

export default function CreatingFirstWebDocumentLesson() {
  const [code, setCode] = useState(starterCode);
  const [lineIndex, setLineIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const editorRef = useRef<import("monaco-editor").editor.IStandaloneCodeEditor | null>(null);
  const decorationRef = useRef<string[]>([]);
  const lines = useMemo(() => code.split("\n"), [code]);
  const steps = useMemo(() => lines.map((line, index) => explainLine(line, index)), [lines]);
  const current = lineIndex >= 0 ? steps[Math.min(lineIndex, steps.length - 1)] : null;
  const visibleSource = lineIndex < 0 ? "" : lines.slice(0, lineIndex + 1).join("\n");

  const previewDocument = useMemo(() => {
    const safe = visibleSource
      .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "")
      .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      .replace(/<\s*(iframe|object|embed|form)\b[^>]*>[\s\S]*?<\/\s*\1\s*>/gi, "");
    return \`<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'"><style>body{font-family:system-ui,sans-serif;padding:26px;color:#172033;line-height:1.6}h1{font-size:30px;margin:0 0 8px}h2{font-size:21px;margin:14px 0 4px}p{margin:8px 0;color:#526174}a{color:#2763b8;text-decoration:underline}img{display:block;max-width:100%;height:auto;margin:14px 0;border-radius:8px;border:1px solid #dbe4d3}</style></head><body>\${safe}</body></html>\`;
  }, [visibleSource]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    if (lineIndex < 0) {
      decorationRef.current = editor.deltaDecorations(decorationRef.current, []);
      return;
    }
    const line = Math.min(lineIndex + 1, lines.length);
    decorationRef.current = editor.deltaDecorations(decorationRef.current, [{
      range: { startLineNumber: line, startColumn: 1, endLineNumber: line, endColumn: 1 },
      options: { isWholeLine: true, className: "code-line", glyphMarginClassName: "trace-glyph" },
    }]);
    editor.revealLineInCenter(line);
  }, [lineIndex, lines.length]);

  useEffect(() => {
    if (!playing) return;
    if (lineIndex >= lines.length - 1) { setPlaying(false); return; }
    const timer = window.setTimeout(() => setLineIndex((value) => Math.min(lines.length - 1, value + 1)), 1100);
    return () => window.clearTimeout(timer);
  }, [playing, lineIndex, lines.length]);

  function restart() { setPlaying(false); setLineIndex(-1); }
  function next() { setPlaying(false); setLineIndex((value) => Math.min(lines.length - 1, value + 1)); }
  function previous() { setPlaying(false); setLineIndex((value) => Math.max(-1, value - 1)); }
  function restore() { setCode(starterCode); restart(); }

  return (
    <main className="min-h-screen bg-[#0D1017] px-4 pb-12 text-white sm:px-7">
      <header className="mx-auto flex max-w-[1500px] items-center justify-between border-b border-[#252D39] py-4">
        <a href="/workspace?mode=html-css" className="text-sm text-[#b8f27c] hover:text-white">← Back to CodeFlow</a>
        <span className="text-xs text-slate-500">CODEFLOW · HTML VISUALIZER</span>
      </header>
      <div className="mx-auto max-w-[1500px]">
        <div className="py-7">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-[#b8f27c]">Second visual lesson · HTML foundations</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Creating Your First Web Document</h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-400">Build a complete HTML document, understand its essential parts, and watch the browser preview grow as you move through the source.</p>
        </div>

        <section className="mb-5 rounded-xl border border-[#283241] bg-[#111821] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><div className="text-[11px] font-bold uppercase tracking-widest text-[#b8f27c]">From an empty file to a webpage</div><p className="mt-1 text-sm text-slate-300">Follow the document from its doctype to its final HTML element.</p></div>
            <div className="text-xs tabular-nums text-slate-500">{lineIndex < 0 ? "Ready to begin" : \`LINE \${lineIndex + 1} OF \${lines.length}\`}</div>
          </div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#273241]"><div className="h-full rounded-full bg-[#b8f27c] transition-all duration-300" style={{ width: \`\${lineIndex < 0 ? 0 : ((lineIndex + 1) / lines.length) * 100}%\` }} /></div>
          <div className="mt-3 flex flex-wrap justify-between gap-2 text-[11px] text-slate-500"><span>{lineIndex < 0 ? "0% complete" : \`\${Math.round(((lineIndex + 1) / lines.length) * 100)}% complete\`}</span><span>HTML is parsed into a document structure (DOM)</span></div>
        </section>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <section className="overflow-hidden rounded-xl border border-[#293443] bg-[#111821]">
            <div className="flex items-center justify-between border-b border-[#293443] px-4 py-3"><div className="flex items-center gap-2 text-sm font-semibold"><Sparkles size={16} className="text-[#b8f27c]"/> What this line does</div><span className="rounded bg-[#202b38] px-2 py-1 text-[10px] text-slate-400">{current?.label ?? "READY"}</span></div>
            <div className="min-h-[185px] p-5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#b8f27c]">{current ? \`HTML · SOURCE LINE \${lineIndex + 1}\` : "START HERE"}</p>
              <h2 className="mt-2 text-xl font-bold">{current?.title ?? "Your document starts here"}</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">{current?.explanation ?? "Press Next or Play walkthrough. CodeFlow will highlight each source line, explain its role, and reveal the matching content in the browser preview."}</p>
              {lineIndex >= 0 ? <p className="mt-4 overflow-x-auto rounded-md border border-[#354232] bg-[#172117] px-3 py-2 font-mono text-xs text-[#c9f5a2]">{lines[lineIndex]?.trim() || "Blank line"}</p> : null}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#293443] bg-[#0d131b] px-4 py-3">
              <div className="flex items-center gap-2">
                <button onClick={restart} className="rounded-md border border-[#354151] p-2 text-slate-300 hover:border-[#b8f27c]" aria-label="Restart"><RotateCcw size={15}/></button>
                <button onClick={previous} disabled={lineIndex < 0} className="rounded-md border border-[#354151] p-2 text-slate-300 hover:border-[#b8f27c] disabled:opacity-30" aria-label="Previous line"><ArrowLeft size={15}/></button>
                <button onClick={next} disabled={lineIndex >= lines.length - 1} className="rounded-md border border-[#354151] p-2 text-slate-300 hover:border-[#b8f27c] disabled:opacity-30" aria-label="Next line"><ArrowRight size={15}/></button>
              </div>
              <button onClick={() => { if (lineIndex >= lines.length - 1) setLineIndex(-1); setPlaying((value) => !value); }} className="flex items-center gap-2 rounded-md bg-[#b8f27c] px-4 py-2 text-xs font-bold text-[#17200e] hover:bg-[#c9f59a]">{playing ? <Pause size={14}/> : <Play size={14}/>} {playing ? "Pause" : "Play walkthrough"}</button>
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-[#293443] bg-[#111821]">
            <div className="flex items-center justify-between border-b border-[#293443] px-4 py-3"><div className="flex items-center gap-2 text-sm font-semibold"><Eye size={16} className="text-[#b8f27c]"/> Browser preview</div><span className="flex items-center gap-1 text-[10px] text-[#b8f27c]"><span className="size-1.5 rounded-full bg-[#b8f27c]"/> SANDBOXED</span></div>
            <div className="bg-white p-2"><div className="mb-2 flex items-center gap-2 rounded bg-slate-100 px-3 py-2 text-[10px] text-slate-500"><span className="size-2 rounded-full bg-red-300"/><span className="size-2 rounded-full bg-yellow-300"/><span className="size-2 rounded-full bg-green-300"/><span className="ml-2 truncate">My First Web Document</span></div><iframe title="Progressive first HTML document preview" sandbox="" srcDoc={previewDocument} className="h-[340px] w-full bg-white"/></div>
            <div className="border-t border-[#293443] px-4 py-3 text-xs text-slate-400">{lineIndex < 0 ? "The page is empty until you begin stepping through the HTML." : lineIndex === lines.length - 1 ? "Document complete. You can now see the full webpage." : \`Preview includes source through line \${lineIndex + 1} of \${lines.length}.\`}</div>
          </section>
        </div>

        <section className="mt-5 overflow-hidden rounded-xl border border-[#293443] bg-[#111821]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#293443] px-4 py-3"><div><div className="flex items-center gap-2 text-sm font-semibold"><Code2 size={15} className="text-[#b8f27c}"/> index.html</div><p className="mt-1 text-xs text-slate-500">Edit the document, then restart the walkthrough to see your own changes.</p></div><button onClick={restore} className="rounded-md border border-[#354151] px-3 py-2 text-xs text-slate-300 hover:border-[#b8f27c]">Restore example</button></div>
          <div className="h-[430px]"><Editor code={code} language="html" onCodeChange={(value) => { setCode(value); setPlaying(false); setLineIndex(-1); }} onMount={(instance) => { editorRef.current = instance; }}/></div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#293443] px-4 py-3"><span className="text-xs text-slate-500">{lines.length} lines · HTML5</span><button onClick={() => { setPlaying(false); setLineIndex(lines.length - 1); }} className="rounded-md bg-[#b8f27c] px-4 py-2 text-xs font-bold text-[#17200e] hover:bg-[#c9f59a]">Show complete page <ArrowRight size={13} className="ml-1 inline"/></button></div>
        </section>

        <section className="mt-5 grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-[#293443] bg-[#111821] p-4"><div className="flex items-center gap-2 text-sm font-semibold"><BookOpen size={15} className="text-[#b8f27c}"/> Remember</div><p className="mt-2 text-sm leading-6 text-slate-400">HTML describes the meaning and structure of content. CSS controls presentation, while JavaScript can add behavior.</p></div>
          <div className="rounded-xl border border-[#293443] bg-[#111821] p-4"><div className="text-sm font-semibold">View source vs. Inspect</div><p className="mt-2 text-sm leading-6 text-slate-400"><strong className="text-slate-200">View Page Source</strong> shows the document source sent by a site. <strong className="text-slate-200">Inspect</strong> opens developer tools, where you can explore the live DOM and CSS and try temporary edits.</p></div>
        </section>
        <p className="mt-5 text-xs leading-6 text-slate-500">Teaching note: browsers parse HTML into a DOM tree; they do not execute HTML one line at a time. The line-by-line animation is a guided view of how each part contributes to the document. The preview is sandboxed and does not load external resources.</p>
      </div>
    </main>
  );
}
