"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { Eye, Monitor, ShieldCheck, Smartphone } from "lucide-react";

function safeInlineStyle(source: string) {
  return source.split(";").map((part) => part.trim()).filter((part) => {
    const colon = part.indexOf(":");
    if (colon < 1) return false;
    const property = part.slice(0, colon).trim().toLowerCase();
    const value = part.slice(colon + 1).trim();
    return /^[a-z-]+$/.test(property) && !["behavior", "-moz-binding"].includes(property) && !/(?:url\s*\(|expression\s*\(|javascript\s*:|@import)/i.test(value);
  }).join("; ");
}

function cleanMarkup(source: string) {
  if (typeof DOMParser === "undefined") return "";
  const document = new DOMParser().parseFromString(source, "text/html");
  document.querySelectorAll("script, iframe, object, embed, link, base, form, meta, style").forEach((element) => element.remove());
  document.querySelectorAll("*").forEach((element) => {
    for (const attribute of Array.from(element.attributes)) {
      const name = attribute.name.toLowerCase();
      const value = attribute.value.trim();
      if (name.startsWith("on") || ["src", "srcset", "srcdoc", "action", "formaction", "poster", "data"].includes(name)) {
        element.removeAttribute(attribute.name);
      } else if (name === "href" && value && !value.startsWith("#")) {
        element.removeAttribute(attribute.name);
      } else if (name === "style") {
        const safeStyle = safeInlineStyle(attribute.value);
        if (safeStyle) element.setAttribute("style", safeStyle);
        else element.removeAttribute(attribute.name);
      }
    }
  });
  return document.body.innerHTML;
}

function cleanCss(source: string) {
  return source
    .replace(/@import[^;]*;?/gi, "")
    .replace(/url\s*\([^)]*\)/gi, "none")
    .replace(/expression\s*\([^)]*\)/gi, "")
    .replace(/<\/style/gi, "<\\/style");
}

function throughLine(source: string, line: number, closeCssBlocks = false) {
  if (line <= 0) return "";
  const prefix = source.split("\n").slice(0, line).join("\n");
  if (!closeCssBlocks) return prefix;
  const opened = (prefix.match(/{/g) ?? []).length;
  const closed = (prefix.match(/}/g) ?? []).length;
  return `${prefix}\n${"}".repeat(Math.max(0, opened - closed))}`;
}

type Props = {
  html: string;
  css: string;
  javascript: string;
  activeFile: "html" | "css" | "javascript";
  activeLine: number;
  isExplaining: boolean;
  started: boolean;
  showFull: boolean;
  stepNumber: number;
  totalSteps: number;
  device: "desktop" | "mobile";
  previewWidth: number;
  previewHeight: number;
  onDeviceChange: (device: "desktop" | "mobile") => void;
  onWidthChange: (width: number) => void;
  onHeightChange: (height: number) => void;
};

export default function PreviewFrame({ html, css, javascript, activeFile, activeLine, isExplaining, started, showFull, stepNumber, totalSteps, device, previewWidth, previewHeight, onDeviceChange, onWidthChange, onHeightChange }: Props) {
  const [previewUrl, setPreviewUrl] = useState("");
  const srcDoc = useMemo(() => {
    const displayedHtml = !started ? "" : showFull || activeFile !== "html" ? html : throughLine(html, activeLine);
    const displayedCss = !started ? "" : showFull || activeFile === "javascript" ? css : activeFile === "css" ? throughLine(css, activeLine, true) : "";
    const safeHtml = cleanMarkup(displayedHtml);
    const safeCss = cleanCss(displayedCss);
    const runInteractiveCode = started && (showFull || activeFile === "javascript") && javascript.trim().length > 0;
    const safeScript = javascript.replace(/<\/script/gi, "<\\/script");
    const policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'; frame-src 'none'; navigate-to 'none'";
    return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="${policy}"><style>html,body{min-height:100%;}body{margin:0;font-family:Inter,ui-sans-serif,system-ui,sans-serif;background:#f4f7fb;color:#182230;animation:cf-arrive .22s ease-out;}@keyframes cf-arrive{from{opacity:.35;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}} ${safeCss}</style></head><body>${safeHtml}${runInteractiveCode ? `<script>${safeScript}</script>` : ""}</body></html>`;
  }, [html, css, javascript, activeFile, activeLine, isExplaining, started, showFull]);

  useEffect(() => {
    const previewBlob = new Blob([srcDoc], { type: "text/html" });
    const url = URL.createObjectURL(previewBlob);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [srcDoc]);

  return (
    <section className="panel preview-panel">
      <div className="panel-head"><div className="panel-title"><Eye size={15} /> Live preview</div><div className="preview-head-tools"><div className="device-switch" role="group" aria-label="Preview device size"><button type="button" className={device === "desktop" ? "device-button active" : "device-button"} onClick={() => onDeviceChange("desktop")} aria-label="Desktop preview"><Monitor size={13} /></button><button type="button" className={device === "mobile" ? "device-button active" : "device-button"} onClick={() => onDeviceChange("mobile")} aria-label="Mobile preview"><Smartphone size={13} /></button></div><span className="preview-safe"><ShieldCheck size={12} /> {isExplaining ? `${stepNumber}/${totalSteps}` : "LIVE"}</span></div></div>
      <div className={`preview-frame-shell ${device === "mobile" ? "mobile-preview" : "desktop-preview"}`}>
        {!started ? <div className="empty-state">Analyze the snippet to reveal its preview step by step.</div> : previewUrl ? <div className={`preview-device-frame ${device}`} style={{ width: `${previewWidth}px` }}><iframe key={previewUrl} className="preview-fluid" title={`${device} interactive HTML, CSS, and JavaScript preview`} sandbox="allow-scripts" referrerPolicy="no-referrer" src={previewUrl} style={{ "--preview-height": `${previewHeight}px` } as CSSProperties} /></div> : <div className="empty-state">Preparing preview…</div>}
      </div>
      <div className="preview-caption"><span>{!started ? "The preview is hidden until the walkthrough starts." : showFull ? "Showing the complete interactive result in an isolated preview." : isExplaining ? activeFile === "html" ? `Building HTML through line ${activeLine}.` : activeFile === "css" ? `Applying CSS through line ${activeLine}.` : `Running the snippet in the isolated preview at line ${activeLine}.` : "Scripts run in an isolated preview; external connections are blocked."}</span><div className="viewport-controls"><label className="viewport-range"><span>Width</span><input type="range" min="320" max="1280" step="10" value={previewWidth} onChange={(event) => onWidthChange(Number(event.target.value))} aria-label="Resize preview width" /><b>{previewWidth}px</b></label><label className="viewport-range"><span>Height</span><input type="range" min="240" max="900" step="10" value={previewHeight} onChange={(event) => onHeightChange(Number(event.target.value))} aria-label="Resize preview height" /><b>{previewHeight}px</b></label></div></div>
    </section>
  );
}
