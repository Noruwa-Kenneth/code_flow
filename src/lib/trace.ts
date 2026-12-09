import { parse } from "@babel/parser";

export interface TraceObject { [key: string]: TraceValue }
export type TraceValue = string | number | boolean | null | undefined | TraceObject | TraceValue[];
export type SimulatedTask = { id: number; title: string; completed: boolean; createdAt: string };
export type AuthScenario = "login-valid" | "login-invalid" | "logout";
export type AuthSnapshot = {
  signedIn: boolean;
  credentialStatus: "not-checked" | "accepted" | "rejected";
  mechanisms: ("password-hash" | "jwt" | "session" | "cookie")[];
  tokenState: "none" | "issued" | "cleared" | "rejected";
  user: string | null;
};
export type BackendSnapshot = {
  analysisMode?: "simulated" | "static";
  routeName?: string;
  findings?: string[];
  auth?: AuthSnapshot;
  phase: "setup" | "request" | "middleware" | "route" | "validation" | "mutation" | "response" | "frontend";
  direction: "outbound" | "internal" | "inbound" | "none";
  method?: string;
  path?: string;
  status?: number;
  requestBody?: Record<string, string>;
  responseBody?: Record<string, TraceValue>;
  tasks: SimulatedTask[];
  nextId: number;
};
export type ReactSnapshot = {
  phase: "imports" | "types" | "component" | "state" | "event" | "condition" | "render" | "update";
  component: string;
  state: Record<string, TraceValue>;
  interaction: "preview" | "submit-valid" | "submit-empty";
  view: string;
};
export type SqlRow = Record<string, string | number | boolean | null>;
export type SqlSnapshot = {
  operation: "select" | "insert" | "update" | "delete" | "create";
  table: string;
  rows: SqlRow[];
  affectedIds: number[];
  resultRows: SqlRow[];
  columns: string[];
  sourceTables?: Record<string, SqlRow[]>;
  relationship?: string;
  joinType?: "INNER" | "LEFT";
  phase: "parse" | "table" | "filter" | "mutate" | "result";
};
export type TraceLanguage = "javascript" | "typescript" | "tsx" | "html" | "css" | "sql" | "express" | "nestjs";
export type TraceEventType = "declaration" | "state-change" | "branch" | "function-call" | "return" | "output" | "markup" | "style" | "request" | "middleware" | "route" | "database-read" | "database-write" | "render" | "other";
export type TraceEvidence = { mode: "static-analysis" | "controlled-simulation" | "ai-inference"; confidence?: number };
export type TraceVisual = {
  action: "assign" | "branch" | "call" | "return" | "output" | "render" | "request" | "other";
  subject: string;
  before: string;
  after: string;
  outcome: "true" | "false" | "unknown";
  path: string[];
};
export type TraceEvent = {
  id: string;
  sequence: number;
  source: { file?: string; language: TraceLanguage; line: number; column?: number };
  event: TraceEventType;
  title: string;
  explanation: string;
  state: { variables: Record<string, TraceValue>; output: string[]; callStack: string[] };
  animation: { scene: "code" | "request-flow" | "react-render" | "database-table" | "markup-preview"; action: "highlight" | "move-packet" | "update-state" | "render-component" | "change-rows" | "apply-style"; target?: string; direction?: "forward" | "backward"; durationMs: number };
  evidence: TraceEvidence;
  backend?: BackendSnapshot;
  react?: ReactSnapshot;
  sql?: SqlSnapshot;
};
export type TraceStep = {
  line: number;
  kind: "variable" | "update" | "output" | "condition" | "function" | "return" | "markup" | "style" | "backend" | "database" | "other";
  title: string;
  explanation: string;
  variables: Record<string, TraceValue>;
  output: string[];
  callStack: string[];
  file?: "javascript" | "html" | "css";
  evidence?: TraceEvidence;
  aiVisual?: TraceVisual;
  backend?: BackendSnapshot;
  react?: ReactSnapshot;
  sql?: SqlSnapshot;
  /** Canonical event consumed by CodeFlow's visualizer; legacy fields remain during migration. */
  trace?: TraceEvent;
};

