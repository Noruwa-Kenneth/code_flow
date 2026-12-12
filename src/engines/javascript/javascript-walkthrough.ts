import { parse } from "@babel/parser";
import type { TraceStep } from "@/lib/trace";

export function explainJavaScriptPatterns(source: string): TraceStep[] {
  parse(source, { sourceType: "unambiguous", plugins: ["jsx", "typescript"] });
  const steps: TraceStep[] = [];
  const add = (line: number, kind: TraceStep["kind"], title: string, explanation: string) => steps.push({ line, file: "javascript", kind, title, explanation, variables: {}, output: [], callStack: [] });

  source.split("\n").forEach((text, index) => {
    const line = text.trim();
    const number = index + 1;
    if (!line || line.startsWith("//") || line.startsWith("/*") || line === "});" || line === "}") return;
    let handled = false;
    const declaration = line.match(/^(?:export\s+)?(?:const|let|var)\s+([\w$]+)/);
    if (declaration) {
      add(number, "variable", `Variable ${declaration[1]} declared`, `This creates a ${/^const\b|^export\s+const\b/.test(line) ? "constant" : "variable"} named “${declaration[1]}”. The value expression is read as code; CodeFlow does not evaluate it.`);
      handled = true;
    }
    if (/document\.querySelectorAll\s*\(/.test(line)) {
      const selector = line.match(/querySelectorAll\s*\(\s*['"]([^'"]+)/)?.[1] ?? "the supplied selector";
      add(number, "function", "Matching page elements selected", `querySelectorAll("${selector}") asks the browser for all matching elements and returns a NodeList. This walkthrough describes the selection; it does not query or alter the preview DOM.`);
      handled = true;
    } else if (/document\.querySelector\s*\(/.test(line)) {
      add(number, "function", "First matching element selected", "querySelector() asks the browser for the first element matching its selector, or null if none matches. The lookup is described, not executed.");
      handled = true;
    }
    if (/\.forEach\s*\(/.test(line)) {
      add(number, "function", "Collection iteration described", "forEach() calls its callback once for each item in the collection. The exact item values depend on the page at runtime, so this reader does not run the loop.");
      handled = true;
    }
    if (/\.addEventListener\s*\(/.test(line)) {
      const event = line.match(/addEventListener\s*\(\s*['"]([^'"]+)/)?.[1] ?? "event";
      add(number, "function", `${event} handler registered`, `This registers a callback for the ${event} event. Registering a handler does not trigger it; it runs later when that event occurs.`);
      handled = true;
    }
    if (/\.style\.[\w-]+\s*=/.test(line)) {
      const property = line.match(/\.style\.([\w-]+)\s*=/)?.[1] ?? "CSS property";
      const value = line.match(/=\s*(['"])(.*?)\1/)?.[2];
      add(number, "update", `Inline style ${property} changes`, `This assigns ${value ? `“${value}”` : "a computed value"} to the element's ${property} style property. In this sample it happens only when the surrounding callback runs; CodeFlow describes the effect without executing the callback.`);
      handled = true;
    }
    if (/\bsetTimeout\s*\(/.test(line)) {
      const delay = line.match(/,\s*(\d+)\s*\)/)?.[1];
      add(number, "function", "Delayed callback scheduled", `setTimeout() schedules a callback to run later${delay ? ` after about ${Number(delay) / 1000} seconds` : ""}. It does not run immediately, and this walkthrough does not start a real timer.`);
      handled = true;
    }
    if (/\bif\s*\(/.test(line)) {
      add(number, "condition", "Condition branches", `The code checks ${line.replace(/^if\s*/, "").replace(/\s*\{\s*$/, "")}. Which branch runs depends on runtime values; it is not evaluated here.`);
      handled = true;
    }
    if (/\breturn\b/.test(line)) {
      add(number, "return", "Function returns", `This line exits the current function${line.includes(";") ? ` with ${line.replace(/^return\s*/, "").replace(/;\s*$/, "")}` : ""}. The returned expression is not evaluated.`);
      handled = true;
    }
    if (/\bconsole\.(?:log|warn|error)\s*\(/.test(line)) {
      add(number, "output", "Console output requested", "This calls a console method with the supplied values. CodeFlow describes the output call but does not execute the snippet.");
      handled = true;
    }
    if (/\.(?:classList\.(?:add|remove|toggle)|setAttribute|removeAttribute)\s*\(/.test(line)) {
      add(number, "update", "Element state change requested", "This asks the DOM to change an element's class or attribute. The exact visual result depends on the matching element and CSS rules; the DOM call is not run here.");
      handled = true;
    }
    if (!handled) {
      const kind: TraceStep["kind"] = /^(?:async\s+)?function\b|=>/.test(line) ? "function" : /^(?:for|while|do)\b/.test(line) ? "condition" : "other";
      add(number, kind, "JavaScript statement", `This line is part of the JavaScript program. CodeFlow reads its structure but does not execute it. Use Explain with AI for a more detailed explanation of syntax not recognized by this manual walkthrough.`);
    }
  });
  if (!steps.length) throw new Error("Paste a non-empty JavaScript snippet to explain.");
  return steps;
}

type SyntaxNode = { type: string; start?: number; end?: number; loc?: { start: { line: number } }; [key: string]: unknown };
const syntaxNode = (value: unknown) => value as SyntaxNode;
const isSyntaxNode = (value: unknown): value is SyntaxNode => Boolean(value && typeof value === "object" && typeof (value as SyntaxNode).type === "string" && (value as SyntaxNode).loc);
const syntaxChildren = (value: unknown) => Array.isArray(value) ? value.filter(isSyntaxNode) : [];

/** Broad AST-based fallback for JavaScript constructs outside the small executable simulator. */
export function explainJavaScriptFile(source: string): TraceStep[] {
  if (!source.trim()) throw new Error("Paste JavaScript code to begin the walkthrough.");
  let ast: SyntaxNode | undefined;
  let parseIssue = "";
  try {
    ast = parse(source, { sourceType: "unambiguous", plugins: ["jsx", "typescript"], errorRecovery: true, allowReturnOutsideFunction: true }).program as unknown as SyntaxNode;
  } catch (cause) {
    parseIssue = cause instanceof Error ? cause.message : "The parser could not fully recognize this syntax.";
  }
  const byLine = new Map<number, SyntaxNode[]>();
  const visited = new WeakSet<object>();
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) { value.forEach(visit); return; }
    if (!value || typeof value !== "object" || visited.has(value)) return;
    visited.add(value);
    if (isSyntaxNode(value)) {
      const line = value.loc?.start.line ?? 1;
      byLine.set(line, [...(byLine.get(line) ?? []), value]);
      for (const [key, child] of Object.entries(value)) if (!/^(loc|start|end|comments|leadingComments|trailingComments|innerComments|tokens|errors)$/.test(key)) visit(child);
      return;
    }
    Object.values(value).forEach(visit);
  };
  if (ast) visit(ast);
  const textOf = (value: SyntaxNode) => source.slice(value.start ?? 0, value.end ?? 0).trim().replace(/\s+/g, " ");
  const rank = (type: string) => /^(ImportDeclaration|Export.*Declaration|VariableDeclaration|FunctionDeclaration|ClassDeclaration|IfStatement|SwitchStatement|For.*Statement|WhileStatement|DoWhileStatement|TryStatement|CatchClause|ReturnStatement|ThrowStatement|ExpressionStatement)$/.test(type) ? 100 : /^(ArrowFunctionExpression|FunctionExpression|AwaitExpression|CallExpression|NewExpression|AssignmentExpression|UpdateExpression|ConditionalExpression|JSXElement|JSXFragment)$/.test(type) ? 70 : 20;
  const explain = (value: SyntaxNode, lineText: string): { kind: TraceStep["kind"]; title: string; explanation: string } => {
    const kind = value.type;
    const snippet = textOf(value) || lineText;
    if (kind === "VariableDeclaration") {
      const names = syntaxChildren(value.declarations).flatMap((declaration) => {
        const id = syntaxNode(declaration.id);
        return id.type === "Identifier" ? [String(id.name)] : [textOf(id) || "destructured bindings"];
      });
      return { kind: "variable", title: `${String(value.kind)} declaration`, explanation: `This declares ${names.join(", ") || "a binding"}. Its initializer is part of the source, but this static reader does not compute runtime values.` };
    }
    if (kind === "ImportDeclaration") return { kind: "function", title: "Import a module", explanation: `This imports code from ${String(syntaxNode(value.source).value)}. CodeFlow identifies the dependency but does not load or execute it.` };
    if (kind.startsWith("Export")) return { kind: "function", title: "Export from this module", explanation: "This makes a declaration or value available to other modules." };
    if (kind === "FunctionDeclaration" || kind === "FunctionExpression" || kind === "ArrowFunctionExpression" || /Method$/.test(kind)) return { kind: "function", title: "Function definition or callback", explanation: `This defines a function value. The body runs only when called; its presence here does not execute it.${value.async ? " The async keyword means it can return a promise." : ""}` };
    if (kind === "ClassDeclaration") return { kind: "function", title: "Class definition", explanation: `This declares class ${String(syntaxNode(value.id).name ?? "")}${value.superClass ? ` extending ${textOf(syntaxNode(value.superClass))}` : ""}. Class methods define behavior for its instances.` };
    if (kind === "IfStatement" || kind === "ConditionalExpression") return { kind: "condition", title: "Conditional branch", explanation: `This checks ${textOf(syntaxNode(value.test)) || "a condition"} and selects behavior based on its runtime value. Static reading does not select a branch.` };
    if (/^(For|While|DoWhile|Switch).*Statement$/.test(kind)) return { kind: "condition", title: kind.replace(/([a-z])([A-Z])/g, "$1 $2"), explanation: `This controls repeated or case-based flow. The condition, iterable, or case value determines which body runs; CodeFlow describes it without executing iterations.` };
    if (kind === "TryStatement" || kind === "CatchClause") return { kind: "other", title: "Error handling block", explanation: "This groups code that may throw and a handler that can respond to an error. The runtime outcome depends on the thrown value." };
    if (kind === "ReturnStatement") return { kind: "return", title: "Return from function", explanation: value.argument ? `This exits the current function with the expression ${textOf(syntaxNode(value.argument))}.` : "This exits the current function without a value." };
    if (kind === "ThrowStatement") return { kind: "other", title: "Throw an error", explanation: `This throws ${textOf(syntaxNode(value.argument))}, transferring control to a matching catch block if one exists.` };
    if (kind === "AwaitExpression") return { kind: "function", title: "Wait for asynchronous work", explanation: `await pauses this async function until ${textOf(syntaxNode(value.argument))} settles, then provides its resolved value.` };
    if (kind === "ExpressionStatement" && syntaxNode(value.expression).type === "CallExpression") {
      const call = syntaxNode(value.expression);
      const callee = textOf(syntaxNode(call.callee));
      if (/^console\.(log|info|warn|error)$/.test(callee)) return { kind: "output", title: "Console output requested", explanation: `This calls ${callee} with the listed arguments. Static mode does not produce their runtime output.` };
      if (/addEventListener$/.test(callee)) return { kind: "function", title: "Event handler registered", explanation: `This registers a callback with ${callee}. The callback runs later when that event occurs.` };
      return { kind: "function", title: "Function or method call", explanation: `This calls ${callee || "a function"}. Its behavior depends on the function implementation and runtime arguments; CodeFlow does not invoke it in static mode.` };
    }
    if (kind === "ExpressionStatement" && syntaxNode(value.expression).type === "AssignmentExpression") return { kind: "update", title: "Assignment or state change", explanation: `This assigns a value using ${textOf(syntaxNode(value.expression))}. The resulting value depends on runtime state and is not calculated in static mode.` };
    if (kind === "UpdateExpression") return { kind: "update", title: "Increment or decrement", explanation: `This changes ${textOf(syntaxNode(value.argument))} by one using ${String(value.operator)}.` };
    if (kind === "JSXElement" || kind === "JSXFragment") return { kind: "markup", title: "JSX interface markup", explanation: "This describes UI for a React renderer. CodeFlow reads the JSX structure but does not mount the component." };
    if (kind === "CallExpression") return { kind: "function", title: "Function call", explanation: `This calls ${textOf(syntaxNode(value.callee))}; CodeFlow can describe the call but does not invoke it in static mode.` };
    if (kind === "NewExpression") return { kind: "function", title: "Create an instance", explanation: `new constructs an instance of ${textOf(syntaxNode(value.callee))} with the supplied arguments.` };
    if (kind === "ArrayExpression") return { kind: "variable", title: "Array value", explanation: `This creates an array with ${syntaxChildren(value.elements).length} listed item(s).` };
    if (kind === "ObjectExpression") return { kind: "variable", title: "Object value", explanation: `This creates an object with ${syntaxChildren(value.properties).length} listed propert(ies).` };
    return { kind: "other", title: `${kind.replace(/([a-z])([A-Z])/g, "$1 $2")} syntax`, explanation: `This is part of the JavaScript statement “${snippet.slice(0, 110)}${snippet.length > 110 ? "…" : ""}”. CodeFlow reads its structure statically; exact runtime values and external API behavior depend on execution context.` };
  };

  const steps: TraceStep[] = [];
  source.split("\n").forEach((raw, index) => {
    const lineText = raw.trim();
    if (!lineText || lineText.startsWith("//") || lineText.startsWith("/*") || lineText.startsWith("*") || /^[{}()[\],;]+$/.test(lineText)) return;
    const candidates = (byLine.get(index + 1) ?? []).sort((a, b) => rank(b.type) - rank(a.type));
    const result = candidates[0] ? explain(candidates[0], lineText) : { kind: "other" as const, title: parseIssue ? "JavaScript line read" : "Continued JavaScript statement", explanation: parseIssue ? `CodeFlow could not fully parse this file (${parseIssue}). This line is retained for review, but its syntax needs a more specialized reader.` : "This line continues an expression or block described in nearby steps." };
    steps.push({ line: index + 1, file: "javascript", kind: result.kind, title: result.title, explanation: result.explanation, variables: {}, output: [], callStack: [], evidence: { mode: "static-analysis", confidence: candidates[0] ? 0.82 : 0.45 } });
  });
  if (!steps.length) throw new Error("No JavaScript statements were found in this snippet.");
  return steps;
}
