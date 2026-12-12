import { parse } from "@babel/parser";
import type { AuthScenario, BackendSnapshot, SimulatedTask, TraceStep } from "@/lib/trace";

export type BackendScenario = "health" | "list" | "create-valid" | "create-invalid" | AuthScenario;
type AstNode = { type: string; loc?: { start: { line: number } }; [key: string]: unknown };
const asNode = (value: unknown) => value as AstNode;

function collectNodes(root: unknown) {
  const result: AstNode[] = [];
  const visited = new Set<object>();
  const visit = (value: unknown) => {
    if (!value || typeof value !== "object" || visited.has(value)) return;
    visited.add(value);
    if (Array.isArray(value)) { value.forEach(visit); return; }
    const current = value as AstNode;
    if (typeof current.type === "string") result.push(current);
    for (const [key, child] of Object.entries(current)) {
      if (key !== "loc" && key !== "start" && key !== "end" && key !== "tokens" && key !== "comments") visit(child);
    }
  };
  visit(root);
  return result;
}

function routeFromCall(call: AstNode) {
  if (call.type !== "CallExpression") return null;
  const callee = asNode(call.callee);
  const object = asNode(callee.object);
  const property = asNode(callee.property);
  if (callee.type !== "MemberExpression" || !(["app", "router", "server"].includes(String(object.name)) || /routes?$/i.test(String(object.name))) || !["get", "post", "put", "patch", "delete", "options", "head"].includes(String(property.name).toLowerCase())) return null;
  const firstArg = Array.isArray(call.arguments) ? asNode(call.arguments[0]) : null;
  if (firstArg?.type !== "StringLiteral") return null;
  return { method: String(property.name).toUpperCase(), path: String(firstArg.value), line: call.loc?.start.line ?? 1, start: Number(call.start ?? 0), end: Number(call.end ?? 0) };
}

function lineOf(source: string, pattern: RegExp, fallback: number) {
  const index = source.split("\n").findIndex((line) => pattern.test(line));
  return index < 0 ? fallback : index + 1;
}

