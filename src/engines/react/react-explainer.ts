import { parse } from "@babel/parser";
import type { ReactSnapshot, TraceStep, TraceValue } from "@/lib/trace";

export type ReactScenario = ReactSnapshot["interaction"];
type AstNode = { type: string; name?: string; value?: unknown; loc?: { start: { line: number; column: number } }; start?: number; end?: number; [key: string]: unknown };
const asNode = (value: unknown) => value as AstNode;
const nodeList = (value: unknown): AstNode[] => Array.isArray(value) ? value.map(asNode) : [];

function collect(root: unknown) {
  const result: AstNode[] = [];
  const seen = new Set<object>();
  const visit = (value: unknown) => {
    if (!value || typeof value !== "object" || seen.has(value)) return;
    seen.add(value);
    if (Array.isArray(value)) { value.forEach(visit); return; }
    const item = value as AstNode;
    if (item.type) result.push(item);
    for (const [key, child] of Object.entries(item)) if (!new Set(["loc", "start", "end", "tokens", "comments"]).has(key)) visit(child);
  };
  visit(root);
  return result;
}

function sourceText(source: string, item: AstNode) {
  return typeof item.start === "number" && typeof item.end === "number" ? source.slice(item.start, item.end) : "";
}

function initialValue(node: AstNode | undefined): TraceValue {
  if (!node) return undefined;
  if (["StringLiteral", "NumericLiteral", "BooleanLiteral"].includes(node.type)) return node.value as TraceValue;
  if (node.type === "NullLiteral") return null;
  if (node.type === "ObjectExpression") return {};
  if (node.type === "ArrayExpression") return [];
  return sourceText("", node) || "(initial value)";
}

