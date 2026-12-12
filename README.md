# CodeFlow

CodeFlow is a code-learning workspace for people who want to understand generated code. It has a manual JavaScript tracer and an HTML/CSS walkthrough with a responsive navbar preview.

## Stack

- Next.js App Router and TypeScript
- Tailwind CSS 4
- Monaco Editor
- Babel Parser
- Custom, bounded trace interpreter

## Start locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Current trace scope

Variable declarations, simple assignments, arithmetic and comparison expressions, object literals and property reads, named functions with parameters and return values, `if`/`else`, and `console.log()` are supported. The trace engine interprets the supported AST nodes itself; it does not evaluate pasted code with `eval` or execute arbitrary programs. Loops, imports, network access, and backend code are not supported in this milestone. The login/logout samples use mock values and do not authenticate real users.


## HTML and CSS explanations

The guide creates separate steps for elements, attributes, selectors, CSS declarations, and values. Common items have plain-language definitions; unfamiliar CSS is checked against the browser where possible and clearly labeled when it lacks a detailed local definition. The safe preview removes scripts and external resources.

The HTML/CSS analyzer also uses a generated W3C WebRef catalog. It currently includes 239 web platform elements and standards metadata for CSS properties, selectors, at-rules, functions, and value types. The catalog is loaded on demand from `public/webref-catalog.json` so it does not inflate the JavaScript bundle.

After updating `@webref/css` or `@webref/elements`, regenerate the local catalog with `npm run catalog:update`. WebRef provides standards definitions; CodeFlow combines those details with its beginner-friendly explanations. Unknown attributes, custom elements, custom CSS properties, browser-specific features, and framework classes can still require additional explanation or context.

## Express backend walkthrough

The Node.js backend mode simulates GET `/health`, GET `/api/tasks`, and valid/invalid POST `/api/tasks` for the included task API example. Other Express snippets use static analysis to explain common REST routes, middleware, request inputs, responses, database calls, and common password hashing, token, cookie, and session patterns. Static analysis identifies code patterns but does not determine runtime branch outcomes, validate real tokens, or query a database. CodeFlow never starts the pasted server or sends network requests.

The backend mode also includes guided login-success, login-failure, and logout simulations for snippets with recognized password-verification and auth-state patterns. They use mock credentials and illustrative token/session/cookie state, and do not run pasted handlers or authenticate real users. These scenarios are teaching simulations, not proof that the pasted implementation is secure or behaves exactly that way at runtime.

## React and TypeScript walkthrough

The React + TSX mode statically explains imports, interfaces/type aliases, component props, useState, event handlers, conditional JSX, and render updates. The UI behavior is simulated; pasted React code is not mounted or executed. Motion for React powers the stage and preview transitions. Install the declared package with `npm install motion` before running the app.

## SQL and mock database walkthrough

Database + SQL mode animates fixed in-memory `tasks` and `users` tables. It supports `SELECT` with `INNER JOIN` or `LEFT JOIN` between those tables, simple qualified `WHERE` conditions, `ORDER BY`, plus the existing `INSERT`, `UPDATE ... WHERE`, `DELETE ... WHERE`, and `CREATE TABLE` explanation. It highlights matching rows and shows joined query results. It does not connect to PostgreSQL or another database, and every analysis starts from the sample rows.

NestJS backend snippets are statically analyzed for `@Controller` route decorators, request parameter decorators such as `@Body()` and `@Param()`, guards, module/provider declarations, constructor-injected services, database calls, and common password/token patterns. The analyzer does not instantiate NestJS, invoke guards, or run routes.

## Shared visualizer event format

Every analyzer result is normalized into a `TraceEvent` containing a stable event id and order, source language and line, event type, explanation, captured state, animation scene/action, and evidence mode (`static-analysis`, `controlled-simulation`, or `ai-inference`). The existing panels continue to render their richer mode-specific snapshots while sharing this event envelope. The step panel labels whether a step is simulated or statically analyzed so future AI-generated inferences can be distinguished.

## Reader registry and automatic detection

The reader registry documents each current reader's coverage and routes detected snippets to the appropriate mode. Automatic detection recognizes the current SQL, HTML/CSS, React/TSX, Express, and JavaScript readers. NestJS is identified as not yet supported rather than being routed to an unrelated reader. Detection selects the reader; users still start the walkthrough by clicking that mode's analyze button. Recognition does not mean that every syntax pattern in that language is supported.

## AI code explanations

The workspace has an optional **Explain with AI** action. It sends the current editor snippet and selected language/framework to the server route at `/api/explain`. The server calls the OpenAI Responses API and requests structured steps; CodeFlow maps those steps onto its source-line highlighter, explanation panel, and AI walkthrough list. AI steps are labeled `ai-inference`; they are explanations, not execution traces.

To enable it, create `.env.local` in the project root, copy the values from `.env.example`, and replace `OPENAI_API_KEY` with an API key from the OpenAI API platform. Keep the key in `.env.local`; never add a `NEXT_PUBLIC_` prefix or paste the key into browser code. Restart `npm run dev` after changing environment values. The API key is not included in this repository. OpenAI API usage is billed separately from ChatGPT, and the submitted snippet is sent to the configured OpenAI API provider for the explanation.

This first integration uses one provider (OpenAI), a 20,000-character request limit, and the `gpt-4.1-mini` model by default. Set `OPENAI_MODEL` in `.env.local` to select another compatible model. CodeFlow validates the returned step shape and source line numbers before displaying them. Before making this endpoint public, add user authentication, request rate limits, and usage controls.
## Standalone TypeScript reader

The TypeScript workspace uses the TypeScript compiler parser to parse current TypeScript/TSX syntax and creates line-linked AST explanations for declarations, type forms, functions, classes, decorators, control flow, async syntax, JSX, and expressions. This is syntax reading, not project type-checking: imported packages and project configuration are not resolved, and code is not executed. The TypeScript package is a runtime dependency for the server-side parser.

The SQL manual simulator still supports only its documented subset and mock tables. **Explain with AI** can accept SQL in other dialects and asks the model to identify a likely dialect when the syntax makes that clear, or label it ambiguous. This is best-effort explanation, not a guarantee of complete coverage or dialect-correct execution for every SQL product/versions.