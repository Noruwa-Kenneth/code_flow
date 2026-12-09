import * as ts from "typescript";
import type { TraceStep } from "@/lib/trace";

type Explanation = { title: string; explanation: string; kind: TraceStep["kind"]; priority: number };
const valueOf = (node: ts.Node | undefined, source: ts.SourceFile) => node ? compact(node.getText(source)) : "";
const compact = (value: string) => value.replace(/\s+/g, " ").trim().slice(0, 110);
const nameOf = (node: ts.Node | undefined, source: ts.SourceFile) => valueOf(node, source) || "unnamed";

function describeNode(node: ts.Node, source: ts.SourceFile): Explanation | undefined {
  if (ts.isImportDeclaration(node)) return { title: "Module imported", explanation: `This file imports ${valueOf(node.moduleSpecifier, source)}. The import makes exported names available here; this reader does not load or execute the package.`, kind: "other", priority: 80 };
  if (ts.isExportDeclaration(node) || ts.isExportAssignment(node)) return { title: "Value or type exported", explanation: "This statement makes a declaration available to other modules. Its actual consumers are outside this snippet unless shown here.", kind: "other", priority: 75 };
  if (ts.isInterfaceDeclaration(node)) return { title: `Interface ${nameOf(node.name, source)}`, explanation: `This declares a structural shape for values. ${node.members.length} member(s) describe the properties or methods an implementing value must provide. TypeScript checks this shape during compilation; it creates no runtime object.`, kind: "other", priority: 85 };
  if (ts.isTypeAliasDeclaration(node)) return { title: `Type alias ${nameOf(node.name, source)}`, explanation: `This gives a reusable name to the type expression ${valueOf(node.type, source)}. A type alias helps the compiler check code and is erased from emitted JavaScript.`, kind: "other", priority: 85 };
  if (ts.isEnumDeclaration(node)) return { title: `Enum ${nameOf(node.name, source)}`, explanation: `This groups named members (${node.members.map((member) => nameOf(member.name, source)).join(", ")}) under one enum. Emitted runtime behavior depends on the enum form and compiler settings.`, kind: "other", priority: 85 };
  if (ts.isModuleDeclaration(node)) return { title: `Namespace or module ${nameOf(node.name, source)}`, explanation: "This opens a TypeScript namespace or ambient module declaration. Its members are grouped in this scope; module declarations do not by themselves load an external package.", kind: "other", priority: 82 };
  if (ts.isClassDeclaration(node) || ts.isClassExpression(node)) {
    const name = node.name ? nameOf(node.name, source) : "anonymous class";
    const heritage = node.heritageClauses?.map((clause) => `${clause.token === ts.SyntaxKind.ExtendsKeyword ? "extends" : "implements"} ${clause.types.map((item) => valueOf(item, source)).join(", ")}`).join("; ");
    return { title: `Class ${name}`, explanation: `This declares a class${heritage ? ` that ${heritage}` : ""}. Its constructor and members describe the object's data and behavior; the class is not instantiated by this walkthrough.`, kind: "other", priority: 85 };
  }
  if (ts.isFunctionDeclaration(node) || ts.isMethodDeclaration(node) || ts.isMethodSignature(node) || ts.isConstructorDeclaration(node) || ts.isGetAccessorDeclaration(node) || ts.isSetAccessorDeclaration(node)) {
    const name = ts.isConstructorDeclaration(node) ? "constructor" : nameOf(node.name, source);
    const parameters = node.parameters.map((parameter) => `${parameter.dotDotDotToken ? "..." : ""}${nameOf(parameter.name, source)}${parameter.questionToken ? "?" : ""}${parameter.type ? `: ${valueOf(parameter.type, source)}` : ""}`).join(", ");
    const result = node.type ? ` It declares a return type of ${valueOf(node.type, source)}.` : "";
    return { title: `${ts.isConstructorDeclaration(node) ? "Constructor" : "Function or method"} ${name}`, explanation: `This declares a callable member with parameters (${parameters || "none"}).${result} Its body is described statically and is not run.`, kind: "function", priority: 78 };
  }
  if (ts.isArrowFunction(node) || ts.isFunctionExpression(node)) {
    const parameters = node.parameters.map((parameter) => `${nameOf(parameter.name, source)}${parameter.type ? `: ${valueOf(parameter.type, source)}` : ""}`).join(", ");
    return { title: "Function value created", explanation: `This expression creates a function value with parameter(s) ${parameters || "none"}. The function body runs only when called; CodeFlow reads it but does not execute it.`, kind: "function", priority: 68 };
  }
  if (ts.isVariableStatement(node)) {
    const declarations = node.declarationList.declarations.map((declaration) => `${nameOf(declaration.name, source)}${declaration.type ? `: ${valueOf(declaration.type, source)}` : ""}${declaration.initializer ? ` = ${compact(valueOf(declaration.initializer, source))}` : ""}`).join("; ");
    const mutable = node.declarationList.flags & ts.NodeFlags.Const ? "constant" : node.declarationList.flags & ts.NodeFlags.Let ? "block-scoped mutable variable" : "function-scoped variable";
    return { title: "Variable declaration", explanation: `This declares ${declarations}. It is a ${mutable}. Initializer expressions are shown as source text; their values are not calculated.`, kind: "variable", priority: 77 };
  }
  if (ts.isPropertyDeclaration(node) || ts.isPropertySignature(node) || ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node)) {
    const optional = "questionToken" in node && Boolean(node.questionToken);
    const readonly = ts.canHaveModifiers(node) && (ts.getModifiers(node)?.some((modifier: ts.Modifier) => modifier.kind === ts.SyntaxKind.ReadonlyKeyword) ?? false);
    const type = "type" in node && node.type ? ` with type ${valueOf(node.type, source)}` : "";
    const initial = "initializer" in node && node.initializer ? ` initialized by ${compact(valueOf(node.initializer, source))}` : "";
    return { title: `Property ${nameOf(node.name, source)} described`, explanation: `This declares or assigns a property${type}${optional ? " that may be omitted" : ""}${readonly ? " marked readonly for type checking" : ""}${initial}.`, kind: "other", priority: 62 };
  }
  if (ts.isTypeParameterDeclaration(node)) return { title: `Generic parameter ${nameOf(node.name, source)}`, explanation: `This introduces a type parameter that lets a declaration work with different types${node.constraint ? ` constrained by ${valueOf(node.constraint, source)}` : ""}${node.default ? ` and defaulting to ${valueOf(node.default, source)}` : ""}.`, kind: "other", priority: 70 };
  if (ts.isDecorator(node)) return { title: "Decorator applied", explanation: `The decorator expression ${compact(valueOf(node.expression, source))} is attached to the following declaration. A framework or decorator implementation determines its effect; this reader does not invoke it.`, kind: "other", priority: 72 };
  if (ts.isIfStatement(node)) return { title: "Conditional branch", explanation: `The code tests ${compact(valueOf(node.expression, source))} and chooses between the if and optional else blocks. The condition is not evaluated, so the branch outcome is unknown.`, kind: "condition", priority: 92 };
  if (ts.isSwitchStatement(node)) return { title: "Switch selection", explanation: `The code compares ${compact(valueOf(node.expression, source))} against case labels and enters the matching branch. No case is selected in this static walkthrough.`, kind: "condition", priority: 90 };
  if (ts.isCaseClause(node) || ts.isDefaultClause(node)) return { title: ts.isDefaultClause(node) ? "Default switch branch" : `Switch case ${compact(valueOf(node.expression, source))}`, explanation: ts.isDefaultClause(node) ? "This branch runs when no other case matches, subject to switch control flow." : "This branch is selected when the switch expression matches this case value. CodeFlow does not evaluate the comparison.", kind: "condition", priority: 72 };
  if (ts.isForStatement(node) || ts.isForInStatement(node) || ts.isForOfStatement(node) || ts.isWhileStatement(node) || ts.isDoStatement(node)) return { title: "Loop structure", explanation: `This ${ts.SyntaxKind[node.kind].replace(/Statement$/, "")} repeats its body according to ${compact(valueOf(node, source).split("{")[0])}. Iterations and resulting values are not computed.`, kind: "other", priority: 90 };
  if (ts.isTryStatement(node)) return { title: "Error-handling structure", explanation: "The try block contains operations that may throw; a catch block can handle a thrown error, and a finally block can run during cleanup. No exception is produced in this static reading.", kind: "other", priority: 90 };
  if (ts.isCatchClause(node)) return { title: "Error caught", explanation: `This block handles an error value${node.variableDeclaration ? ` named ${nameOf(node.variableDeclaration.name, source)}` : ""} if the associated try block throws.`, kind: "other", priority: 75 };
  if (ts.isReturnStatement(node)) return { title: "Return from function", explanation: node.expression ? `This returns ${compact(valueOf(node.expression, source))} to the caller. The expression is not evaluated.` : "This exits the current function without an explicit return value.", kind: "return", priority: 90 };
  if (ts.isThrowStatement(node)) return { title: "Error thrown", explanation: `This throws ${compact(valueOf(node.expression, source))}. Which surrounding catch handles it depends on runtime control flow, which is not executed here.`, kind: "other", priority: 90 };
  if (ts.isAwaitExpression(node)) return { title: "Asynchronous result awaited", explanation: `await pauses this async function until ${compact(valueOf(node.expression, source))} settles. Its resolved value or rejection depends on runtime behavior and is not known here.`, kind: "other", priority: 73 };
  if (ts.isYieldExpression(node)) return { title: "Generator yields a value", explanation: `This yields${node.expression ? ` ${compact(valueOf(node.expression, source))}` : ""} to the generator's caller and can suspend the generator until it is resumed.`, kind: "other", priority: 73 };
  if (ts.isCallExpression(node)) return { title: "Function or method called", explanation: `The code calls ${compact(valueOf(node.expression, source))}. Arguments are passed to that function; CodeFlow does not invoke this call or its external library.`, kind: "function", priority: 64 };
  if (ts.isNewExpression(node)) return { title: "Object construction requested", explanation: `new ${compact(valueOf(node.expression, source))} requests an instance using this constructor. Constructor side effects are not run in this walkthrough.`, kind: "function", priority: 66 };
  if (ts.isBinaryExpression(node)) return { title: "Expression combines values", explanation: `The expression ${compact(valueOf(node, source))} combines its left and right sides using ${ts.SyntaxKind[node.operatorToken.kind]}. Its value is not calculated.`, kind: "other", priority: 50 };
  if (ts.isConditionalExpression(node)) return { title: "Ternary choice", explanation: `The condition ${compact(valueOf(node.condition, source))} selects one of two expressions. Neither branch is evaluated here.`, kind: "condition", priority: 72 };
  if (ts.isAsExpression(node) || ts.isTypeAssertionExpression(node) || ts.isSatisfiesExpression(node)) return { title: "Type relationship stated", explanation: `This uses ${ts.SyntaxKind[node.kind]} with ${compact(valueOf(node, source))}. Type assertions and satisfies affect compile-time checking; they do not validate or convert a runtime value by themselves.`, kind: "other", priority: 75 };
  if (ts.isInterfaceDeclaration(node) || ts.isTypeNode(node)) return { title: "Type syntax", explanation: `This is part of a TypeScript type expression: ${compact(valueOf(node, source))}. Types describe and constrain values during compilation; they are not runtime checks unless code adds validation.`, kind: "other", priority: 35 };
  if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node) || ts.isJsxFragment(node)) return { title: "JSX element described", explanation: `This JSX expression describes UI structure: ${compact(valueOf(node, source))}. React or another JSX runtime determines how it is rendered; this reader does not mount the component.`, kind: "markup", priority: 68 };
  if (ts.isExpressionStatement(node)) return { title: "Expression statement", explanation: `This evaluates the expression ${compact(valueOf(node.expression, source))} when the surrounding code runs. CodeFlow explains its structure but does not evaluate it.`, kind: "other", priority: 60 };
  if (ts.isStatement(node) && !ts.isBlock(node)) return { title: `${ts.SyntaxKind[node.kind]} statement`, explanation: `This is a ${ts.SyntaxKind[node.kind]} statement in the TypeScript source. Its exact effect depends on its operands and runtime context; this reader does not execute it.`, kind: "other", priority: 45 };
  return undefined;
}

