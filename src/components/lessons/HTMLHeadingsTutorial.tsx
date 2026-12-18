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
  <title>My Navigation Page</title>
</head>
<body>
  <p><a href="https://www.example.com">Visit Example</a></p>
  <h1>Useful Learning Resources</h1>
  <p>Learn HTML from <a href="https://www.example.com/learn-html">Example HTML Guide</a>.</p>
  <p>Explore web development at <a href="https://www.example.com/web-docs">Example Web Docs</a>.</p>
  <h2>Open a link in a new tab</h2>
  <a href="https://www.example.com/web-docs" target="_blank" rel="noopener noreferrer">Visit Example Web Docs</a>
  <h2>Link pages within this website</h2>
  <nav aria-label="Main navigation">
    <a href="index.html">Home</a>
    <a href="about.html">About</a>
    <a href="services.html">Services</a>
    <a href="contact.html">Contact</a>
  </nav>
  <h2>Jump to a section on this page</h2>
  <a href="#services">Go to Services</a>
  <h2 id="services">Our Services</h2>
  <p>We provide web design and development services.</p>
  <h2>Send an email</h2>
  <p><a href="mailto:hello@example.com">Send Us an Email</a></p>
  <h2>Call by phone</h2>
  <p><a href="tel:+2348012345678">Call Our Office</a></p>
  <h2>Download a file</h2>
  <p><a href="files/company-profile.pdf" download>Download Company Profile</a></p>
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
  <title>File Paths Example</title>
</head>
<body>
  <h1>HTML File Paths</h1>
  <img src="images/logo.png" alt="Company logo">
  <p><a href="pages/about.html">About Us</a></p>
  <p><a href="../index.html">Return Home</a></p>
</body>
</html>`;

export const htmlResourcesLessonCss = `body { max-width: 720px; margin: auto; padding: 24px; font: 15px/1.6 Arial, sans-serif; color: #202938; }`;

export const htmlFaviconLessonCode = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>CodeFlow Website</title>
  <link rel="icon" type="image/svg+xml" href="icons/favicon.svg">
</head>
<body>
  <h1>Welcome to CodeFlow</h1>
  <p>Our website now has a custom browser icon.</p>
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
