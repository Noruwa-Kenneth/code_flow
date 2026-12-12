import { parse } from "@babel/parser";
import type { BackendSnapshot, TraceStep } from "@/lib/trace";

type AstNode = { type: string; name?: string; value?: unknown; start?: number; end?: number; loc?: { start: { line: number } }; [key: string]: unknown };
const asNode = (value: unknown) => value as AstNode;
const list = (value: unknown): AstNode[] => Array.isArray(value) ? value.map(asNode) : [];

function collect(root: unknown) {
  const nodes: AstNode[] = [];
  const seen = new Set<object>();
  const visit = (value: unknown) => {
    if (!value || typeof value !== "object" || seen.has(value)) return;
    seen.add(value);
    if (Array.isArray(value)) { value.forEach(visit); return; }
    const item = value as AstNode;
    if (typeof item.type === "string") nodes.push(item);
    for (const [key, child] of Object.entries(item)) if (!new Set(["loc", "start", "end", "tokens", "comments"]).has(key)) visit(child);
  };
  visit(root);
  return nodes;
}

function decoratorInfo(decorator: AstNode, source: string) {
  const expression = asNode(decorator.expression);
  const isCall = expression.type === "CallExpression";
  const callee = isCall ? asNode(expression.callee) : expression;
  const name = String(callee.name ?? "");
  const args = isCall ? list(expression.arguments) : [];
  const first = args[0];
  const value = first?.type === "StringLiteral" ? String(first.value) : first?.type === "Identifier" ? String(first.name) : first ? source.slice(Number(first.start ?? 0), Number(first.end ?? 0)) : "";
  return { name, value, line: decorator.loc?.start.line ?? 1 };
}

function joinPath(base: string, route: string) {
  const result = `/${[base, route].map((part) => part.replace(/^\/+|\/+$/g, "")).filter(Boolean).join("/")}`;
  return result === "/" ? "/" : result;
}

