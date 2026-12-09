import { cpSync, existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const source = resolve("node_modules/monaco-editor/min/vs");
const destination = resolve("public/monaco/vs");

if (!existsSync(source)) {
  console.error("Monaco assets were not found. Run npm install first.");
  process.exitCode = 1;
} else {
  mkdirSync(resolve("public/monaco"), { recursive: true });
  cpSync(source, destination, {
    recursive: true,
    filter: (path) => !path.endsWith(".map"),
  });
  console.log("Copied Monaco editor assets into public/monaco/vs.");
}
