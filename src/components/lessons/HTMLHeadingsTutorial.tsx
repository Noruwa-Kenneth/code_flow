"use client";

type HTMLHeadingsTutorialProps = {
  onLoadCode: (code: string, lesson: "headings" | "text" | "quotes" | "formatting" | "colors" | "links" | "resources" | "favicon", css?: string, lessonNote?: string, exampleLanguage?: string) => void;
};

export const htmlHeadingLessonCode = `<h1>Heading 1</h1>
<h2>Heading 2</h2>
<h3>Heading 3</h3>
<h4>Heading 4</h4>
<h5>Heading 5</h5>
<h6>Heading 6</h6>`;

export const htmlTextLessonCode = `<main>
  <h1>Welcome to My Website!</h1>
  <p>Hello! My name is Alex.</p>
  <p>I am learning HTML and building my first webpage.</p>
</main>`;

export const htmlQuotesLessonCode = `<main>
  <h1>Displaying Quotes and References</h1>
  <blockquote>Life is like riding a bicycle. To keep your balance, you must keep moving.</blockquote>
  <p>My teacher always says: <q>Practice makes progress.</q></p>
</main>`;

export const htmlFormattingLessonCode = `<main>
  <h1>Enhancing Text Presentation</h1>
  <p>Use <b>bold</b> and <strong>important</strong> text.</p>
  <p>Use <i>italic</i> and <em>emphasis</em>.</p>
</main>`;

export const htmlFormattingLessonCss = `main { max-width: 760px; margin: 0 auto; padding: 24px; font-family: Arial, sans-serif; }`;

export const htmlColorsLessonCode = `<main>
  <h1>Colors</h1>
  <p style="color: RoyalBlue; background: AliceBlue;">Named colors example</p>
  <div style="background: rgb(40, 130, 210); color: white; padding: 12px;">RGB example</div>
</main>`;

export const htmlColorsLessonCss = `main { max-width: 760px; margin: 0 auto; padding: 24px; font-family: Arial, sans-serif; }`;

export const htmlLinksLessonCode = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Understanding HTML Links</title>
</head>
<body>
  <h1>Understanding HTML Links</h1>

  <!-- 1. Basic hyperlink -->
  <h2>1. Basic Hyperlink</h2>
  <p>
    <a href="https://www.example.com">
      Visit Example
    </a>
  </p>

  <!-- 2. External website links -->
  <h2>2. External Website Links</h2>
  <p>
    Learn HTML from
    <a href="https://www.example.com/learn-html">
      Example HTML Guide
    </a>.
  </p>

  <p>
    Explore web development at
    <a href="https://www.example.com/web-docs">
      Example Web Docs
    </a>.
  </p>

  <!-- 3. Open a link in a new tab -->
  <h2>3. Open a Link in a New Tab</h2>
  <a
    href="https://www.example.com/web-docs"
    target="_blank"
    rel="noopener noreferrer">
    Visit Example Web Docs
  </a>

  <!-- 4. Internal website navigation -->
  <h2>4. Internal Website Navigation</h2>
  <nav aria-label="Main navigation">
    <a href="/index.html">Home</a>
    <a href="/about.html">About</a>
    <a href="/services.html">Services</a>
    <a href="/contact.html">Contact</a>
  </nav>

  <!-- 5. Image as a link -->
  <h2>5. Image as a Link</h2>
  <a href="https://www.example.com">
    <img
      src="/images/company-logo.svg"
      alt="Nova Creative Studio logo"
      width="180">
  </a>

  <!-- 6. Link to a section -->
  <h2>6. Jump to a Section</h2>
  <a href="#services">Go to Services</a>

  <h2 id="services">Our Services</h2>
  <p>
    We provide web design and development services.
  </p>

  <!-- 7. Email link -->
  <h2>7. Send an Email</h2>
  <p>
    <a href="mailto:hello@example.com">
      Send Us an Email
    </a>
  </p>

  <!-- 8. Email link with subject -->
  <h2>8. Email with a Subject</h2>
  <p>
    <a href="mailto:hello@example.com?subject=Website%20Enquiry">
      Contact Our Team
    </a>
  </p>

  <!-- 9. Telephone link -->
  <h2>9. Telephone Link</h2>
  <p>
    <a href="tel:+2348012345678">
      Call Our Office
    </a>
  </p>

  <!-- 10. Download a file -->
  <h2>10. Download a File</h2>
  <p>
    <a href="/files/company-profile.pdf" download>
      Download Company Profile
    </a>
  </p>