function explainExpressSource(source: string, nodes: AstNode[], routes: NonNullable<ReturnType<typeof routeFromCall>>[]): TraceStep[] {
  const steps: TraceStep[] = [];
  const lines = source.split("\n");
  const add = (line: number, title: string, explanation: string, phase: BackendSnapshot["phase"], method = "API", path = "Express application", findings: string[] = []) => {
    steps.push({ line, file: "javascript", kind: "backend", title, explanation, variables: {}, output: [], callStack: [], backend: { analysisMode: "static", phase, direction: "internal", method, path, tasks: [], nextId: 1, findings } });
  };

  nodes.filter((item) => item.type === "ImportDeclaration").forEach((item) => {
    const moduleName = String(asNode(item.source).value ?? "module");
    add(item.loc?.start.line ?? 1, `Import ${moduleName}`, `This file imports “${moduleName}”. CodeFlow records the dependency as part of the server's setup; it does not load or run the package.`, "setup");
  });

  const authSignals: { pattern: RegExp; title: string; explanation: string; finding: string }[] = [
    { pattern: /bcrypt\.(?:hash|hashSync)|argon2\.hash/i, title: "Password hashing detected", explanation: "This call appears to hash a password before storage. Hashing is one-way and is different from encrypting a password. The snippet is analyzed, not executed.", finding: "password hashing" },
    { pattern: /bcrypt\.(?:compare|compareSync)|argon2\.verify/i, title: "Password verification detected", explanation: "This call appears to compare a submitted password against a stored password hash. Its true/false result depends on runtime data and is not evaluated here.", finding: "password verification" },
    { pattern: /jwt\.sign|new\s+SignJWT/i, title: "Token creation detected", explanation: "This code appears to sign or create a token. The token's claims, expiry, and secret determine what it means; CodeFlow does not create a real token.", finding: "token creation" },
    { pattern: /jwt\.verify|jwt\.decode|jwtVerify/i, title: "Token handling detected", explanation: "This code appears to inspect or verify a token. Decoding alone does not prove a token is authentic; verification must check its signature and relevant claims.", finding: "token verification or decoding" },
    { pattern: /res\.cookie\s*\(/i, title: "Authentication cookie set", explanation: "The response writes a cookie. Its security depends on options such as httpOnly, secure, sameSite, expiry, and the application's deployment context.", finding: "cookie set" },
    { pattern: /res\.clearCookie\s*\(/i, title: "Authentication cookie cleared", explanation: "The response asks the browser to remove a cookie. Cookie name and options must match the cookie being cleared.", finding: "cookie cleared" },
    { pattern: /req\.session|session\s*\(/i, title: "Session handling detected", explanation: "This code appears to read or modify session state. Session persistence and cookie settings depend on the configured session store and middleware.", finding: "session handling" },
    { pattern: /\b(?:requireAuth|authenticate|isAuthenticated|authMiddleware|protect)\b/i, title: "Authentication middleware detected", explanation: "A function with an authentication-related name is used here. CodeFlow can identify the likely role from its name, but must inspect that function to know exactly what it checks.", finding: "auth middleware" },
    { pattern: /authorization\s*\]|headers?\s*\[\s*["']authorization|headers?\.authorization|Bearer\s+/i, title: "Bearer token read", explanation: "This line appears to read an Authorization header or Bearer token. The token is untrusted until its signature and claims are verified.", finding: "bearer token input" },
    { pattern: /refresh.?token/i, title: "Refresh token flow detected", explanation: "Refresh tokens are used to obtain new access tokens. Storage, rotation, expiry, and replay handling affect their security.", finding: "refresh token flow" },
    { pattern: /passport\.authenticate|oauth2?|openid|authorizationCode|callbackURL/i, title: "OAuth or identity-provider flow detected", explanation: "This appears related to external sign-in. Provider settings, redirect URI matching, state checks, and token exchange are not verified here.", finding: "OAuth or OpenID flow" },
    { pattern: /\b(?:mfa|2fa|totp|authenticator|one.?time.?password|otp)\b/i, title: "Multi-factor authentication detected", explanation: "This references a second factor or one-time code. Secret handling, expiry, replay prevention, and runtime verification are not evaluated.", finding: "multi-factor authentication" },
    { pattern: /\b(?:role|roles|permission|permissions|authorize|hasRole|canAccess)\b/i, title: "Role or permission check detected", explanation: "This appears to limit what an authenticated user may do. Authentication identifies a user; authorization determines what that user can access.", finding: "role or permission check" },
    { pattern: /password.?reset|reset.?password|email.?verification|verifyEmail|verificationToken/i, title: "Account recovery or verification detected", explanation: "This appears to handle account recovery or email verification. Recovery tokens should be unpredictable, short-lived, single-use, and checked safely.", finding: "account recovery or email verification" },
    { pattern: /rateLimit|rateLimiter|tooManyRequests|loginAttempts|failedAttempts/i, title: "Login throttling detected", explanation: "This appears to limit repeated requests or failed logins. Its thresholds and behavior across server instances are not evaluated.", finding: "login throttling" },
  ];
  lines.forEach((line, index) => {
    authSignals.filter((signal) => signal.pattern.test(line)).forEach((auth) => add(index + 1, auth.title, auth.explanation, "middleware", "AUTH", "authentication flow", [auth.finding]));

    if (/res\.status\s*\(\s*(401|403)\s*\)/.test(line)) add(index + 1, /401/.test(line) ? "401 Unauthorized response" : "403 Forbidden response", /401/.test(line) ? "The server returns HTTP 401, commonly used when authentication is missing or invalid." : "The server returns HTTP 403, commonly used when an authenticated user is not allowed to perform this action.", "response", "AUTH", "authentication flow");
    if (/req\.body|req\.params|req\.query/.test(line)) add(index + 1, "Request input read", "The route reads data from the request body, URL parameters, or query string. Treat these values as untrusted input and validate them before use.", "validation", "API", "request input");
    if (/\.safeParse\s*\(|\.parse\s*\(|validate\s*\(/.test(line) && /schema|validator|body|input|request/i.test(line)) add(index + 1, "Input validation call detected", "This line appears to pass request data through a validator or schema. The actual pass/fail result depends on the submitted data and is not simulated.", "validation", "API", "validation");
    if (/\b(?:prisma\.[\w]+\.(?:find|create|update|delete|upsert)|\.find(?:One|ById|Many)?\s*\(|\.create\s*\(|\.save\s*\(|\.update\s*\(|\.delete\s*\(|\.query\s*\(|\.execute\s*\()/.test(line)) add(index + 1, "Database operation detected", "This looks like a database read or write. CodeFlow marks the interaction point but does not connect to PostgreSQL or evaluate the query result.", "mutation", "DATABASE", "database operation");
    if (/res\.(?:json|send|end)\s*\(/.test(line)) add(index + 1, "API response sent", "This line sends a response to the client. The response body is determined by this code and any runtime values; CodeFlow does not execute the handler.", "response", "API", "response");
  });

  routes.forEach((route) => {
    const routeNodes = nodes.filter((item) => Number(item.start ?? -1) >= route.start && Number(item.end ?? -1) <= route.end);
    const routeText = source.slice(route.start, route.end);
    const hasAuthMiddleware = routeNodes.some((item) => item.type === "Identifier" && /auth|protect/i.test(String(item.name)));
    const requestParts = [/(?:req|request)\.body/.test(routeText) ? "body" : "", /(?:req|request)\.params/.test(routeText) ? "route parameters" : "", /(?:req|request)\.query/.test(routeText) ? "query parameters" : ""].filter(Boolean);
    const responseStatus = routeText.match(/\.status\s*\(\s*(\d{3})\s*\)/)?.[1];
    const findings = [hasAuthMiddleware ? "auth middleware attached" : "", requestParts.length ? `reads ${requestParts.join(", ")}` : "", /\b(?:prisma\.|\.query\s*\(|\.find\w*\s*\(|\.create\s*\()/.test(routeText) ? "database access" : ""].filter(Boolean);
    add(route.line, `${route.method} ${route.path} route registered`, `Express registers a ${route.method} endpoint at “${route.path}”.${hasAuthMiddleware ? " An auth-related middleware is attached before the handler." : ""}${requestParts.length ? ` The handler reads ${requestParts.join(", ")}.` : ""} This is a static reading; the route is not called.`, "route", route.method, route.path, findings);
    if (responseStatus) add(route.line, `Route sets HTTP ${responseStatus}`, `The route contains a response with status ${responseStatus}. CodeFlow finds the status in the source but does not determine which branch runs for a real request.`, "response", route.method, route.path, findings);
  });

  const middlewareNodes = nodes.filter((item) => item.type === "CallExpression" && asNode(asNode(item.callee).object).name === "app" && asNode(asNode(item.callee).property).name === "use");
  middlewareNodes.forEach((item) => {
    const line = item.loc?.start.line ?? 1;
    const code = lines[line - 1] ?? "";
    add(line, "Express middleware registered", /express\.json/.test(code) ? "express.json() parses JSON request bodies before route handlers. Registration sets up the pipeline; it does not parse a request until one arrives." : /cors\s*\(/i.test(code) ? "CORS middleware controls which browser origins may read responses. It does not authenticate users." : /cookieParser/i.test(code) ? "Cookie parsing middleware makes incoming cookie values available to later middleware and routes; cookies still require appropriate security settings." : /session\s*\(/i.test(code) ? "Session middleware loads or creates request session state. Its store and cookie options determine persistence and security." : "app.use() registers middleware that can inspect or modify a request before later handlers run.", "middleware");
  });

  steps.sort((a, b) => a.line - b.line);
  if (!steps.length) throw new Error("I recognized an Express file, but did not find routes, middleware, or common API/authentication operations to explain yet.");
  return steps;
}

/** Read an Express-like source file without simulating a specific request. */
export function explainExpressPatterns(source: string): TraceStep[] {
  const ast = parse(source, { sourceType: "unambiguous", plugins: ["jsx", "typescript"] });
  const nodes = collectNodes(ast.program);
  const routes = nodes.map(routeFromCall).filter((route): route is NonNullable<ReturnType<typeof routeFromCall>> => Boolean(route));
  return explainExpressSource(source, nodes, routes);
}
export function simulateExpressBackend(source: string, scenario: BackendScenario): TraceStep[] {
  const ast = parse(source, { sourceType: "unambiguous", plugins: ["jsx", "typescript"] });
  const nodes = collectNodes(ast.program);
  const routes = nodes.map(routeFromCall).filter((route): route is NonNullable<ReturnType<typeof routeFromCall>> => Boolean(route));
  const hasExpressImport = nodes.some((item) => item.type === "ImportDeclaration" && asNode(item.source).value === "express") || /require\s*\(\s*["']express["']\s*\)/.test(source);
  const taskRoute = routes.find((route) => route.method === "POST" && route.path === "/api/tasks");
  const listRoute = routes.find((route) => route.method === "GET" && route.path === "/api/tasks");
  const healthRoute = routes.find((route) => route.method === "GET" && route.path === "/health");
  if (!hasExpressImport) throw new Error("This Express reader needs an Express import. NestJS and other backend frameworks have separate readers.");
  if (!taskRoute || !listRoute || !healthRoute) return explainExpressSource(source, nodes, routes);

  const line = {
    import: lineOf(source, /import\s+express\s+from\s+["']express["']/, 1),
    app: lineOf(source, /const\s+app\s*=\s*express\s*\(/, 1),
    middleware: lineOf(source, /app\.use\s*\(\s*express\.json\s*\(/, 1),
    nextId: lineOf(source, /nextId\s*(?::\s*[^=]+)?=\s*1/, 1),
    tasks: lineOf(source, /const\s+tasks\s*(?::\s*[^=]+)?=\s*\[\]/, 1),
    health: healthRoute.line,
    list: listRoute.line,
    create: taskRoute.line,
    title: lineOf(source, /const\s+title\s*(?::\s*[^=]+)?=\s*typeof\s+req\.body/, taskRoute.line),
    validation: lineOf(source, /if\s*\(\s*!title\s*\)/, taskRoute.line),
    taskObject: lineOf(source, /const\s+task\s*(?::\s*[^=]+)?=\s*\{/, taskRoute.line),
    id: lineOf(source, /id\s*:\s*nextId\+\+/, taskRoute.line),
    push: lineOf(source, /tasks\.push\s*\(\s*task\s*\)/, taskRoute.line),
    errorHandler: lineOf(source, /app\.use\s*\(\s*\(\s*err\s*,/, taskRoute.line),
    port: lineOf(source, /const\s+PORT\s*(?::\s*[^=]+)?=\s*process\.env\.PORT/, taskRoute.line),
    listen: lineOf(source, /app\.listen\s*\(/, source.split("\n").length),
  };
  const valid = scenario === "create-valid";
  const body = scenario === "create-invalid" ? { title: "   " } : { title: "Ship release" };
  const normalizedTitle = typeof body.title === "string" ? body.title.trim() : "";
  const tasks: SimulatedTask[] = [];
  let nextId = 1;
  const steps: TraceStep[] = [];
  const add = (at: number, title: string, explanation: string, snapshot: BackendSnapshot) => {
    steps.push({ line: at, file: "javascript", kind: "backend", title, explanation, variables: { nextId, tasks: tasks.length }, output: [], callStack: [], backend: { ...snapshot, tasks: tasks.map((task) => ({ ...task })) } });
  };
  const state = (phase: BackendSnapshot["phase"], direction: BackendSnapshot["direction"], extras: Partial<BackendSnapshot> = {}): BackendSnapshot => ({ phase, direction, method: "POST", path: "/api/tasks", requestBody: body, tasks, nextId, ...extras });
  const requestMethod = scenario === "health" || scenario === "list" ? "GET" : "POST";
  const requestPath = scenario === "health" ? "/health" : "/api/tasks";
  const startupState = state("setup", "none", { method: requestMethod, path: requestPath, requestBody: requestMethod === "POST" ? body : {} });
  const registerServer = () => {
    add(line.import, "Express imported", "This import makes the Express package available under the name express. The server uses the package to create an app, parse JSON, register routes, and listen for requests.", startupState);
    add(line.app, "Express app created", "express() creates the server application object. The rest of the file configures this app.", startupState);
    add(line.middleware, "JSON middleware registered", "app.use() adds express.json() to the request pipeline. It will parse incoming JSON before a route handler runs; registration itself does not parse a request yet.", startupState);
    add(line.nextId, "Task IDs start at 1", "nextId is a mutable counter. Each successfully created task uses its current value, then ++ advances it for the next task.", startupState);
    add(line.tasks, "In-memory task list created", "tasks starts as an empty array in server memory. This demo does not use a database, so data disappears when the process restarts.", startupState);
    add(healthRoute.line, "GET /health route registered", "Express stores this route callback. It runs later only when a GET request arrives at /health.", startupState);
    add(listRoute.line, "GET /api/tasks route registered", "This callback is registered for later GET requests to /api/tasks. It reads the current tasks array when invoked.", startupState);
    add(taskRoute.line, "POST /api/tasks route registered", "This callback is registered for later POST requests to /api/tasks. It validates the request and creates a task when the title is valid.", startupState);
    add(line.errorHandler, "Error middleware registered", "This four-argument middleware handles errors passed through Express. It logs the error and sends HTTP 500 with a generic message; it does not handle the route's deliberate 400 validation response.", startupState);
    add(line.port, "Port is selected", "process.env.PORT lets the hosting environment choose a port. If PORT is missing, the || operator uses 3000.", startupState);
    add(line.listen, "Server starts listening", "app.listen() starts accepting HTTP requests on the chosen port. CodeFlow simulates that behavior without starting a real server.", startupState);
  };

  if (scenario === "health") {
    registerServer();
    add(healthRoute.line, "GET /health matched", "The browser sends a GET request to /health. Express finds this route and runs its callback.", state("route", "inbound", { method: "GET", path: "/health", requestBody: {} }));
    add(lineOf(source, /status\s*:\s*["']ok["']/, healthRoute.line), "Health response returned", "res.json() serializes this object as JSON and sends it with the default HTTP 200 status.", state("response", "inbound", { method: "GET", path: "/health", status: 200, requestBody: {}, responseBody: { status: "ok" } }));
    return steps;
  }

  if (scenario === "list") {
    registerServer();
    add(line.middleware, "JSON middleware runs for this request", "Middleware runs before the route. This GET request has no JSON body, so there is nothing to parse and req.body is not needed here.", state("middleware", "inbound", { method: "GET", path: "/api/tasks", requestBody: {} }));
    add(listRoute.line, "GET /api/tasks matched", "The method and URL match this route. The callback reads the current in-memory tasks array.", state("route", "internal", { method: "GET", path: "/api/tasks", requestBody: {} }));
    add(lineOf(source, /res\.json\s*\(\s*\{\s*data\s*:\s*tasks/, listRoute.line), "Task list returned", "The server wraps the current tasks array in a data field and sends it as JSON with HTTP 200.", state("response", "inbound", { method: "GET", path: "/api/tasks", status: 200, requestBody: {}, responseBody: { data: [] } }));
    return steps;
  }

  registerServer();
  add(taskRoute.line, "Browser sends POST /api/tasks", `A client submits ${JSON.stringify(body)} to http://localhost:3000/api/tasks. The request packet enters the Express server.`, state("request", "outbound"));
  add(line.middleware, "JSON body is parsed", `express.json() turns the request payload into req.body: ${JSON.stringify(body)}. The route can now read the submitted title.`, state("middleware", "internal"));
  add(taskRoute.line, "POST route matched", "Express matches both the POST method and /api/tasks path, then begins this route callback.", state("route", "internal"));
  add(line.title, "Title is cleaned up", `The code accepts title only when it is a string, then trim() removes surrounding whitespace. The resulting title is ${JSON.stringify(normalizedTitle)}.`, state("validation", "internal"));
  add(line.validation, valid ? "Validation passes" : "Validation rejects the request", valid ? "!title is false because the trimmed title contains text, so the route continues into task creation." : "!title is true because the trimmed title is empty. The handler returns immediately with HTTP 400; task creation and tasks.push() are skipped.", state("validation", "internal", valid ? {} : { status: 400, responseBody: { error: "title is required" } }));
  if (!valid) {
    add(line.validation, "400 response travels back", "res.status(400).json(...) sends the validation error to the client. The task array and nextId remain unchanged.", state("response", "inbound", { status: 400, responseBody: { error: "title is required" } }));
    return steps;
  }

  const task: SimulatedTask = { id: nextId++, title: normalizedTitle, completed: false, createdAt: "2026-12-01T12:00:00.000Z" };
  add(line.taskObject, "Task object is assembled", "The server creates a task record with a new id, the cleaned title, completed set to false, and a timestamp. The timestamp is illustrative in this simulation.", state("mutation", "internal", { responseBody: { data: task } }));
  tasks.push(task);
  add(line.push, "Task is added to memory", "tasks.push(task) stores the new task in this process's in-memory array. It is available to later GET requests, but would be lost when the server restarts.", state("mutation", "internal", { responseBody: { data: task } }));
  add(lineOf(source, /status\s*\(\s*201\s*\)/, taskRoute.line), "201 response is prepared", "HTTP 201 means a new resource was created. The response contains the new task inside a data field.", state("response", "inbound", { status: 201, responseBody: { data: task } }));
  add(line.push, "Response reaches the frontend", "The JSON response travels back to the browser. A frontend can append this task to its list, or send GET /api/tasks to reload the list.", state("frontend", "inbound", { status: 201, responseBody: { data: task } }));
  return steps;
}