export function explainTypeScript(source: string, fileName = "snippet.ts"): TraceStep[] {
  const hasJsx = /<\/?[A-Za-z][\w.:-]*(?:\s|\/?>)/.test(source);
  const sourceFile = ts.createSourceFile(fileName.endsWith(".tsx") || hasJsx ? "snippet.tsx" : "snippet.ts", source, ts.ScriptTarget.Latest, true, hasJsx ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const diagnostics = (sourceFile as ts.SourceFile & { parseDiagnostics?: readonly ts.Diagnostic[] }).parseDiagnostics ?? [];
  if (diagnostics.length) {
    const diagnostic = diagnostics[0];
    const line = diagnostic.start === undefined ? 1 : sourceFile.getLineAndCharacterOfPosition(diagnostic.start).line + 1;
    throw new Error(`Line ${line}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, " ")}`);
  }

  const candidates = new Map<number, { node: ts.Node; detail: Explanation }>();
  const visit = (node: ts.Node) => {
    const detail = describeNode(node, sourceFile);
    if (detail) {
      const start = node.getStart(sourceFile);
      const existing = candidates.get(start);
      if (!existing || detail.priority > existing.detail.priority) candidates.set(start, { node, detail });
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  const ordered = [...candidates.values()].sort((a, b) => a.node.getStart(sourceFile) - b.node.getStart(sourceFile));
  if (!ordered.length && source.trim()) throw new Error("The TypeScript parser accepted this snippet but found no explainable declarations or statements.");
  return ordered.slice(0, 300).map(({ node, detail }) => ({
    line: sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1,
    kind: detail.kind,
    title: detail.title,
    explanation: detail.explanation,
    variables: {}, output: [], callStack: [],
  }));
}