</body>
</html>`;

export const htmlLinksLessonCss = `body { max-width: 760px; margin: 0 auto; padding: 24px; color: #202938; background: #f7f8fc; font: 16px/1.6 Arial, sans-serif; }
h1 { color: #5b35b1; }
h2 { margin-top: 24px; color: #334155; }
nav { display: flex; flex-wrap: wrap; gap: 10px; padding: 14px; border-radius: 10px; background: #ede9fe; }
a { color: #315fbd; }
#services { padding: 12px; border-left: 4px solid #36a789; border-radius: 8px; background: #eefaf6; }`;

export const htmlResourcesLessonCode = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Understanding HTML File Paths</title>
</head>
<body>
  <h1>Understanding HTML File Paths</h1>

  <h2>1. Relative path: image in a folder</h2>
  <img src="images/logo.svg" alt="Apex Web Studio logo" width="160">

  <h2>2. Relative path: another HTML page</h2>
  <p><a href="pages/about.html">Open the About page</a></p>

  <h2>3. Relative path: a local document</h2>
  <p><a href="files/company-profile.pdf">View the company profile PDF</a></p>

  <h2>4. Absolute URL: an external website</h2>
  <p><a href="https://www.example.com/">Visit Example.com</a></p>

  <h2>5. Root-relative path</h2>
  <img src="/images/company-logo.svg" alt="Nova Creative Studio logo" width="160">

  <h2>6. Move into a nested folder</h2>
  <p><a href="pages/account/profile.html">Open the nested profile page</a></p>

  <h2>7. Common file path mistakes</h2>
  <p>A path must match the real folder name, file name, letter case, and location of the HTML file.</p>

  <h3>Mistake: incorrect folder name</h3>
  <pre><code>&lt;img src="image/logo.svg" alt="Logo"&gt;</code></pre>
  <p>Correct path:</p>
  <pre><code>&lt;img src="images/logo.svg" alt="Logo"&gt;</code></pre>

  <h3>Mistake: incorrect file name or extension</h3>
  <pre><code>&lt;img src="images/logo.png" alt="Logo"&gt;</code></pre>
  <p>The actual file is logo.svg, so use:</p>
  <pre><code>&lt;img src="images/logo.svg" alt="Logo"&gt;</code></pre>

  <h3>Mistake: forgetting to move up from a nested page</h3>
  <p>From pages/about.html, this path points to the wrong location:</p>
  <pre><code>&lt;img src="images/logo.svg" alt="Logo"&gt;</code></pre>
  <p>Move up one folder with ../:</p>
  <pre><code>&lt;img src="../images/logo.svg" alt="Logo"&gt;</code></pre>

  <h3>Mistake: using the wrong number of parent folders</h3>
  <p>From pages/account/profile.html, move up two levels:</p>
  <pre><code>&lt;img src="../../images/logo.svg" alt="Logo"&gt;</code></pre>

  <h2>8. Complete demo project structure</h2>
  <p>These are the files used by this lesson. Paths in each HTML file are written relative to that file's location.</p>
  <pre><code>public/
├── index.html
├── images/
│   ├── logo.svg
│   └── company-logo.svg
├── files/
│   └── company-profile.pdf
└── pages/
    ├── about.html
    └── account/
        └── profile.html</code></pre>

  <p>Open the About page and the nested Profile page to compare ../ and ../../. Check every path against the project structure before using it.</p>
</body>
</html>`;

export const htmlResourcesLessonCss = `body { max-width: 720px; margin: auto; padding: 24px; font: 15px/1.6 Arial, sans-serif; color: #202938; }`;

export const htmlFaviconLessonCode = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>CodeFlow Website</title>

  <!-- The real favicon used by this CodeFlow demo -->
  <link rel="icon" type="image/svg+xml" href="/icons/favicon.svg">
</head>
<body>
  <main>
    <h1>Adding Website Identity Icons</h1>

    <section>
      <h2>1. What is a favicon?</h2>
      <p>A favicon is the small image associated with a website. It can appear in browser tabs, bookmarks, browser history, and other browser interfaces.</p>
      <p>This page uses the CodeFlow symbol as its browser icon. Check the browser tab when the preview is running.</p>
    </section>

    <section>
      <h2>2. Add a favicon in the document head</h2>
      <p>The link element belongs inside the head. Its rel attribute identifies the resource as the page icon.</p>
      <pre><code>&lt;link rel="icon" type="image/svg+xml" href="/icons/favicon.svg"&gt;</code></pre>
      <ul>
        <li><code>link</code> connects the document to an external resource.</li>
        <li><code>rel="icon"</code> identifies that resource as the favicon.</li>
        <li><code>type</code> describes the image format.</li>
        <li><code>href</code> gives the path to the icon file.</li>
      </ul>
    </section>

    <section>
      <h2>3. Organize the icon file</h2>
      <p>A favicon can live in the project root or in a dedicated folder. This demo keeps it in the icons folder.</p>
      <pre><code>public/
├── index.html
└── icons/
    └── favicon.svg</code></pre>
      <p>Because this example uses a root-relative path, the browser looks for the icon at /icons/favicon.svg.</p>
    </section>

    <section>
      <h2>4. Common favicon formats</h2>
      <h3>PNG</h3>
      <p>PNG supports transparency and is widely supported. Use this when your project contains a PNG icon:</p>
      <pre><code>&lt;link rel="icon" type="image/png" href="icons/favicon.png"&gt;</code></pre>

      <h3>SVG</h3>
      <p>SVG is a vector format that can stay sharp at different sizes. This is the format used by the working demo above:</p>
      <pre><code>&lt;link rel="icon" type="image/svg+xml" href="/icons/favicon.svg"&gt;</code></pre>

      <h3>ICO</h3>
      <p>ICO is a traditional favicon format supported by browsers:</p>
      <pre><code>&lt;link rel="icon" href="favicon.ico"&gt;</code></pre>
      <p>Only use a path when the matching icon file exists in that location.</p>
    </section>

    <section>
      <h2>5. Provide multiple icon sizes</h2>
      <p>You can provide different PNG dimensions so browsers and devices can choose a suitable version. The sizes value describes the dimensions of the image file.</p>
      <pre><code>&lt;link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png"&gt;

&lt;link rel="icon" type="image/png" sizes="16x16" href="icons/favicon-16.png"&gt;</code></pre>
      <p>For these links to work, add the two matching PNG files to the icons folder. The current CodeFlow demo includes the SVG file only.</p>
    </section>

    <section>
      <h2>6. Complete favicon example</h2>
      <p>The head of this page contains the working SVG favicon link. Here is the complete document structure used by this demo:</p>
      <pre><code>&lt;!DOCTYPE html&gt;
&lt;html lang="en"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;CodeFlow Website&lt;/title&gt;
  &lt;link rel="icon" type="image/svg+xml" href="/icons/favicon.svg"&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;Welcome to CodeFlow&lt;/h1&gt;
  &lt;p&gt;Our website now has a custom browser icon.&lt;/p&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
    </section>

    <section>
      <h2>Remember</h2>
      <p>Place the favicon link inside the head, choose the correct MIME type, and make sure the href path matches a real icon file. If the browser keeps showing an older icon, try refreshing the page or clearing its cached favicon.</p>
    </section>
  </main>
</body>
</html>`;

export const htmlFaviconLessonCss = `body { max-width: 720px; margin: auto; padding: 24px; font: 15px/1.6 Arial, sans-serif; color: #202938; }`;

export default function HTMLHeadingsTutorial({ onLoadCode }: HTMLHeadingsTutorialProps) {
  return (
    <section className="html-course-section" aria-labelledby="html-course-heading">
      <h2 id="html-course-heading" className="html-course-heading">HTML + CSS + JavaScript lessons</h2>
      <p className="html-course-intro">Choose a module, then choose a topic to load its snippet into the engine.</p>
      <details className="html-course-module" open>
        <summary>Module 1: Text and Content Authoring</summary>
        <button type="button" className="html-course-topic" onClick={() => onLoadCode(htmlHeadingLessonCode, "headings")}>
          Creating Page Headings <span>Load lesson into editor →</span>
        </button>
        <button type="button" className="html-course-topic" onClick={() => onLoadCode(htmlTextLessonCode, "text")}>
          Writing and Structuring Text <span>Load lesson into editor →</span>
        </button>
        <button type="button" className="html-course-topic" onClick={() => onLoadCode(htmlQuotesLessonCode, "quotes")}>
          Displaying Quotes and References <span>Load lesson into editor →</span>
        </button>
        <button type="button" className="html-course-topic" onClick={() => onLoadCode(htmlFormattingLessonCode, "formatting", htmlFormattingLessonCss)}>
          Enhancing Text Presentation <span>Load lesson into editor →</span>
        </button>
        <button type="button" className="html-course-topic" onClick={() => onLoadCode(htmlColorsLessonCode, "colors", htmlColorsLessonCss)}>
          Presenting Code and Technical Colors <span>Load lesson into editor →</span>
        </button>
      </details>
      <details className="html-course-module" open>
        <summary>Module 2: Navigation and Resource Linking</summary>
        <button type="button" className="html-course-topic" onClick={() => onLoadCode(htmlLinksLessonCode, "links", htmlLinksLessonCss, "Creating Navigable Links — use Analyze to step through each hyperlink pattern.", "html")}>
          Creating Navigable Links <span>Load full lesson into editor →</span>
        </button>
        <button type="button" className="html-course-topic" onClick={() => onLoadCode(htmlResourcesLessonCode, "resources", htmlResourcesLessonCss, "Organizing Local and External Resources — file paths for images and pages.", "html")}>
          Organizing Local and External Resources <span>Load full lesson into editor →</span>
        </button>
        <button type="button" className="html-course-topic" onClick={() => onLoadCode(htmlFaviconLessonCode, "favicon", htmlFaviconLessonCss, "Adding Website Identity Icons — favicon link tags in the document head.", "html")}>
          Adding Website Identity Icons <span>Load full lesson into editor →</span>
        </button>
      </details>
    </section>
  );
}
