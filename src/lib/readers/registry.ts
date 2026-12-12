export type ReaderId = "javascript" | "typescript" | "html-css" | "express" | "nestjs" | "react" | "sql" | "unsupported";
export type ReaderDetection = { reader: ReaderId; label: string; confidence: "high" | "medium"; note: string };

/** Reader registry: detection rules and current support boundaries live together. */
export const readerRegistry = {
  javascript: { label: "JavaScript", support: "variables, expressions, objects, named functions, if/else, and console.log" },
  typescript: { label: "TypeScript", support: "full TypeScript syntax parsing through the TypeScript compiler parser, plus AST-based explanations for declarations, types, functions, classes, control flow, async syntax, JSX, and expressions; no type-checking or execution" },
  "html-css": { label: "HTML + CSS", support: "HTML elements and attributes, CSS rules, and standards catalog explanations" },
  express: { label: "Express API", support: "common REST route declarations and static explanations for middleware, request input, responses, database calls, and common password/token/cookie/session patterns; the task API has controlled scenarios" },
  nestjs: { label: "NestJS + TypeScript", support: "controller/module/service decorators, HTTP route decorators, guards, request parameter decorators, service injection, and common auth/database patterns" },
  react: { label: "React + TypeScript TSX", support: "function components, props/types, useState, common events, conditional JSX, and guided UI scenarios" },
  sql: { label: "SQL", support: "manual simulator covers selected SELECT/JOIN/WHERE/ORDER BY/INSERT/UPDATE/DELETE/CREATE TABLE forms on mock tables; AI explanations can infer other dialects best-effort" },
} as const;

export function detectReader(source: string): ReaderDetection {
  const text = source.trim();
  const uncommented = text.replace(/\/\*[\s\S]*?\*\/|--[^\n]*/g, "").trimStart();
  if (!text) return { reader: "unsupported", label: "No code detected", confidence: "high", note: "Paste a code snippet first." };
  if (/@(?:Controller|Module|Injectable)\s*\(/.test(text) || /from\s+["']@nestjs\//.test(text)) {
    return { reader: "nestjs", label: readerRegistry.nestjs.label, confidence: "high", note: `Routed to NestJS reader. Current coverage: ${readerRegistry.nestjs.support}.` };
  }
  if (/^(SELECT|WITH|INSERT|UPDATE|DELETE|MERGE|CREATE|ALTER|DROP|TRUNCATE|DECLARE|SET|USE|BEGIN|EXPLAIN|PRAGMA|VACUUM|CALL|EXEC(?:UTE)?|COPY|GRANT|REVOKE|SHOW|DESCRIBE|DESC|REPLACE|UPSERT|DELIMITER)\b/i.test(uncommented)) {
    return { reader: "sql", label: readerRegistry.sql.label, confidence: "high", note: `Routed to SQL reader. Current coverage: ${readerRegistry.sql.support}.` };
  }
  if (/<[A-Z][\w.]*\b/.test(text) || /\buseState\s*\(/.test(text) || /from\s+["']react(?:-dom)?["']/.test(text) || (/\b(?:interface|type)\s+\w+/.test(text) && /<[a-z][\w-]*(?:\s|\/?>)/i.test(text)) || /\b(?:function|const)\s+[A-Z][A-Za-z0-9_]*[\s\S]{0,300}<[a-z][\w-]*\b/.test(text)) {
    return { reader: "react", label: readerRegistry.react.label, confidence: "high", note: `Routed to React/TSX reader. Current coverage: ${readerRegistry.react.support}.` };
  }
  if (/\b(?:express\s*\(|from\s+["']express["']|require\s*\(\s*["']express["']\s*\))/.test(text) || /\bapp\.(?:get|post|put|patch|delete)\s*\(/.test(text)) {
    return { reader: "express", label: readerRegistry.express.label, confidence: "high", note: `Routed to Express reader. Current coverage: ${readerRegistry.express.support}.` };
  }
  if (/<(?:!doctype\s+html|html|head|body|header|nav|main|section|div|form|button|input|a|p|h[1-6])\b/i.test(text)) {
    return { reader: "html-css", label: readerRegistry["html-css"].label, confidence: "high", note: `Routed to HTML/CSS reader. Current coverage: ${readerRegistry["html-css"].support}.` };
  }
  if (/(?:^|\n)\s*(?:[.#][\w-]+|[a-z][\w-]*)\s*(?:,[^{]+)?\s*\{\s*[\w-]+\s*:/i.test(text)) {
    return { reader: "html-css", label: readerRegistry["html-css"].label, confidence: "medium", note: "This looks like a CSS snippet. It will be placed in the CSS editor; add HTML separately to see it in the preview." };
  }
  if (/\b(?:interface|type|enum|namespace|implements|declare|keyof|infer|satisfies)\b|\b(?:const|let|var|function|class)\s+\w+\s*(?:<[^>]+>)?\s*:\s*(?:string|number|boolean|unknown|any|[A-Z])|\b(?:string|number|boolean|unknown|any)\s*\[\]|\bas\s+(?:const|[A-Z])/.test(text)) {
    return { reader: "typescript", label: readerRegistry.typescript.label, confidence: "high", note: `Routed to standalone TypeScript reader. ${readerRegistry.typescript.support}.` };
  }
  return { reader: "javascript", label: readerRegistry.javascript.label, confidence: "medium", note: `Routed to the JavaScript reader. Current coverage: ${readerRegistry.javascript.support}.` };
}