export function normalizeTraceSteps(steps: TraceStep[], language: TraceLanguage, evidence: TraceEvidence): TraceStep[] {
  return steps.map((step, index) => {
    let event: TraceEventType = "other";
    if (["variable", "update"].includes(step.kind)) event = step.kind === "variable" ? "declaration" : "state-change";
    else if (step.kind === "condition") event = "branch";
    else if (step.kind === "function") event = step.react?.phase === "render" ? "render" : "function-call";
    else if (step.kind === "return") event = "return";
    else if (step.kind === "output") event = "output";
    else if (step.kind === "markup") event = "markup";
    else if (step.kind === "style") event = "style";
    else if (step.kind === "backend") event = step.backend?.phase === "request" || step.backend?.phase === "frontend" || step.backend?.phase === "response" ? "request" : step.backend?.phase === "middleware" ? "middleware" : step.backend?.phase === "route" ? "route" : "other";
    else if (step.kind === "database") event = step.sql?.operation === "select" ? "database-read" : "database-write";
    const scene: TraceEvent["animation"]["scene"] = step.sql ? "database-table" : step.backend ? "request-flow" : step.react ? "react-render" : step.file === "html" || step.file === "css" ? "markup-preview" : "code";
    const action: TraceEvent["animation"]["action"] = step.sql ? "change-rows" : step.backend ? "move-packet" : step.react ? "render-component" : step.file === "css" ? "apply-style" : step.kind === "update" ? "update-state" : "highlight";
    const trace: TraceEvent = {
      id: `${language}-${index + 1}-${step.line}-${step.kind}`,
      sequence: index + 1,
      source: { file: step.file, language: step.file ?? language, line: step.line },
      event,
      title: step.title,
      explanation: step.explanation,
      state: { variables: step.variables, output: step.output, callStack: step.callStack },
      animation: { scene, action, target: step.backend?.path ?? step.sql?.table ?? step.react?.component, direction: "forward", durationMs: step.sql || step.backend || step.react ? 420 : 180 },
      evidence: step.backend?.analysisMode === "static" ? { mode: "static-analysis" } : step.evidence ?? evidence,
      backend: step.backend,
      react: step.react,
      sql: step.sql,
    };
    return { ...step, trace };
  });
}

type AstNode = { type: string; loc?: { start: { line: number } }; [key: string]: unknown };
type State = { variables: Record<string, TraceValue>; output: string[]; steps: TraceStep[]; functions: Map<string, AstNode>; callStack: string[] };
const node = (value: unknown) => value as AstNode;
const children = (value: unknown): AstNode[] => Array.isArray(value) ? value.map(node) : [];
const describe = (value: TraceValue) => typeof value === "string" ? JSON.stringify(value) : value !== null && typeof value === "object" ? JSON.stringify(value) : String(value);
const cloneTraceValue = (value: TraceValue): TraceValue => Array.isArray(value) ? value.map(cloneTraceValue) : value !== null && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, cloneTraceValue(entry)])) : value;

class ReturnSignal {
  constructor(readonly value: TraceValue) {}
}

