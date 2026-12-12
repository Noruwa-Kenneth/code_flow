export const htmlCourseModules = [
  { title: "Web Development Foundations", topics: ["Understanding the Web and HTML", "Setting Up Your HTML Workspace", "Creating Your First Web Document", "Understanding Markup and Document Elements", "Working with Element Properties"] },
  { title: "Text and Content Authoring", topics: ["Creating Page Headings", "Writing and Structuring Text", "Enhancing Text Presentation", "Displaying Quotes and References", "Adding Notes to HTML Documents", "Presenting Code and Technical Text", "Writing Clean and Consistent Markup"] },
  { title: "Visual Design Foundations", topics: ["Applying Inline Presentation Rules", "Working with Web Color Systems", "Connecting HTML with CSS"] },
  { title: "Navigation and Resource Linking", topics: ["Creating Navigable Links", "Organizing Local and External Resources", "Adding Website Identity Icons"] },
  { title: "Media and Content Organization", topics: ["Embedding Images in Web Documents", "Configuring Browser Page Information", "Presenting Data in Structured Grids", "Building Ordered and Unordered Collections", "Understanding Display and Flow Behavior", "Grouping Content with Layout Containers"] },
  { title: "Element Identification and Semantics", topics: ["Reusing Styles with Element Classes", "Targeting Unique Elements with Identifiers", "Using Universal Element Properties", "Building Meaningful Document Structures"] },
  { title: "Interactive Web Components", topics: ["Creating Actionable Interface Controls", "Embedding External Web Content", "Connecting Scripts to Web Documents", "Building Native Dialog Interfaces"] },
  { title: "Layout and Responsive Development", topics: ["Managing Document Metadata and Resources", "Structuring Multi-Section Page Layouts", "Adapting Interfaces to Different Screens", "Creating Expandable Content Sections"] },
  { title: "Characters and Language Support", topics: ["Displaying Reserved and Special Characters", "Working with Mathematical and Technical Symbols", "Rendering Modern Emoji Characters", "Understanding Text Encoding Standards", "Supporting Multiple Languages in Web Pages"] },
  { title: "Web Quality and Optimization", topics: ["Encoding URLs and Special Characters", "Improving Web Document Performance", "Preparing Pages for Search Engines"] },
  { title: "Practical Development Challenges", topics: ["Challenge 01: Build a Personal Webpage", "Challenge 02: Create a Quote Showcase", "Challenge 03: Develop a Personal Interest Page", "Challenge 04: Design a User Profile Component", "Challenge 05: Build a Structured Website Layout"] },
] as const;

export function getHtmlCourseTopicNumber(moduleIndex: number, topicIndex: number) {
  return htmlCourseModules.slice(0, moduleIndex).reduce((count, module) => count + module.topics.length, 0) + topicIndex + 1;
}

export function createHtmlLessonSnippet(title: string) {
  const text = title.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const topic = title.toLowerCase();
  let element = `<p class="lesson-copy">This lesson introduces ${text.toLowerCase()} through a small, editable example.</p>`;
  if (/heading|personal webpage|multi-section|layout/.test(topic)) element = `<header class="lesson-header"><h1>${text}</h1><p>A clear page starts with meaningful structure.</p></header><main><section><h2>Page section</h2><p>Content belongs inside a section that describes its purpose.</p></section></main>`;
  else if (/quote|reference/.test(topic)) element = `<figure class="lesson-quote"><blockquote>Good markup gives every piece of content a clear meaning.</blockquote><figcaption>— CodeFlow lesson</figcaption></figure>`;
  else if (/image|media/.test(topic)) element = `<figure class="lesson-card"><div class="lesson-image" role="img" aria-label="Decorative gradient image"></div><figcaption>${text}</figcaption></figure>`;
  else if (/link|navigable|resource/.test(topic)) element = `<nav aria-label="Lesson navigation"><a href="#lesson-content">Open the lesson content</a></nav><section id="lesson-content"><h1>${text}</h1><p>This link points to a section in the same page.</p></section>`;
  else if (/list|collection/.test(topic)) element = `<h1>${text}</h1><ul><li>Plan the content</li><li>Choose meaningful elements</li><li>Check the result</li></ul>`;
  else if (/grid|data|structured/.test(topic)) element = `<h1>${text}</h1><table><thead><tr><th>Element</th><th>Purpose</th></tr></thead><tbody><tr><td>header</td><td>Introductory content</td></tr><tr><td>main</td><td>Primary page content</td></tr></tbody></table>`;
  else if (/button|actionable|interactive|dialog/.test(topic)) element = `<h1>${text}</h1><button type="button" id="lesson-action">Try the control</button><p id="lesson-result" aria-live="polite">The button is ready.</p>`;
  else if (/code|technical/.test(topic)) element = `<h1>${text}</h1><p>Use <code>&lt;code&gt;</code> for short code such as <code>const count = 3;</code>.</p><pre><code>function greet(name) {\n  return \`Hello, \${name}!\`;\n}</code></pre>`;
  else if (/emoji|language|character|symbol|encoding|reserved|special/.test(topic)) element = `<h1>${text}</h1><p lang="en">Text, symbols (©, →, ∑), emoji (🌱), and multilingual writing (こんにちは) are represented as Unicode characters.</p>`;
  else if (/semantic|meaningful|document structure|markup/.test(topic)) element = `<header><h1>${text}</h1></header><main><article><h2>A meaningful article</h2><p>Use elements that describe the role of their content.</p></article></main><footer>Page footer</footer>`;
  else if (/class|identifier|properties/.test(topic)) element = `<h1 class="lesson-title">${text}</h1><p id="lesson-note" class="lesson-copy">Classes can be reused; an ID identifies one element.</p>`;
  else element = `<h1>${text}</h1><p class="lesson-copy">This editable page demonstrates ${text.toLowerCase()}.</p><div class="lesson-card"><strong>Inspect the markup</strong><span>Then follow its matching styles, one step at a time.</span></div>`;

  const css = `:root { font-family: system-ui, sans-serif; color: #172033; background: #f3f6fb; }\nbody { margin: 0; padding: 32px; }\nmain, .lesson-header, .lesson-card, .lesson-quote, nav { max-width: 680px; margin: 0 auto 20px; }\nh1, h2 { color: #294c2b; }\np, li, figcaption { line-height: 1.7; }\n.lesson-card, .lesson-quote, section { padding: 20px; border: 1px solid #dce5dc; border-radius: 14px; background: white; }\n.lesson-card { display: grid; gap: 8px; }\n.lesson-image { height: 150px; border-radius: 10px; background: linear-gradient(135deg, #b8f27c, #7dd3fc); }\na, button { color: #294c2b; }\nbutton { padding: 10px 16px; border: 0; border-radius: 8px; background: #b8f27c; cursor: pointer; }\ntable { border-collapse: collapse; background: white; }\nth, td { padding: 10px; border: 1px solid #dce5dc; }\n@media (max-width: 600px) { body { padding: 18px; } }`;
  const javascript = /button|actionable|interactive|dialog/.test(topic)
    ? `const button = document.querySelector("#lesson-action");\nconst result = document.querySelector("#lesson-result");\n\nbutton.addEventListener("click", () => {\n  result.textContent = "The click event updated this message.";\n});`
    : "";

  return { html: `<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>${text}</title>\n</head>\n<body>\n${element}\n</body>\n</html>`, css, javascript };
}
