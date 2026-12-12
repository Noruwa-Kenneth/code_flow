import type { WorkspaceMode } from "@/types/workspace";

export type CourseLesson = {
  id: string;
  title: string;
  objective: string;
  walkthrough: string[];
  practice: string;
  code?: string;
  html?: string;
  css?: string;
};
export type CourseTrack = { title: string; scope: string; modules: { title: string; lessons: CourseLesson[] }[] };

// Authored examples are constrained to the corresponding CodeFlow reader or simulator.
export const courseCatalog: Record<WorkspaceMode, CourseTrack> = {
  javascript: {
    title: "JavaScript fundamentals",
    scope: "Step through values, decisions, functions, and arrays with the supported manual JavaScript reader.",
    modules: [
      { title: "Values and collections", lessons: [
        { id: "js-values", title: "Store and update values", objective: "Track declaration, arithmetic, reassignment, and the resulting output.", walkthrough: ["Read each declaration in order.", "Subtract purchase from the current balance.", "Inspect the reassigned value before it is logged."], practice: "Change the purchase to 35 and predict the remaining balance.", code: `let balance = 80;\nconst purchase = 25;\nbalance = balance - purchase;\nconsole.log(balance);` },
        { id: "js-arrays", title: "Read array indexes", objective: "Understand that JavaScript arrays are ordered and use zero-based indexes.", walkthrough: ["Start with an empty array.", "Assign values at indexes 0, 1, and 2.", "Read index 1 and compare it with the full array."], practice: "Add a fourth fruit at index 3 and log it.", code: `const fruits = [];\nfruits[0] = "mango";\nfruits[1] = "pear";\nfruits[2] = "orange";\nconsole.log(fruits[1]);` },
      ]},
      { title: "Control flow and functions", lessons: [
        { id: "js-branches", title: "Choose a branch with if/else", objective: "Evaluate a boolean comparison and identify the branch that executes.", walkthrough: ["Read score before the condition.", "Evaluate score >= 60.", "Follow the matching branch to its output."], practice: "Set score to 50 and explain why the other message appears.", code: `const score = 72;\nif (score >= 60) {\n  console.log("Pass");\n} else {\n  console.log("Try again");\n}` },
        { id: "js-functions", title: "Pass data through a function", objective: "Follow an argument into a parameter and a return value back to its caller.", walkthrough: ["addTax receives 50 as amount.", "The function calculates the total.", "The caller stores and prints the returned value."], practice: "Change the rate to 10% and predict the output.", code: `function addTax(amount) {\n  return amount * 1.08;\n}\nconst total = addTax(50);\nconsole.log(total);` },
      ]},
    ],
  },
  typescript: {
    title: "TypeScript fundamentals",
    scope: "Read TypeScript syntax and type relationships. This engine parses and explains source; it does not type-check external project dependencies or execute the program.",
    modules: [
      { title: "Describe and narrow values", lessons: [
        { id: "ts-annotations", title: "Annotate parameters and results", objective: "Distinguish compile-time type annotations from runtime values.", walkthrough: ["message is declared as a string.", "count describes the second parameter's accepted type.", "The return annotation states what the function promises to return."], practice: "Add a second number parameter and update the return expression.", code: `function repeat(message: string, count: number): string {\n  return message.repeat(count);\n}\nconst result: string = repeat("Hi", 2);` },
        { id: "ts-unions", title: "Narrow a union safely", objective: "See how a type guard narrows a value before using type-specific behavior.", walkthrough: ["value can be a string or a number.", "typeof checks which case is present.", "Each branch can safely use its narrowed value."], practice: "Add a boolean branch and return the word true or false.", code: `function describe(value: string | number): string {\n  if (typeof value === "number") {\n    return value.toFixed(2);\n  }\n  return value.toUpperCase();\n}` },
      ]},
      { title: "Model reusable data", lessons: [
        { id: "ts-interface", title: "Describe an object with an interface", objective: "Match object properties to a declared shape and pass that shape to a function.", walkthrough: ["Task defines required id and title properties.", "The object provides values that satisfy the interface.", "The function reads title through its typed parameter."], practice: "Add optional completed?: boolean and explain what optional means.", code: `interface Task {\n  id: number;\n  title: string;\n}\nconst task: Task = { id: 1, title: "Ship release" };\nfunction label(item: Task): string {\n  return item.title;\n}` },
        { id: "ts-generic", title: "Preserve a type with a generic", objective: "Explain how a generic function accepts different types while returning the same type it received.", walkthrough: ["T is a type parameter chosen at the call.", "The argument and return value share that type.", "The string and number calls keep their distinct types."], practice: "Call identity with a boolean and infer its result type.", code: `function identity<T>(value: T): T {\n  return value;\n}\nconst word = identity<string>("code");\nconst count = identity<number>(3);` },
      ]},
    ],
  },
  "html-css": {
    title: "Web foundations: HTML, CSS, and JavaScript",
    scope: "Build a small web page from semantic structure through responsive styling and a browser interaction. Preview JavaScript runs only in CodeFlow's restricted preview.",
    modules: [
      { title: "Structure and navigation", lessons: [
        { id: "web-outline", title: "Build a semantic page outline", objective: "Use document metadata and semantic regions to communicate a page's structure.", walkthrough: ["The doctype selects standards mode.", "The head contains metadata; the body contains visible content.", "header, main, article, and footer name distinct page roles."], practice: "Add a navigation landmark with links to two sections.", html: `<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Field Notes</title>\n</head>\n<body>\n  <header><h1>Field Notes</h1></header>\n  <main><article><h2>First entry</h2><p>A short observation.</p></article></main>\n  <footer>Written for curious readers</footer>\n</body>\n</html>`, css: `body { max-width: 48rem; margin: 2rem auto; padding: 0 1rem; font: 1rem/1.6 system-ui; }\nheader, main, footer { padding: 1rem; }\narticle { border-block-start: 1px solid #94a3b8; }` },
        { id: "web-lists-links", title: "Organize related items and link to them", objective: "Choose a list for related content and an anchor for navigation to a destination.", walkthrough: ["The anchor href points to the menu id.", "The unordered list groups items without implying ranking.", "The browser can navigate to the matching fragment target."], practice: "Add a fourth menu item and a link back to the page heading.", html: `<nav aria-label="Primary"><a href="#menu">Browse the menu</a></nav>\n<main><h1 id="top">Weekend menu</h1>\n<ul id="menu"><li>Soup</li><li>Rice</li><li>Fruit</li></ul>\n<a href="#top">Back to top</a></main>`, css: `nav { padding: 1rem; background: #e2e8f0; }\na { color: #14532d; }\nli { margin-block: .5rem; }` },
      ]},
      { title: "Style and interact", lessons: [
        { id: "web-box-model", title: "Inspect the CSS box model", objective: "Relate content, padding, border, and margin to an element's size and spacing.", walkthrough: ["The class selector matches the article.", "Padding adds space inside its border.", "With border-box, the declared width includes padding and border."], practice: "Increase padding to 24px and inspect how the content area changes.", html: `<article class="card"><h1>Trail guide</h1><p>Pack water before leaving.</p></article>`, css: `* { box-sizing: border-box; }\n.card { width: 320px; padding: 16px; border: 2px solid #65a30d; margin: 24px; border-radius: 12px; }\n.card h1 { margin-block-start: 0; }` },
        { id: "web-grid-media", title: "Adapt a grid for small screens", objective: "Explain how CSS Grid tracks and a media query change the layout at a breakpoint.", walkthrough: ["repeat creates three equal grid columns.", "gap controls space between tracks.", "The media query switches to one column when the viewport is narrow."], practice: "Change the breakpoint, then compare the desktop and mobile preview widths.", html: `<main class="gallery"><article>Map</article><article>Compass</article><article>Water</article></main>`, css: `.gallery { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }\n.gallery article { padding: 24px; background: #d9f99d; border-radius: 10px; }\n@media (max-width: 600px) { .gallery { grid-template-columns: 1fr; } }` },
        { id: "web-dom-event", title: "Update the page after a click", objective: "Connect a DOM event to a small visible state update.", walkthrough: ["querySelector finds the output and button nodes.", "addEventListener waits for a click.", "The handler increments the number and updates textContent."], practice: "Add a second button that decrements the number without going below zero.", html: `<main><p>Items: <output id="count">0</output></p><button id="add" type="button">Add one</button></main>`, css: `body { font: 1.1rem system-ui; padding: 2rem; }\nbutton { padding: .7rem 1rem; cursor: pointer; }`, code: `let count = 0;\nconst output = document.querySelector("#count");\ndocument.querySelector("#add").addEventListener("click", () => {\n  count += 1;\n  output.textContent = String(count);\n});` },
      ]},
    ],
  },
  react: {
    title: "React + TypeScript interface patterns",
    scope: "Study components, typed props, state, and event-driven rendering. The visualizer simulates these patterns; it does not mount pasted components.",
    modules: [
      { title: "Components and props", lessons: [
        { id: "react-component", title: "Read a function component", objective: "Identify a component function, its returned JSX, and JavaScript expressions embedded in markup.", walkthrough: ["Capitalized function names are used as React components.", "JSX describes the elements returned for rendering.", "Braces insert the name value into the heading."], practice: "Add a paragraph that includes the same name prop.", code: `type WelcomeProps = { name: string };\nfunction Welcome({ name }: WelcomeProps) {\n  return <h1>Hello, {name}</h1>;\n}\n<Welcome name="Ada" />;` },
        { id: "react-props", title: "Pass data through typed props", objective: "Follow a value from a parent JSX attribute to a child's typed parameter.", walkthrough: ["TaskLabelProps declares the child's input.", "The parent supplies title as a JSX prop.", "The child renders the value it receives."], practice: "Add a boolean completed prop and render a completion label.", code: `type TaskLabelProps = { title: string };\nfunction TaskLabel({ title }: TaskLabelProps) {\n  return <span>{title}</span>;\n}\nfunction App() {\n  return <TaskLabel title="Review pull request" />;\n}` },
      ]},
      { title: "State and rendered branches", lessons: [
        { id: "react-state", title: "Update state with useState", objective: "Explain how a state setter requests a render using the next state value.", walkthrough: ["useState initializes count to zero.", "The event handler asks React to store count + 1.", "React renders the button label from the updated state."], practice: "Add a reset control that sets the count to zero.", code: `import { useState } from "react";\nfunction Counter() {\n  const [count, setCount] = useState(0);\n  return <button onClick={() => setCount(count + 1)}>Count: {count}</button>;\n}` },
        { id: "react-conditional", title: "Render from a boolean condition", objective: "Trace state into a conditional expression and identify which UI label is selected.", walkthrough: ["isSignedIn starts as false.", "The conditional expression chooses the sign-in label.", "Clicking requests the opposite state for the next render."], practice: "Add a status paragraph that changes with isSignedIn.", code: `import { useState } from "react";\nfunction AccountStatus() {\n  const [isSignedIn, setIsSignedIn] = useState(false);\n  return <button onClick={() => setIsSignedIn(!isSignedIn)}>{isSignedIn ? "Sign out" : "Sign in"}</button>;\n}` },
      ]},
    ],
  },
  backend: {
    title: "Node.js backend and API patterns",
    scope: "Read Express and NestJS source patterns and simulate selected request flows with mock data. CodeFlow does not start servers or connect to real services.",
    modules: [
      { title: "Requests, routes, and middleware", lessons: [
        { id: "api-route", title: "Match a request to an Express route", objective: "Identify the method, path, handler, and response for a route declaration.", walkthrough: ["Express registers GET /health.", "A matching request enters the handler.", "res.json sends a JSON response; CodeFlow does not open a network server."], practice: "Add a GET /version handler that responds with a version string.", code: `import express from "express";\nconst app = express();\napp.get("/health", (_req, res) => {\n  res.json({ status: "ok" });\n});` },
        { id: "api-json-middleware", title: "Follow JSON parsing middleware", objective: "Explain how middleware makes parsed JSON available to a later handler.", walkthrough: ["express.json() creates middleware.", "app.use registers it before the route.", "The route can read the parsed body from req.body."], practice: "Move app.use below the route and explain why middleware order matters.", code: `import express from "express";\nconst app = express();\napp.use(express.json());\napp.post("/api/echo", (req, res) => {\n  res.status(200).json({ received: req.body });\n});` },
      ]},
      { title: "Validate and protect operations", lessons: [
        { id: "api-validation", title: "Reject invalid request data", objective: "Locate the validation guard, its early return, and the later success response in the route source.", walkthrough: ["The handler reads untrusted title data from the request body.", "An empty title takes the return 400 branch before the creation statements.", "The later statements describe the 201 success path; this source reader does not evaluate a real request."], practice: "For title values empty string and \"Ship release\", mark which response branch the source is designed to take.", code: `import express from "express";\nconst app = express();\napp.use(express.json());\nconst tasks = [];\napp.post("/api/tasks", (req, res) => {\n  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";\n  if (!title) return res.status(400).json({ error: "title is required" });\n  const task = { id: tasks.length + 1, title, completed: false };\n  tasks.push(task);\n  return res.status(201).json({ data: task });\n});` },
        { id: "api-authz", title: "Separate authentication from authorization", objective: "Distinguish identifying a signed-in user from checking whether the user has permission.", walkthrough: ["requireAuth checks that a user exists on the request.", "requireAdmin checks a role after identity is known.", "The route handler is reached only when middleware continues."], practice: "Label the 401 and 403 cases and explain what each response communicates.", code: `function requireAuth(req, res, next) {\n  if (!req.user) return res.status(401).json({ error: "Sign in required" });\n  next();\n}\nfunction requireAdmin(req, res, next) {\n  if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });\n  next();\n}\napp.delete("/api/users/:id", requireAuth, requireAdmin, removeUser);` },
      ]},
    ],
  },
  sql: {
    title: "SQL and relational data basics",
    scope: "Visualize supported statements against CodeFlow's mock tasks and users tables. No SQL statement is sent to an actual database; other dialect features are outside the simulator's guaranteed coverage.",
    modules: [
      { title: "Read and filter rows", lessons: [
        { id: "sql-select", title: "Choose result columns with SELECT", objective: "Relate the SELECT list to the columns displayed in the result set.", walkthrough: ["FROM chooses the tasks table.", "SELECT projects id, title, and completed into the result.", "Reading rows does not mutate the table."], practice: "Remove id from the SELECT list and compare the visible result columns.", code: `SELECT id, title, completed\nFROM tasks;` },
        { id: "sql-where-order", title: "Filter rows and sort the result", objective: "Treat WHERE filtering and ORDER BY sorting as separate query operations.", walkthrough: ["WHERE keeps rows whose completed value is false.", "ORDER BY arranges the matching rows by id.", "Neither clause edits stored task rows."], practice: "Change false to true and identify which seeded task matches.", code: `SELECT id, title, completed\nFROM tasks\nWHERE completed = false\nORDER BY id;` },
      ]},
      { title: "Relate and change rows", lessons: [
        { id: "sql-join", title: "Join tasks to their owners", objective: "Explain how matching foreign and primary keys combine columns from two tables.", walkthrough: ["tasks.user_id refers to users.id in the seeded data.", "INNER JOIN keeps records with matching keys.", "The projection returns selected fields from both sources."], practice: "Inspect the join condition and predict which user's name appears for task 3.", code: `SELECT t.id, t.title, u.name\nFROM tasks t\nINNER JOIN users u ON t.user_id = u.id\nORDER BY t.id;` },
        { id: "sql-mutations", title: "Compare INSERT, UPDATE, and DELETE", objective: "Distinguish adding a row, changing matched rows, and removing matched rows.", walkthrough: ["INSERT adds a task to the simulated table.", "UPDATE changes completed only where id equals 1.", "DELETE removes only the row whose id equals 3."], practice: "Run each statement separately and inspect the mock table after every change.", code: `INSERT INTO tasks (title, completed) VALUES ('Write tests', false);\nUPDATE tasks SET completed = true WHERE id = 1;\nDELETE FROM tasks WHERE id = 3;` },
      ]},
    ],
  },
};
