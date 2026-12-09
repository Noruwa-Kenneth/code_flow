"use client";

import Editor, { loader } from "@monaco-editor/react";
import type { editor } from "monaco-editor";

loader.config({ paths: { vs: "/monaco/vs" } });

type Props = {
  code: string;
  language: "javascript" | "html" | "css" | "typescript" | "sql";
  onCodeChange: (value: string) => void;
  onMount: (instance: editor.IStandaloneCodeEditor) => void;
};

export default function MonacoCodeEditor({ code, language, onCodeChange, onMount }: Props) {
  return (
    <Editor
      height="100%"
      language={language}
      theme="vs-dark"
      value={code}
      onChange={(value) => onCodeChange(value ?? "")}
      onMount={onMount}
      options={{
        automaticLayout: true,
        fontSize: 13,
        lineHeight: 24,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        padding: { top: 18, bottom: 18 },
        fontFamily: "'Cascadia Code', 'Fira Code', Consolas, monospace",
        tabSize: 2,
        roundedSelection: false,
        renderLineHighlight: "gutter",
        glyphMargin: true,
        overviewRulerBorder: false,
        lineNumbersMinChars: 3,
        wordWrap: "off",
      }}
    />
  );
}