export function explainNestJs(source: string): TraceStep[] {
  const ast = parse(source, { sourceType: "unambiguous", plugins: ["typescript", "decorators-legacy"] });
  const nodes = collect(ast.program);
  const steps: TraceStep[] = [];
  const add = (line: number, title: string, explanation: string, phase: BackendSnapshot["phase"], method = "NESTJS", path = "application", findings: string[] = []) => {
    steps.push({ line, file: "javascript", kind: "backend", title, explanation, variables: {}, output: [], callStack: [], backend: { analysisMode: "static", routeName: "NestJS controller", phase, direction: "internal", method, path, tasks: [], nextId: 1, findings } });
  };

  nodes.filter((item) => item.type === "ImportDeclaration").forEach((item) => {
    const moduleName = String(asNode(item.source).value ?? "module");
    const imported = list(item.specifiers).map((specifier) => {
      const importedName = asNode(asNode(specifier).imported ?? {});
      const localName = asNode(asNode(specifier).local ?? {});
      return String(importedName.name ?? importedName.value ?? localName.name ?? "default export");
    });
    add(item.loc?.start.line ?? 1, `NestJS import: ${moduleName}`, `This file imports ${imported.join(", ") || "symbols"} from “${moduleName}”. The imports provide decorators, guards, DTOs, or services; importing them does not run a request.`, "setup");
  });

  const classes = nodes.filter((item) => item.type === "ClassDeclaration" || item.type === "ClassExpression");
  let foundController = false;
  classes.forEach((classNode) => {
    const className = asNode(classNode.id ?? {}).name ?? "AnonymousController";
    const classDecorators = list(classNode.decorators).map((decorator) => decoratorInfo(decorator, source));
    const controller = classDecorators.find((decorator) => decorator.name === "Controller");
    const basePath = controller?.value ?? "";
    if (controller) {
      foundController = true;
      add(controller.line, `@Controller("${basePath}")`, `Nest registers ${className} as a controller. Its route methods are grouped under the “${joinPath(basePath, "")}” URL prefix.`, "route", "NESTJS", joinPath(basePath, ""));
    }
    const classGuards = classDecorators.filter((decorator) => decorator.name === "UseGuards").map((decorator) => decorator.value || "guard");
    if (classGuards.length) add(classDecorators.find((decorator) => decorator.name === "UseGuards")?.line ?? classNode.loc?.start.line ?? 1, "Controller guards applied", `@UseGuards(${classGuards.join(", ")}) applies these guards to the controller's routes. A guard decides whether a request may continue; this walkthrough does not call it or authenticate a user.`, "middleware", "AUTH", joinPath(basePath, ""), ["NestJS guard"]);

    list(asNode(classNode.body).body).forEach((member) => {
      const memberDecorators = list(member.decorators).map((decorator) => decoratorInfo(decorator, source));
      const routeDecorator = memberDecorators.find((decorator) => ["Get", "Post", "Put", "Patch", "Delete", "Options", "Head"].includes(decorator.name));
      const methodName = asNode(member.key ?? {}).name ?? asNode(member.key ?? {}).value ?? "handler";
      if (routeDecorator) {
        const method = routeDecorator.name.toUpperCase();
        const path = joinPath(basePath, routeDecorator.value);
        const guards = [...classGuards, ...memberDecorators.filter((decorator) => decorator.name === "UseGuards").map((decorator) => decorator.value || "guard")];
        const inputs = list(member.params).flatMap((parameter) => list(asNode(parameter).decorators)).map((decorator) => decoratorInfo(decorator, source));
        const dataSources = inputs.filter((input) => ["Body", "Param", "Query", "Headers", "Req"].includes(input.name));
        add(routeDecorator.line, `${method} ${path} → ${className}.${String(methodName)}()`, `@${routeDecorator.name} maps ${method} requests to “${path}” to this handler.${guards.length ? ` Guards run first: ${guards.join(", ")}.` : ""} The handler returns or forwards its result through NestJS; it is not executed here.`, "route", method, path, [...(guards.length ? ["guarded route"] : []), ...dataSources.map((item) => `reads @${item.name}()`)]);
        dataSources.forEach((input) => add(input.line, `Request data: @${input.name}()`, input.name === "Body" ? "@Body() extracts the request body and passes it to the handler parameter. Validate incoming data with a DTO or validation pipe before trusting it." : input.name === "Param" ? "@Param() extracts values from named URL path segments." : input.name === "Query" ? "@Query() extracts query-string values from the URL." : `@${input.name}() extracts request metadata for the handler.`, "validation", method, path));
        const methodStart = Number(member.start ?? 0);
        const methodEnd = Number(member.end ?? methodStart);
        const bodyNodes = nodes.filter((node) => Number(node.start ?? -1) >= methodStart && Number(node.end ?? -1) <= methodEnd);
        bodyNodes.forEach((call) => {
          if (call.type !== "CallExpression") return;
          const text = source.slice(Number(call.start ?? 0), Number(call.end ?? 0));
          const line = call.loc?.start.line ?? routeDecorator.line;
          if (/this\.[\w$]*Service\.[\w$]+\s*\(/.test(text)) add(line, "Controller calls a service", `The controller delegates work to a service method (${text}). Nest services usually hold business logic so controllers can focus on HTTP input and output. This call is not run.`, "mutation", method, path, ["service call"]);
          if (/\.status\s*\(\s*(401|403)\s*\)/.test(text)) add(line, "Authorization error response", "This handler contains a 401 or 403 response. The runtime condition that reaches this response is not evaluated.", "response", method, path);
          if (/\.status\s*\(\s*(\d{3})\s*\)/.test(text)) add(line, "Explicit HTTP status", `The handler explicitly sets HTTP ${text.match(/\.status\s*\(\s*(\d{3})/)?.[1]}.`, "response", method, path);
        });
      }
      if (member.type === "ClassMethod" || member.type === "ClassProperty" || member.type === "TSDeclareMethod") {
        const injections = member.type === "ClassMethod" && methodName === "constructor" ? list(member.params).map((parameter) => source.slice(Number(asNode(parameter).start ?? 0), Number(asNode(parameter).end ?? 0))) : [];
        injections.filter((param) => /private\s+readonly\s+\w+Service\s*:/.test(param)).forEach((param) => add(member.loc?.start.line ?? 1, "Service injected into controller", `Nest's dependency injection system supplies ${param.trim()} when it creates this controller. This keeps controllers and business logic in separate classes.`, "setup", "NESTJS", joinPath(basePath, "")));
      }
    });
  });

  nodes.filter((item) => item.type === "ClassDeclaration" && list(item.decorators).some((decorator) => decoratorInfo(decorator, source).name === "Injectable")).forEach((item) => {
    add(item.loc?.start.line ?? 1, `Injectable service ${asNode(item.id ?? {}).name ?? "class"}`, "@Injectable() marks this class for NestJS dependency injection. It is commonly used for services, guards, and repositories.", "setup", "NESTJS", "provider");
  });
  nodes.filter((item) => item.type === "ClassDeclaration" && list(item.decorators).some((decorator) => decoratorInfo(decorator, source).name === "Module")).forEach((item) => {
    add(item.loc?.start.line ?? 1, `NestJS module ${asNode(item.id ?? {}).name ?? "class"}`, "@Module() declares a feature boundary and can register controllers, providers, imports, and exports. Nest uses this metadata to assemble the application.", "setup", "NESTJS", "module");
  });

  const authPatterns: [RegExp, string, string, string][] = [
    [/\b(?:bcrypt|bcryptjs)\.(?:hash|hashSync)\s*\(/i, "Password hash created", "This code appears to hash a password. Password hashes are one-way values; CodeFlow does not calculate or store one.", "password hashing"],
    [/\b(?:bcrypt|bcryptjs)\.(?:compare|compareSync)\s*\(|\bargon2\.verify\s*\(/i, "Password check detected", "This call appears to compare submitted credentials with a stored password hash. The comparison result is not evaluated.", "password verification"],
    [/\bjwt\.sign\s*\(|\.signAsync\s*\(/i, "Token signing detected", "This code appears to create/sign a token. Claims, expiry, and the secret determine its behavior; no token is generated in this walkthrough.", "token creation"],
    [/\bjwt\.verify\s*\(|\.verifyAsync\s*\(/i, "Token verification detected", "This code appears to verify a token. Verification should validate its signature and expected claims; CodeFlow does not verify a real token.", "token verification"],
    [/@(?:UseGuards|Roles|Public)\s*\(/i, "Authorization decorator detected", "This decorator attaches guard or access-control metadata. To know the exact policy, inspect the referenced guard and metadata handler.", "authorization metadata"],
  ];
  source.split("\n").forEach((line, index) => {
    const match = authPatterns.find(([pattern]) => pattern.test(line));
    if (match) add(index + 1, match[1], match[2], "middleware", "AUTH", "authentication", [match[3]]);
    if (/\b(?:prisma\.|\.findOne\s*\(|\.findById\s*\(|\.create\s*\(|\.save\s*\(|\.query\s*\()/.test(line)) add(index + 1, "Database operation detected", "This line appears to read or write through a database client or repository. The query is not sent to a live database and its result is not known.", "mutation", "DATABASE", "database operation", ["database access"]);
    if (/\bValidationPipe\b|\bvalidate\s*\(/.test(line)) add(index + 1, "Validation step detected", "ValidationPipe or a validator checks incoming values against rules. Its success or error depends on the actual request data, which is not simulated.", "validation", "API", "validation");
  });

  if (!foundController && !nodes.some((item) => item.type === "ImportDeclaration" && String(asNode(item.source).value).startsWith("@nestjs/"))) throw new Error("This does not look like a NestJS controller or module. Paste a file that imports from @nestjs/* or uses a NestJS decorator.");
  if (!steps.length) throw new Error("NestJS was recognized, but this file has no controller, module, service, or authentication patterns CodeFlow can explain yet.");
  return steps.sort((a, b) => a.line - b.line);
}
