"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Globe2, Monitor, Pause, Play, RotateCcw, Server, Sparkles } from "lucide-react";

const Editor = dynamic(() => import("@/components/editor/MonacoCodeEditor"), {
  ssr: false,
  loading: () => <div className="p-5 text-sm text-slate-400">Loading editor…</div>,
});

const starterCode = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My First Website</title>
</head>
<body>
  <h1>Hello, world!</h1>
  <p>Welcome to my first webpage.</p>
  <button type="button">Click me</button>
</body>
</html>`;

type Scene = { title: string; explanation: string; phase: "web" | "html"; line?: number; label: string };

const webScenes: Scene[] = [
  { title: "You enter a web address", explanation: "The browser needs to find the computer that stores this website. It starts by resolving the website's domain name.", phase: "web", label: "Browser" },
  { title: "The browser sends a request", explanation: "The browser sends an HTTP request asking the website's server for a page. Think of it as asking, “Please send me the homepage.”", phase: "web", label: "Request" },
  { title: "The server sends a response", explanation: "The server responds with website files, including HTML. The browser receives the document and begins reading its structure.", phase: "web", label: "Response" },
];

function describeLine(line: string, index: number): { title: string; explanation: string } {
  const value = line.trim();
  if (!value) return { title: "A little breathing room", explanation: "Blank lines do not change the webpage. They make the source easier for people to read." };
  if (/<!doctype/i.test(value)) return { title: "Tell the browser this is HTML", explanation: "The doctype tells the browser to use modern standards mode when displaying this document." };
  if (/<html\b/i.test(value)) return { title: "Create the root element", explanation: "The html element wraps the entire document. The lang attribute tells browsers and assistive technology the page language." };
  if (/<head\b/i.test(value)) return { title: "Open the document information area", explanation: "The head contains information about the page, such as its title and character encoding. It is not the visible page content." };
  if (/<meta.*charset/i.test(value)) return { title: "Set the character encoding", explanation: "UTF-8 lets the page display a wide range of letters, symbols, and characters correctly." };
  if (/<meta.*viewport/i.test(value)) return { title: "Prepare for different screen sizes", explanation: "The viewport setting helps the browser size the page correctly on phones and other screens." };
  if (/<title/i.test(value)) return { title: "Name the browser tab", explanation: "The title element sets the text shown in the browser tab. It does not create a heading inside the page." };
  if (/<\/head/i.test(value)) return { title: "Finish the page information", explanation: "The closing head tag tells the browser that the document's metadata section is complete." };
  if (/<body\b/i.test(value)) return { title: "Open the visible page", explanation: "The body contains the content people see in the browser window." };
  if (/<h[1-6]\b/i.test(value)) return { title: "Add a heading", explanation: "A heading gives content a title. h1 is the main heading for this simple page." };
  if (/<p\b/i.test(value)) return { title: "Add a paragraph", explanation: "The p element marks a paragraph. The browser gives it paragraph spacing by default." };
  if (/<button\b/i.test(value)) return { title: "Add a button", explanation: "The button element creates a real, focusable button. It will need an event handler before it performs an action." };
  if (/<\/body/i.test(value)) return { title: "Finish the visible content", explanation: "The closing body tag marks the end of the page's visible document content." };
  if (/<\/html/i.test(value)) return { title: "Close the document", explanation: "The html element is now complete. The browser has the document structure it needs to render the page." };
  if (/^<!--/.test(value)) return { title: "Add a comment", explanation: "HTML comments are notes for people reading the source. They are not displayed on the webpage." };
  if (/<\//.test(value)) return { title: "Close an element", explanation: "A closing tag marks where an element ends, helping the browser understand which content belongs inside it." };
  if (/<[a-z]/i.test(value)) return { title: "Create an HTML element", explanation: "This tag asks the browser to create an element in the document structure (the DOM)." };
  return { title: `Read line ${index + 1}`, explanation: "The browser reads this part of the HTML document and uses it to understand the page." };
}

export default function UnderstandingWebLesson() {
  const [code, setCode] = useState(starterCode);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showFull, setShowFull] = useState(false);
  const editorRef = useRef<import("monaco-editor").editor.IStandaloneCodeEditor | null>(null);
  const decorationsRef = useRef<string[]>([]);
  const lines = useMemo(() => code.split("\n"), [code]);
  const htmlScenes = useMemo<Scene[]>(() => lines.map((line, index) => {
    const detail = describeLine(line, index);
    return { ...detail, phase: "html", line: index + 1, label: `Line ${index + 1}` };
  }), [lines]);
  const scenes = useMemo(() => [...webScenes, ...htmlScenes], [htmlScenes]);
  const scene = scenes[Math.min(sceneIndex, scenes.length - 1)];
  const htmlLine = scene?.phase === "html" ? scene.line ?? 0 : 0;
  const visibleHtml = showFull ? code : lines.slice(0, htmlLine).join("\n");
  const previewDocument = useMemo(() => {
    const safe = visibleHtml
      .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "")
      .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      .replace(/<\s*(iframe|object|embed|form)\b[^>]*>[\s\S]*?<\/\s*\1\s*>/gi, "");
    return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:"><style>body{font-family:system-ui,sans-serif;padding:28px;color:#172033;line-height:1.6}h1{font-size:30px;margin:0 0 12px}p{color:#526174}button{background:#b8f27c;border:0;border-radius:8px;padding:10px 16px;font-weight:700}</style></head><body>${safe}</body></html>`;
  }, [visibleHtml]);
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    if (scene?.phase !== "html" || !scene.line) {
      decorationsRef.current = editor.deltaDecorations(decorationsRef.current, []);
      return;
    }
    decorationsRef.current = editor.deltaDecorations(decorationsRef.current, [{
      range: { startLineNumber: scene.line, startColumn: 1, endLineNumber: scene.line, endColumn: 1 },
      options: { isWholeLine: true, className: "code-line", glyphMarginClassName: "trace-glyph" },
    }]);
    editor.revealLineInCenter(scene.line);
  }, [scene]);

  useEffect(() => {
    if (!playing) return;
    if (sceneIndex >= scenes.length - 1) { setPlaying(false); return; }
    const timer = window.setTimeout(() => setSceneIndex((value) => Math.min(scenes.length - 1, value + 1)), scene?.phase === "web" ? 1800 : 1050);
    return () => window.clearTimeout(timer);
  }, [playing, sceneIndex, scenes.length, scene?.phase]);

  function reset() { setPlaying(false); setSceneIndex(0); setShowFull(false); }
  function next() { setPlaying(false); setShowFull(false); setSceneIndex((value) => Math.min(scenes.length - 1, value + 1)); }
  function previous() { setPlaying(false); setShowFull(false); setSceneIndex((value) => Math.max(0, value - 1)); }

  return (
    <main className="min-h-screen bg-[#0D1017] px-4 pb-12 text-white sm:px-7">
      <header className="mx-auto flex max-w-[1500px] items-center justify-between border-b border-[#252D39] py-4">
        <a href="/workspace?mode=html-css" className="text-sm text-[#b8f27c] hover:text-white">← Back to CodeFlow</a>
        <span className="text-xs text-slate-500">CODEFLOW · HTML VISUALIZER</span>
      </header>
      <div className="mx-auto max-w-[1500px]">
        <div className="py-7">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-[#b8f27c]">First visual lesson · Web foundations</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Understanding the Web and HTML</h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-400">Follow a webpage from a browser request to the HTML elements that appear on screen. Then edit the code and replay the walkthrough.</p>
        </div>

        <section className="mb-5 rounded-xl border border-[#283241] bg-[#111821] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><div className="text-[11px] font-bold uppercase tracking-widest text-[#b8f27c]">What happens when you visit a website?</div><p className="mt-1 text-sm text-slate-300">{scene?.phase === "web" ? "The journey: browser → server → browser" : "Now watch the browser read your HTML document"}</p></div>
            <div className="flex items-center gap-2 text-xs text-slate-500"><span>{sceneIndex + 1}</span><span>/</span><span>{scenes.length} steps</span></div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              { label: "Browser", icon: <Globe2 size={21}/>, active: scene?.phase === "web" && sceneIndex === 0 },
              { label: "Web server", icon: <Server size={21}/>, active: scene?.phase === "web" && sceneIndex === 1 },
              { label: "Browser renders page", icon: <Monitor size={21}/>, active: scene?.phase === "web" && sceneIndex === 2 },
            ].map((item) => <div key={item.label} className={`rounded-lg border p-4 transition-all duration-300 ${item.active ? "border-[#b8f27c] bg-[#b8f27c]/10 text-[#d7ffb3] shadow-[0_0_24px_#b8f27c18]" : "border-[#293443] bg-[#0d131b] text-slate-500"}`}><div className="flex items-center gap-3">{item.icon}<span className="text-sm font-semibold">{item.label}</span></div><div className="mt-3 h-1 overflow-hidden rounded-full bg-[#293443]"><div className={`h-full rounded-full bg-[#b8f27c] transition-all ${item.active ? "w-full" : "w-0"}`}/></div></div>)}
          </div>
          {scene?.phase === "web" ? <div className="mt-4 rounded-lg border border-[#293443] bg-[#0b1118] p-4 text-center"><div className="mx-auto flex max-w-xl items-center justify-center gap-3 text-xs sm:text-sm"><span className="rounded-md bg-[#1a2633] px-3 py-2 text-slate-200">{sceneIndex === 0 ? "www.example.com" : sceneIndex === 1 ? "GET /" : "HTML document"}</span><ArrowRight className="text-[#b8f27c]" size={17}/><span className="rounded-md bg-[#1a2633] px-3 py-2 text-slate-200">{sceneIndex === 0 ? "Find server address" : sceneIndex === 1 ? "Web server" : "Your browser"}</span></div><p className="mt-3 text-xs text-slate-500">{scene.label} · simplified illustration</p></div> : null}
        </section>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)]">
          <section className="overflow-hidden rounded-xl border border-[#293443] bg-[#111821]">
            <div className="flex items-center justify-between border-b border-[#293443] px-4 py-3"><div className="flex items-center gap-2 text-sm font-semibold"><Sparkles size={16} className="text-[#b8f27c]"/> What is happening?</div><span className="rounded bg-[#202b38] px-2 py-1 text-[10px] text-slate-400">{scene?.label}</span></div>
            <div className="min-h-[170px] p-5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#b8f27c]">{scene?.phase === "web" ? "THE WEB REQUEST" : `HTML · SOURCE LINE ${htmlLine}`}</p>
              <h2 className="mt-2 text-xl font-bold">{scene?.title}</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">{scene?.explanation}</p>
              {scene?.phase === "html" && htmlLine > 0 ? <p className="mt-4 rounded-md border border-[#354232] bg-[#172117] px-3 py-2 font-mono text-xs text-[#c9f5a2]">{lines[htmlLine - 1]?.trim() || "Blank line"}</p> : null}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#293443] bg-[#0d131b] px-4 py-3">
              <div className="flex items-center gap-2"><button onClick={reset} className="rounded-md border border-[#354151] p-2 text-slate-300 hover:border-[#b8f27c]" aria-label="Restart"><RotateCcw size={15}/></button><button onClick={previous} disabled={sceneIndex===0} className="rounded-md border border-[#354151] p-2 text-slate-300 hover:border-[#b8f27c] disabled:opacity-30" aria-label="Previous step"><ArrowLeft size={15}/></button><button onClick={next} disabled={sceneIndex===scenes.length-1} className="rounded-md border border-[#354151] p-2 text-slate-300 hover:border-[#b8f27c] disabled:opacity-30" aria-label="Next step"><ArrowRight size={15}/></button></div>
              <div className="flex items-center gap-2"><button onClick={() => { if (sceneIndex === scenes.length-1) setSceneIndex(0); setShowFull(false); setPlaying((value)=>!value); }} className="flex items-center gap-2 rounded-md bg-[#b8f27c] px-4 py-2 text-xs font-bold text-[#17200e] hover:bg-[#c9f59a]">{playing ? <Pause size={14}/> : <Play size={14}/>} {playing ? "Pause" : "Play walkthrough"}</button></div>
            </div>
            <div className="h-1 bg-[#26313e]"><div className="h-full bg-[#b8f27c] transition-all duration-300" style={{width:`${((sceneIndex+1)/scenes.length)*100}%`}}/></div>
          </section>

          <section className="overflow-hidden rounded-xl border border-[#293443] bg-[#111821]">
            <div className="flex items-center justify-between border-b border-[#293443] px-4 py-3"><div className="flex items-center gap-2 text-sm font-semibold"><Monitor size={16} className="text-[#b8f27c]"/> Browser preview</div><span className="flex items-center gap-1 text-[10px] text-[#b8f27c]"><span className="size-1.5 rounded-full bg-[#b8f27c]"/> SANDBOXED</span></div>
            <div className="bg-white p-2"><div className="mb-2 flex items-center gap-2 rounded bg-slate-100 px-3 py-2 text-[10px] text-slate-500"><span className="size-2 rounded-full bg-red-300"/><span className="size-2 rounded-full bg-yellow-300"/><span className="size-2 rounded-full bg-green-300"/><span className="ml-2 truncate">My First Website</span></div><iframe title="Progressive HTML browser preview" sandbox="" srcDoc={previewDocument} className="h-[290px] w-full bg-white" /></div>
            <div className="border-t border-[#293443] px-4 py-3 text-xs text-slate-400">{scene?.phase === "web" ? "The browser preview will build as the HTML lines are read." : showFull ? "Showing the complete page." : `Rendering HTML through line ${htmlLine} of ${lines.length}.`}</div>
          </section>
        </div>

        <section className="mt-5 overflow-hidden rounded-xl border border-[#293443] bg-[#111821]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#293443] px-4 py-3"><div><div className="text-sm font-semibold">Try it yourself</div><p className="mt-1 text-xs text-slate-500">Edit the HTML, then replay the walkthrough to see your changes.</p></div><button onClick={() => {setCode(starterCode); reset();}} className="rounded-md border border-[#354151] px-3 py-2 text-xs text-slate-300 hover:border-[#b8f27c]">Restore example</button></div>
          <div className="h-[380px]"><Editor code={code} language="html" onCodeChange={(value) => {setCode(value); setPlaying(false); setSceneIndex(0); setShowFull(false);}} onMount={(instance) => {editorRef.current = instance;}}/></div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#293443] px-4 py-3"><span className="text-xs text-slate-500">{lines.length} lines · HTML</span><button onClick={() => {setSceneIndex(webScenes.length); setShowFull(true); setPlaying(false);}} className="rounded-md bg-[#b8f27c] px-4 py-2 text-xs font-bold text-[#17200e] hover:bg-[#c9f59a]">Show full page <ArrowRight size={13} className="ml-1 inline"/></button></div>
        </section>
        <p className="mt-5 text-xs leading-6 text-slate-500">Teaching note: HTML is parsed into a document tree (the DOM); it is not executed one line at a time like JavaScript. CodeFlow uses source-line steps to show how each part contributes to the page. The browser preview is isolated and does not load external resources.</p>
      </div>
    </main>
  );
}