export function traceCode(source: string): TraceStep[] {
  const ast = parse(source, { sourceType: "unambiguous", plugins: ["jsx", "typescript"] });
  const state: State = { variables: {}, output: [], steps: [], functions: new Map(), callStack: [] };
  let operations = 0;
  const lineOf = (item: AstNode) => item.loc?.start.line ?? 1;
  const addStep = (item: AstNode, kind: TraceStep["kind"], title: string, explanation: string) => {
    state.steps.push({ line: lineOf(item), kind, title, explanation, variables: Object.fromEntries(Object.entries(state.variables).map(([key, value]) => [key, cloneTraceValue(value)])), output: [...state.output], callStack: [...state.callStack] });
  };
  const evaluate = (item: AstNode): TraceValue => {
    switch (item.type) {
      case "NumericLiteral": case "StringLiteral": case "BooleanLiteral": return item.value as TraceValue;
      case "NullLiteral": return null;
      case "Identifier": {
        const name = item.name as string;
        if (!(name in state.variables)) throw new Error(`Line ${lineOf(item)}: “${name}” is used before it is defined.`);
        return state.variables[name];
      }
      case "TemplateLiteral": {
        const quasis = children(item.quasis); const expressions = children(item.expressions);
        let result = "";
        quasis.forEach((part, index) => {
          const value = part.value as { cooked?: string | null };
          result += value.cooked ?? "";
          if (expressions[index]) result += String(evaluate(expressions[index]));
        });
        return result;
      }
      case "ObjectExpression": {
        const result: Record<string, TraceValue> = {};
        for (const property of children(item.properties)) {
          if (property.type !== "ObjectProperty") throw new Error(`Line ${lineOf(property)}: object methods and spread properties are not supported yet.`);
          const keyNode = node(property.key);
          const keyValue = property.computed ? evaluate(keyNode) : keyNode.name ?? keyNode.value;
          if (keyValue === undefined || keyValue === null) throw new Error(`Line ${lineOf(property)}: this object key is not supported.`);
          const key = String(keyValue);
          result[key] = property.shorthand && keyNode.type === "Identifier" ? evaluate(keyNode) : evaluate(node(property.value));
        }
        return result;
      }
      case "ArrayExpression": {
        return children(item.elements).map((element) => {
          if (element.type === "SpreadElement") throw new Error(`Line ${lineOf(element)}: array spread is not supported yet.`);
          return evaluate(element);
        });
      }
      case "MemberExpression": {
        const object = evaluate(node(item.object));
        const property = item.computed ? evaluate(node(item.property)) : node(item.property).name;
        if (object === null || object === undefined) throw new Error(`Line ${lineOf(item)}: cannot read “${String(property)}” from ${String(object)}.`);
        if (typeof object !== "object") throw new Error(`Line ${lineOf(item)}: property access is only supported on objects in this walkthrough.`);
        const key = String(property);
        if (Array.isArray(object)) {
          if (key === "length") return object.length;
          if (/^\d+$/.test(key) && Number(key) < object.length) return object[Number(key)];
          throw new Error(`Line ${lineOf(item)}: array property “${key}” is not available in this walkthrough.`);
        }
        if (!Object.prototype.hasOwnProperty.call(object, key)) throw new Error(`Line ${lineOf(item)}: property “${key}” does not exist on this object.`);
        return object[key];
      }
      case "UnaryExpression": {
        const value = evaluate(node(item.argument));
        switch (item.operator) {
          case "!": return !value;
          case "-": return -Number(value);
          case "+": return Number(value);
          case "typeof": return value === null ? "object" : typeof value;
          default: throw new Error(`Line ${lineOf(item)}: unary operator “${String(item.operator)}” is not supported yet.`);
        }
      }
      case "BinaryExpression": {
        const left = evaluate(node(item.left)); const right = evaluate(node(item.right));
        switch (item.operator) {
          case "+": return (typeof left === "string" || typeof right === "string") ? String(left) + String(right) : Number(left) + Number(right);
          case "-": return Number(left) - Number(right);
          case "*": return Number(left) * Number(right);
          case "/": return Number(left) / Number(right);
          case "%": return Number(left) % Number(right);
          case "===": return left === right;
          case "!==": return left !== right;
          case ">": return (left as number) > (right as number);
          case "<": return (left as number) < (right as number);
          case ">=": return (left as number) >= (right as number);
          case "<=": return (left as number) <= (right as number);
          default: throw new Error(`Line ${lineOf(item)}: operator “${String(item.operator)}” is not supported yet.`);
        }
      }
      case "LogicalExpression": {
        const left = evaluate(node(item.left));
        return item.operator === "&&" ? (left ? evaluate(node(item.right)) : left) : (left ? left : evaluate(node(item.right)));
      }
      case "CallExpression": {
        const callee = node(item.callee);
        if (callee.type !== "Identifier") throw new Error(`Line ${lineOf(item)}: only declared function calls are supported in expressions.`);
        return invoke(callee.name as string, children(item.arguments).map((argument) => evaluate(argument)), item);
      }
      case "AssignmentExpression": {
        const target = node(item.left);
        if (target.type === "MemberExpression") {
          const arrayNode = node(target.object);
          const array = evaluate(arrayNode);
          const indexValue = target.computed ? evaluate(node(target.property)) : node(target.property).name;
          const index = Number(indexValue);
          if (!Array.isArray(array) || !Number.isInteger(index) || index < 0 || index > 999) throw new Error(`Line ${lineOf(item)}: indexed assignment needs an array and a non-negative index below 1000.`);
          if (item.operator !== "=") throw new Error(`Line ${lineOf(item)}: array items currently support direct assignment with =.`);
          const previous = array[index];
          const next = evaluate(node(item.right));
          array[index] = next;
          const arrayName = arrayNode.type === "Identifier" ? String(arrayNode.name) : "array";
          addStep(item, "update", `${arrayName}[${index}] assigned`, `${arrayName}[${index}] changes from ${describe(previous)} to ${describe(next)}. The array is now ${describe(array)}.`);
          return next;
        }
        if (target.type !== "Identifier") throw new Error(`Line ${lineOf(item)}: only simple variable assignment is supported.`);
        const name = target.name as string;
        if (!(name in state.variables)) throw new Error(`Line ${lineOf(item)}: “${name}” has not been declared yet.`);
        const right = evaluate(node(item.right)); const old = state.variables[name]; let next: TraceValue;
        switch (item.operator) {
          case "=": next = right; break;
          case "+=": next = typeof old === "string" || typeof right === "string" ? String(old) + String(right) : Number(old) + Number(right); break;
          case "-=": next = Number(old) - Number(right); break;
          case "*=": next = Number(old) * Number(right); break;
          case "/=": next = Number(old) / Number(right); break;
          default: throw new Error(`Line ${lineOf(item)}: assignment “${String(item.operator)}” is not supported yet.`);
        }
        state.variables[name] = next;
        addStep(item, "update", "Variable updated", `“${name}” changes from ${describe(old)} to ${describe(next)}.`);
        return next;
      }
      case "UpdateExpression": {
        const target = node(item.argument); const name = target.name as string;
        if (target.type !== "Identifier" || !(name in state.variables)) throw new Error(`Line ${lineOf(item)}: update must target a declared variable.`);
        const old = Number(state.variables[name]); const next = old + (item.operator === "++" ? 1 : -1);
        state.variables[name] = next; addStep(item, "update", "Variable updated", `“${name}” changes from ${old} to ${next}.`);
        return item.prefix ? next : old;
      }
      default: throw new Error(`Line ${lineOf(item)}: expression type “${item.type}” is not supported yet.`);
    }
  };
  const invoke = (name: string, args: TraceValue[], call: AstNode): TraceValue => {
    const fn = state.functions.get(name);
    if (!fn) throw new Error(`Line ${lineOf(call)}: “${name}()” is not a function defined in this snippet. External calls are never run.`);
    const parameters = children(fn.params);
    if (parameters.some((parameter) => parameter.type !== "Identifier")) throw new Error(`Line ${lineOf(fn)}: use simple parameter names in this walkthrough.`);
    const callerVariables = { ...state.variables };
    parameters.forEach((parameter, index) => { state.variables[parameter.name as string] = args[index]; });
    state.callStack.push(name);
    const passed = parameters.map((parameter, index) => `${String(parameter.name)} = ${describe(args[index])}`).join(", ") || "no parameters";
    addStep(call, "function", `${name}() called`, `The program enters “${name}” with ${passed}.`);
    let returned: TraceValue = undefined;
    try {
      run(node(fn.body));
    } catch (cause) {
      if (cause instanceof ReturnSignal) returned = cause.value;
      else throw cause;
    } finally {
      state.callStack.pop();
      for (const key of Object.keys(state.variables)) delete state.variables[key];
      Object.assign(state.variables, callerVariables);
    }
    return returned;
  };
  const run = (item: AstNode): void => {
    operations += 1;
    if (operations > 500) throw new Error("This snippet created too many execution steps. Shorten it and try again.");
    switch (item.type) {
      case "Program": case "BlockStatement":
        for (const statement of children(item.body)) run(statement);
        return;
      case "FunctionDeclaration": {
        const name = item.id ? node(item.id).name as string : "";
        if (!name) throw new Error(`Line ${lineOf(item)}: use a named function declaration.`);
        state.functions.set(name, item);
        addStep(item, "function", `Function ${name} defined`, `This declares “${name}”. Its body runs later when the function is called.`);
        return;
      }
      case "VariableDeclaration":
        for (const declaration of children(item.declarations)) {
          const id = node(declaration.id); const name = id.name as string;
          if (declaration.init) state.variables[name] = evaluate(node(declaration.init));
          else state.variables[name] = undefined;
          addStep(declaration, "variable", "Variable created", `“${name}” is assigned ${describe(state.variables[name])}.`);
        }
        return;
      case "ExpressionStatement": {
        const expr = node(item.expression);
        if (expr.type === "CallExpression") {
          const callee = node(expr.callee); const object = node(callee.object); const property = node(callee.property);
          if (callee.type !== "MemberExpression" || object.name !== "console" || property.name !== "log") {
            throw new Error(`Line ${lineOf(expr)}: only console.log() calls are supported; this code will not be executed.`);
          }
          const values = children(expr.arguments).map(evaluate);
          const text = values.map(value => typeof value === "string" ? value : describe(value)).join(" ");
          state.output.push(text); addStep(expr, "output", "Output printed", `console.log prints ${values.map(describe).join(", ") || "an empty line"}.`);
          return;
        }
        evaluate(expr); return;
      }
      case "IfStatement": {
        const condition = Boolean(evaluate(node(item.test)));
        addStep(item, "condition", "Condition checked", `The condition is ${condition ? "true" : "false"}. ${condition ? "The if block" : item.alternate ? "The else block" : "No block"} runs next.`);
        run(node(condition ? item.consequent : item.alternate ?? { type: "EmptyStatement" })); return;
      }
      case "ReturnStatement": {
        const value = item.argument ? evaluate(node(item.argument)) : undefined;
        addStep(item, "return", "Function returns a value", `Execution leaves the function and returns ${describe(value)} to the caller.`);
        throw new ReturnSignal(value);
      }
      case "EmptyStatement": return;
      default:
        throw new Error(`Line ${lineOf(item)}: “${item.type}” is not supported in this first walkthrough. Supported: variables, assignments, arithmetic, if/else, and console.log().`);
    }
  };
  run(node(ast.program));
  if (!state.steps.length) throw new Error("No supported statements found. Add a variable declaration or console.log() to begin.");
  return state.steps;
}