export function explainReactTypeScript(source: string, interaction: ReactScenario): TraceStep[] {
  const ast = parse(source, { sourceType: "unambiguous", plugins: ["jsx", "typescript"] });
  const nodes = collect(ast.program);
  const componentNodes = nodes.filter((item) => ["FunctionDeclaration", "ArrowFunctionExpression", "FunctionExpression"].includes(item.type) && nodes.some((child) => child.type === "JSXElement" && typeof child.start === "number" && typeof item.start === "number" && typeof item.end === "number" && child.start >= item.start && child.start <= item.end));
  const componentName = componentNodes.map((item) => {
    const parent = nodes.find((candidate) => candidate.type === "VariableDeclarator" && candidate.init === item);
    return item.id ? asNode(item.id).name : parent?.id ? asNode(parent.id).name : undefined;
  }).find(Boolean) ?? "Component";
  if (!nodes.some((item) => item.type === "JSXElement" || item.type === "JSXFragment")) {
    throw new Error("React mode expects a React component with JSX/TSX markup. Paste a .tsx component and try again.");
  }

  const stateValues: Record<string, TraceValue> = {};
  const hookDeclarations = nodes.filter((item) => item.type === "VariableDeclarator" && asNode(item.init ?? {}).type === "CallExpression" && asNode(asNode(item.init ?? {}).callee).name === "useState");
  for (const declaration of hookDeclarations) {
    const names = nodeList(asNode(declaration.id).elements).map((part) => part.name).filter((name): name is string => Boolean(name));
    if (names[0]) stateValues[names[0]] = initialValue(nodeList(asNode(declaration.init).arguments)[0]);
  }
  const handlerNode = nodes.find((item) => (item.type === "FunctionDeclaration" && /handle|submit|click|change/i.test(asNode(item.id).name ?? "")) || (item.type === "VariableDeclarator" && Boolean(item.init) && /handle|submit|click|change/i.test(asNode(item.id).name ?? "")));
  const handlerFunction = handlerNode?.type === "VariableDeclarator" ? asNode(handlerNode.init) : handlerNode;
  const handlerName = handlerNode?.type === "VariableDeclarator" ? asNode(handlerNode.id).name : handlerNode ? asNode(handlerNode.id).name : undefined;
  const submitLine = nodes.find((item) => item.type === "JSXAttribute" && asNode(item.name).name === "onSubmit")?.loc?.start.line;
  const lines = source.split("\n");
  const steps: TraceStep[] = [];
  const makeSnapshot = (phase: ReactSnapshot["phase"], values: Record<string, TraceValue>, view: string): ReactSnapshot => ({ phase, component: componentName, state: { ...values }, interaction, view });
  const add = (line: number, title: string, explanation: string, phase: ReactSnapshot["phase"], values = stateValues, view = "Component renders its JSX") => {
    steps.push({ line, file: "javascript", kind: "function", title, explanation, variables: { ...values }, output: [], callStack: [], react: makeSnapshot(phase, values, view) });
  };
  const atLine = (item: AstNode) => item.loc?.start.line ?? 1;

  const imports = nodes.filter((item) => item.type === "ImportDeclaration");
  imports.forEach((item) => {
    const moduleName = String(asNode(item.source).value ?? "module");
    const names = nodeList(item.specifiers).map((specifier) => asNode(asNode(specifier).local).name).filter(Boolean);
    add(atLine(item), `Import from ${moduleName}`, `This file imports ${names.join(", ") || "a module"}. React hooks such as useState come from React; imports make those names available in this file.`, "imports");
  });

  nodes.filter((item) => item.type === "TSTypeAliasDeclaration" || item.type === "TSInterfaceDeclaration").forEach((item) => {
    const typeName = asNode(item.id).name ?? "type";
    add(atLine(item), `TypeScript ${item.type === "TSInterfaceDeclaration" ? "interface" : "type"} ${typeName}`, `“${typeName}” describes the shape of data or component props for the TypeScript checker. Type annotations are removed when the project is compiled; they do not create runtime values.`, "types");
    const shape = item.type === "TSInterfaceDeclaration" ? nodeList(asNode(item.body).body) : nodeList(asNode(item.typeAnnotation).members);
    shape.filter((member) => member.type === "TSPropertySignature" || member.type === "TSMethodSignature").forEach((member) => {
      const prop = asNode(member.key).name ?? asNode(member.key).value ?? "property";
      const typeText = member.typeAnnotation ? sourceText(source, asNode(member.typeAnnotation)) : "";
      add(atLine(member), `Prop ${String(prop)}${member.optional ? " (optional)" : ""}`, `${String(prop)} is part of the ${typeName} contract${typeText ? ` and has type ${typeText.replace(/^:\s*/, "")}` : ""}. TypeScript checks that callers provide a compatible value.`, "types");
    });
  });

  componentNodes.forEach((item) => {
    const params = nodeList(item.params).map((parameter) => {
      const param = asNode(parameter);
      return param.type === "ObjectPattern" ? "destructured props" : param.name ?? "parameter";
    });
    add(atLine(item), `Component ${componentName} is declared`, `${componentName} is a React function component${params.length ? ` receiving ${params.join(", ")}` : ""}. React calls it to calculate the UI from its inputs and current state.`, "component");
  });

  hookDeclarations.forEach((declaration) => {
    const names = nodeList(asNode(declaration.id).elements).map((part) => part.name).filter(Boolean);
    const stateName = String(names[0] ?? "state");
    const setterName = String(names[1] ?? "setter");
    const init = initialValue(nodeList(asNode(declaration.init).arguments)[0]);
    add(atLine(declaration), `State initialized: ${stateName}`, `useState starts “${stateName}” at ${JSON.stringify(init)}. Calling ${setterName}(...) later asks React to render this component again with the new value.`, "state");
  });

  const handlerCalls = handlerFunction ? nodes.filter((item) => item.type === "CallExpression" && typeof item.start === "number" && typeof handlerFunction.start === "number" && typeof handlerFunction.end === "number" && item.start >= handlerFunction.start && item.start <= handlerFunction.end).sort((a, b) => (a.start ?? 0) - (b.start ?? 0)) : [];
  const conditions = nodes.filter((item) => item.type === "IfStatement" && handlerFunction && typeof item.start === "number" && typeof handlerFunction.start === "number" && typeof handlerFunction.end === "number" && item.start >= handlerFunction.start && item.start <= handlerFunction.end);
  if (handlerFunction) {
    const typedParam = nodeList(handlerFunction.params).find((parameter) => asNode(parameter).typeAnnotation);
    const paramType = typedParam ? sourceText(source, asNode(asNode(typedParam).typeAnnotation)) : "";
    add(atLine(handlerNode ?? handlerFunction), `Event handler ${handlerName ?? "callback"} is defined`, `This function waits until the matching UI event occurs; defining it does not submit the form yet. JSX connects it to the control below.${paramType ? ` Its parameter is typed as ${paramType.replace(/^:\s*/, "")}, which gives TypeScript the event's shape.` : ""}`, "event");
  }

  nodes.filter((item) => item.type === "JSXAttribute").forEach((attribute) => {
    const name = String(asNode(attribute.name).name ?? "attribute");
    const expression = asNode(attribute.value ?? {});
    const handler = expression.type === "JSXExpressionContainer" ? asNode(expression.expression).name : undefined;
    if (name === "onSubmit" || name === "onClick" || name === "onChange") {
      const event = name.slice(2).toLowerCase();
      add(atLine(attribute), `Event connected: ${name}`, `This JSX prop attaches a ${event} event handler${handler ? ` named “${handler}”` : ""} to the element. When the user triggers it, the handler runs.`, "event");
    } else if (name === "value" || name === "checked") {
      add(atLine(attribute), `Controlled field: ${name}`, `This form control receives its ${name} from a React expression, so React state is the source of truth for what it displays.`, "render");
    } else if (name === "className") {
      add(atLine(attribute), "CSS class assigned", "React uses className to set the element's CSS class. JSX uses className because class is a JavaScript keyword.", "render");
    }
  });

  nodes.filter((item) => item.type === "JSXOpeningElement").forEach((element) => {
    const tag = asNode(element.name).name ?? "component";
    add(atLine(element), `Render <${tag}>`, /^[A-Z]/.test(tag) ? `React treats the capitalized <${tag}> tag as a component and calls it to produce more UI.` : `<${tag}> becomes a DOM element in the page. Its children and props describe what the browser displays.` , "render", stateValues, `<${tag}> is part of ${componentName}'s rendered interface`);
  });

  nodes.filter((item) => item.type === "LogicalExpression" && item.operator === "&&").forEach((item) => {
    const condition = sourceText(source, asNode(item.left));
    add(atLine(item), `Conditional JSX: ${condition}`, `The element on the right is rendered only when “${condition}” is truthy. If the value is empty or false, React leaves that message out of the page.`, "render", stateValues, `${condition} controls whether this child appears`);
  });

  if (interaction !== "preview" && handlerFunction) {
    const finalState = { ...stateValues };
    const titleName = Object.keys(finalState).find((name) => /title|text|input/i.test(name));
    const messageName = Object.keys(finalState).find((name) => /message|error|status/i.test(name));
    const enteredState = { ...stateValues };
    if (titleName) enteredState[titleName] = interaction === "submit-empty" ? "" : "Ship release";
    add(submitLine ?? atLine(handlerFunction), interaction === "submit-empty" ? "User enters a blank title" : "User enters a task title", interaction === "submit-empty" ? "The simulated input contains only whitespace, so trimming will produce an empty string." : "The simulated user types “Ship release”. The controlled input displays the value held in React state.", "event", enteredState, interaction === "submit-empty" ? "Input contains whitespace" : "Input shows “Ship release”");
    const validation = conditions[0];
    const validationBody = validation ? asNode(validation.consequent) : undefined;
    handlerCalls.filter((call) => !validation || (call.start ?? 0) < (validation.start ?? 0)).forEach((call) => {
      const callee = asNode(call.callee);
      const method = (callee.property ? asNode(callee.property).name : undefined) ?? callee.name;
      if (method === "preventDefault") add(atLine(call), "Default browser action prevented", "preventDefault() stops the browser's normal form submission and page navigation so the handler can manage the result through React state.", "event", enteredState);
      else if (method === "trim") add(atLine(call), "Input is normalized", "trim() removes whitespace from the beginning and end of the user's text. The cleaned value is what the validation and parent callback use.", "event", enteredState);
    });
    if (validation) {
      const conditionText = sourceText(source, asNode(validation.test));
      add(atLine(validation), `Branch checked: ${conditionText}`, interaction === "submit-empty" ? "After trimming, the title is empty, so the validation branch runs and the early return stops task creation." : "The cleaned title contains text, so the validation branch is skipped and the handler continues.", "condition", enteredState, interaction === "submit-empty" ? "Validation message is shown; no task is created" : "Valid title continues to the parent callback");
    }
    handlerCalls.filter((call) => validation && (call.start ?? 0) >= (validation.start ?? 0)).forEach((call) => {
      const callee = asNode(call.callee);
      const object = callee.object ? asNode(callee.object) : ({} as AstNode);
      const method = (callee.property ? asNode(callee.property).name : undefined) ?? callee.name;
      const inRejectBranch = validationBody && typeof call.start === "number" && typeof validationBody.start === "number" && typeof validationBody.end === "number" && call.start >= validationBody.start && call.start <= validationBody.end;
      if (interaction === "submit-valid" && inRejectBranch) return;
      if (interaction === "submit-empty" && !inRejectBranch) return;
      if (method === "preventDefault") return;
      if (typeof method === "string" && method.startsWith("set")) add(atLine(call), `State update requested: ${method}`, `Calling ${method}(...) queues a new React state value. React will rerender this component after the event handler finishes.`, "update", enteredState);
      else if (object.name === "props" || method === "onCreate") add(atLine(call), "Parent callback called", "This invokes a callback supplied by the parent component, passing data upward so the parent can update its task list or send an API request.", "event", enteredState);
    });
    if (interaction === "submit-empty") {
      if (messageName) finalState[messageName] = "Enter a task title";
      add(submitLine ?? atLine(handlerFunction), "User submits an empty title", "The UI sends a simulated submit event. Validation shows a message and the parent callback is not called, so no task is added.", "update", finalState, "Form displays “Enter a task title”; task list unchanged");
    } else {
      if (titleName) finalState[titleName] = "";
      if (messageName) finalState[messageName] = "Task added";
      add(submitLine ?? atLine(handlerFunction), "User submits a valid title", "The UI sends a simulated submit event. The handler passes the cleaned title to its parent, clears the input, and updates the status message. No network request is sent by this visualization.", "update", finalState, "Input cleared; parent can add the submitted task");
    }
  }

  if (!steps.length) add(1, `Component ${componentName}`, "This TSX file declares a React component. Step through the component, types, hooks, event wiring, and JSX below.", "component");
  return steps;
}
