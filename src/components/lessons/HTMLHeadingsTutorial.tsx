"use client";

type HTMLHeadingsTutorialProps = {
  onLoadCode: (code: string, lesson: "headings" | "text" | "quotes" | "formatting" | "colors" | "links" | "resources" | "favicon", css?: string, lessonNote?: string, exampleLanguage?: string) => void;
};

export const htmlHeadingLessonCode = `<h1>Heading 1</h1>
<h2>Heading 2</h2>
<h3>Heading 3</h3>
<h4>Heading 4</h4>
<h5>Heading 5</h5>
<h6>Heading 6</h6>

<hr>

<h1>Personal Finance Basics</h1>
<h2>Budgeting</h2>
<h3>Tracking Expenses</h3>
<h3>Setting Monthly Limits</h3>
<h2>Saving and Investing</h2>
<h3>Emergency Funds</h3>
<h3>Index Funds</h3>

<hr>

<h1 style="font-size: 48px;">Personal Finance Basics</h1>`;

export const htmlTextLessonCode = `<main style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; padding: 24px; color: #202938;">
  <h1 style="color: #7c3aed;">Welcome to My Website!</h1>
  <p style="color: #2563eb;">Hello! My name is Alex.</p>
  <p style="color: #16a34a;">I am learning HTML and building my first webpage.</p>
  <p style="color: #ea580c;">HTML makes it possible to organize content on the web.</p>
  <h2>Browsers collapse extra spaces</h2>
  <p style="background: #eff6ff; padding: 12px;">Welcome       to       CodeFlow! Let's       learn       HTML.</p>
  <hr style="border: 2px solid #7c3aed;">
  <h2 style="color: #0891b2;">Contact Information</h2>
  <p>Name: Alex Johnson<br>Email: alex@example.com<br>Location: Lagos, Nigeria</p>
  <hr style="border: 2px solid #0891b2;">
  <h2>The poem problem</h2>
  <p>My Bonnie lies over the ocean. My Bonnie lies over the sea. My Bonnie lies over the ocean. Oh, bring back my Bonnie to me.</p>
  <h2 style="color: #7c3aed;">Preserve poem spacing with pre</h2>
  <pre style="background: #f3e8ff; color: #6b21a8; padding: 16px; border-radius: 10px; font-size: 14px;">My Bonnie lies over the ocean.

My Bonnie lies over the sea.

My Bonnie lies over the ocean.

Oh, bring back my Bonnie to me.</pre>
</main>`;

export const htmlQuotesLessonCode = `<main style="font-family: Arial, sans-serif; max-width: 680px; margin: 0 auto; padding: 24px; color: #202938;">
  <h1 style="color: #7c3aed;">Displaying Quotes and References</h1>

  <h2>Long quotation</h2>
  <blockquote cite="https://example.com/source" style="background: #f3e8ff; border-left: 5px solid #9333ea; padding: 16px; color: #581c87; border-radius: 8px;">
    Life is like riding a bicycle. To keep your balance, you must keep moving.
  </blockquote>

  <h2>Short quotation</h2>
  <p>My teacher always says: <q style="color: #16a34a;">Practice makes progress.</q></p>

  <h2>Abbreviations</h2>
  <p><abbr title="HyperText Markup Language" style="color: #7c3aed; text-decoration: underline dotted;">HTML</abbr> structures webpages.</p>
  <p><abbr title="Cascading Style Sheets">CSS</abbr> styles webpages.</p>

  <h2>Author contact information</h2>
  <address style="background: #ecfeff; border-left: 5px solid #0891b2; padding: 16px; border-radius: 8px; color: #155e75; font-style: normal;">
    Written by Alex Johnson.<br>Email: alex@example.com<br>Lagos, Nigeria.
  </address>

  <h2>Citing a creative work</h2>
  <p>My favourite book is <cite style="color: #9333ea; font-weight: bold;">Things Fall Apart</cite> by Chinua Achebe.</p>

  <h2>Text direction</h2>
  <p>Left to right: <bdo dir="ltr">Hello CodeFlow!</bdo></p>
  <p>Right to left: <bdo dir="rtl" style="color: #ea580c;">Hello CodeFlow!</bdo></p>
</main>`;

export const htmlFormattingLessonCode = `<main class="formatting-lesson">
  <h1>Enhancing Text Presentation</h1>
  <p class="intro">HTML can change how text looks and describe what the text means.</p>

  <section class="format-card">
    <h2>Bold and important text</h2>
    <p>Use <b>bold styling</b> to make words stand out.</p>
    <p><strong>Important:</strong> strong marks content with extra importance.</p>
  </section>

  <section class="format-card">
    <h2>Italic and emphasized text</h2>
    <p>The term <i>HTML</i> uses an alternate voice.</p>
    <p>Please <em>read this carefully</em> for emphasis.</p>
  </section>

  <section class="format-card">
    <h2>Highlight and small print</h2>
    <p>HTML helps <mark>structure webpages</mark>.</p>
    <p><small>Copyright © 2026 CodeFlow. All rights reserved.</small></p>
  </section>

  <section class="format-card">
    <h2>Show a text revision</h2>
    <p>Learning <del>only HTML</del> <ins>HTML, CSS, and JavaScript</ins>.</p>
  </section>

  <section class="format-card">
    <h2>Subscript and superscript</h2>
    <p>Water: H<sub>2</sub>O</p>
    <p>Five squared: 5<sup>2</sup> = 25</p>
  </section>
</main>`;

export const htmlFormattingLessonCss = `.formatting-lesson {
  max-width: 760px;
  margin: 0 auto;
  padding: 24px;
  color: #202938;
  font-family: Arial, sans-serif;
  line-height: 1.6;
}

.formatting-lesson h1 {
  margin: 0 0 8px;
  color: #6d28d9;
  font-size: 32px;
}

.formatting-lesson .intro {
  margin: 0 0 20px;
  color: #64748b;
}

.format-card {
  margin: 14px 0;
  padding: 16px 18px;
  border: 1px solid #ddd6fe;
  border-radius: 12px;
  background: #faf8ff;
}

.format-card h2 {
  margin: 0 0 10px;
  color: #4c1d95;
  font-size: 18px;
}

.format-card p { margin: 7px 0; }
.format-card mark { padding: 2px 5px; border-radius: 4px; background: #fef08a; }
.format-card del { color: #b91c1c; }
.format-card ins { color: #15803d; text-decoration-thickness: 2px; }
.format-card small { color: #64748b; }
.format-card sub, .format-card sup { color: #6d28d9; font-weight: 700; }`;

export const htmlColorsLessonCode = `<main class="color-lesson">
  <h1>Presenting Code and Technical Colors</h1>
  <p class="intro">Compare named colors, RGB, RGBA, HEX, HEXA, HSL, and HSLA.</p>

  <section class="color-group">
    <h2>Named colors</h2>
    <p class="named-text">RoyalBlue text on an AliceBlue background.</p>
    <div class="swatch named-swatch">Coral background</div>
  </section>

  <section class="color-group">
    <h2>RGB and grayscale</h2>
    <div class="swatch rgb-swatch">rgb(40, 130, 210)</div>
    <div class="gray-row"><span class="gray-one">50</span><span class="gray-two">110</span><span class="gray-three">170</span><span class="gray-four">230</span></div>
  </section>

  <section class="color-group">
    <h2>RGBA transparency</h2>
    <div class="alpha-stage"><span class="alpha-one">1</span><span class="alpha-two">0.7</span><span class="alpha-three">0.4</span><span class="alpha-four">0.1</span></div>
  </section>

  <section class="color-group">
    <h2>HEX and HEXA</h2>
    <div class="swatch hex-swatch">#246BCE</div>
    <div class="alpha-stage"><span class="hexa-one">FF</span><span class="hexa-two">CC</span><span class="hexa-three">80</span><span class="hexa-four">33</span></div>
  </section>

  <section class="color-group">
    <h2>HSL and HSLA</h2>
    <div class="swatch hsl-swatch">hsl(275, 65%, 55%)</div>
    <div class="hue-row"><span class="hue-one">0°</span><span class="hue-two">60°</span><span class="hue-three">120°</span><span class="hue-four">240°</span></div>
  </section>
</main>`;

export const htmlColorsLessonCss = `.color-lesson {
  max-width: 760px;
  margin: 0 auto;
  padding: 24px;
  color: #202938;
  background: #f8fafc;
  font-family: Arial, sans-serif;
}
.color-lesson h1 { margin: 0 0 8px; color: #274690; font-size: 30px; }
.color-lesson .intro { margin: 0 0 18px; color: DarkSlateGray; }
.color-group { margin: 12px 0; padding: 14px; border: 1px solid #dbe3ef; border-radius: 12px; background: white; }
.color-group h2 { margin: 0 0 10px; color: #334155; font-size: 17px; }
.named-text { padding: 10px; color: RoyalBlue; background-color: AliceBlue; }
.swatch { margin: 7px 0; padding: 12px; border-radius: 8px; color: white; font-weight: 700; }
.named-swatch { background-color: Coral; }
.rgb-swatch { background-color: rgb(40, 130, 210); }
.hex-swatch { background-color: #246BCE; }
.hsl-swatch { background-color: hsl(275, 65%, 55%); }
.gray-row, .alpha-stage, .hue-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; }
.gray-row span, .alpha-stage span, .hue-row span { display: grid; min-height: 42px; place-items: center; border-radius: 7px; font-size: 12px; font-weight: 700; }
.gray-one { background: rgb(50, 50, 50); color: white; }
.gray-two { background: rgb(110, 110, 110); color: white; }
.gray-three { background: rgb(170, 170, 170); color: #202938; }
.gray-four { background: rgb(230, 230, 230); color: #202938; }
.alpha-stage { padding: 7px; background: repeating-conic-gradient(#e2e8f0 0 25%, white 0 50%) 0 / 16px 16px; }
.alpha-one { background: rgba(40, 100, 220, 1); color: white; }
.alpha-two { background: rgba(40, 100, 220, .7); color: white; }
.alpha-three { background: rgba(40, 100, 220, .4); color: #202938; }
.alpha-four { background: rgba(40, 100, 220, .1); color: #202938; }
.hexa-one { background: #246BCEFF; color: white; }
.hexa-two { background: #246BCECC; color: white; }
.hexa-three { background: #246BCE80; color: #202938; }
.hexa-four { background: #246BCE33; color: #202938; }
.hue-one { background: hsl(0, 80%, 55%); color: white; }
.hue-two { background: hsl(60, 80%, 55%); color: #202938; }
.hue-three { background: hsl(120, 55%, 42%); color: white; }
.hue-four { background: hsl(240, 75%, 58%); color: white; }`;

export const htmlLinksLessonCode = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>My Navigation Page</title>
</head>
<body>
  <p><a href="https://www.example.com">Visit Example</a></p>
  <h1>Useful Learning Resources</h1>
  <p>Learn HTML from <a href="https://www.w3schools.com">W3Schools</a>.</p>
  <p>Explore web development at <a href="https://developer.mozilla.org">MDN Web Docs</a>.</p>

  <h2>Open a link in a new tab</h2>
  <a href="https://developer.mozilla.org" target="_blank" rel="noopener noreferrer">Visit MDN Web Docs</a>

  <h2>Link pages within this website</h2>
  <pre>my-website/\n├── index.html\n├── about.html\n├── services.html\n└── contact.html</pre>
  <nav aria-label="Main navigation">
    <a href="index.html">Home</a>
    <a href="about.html">About</a>
    <a href="services.html">Services</a>
    <a href="contact.html">Contact</a>
  </nav>

  <h2>Use an image as a link</h2>
  <a href="https://www.example.com"><img src="images/company-logo.png" alt="Company Logo" width="180"></a>

  <h2>Jump to a section on this page</h2>
  <a href="#services">Go to Services</a>
  <p>Welcome to our website.</p>
  <p>Discover what we offer.</p>
  <h2 id="services">Our Services</h2>
  <p>We provide web design and development services.</p>

  <h2>Send an email</h2>
  <p><a href="mailto:hello@example.com">Send Us an Email</a></p>
  <p><a href="mailto:hello@example.com?subject=Website%20Enquiry">Contact Our Team</a></p>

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
body > p > a { display: inline-block; padding: 9px 12px; border: 1px solid #d8d0f0; border-radius: 8px; background: white; }
img { display: block; width: 180px; height: 70px; margin: 10px 0; border: 2px dashed #a78bfa; border-radius: 8px; object-fit: contain; }
pre { overflow-x: auto; padding: 12px; border-radius: 8px; background: #eef2f7; }
body > a { display: inline-block; margin: 8px 0; }
#services { padding: 12px; border-left: 4px solid #36a789; border-radius: 8px; background: #eefaf6; }`;

export const htmlResourcesLessonCode = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>File Paths Example</title>
</head>
<body>
  <h1>HTML File Paths</h1>
  <h2>Project structure</h2>
  <pre>my-website/\n├── index.html\n├── pages/\n│   └── about.html\n├── images/\n│   ├── logo.png\n│   └── team.jpg\n└── documents/\n    └── brochure.pdf</pre>
  <h1>Welcome to Our Website</h1>
  <img src="images/logo.png" alt="Company logo">
  <img src="images/team.jpg" alt="Our team">
  <p><a href="pages/about.html">About Us</a></p>
  <p><a href="documents/brochure.pdf">View Our Brochure</a></p>
  <h2>Relative paths from pages/about.html</h2>
  <img src="../images/logo.png" alt="Company logo from the pages folder">
  <p><a href="../index.html">Return Home</a></p>
  <p>One parent folder: ../images/logo.png</p>
  <p>Two parent folders: ../../shared/image.png</p>
  <p>Website-root path: /images/logo.png</p>
  <p>External absolute URL: https://example.com/images/logo.png</p>
  <h2>Path reminders</h2>
  <ul><li>Use images/logo.png from index.html.</li><li>Use ../images/logo.png from pages/about.html.</li><li>Match spelling, capitalization, and file extension.</li></ul>
</body>
</html>`;
export const htmlResourcesLessonCss = `.paths-lesson { max-width: 720px; margin: auto; padding: 24px; font: 15px/1.6 Arial, sans-serif; color: #202938; }
.paths-lesson h1 { color: #176c63; }
.path-demo { display: grid; gap: 7px; margin: 18px 0; padding: 16px; border: 1px solid #b8ddd5; border-radius: 10px; background: #effaf7; }
.path-demo span { margin-left: 18px; color: #3e5f59; }
.paths-lesson code { padding: 2px 5px; border-radius: 4px; background: #e8edf5; color: #6042a6; }
.paths-lesson a { color: #176cbb; }`;

export const htmlFaviconLessonCode = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>CodeFlow Website</title>
  <link rel="icon" type="image/svg+xml" href="icons/favicon.svg">
  <link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="icons/favicon-16.png">
  <link rel="icon" type="image/x-icon" href="icons/favicon.ico">
</head>
<body>
  <h1>Welcome to CodeFlow</h1>
  <p>Our website now has a custom browser icon.</p>
  <h2>Favicon project files</h2>
  <pre>my-website/\n├── index.html\n└── icons/\n    ├── favicon-16.png\n    ├── favicon-32.png\n    ├── favicon.svg\n    └── favicon.ico</pre>
  <div class="browser-mock"><div class="mock-tab"><span class="mock-icon">C</span><span>CodeFlow Website</span><span class="mock-close">×</span></div><div class="mock-address">https://codeflow.example</div></div>
</body>
</html>`;
export const htmlFaviconLessonCss = `.favicon-lesson { max-width: 720px; margin: auto; padding: 24px; font: 15px/1.6 Arial, sans-serif; color: #202938; }
.favicon-lesson h1 { color: #386b32; }
.browser-mock { overflow: hidden; margin: 20px 0; border: 1px solid #cbd5e1; border-radius: 10px; background: #f1f5f9; }
.mock-tab { display: flex; align-items: center; gap: 9px; width: 230px; padding: 9px 12px; border-bottom: 2px solid #79bf55; background: white; font-size: 13px; }
.mock-icon { display: grid; width: 20px; height: 20px; place-items: center; border-radius: 5px; background: #b8f27c; color: #17360d; font-weight: bold; }
.mock-close { margin-left: auto; color: #64748b; }
.mock-address { padding: 10px 14px; color: #64748b; font-size: 12px; }
.favicon-lesson pre { overflow-x: auto; padding: 14px; border-radius: 8px; background: #111827; color: #d6e3f6; }`;

const MODULE_TWO_LESSONS = [
  {
    "title": "1. Creating Navigable Links",
    "source": "1. Creating Navigable Links\n\n## Introduction\n\nHave you ever clicked on a word, image, or button on a webpage and been taken to another page?\n\nThat is the power of an **HTML hyperlink**.\n\nHyperlinks allow users to navigate between webpages, open websites, download files, send emails, and move to specific sections of a page.\n\nThe HTML `<a>` element (anchor element) is used to create hyperlinks.\n\n## Creating a Hyperlink\n\nTo create a hyperlink, use the `<a>` element with the `href` attribute.\n\nThe `href` attribute specifies where the link should take the user.\n\n### Example\n\n```html\n<a href=\"https://www.example.com\">Visit Example</a>\n```\n\n### How it works\n\n- `<a>` creates the hyperlink.\n- `href` specifies the destination.\n- `Visit Example` is the clickable text.\n- `</a>` closes the hyperlink.\n\nWhen a user clicks the text, the browser navigates to the specified website.\n\n## 1. Linking to Another Website\n\nYou can create links that take visitors to external websites.\n\n### Example\n\n```html\n<h1>Useful Learning Resources</h1>\n\n<p>\n  Learn HTML from\n  <a href=\"https://www.w3schools.com\">W3Schools</a>.\n</p>\n\n<p>\n  Explore web development at\n  <a href=\"https://developer.mozilla.org\">MDN Web Docs</a>.\n</p>\n```\n\n### What happens?\n\nThe browser displays two clickable links. Selecting either one takes the visitor to its corresponding website.\n\n## 2. Opening a Link in a New Tab\n\nBy default, clicking a hyperlink usually opens its destination in the current browser tab.\n\nYou can use the `target` attribute to change this behavior.\n\nThe value `_blank` tells the browser to open the destination in a new tab or window.\n\n### Example\n\n```html\n<a\n  href=\"https://developer.mozilla.org\"\n  target=\"_blank\"\n  rel=\"noopener noreferrer\"\n>\n  Visit MDN Web Docs\n</a>\n```\n\n### Understanding the attributes\n\n- `href` specifies the destination.\n- `target=\"_blank\"` requests a new tab or window.\n- `rel=\"noopener noreferrer\"` adds security and privacy protections when opening an external page.\n\n**Remember:** Use `target=\"_blank\"` when you want visitors to keep your original page open while visiting another website.\n\n## 3. Linking to Pages Within Your Website\n\nHyperlinks are not limited to external websites. You can also connect pages inside your own project.\n\nImagine a website with these pages:\n\n```text\nmy-website/\n│\n├── index.html\n├── about.html\n├── services.html\n└── contact.html\n```\n\nYou can link these pages together using their file paths.\n\n### Example\n\n```html\n<nav>\n  <a href=\"index.html\">Home</a>\n  <a href=\"about.html\">About</a>\n  <a href=\"services.html\">Services</a>\n  <a href=\"contact.html\">Contact</a>\n</nav>\n```\n\n### How it works\n\nEach link points to another HTML file in the same folder.\n\nWhen a visitor clicks About, the browser opens `about.html`.\n\nThis is how navigation menus connect different pages of a website.\n\n## 4. Using Images as Links\n\nYou can make an image clickable by placing an `<img>` element inside an `<a>` element.\n\n### Example\n\n```html\n<a href=\"https://www.example.com\">\n  <img\n    src=\"images/company-logo.png\"\n    alt=\"Company Logo\"\n    width=\"180\"\n  >\n</a>\n```\n\n### How it works\n\nThe image becomes part of the hyperlink. Clicking it takes the visitor to the specified destination.\n\n**Key point:** An image can work as a link just like ordinary text.\n\n## 5. Linking to a Specific Section of a Page\n\nSometimes you want a hyperlink to take visitors to a particular section instead of the top of a webpage.\n\nYou can achieve this using an element's `id` attribute.\n\n### Example\n\n```html\n<h1>Explore Our Website</h1>\n\n<a href=\"#services\">Go to Services</a>\n\n<p>Welcome to our website.</p>\n\n<p>Discover what we offer.</p>\n\n<h2 id=\"services\">Our Services</h2>\n\n<p>We provide web design and development services.</p>\n```\n\n### How it works\n\n- `id=\"services\"` identifies the destination section.\n- `href=\"#services\"` points to that section.\n- Clicking the link moves the browser to the element with that ID.\n\n**Remember:** The ID in the destination and the name in the link must match.\n\n## 6. Creating an Email Link\n\nYou can create a hyperlink that opens the visitor's default email application.\n\nUse `mailto:` inside the `href` attribute.\n\n### Example\n\n```html\n<a href=\"mailto:hello@example.com\">\n  Send Us an Email\n</a>\n```\n\nWhen clicked, the browser attempts to open an email application with the recipient address filled in.\n\nYou can also provide a subject:\n\n```html\n<a href=\"mailto:hello@example.com?subject=Website%20Enquiry\">\n  Contact Our Team\n</a>\n```\n\n## 7. Creating a Telephone Link\n\nThe `tel:` scheme allows visitors to click a link to call a phone number on supported devices.\n\n### Example\n\n```html\n<a href=\"tel:+2348012345678\">\n  Call Our Office\n</a>\n```\n\nThis is particularly useful for business websites viewed on mobile phones.\n\n## 8. Downloading a File Through a Link\n\nThe `download` attribute tells the browser that a linked resource is intended to be downloaded.\n\n### Example\n\n```html\n<a href=\"files/company-profile.pdf\" download>\n  Download Company Profile\n</a>\n```\n\nThe file path identifies the resource, while `download` requests a download rather than ordinary navigation. Browser behavior can depend on the file's origin and server configuration.\n\n## Complete HTML Hyperlinks Example\n\nLet's combine several hyperlink types into one webpage.\n\n```html\n<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\">\n  <title>My Navigation Page</title>\n</head>\n<body>\n\n  <h1>Welcome to My Website</h1>\n\n  <nav>\n    <a href=\"index.html\">Home</a>\n    <a href=\"about.html\">About</a>\n    <a href=\"services.html\">Services</a>\n  </nav>\n\n  <h2>Explore More</h2>\n\n  <p>\n    Visit\n    <a href=\"https://developer.mozilla.org\">\n      MDN Web Docs\n    </a>\n    to learn about web development.\n  </p>\n\n  <p>\n    <a href=\"#contact\">Jump to Contact</a>\n  </p>\n\n  <h2 id=\"contact\">Contact Us</h2>\n\n  <p>\n    <a href=\"mailto:hello@example.com\">\n      Send an Email\n    </a>\n  </p>\n\n  <p>\n    <a href=\"tel:+2348012345678\">\n      Call Us\n    </a>\n  </p>\n\n</body>\n</html>\n```\n\n## Key Takeaways\n\n- `<a>` creates hyperlinks.\n- `href` specifies the destination.\n- `target=\"_blank\"` opens a link in a new tab or window.\n- `id` identifies a specific element on a page.\n- `mailto:` creates an email link.\n- `tel:` creates a telephone link.\n- `download` requests that a linked file be downloaded.\n\n---",
    "examples": [
      {
        "language": "html",
        "code": "<a href=\"https://www.example.com\">Visit Example</a>"
      },
      {
        "language": "html",
        "code": "<h1>Useful Learning Resources</h1>\n\n<p>\n  Learn HTML from\n  <a href=\"https://www.w3schools.com\">W3Schools</a>.\n</p>\n\n<p>\n  Explore web development at\n  <a href=\"https://developer.mozilla.org\">MDN Web Docs</a>.\n</p>"
      },
      {
        "language": "html",
        "code": "<a\n  href=\"https://developer.mozilla.org\"\n  target=\"_blank\"\n  rel=\"noopener noreferrer\"\n>\n  Visit MDN Web Docs\n</a>"
      },
      {
        "language": "text",
        "code": "my-website/\n│\n├── index.html\n├── about.html\n├── services.html\n└── contact.html"
      },
      {
        "language": "html",
        "code": "<nav>\n  <a href=\"index.html\">Home</a>\n  <a href=\"about.html\">About</a>\n  <a href=\"services.html\">Services</a>\n  <a href=\"contact.html\">Contact</a>\n</nav>"
      },
      {
        "language": "html",
        "code": "<a href=\"https://www.example.com\">\n  <img\n    src=\"images/company-logo.png\"\n    alt=\"Company Logo\"\n    width=\"180\"\n  >\n</a>"
      },
      {
        "language": "html",
        "code": "<h1>Explore Our Website</h1>\n\n<a href=\"#services\">Go to Services</a>\n\n<p>Welcome to our website.</p>\n\n<p>Discover what we offer.</p>\n\n<h2 id=\"services\">Our Services</h2>\n\n<p>We provide web design and development services.</p>"
      },
      {
        "language": "html",
        "code": "<a href=\"mailto:hello@example.com\">\n  Send Us an Email\n</a>"
      },
      {
        "language": "html",
        "code": "<a href=\"mailto:hello@example.com?subject=Website%20Enquiry\">\n  Contact Our Team\n</a>"
      },
      {
        "language": "html",
        "code": "<a href=\"tel:+2348012345678\">\n  Call Our Office\n</a>"
      },
      {
        "language": "html",
        "code": "<a href=\"files/company-profile.pdf\" download>\n  Download Company Profile\n</a>"
      },
      {
        "language": "html",
        "code": "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\">\n  <title>My Navigation Page</title>\n</head>\n<body>\n\n  <h1>Welcome to My Website</h1>\n\n  <nav>\n    <a href=\"index.html\">Home</a>\n    <a href=\"about.html\">About</a>\n    <a href=\"services.html\">Services</a>\n  </nav>\n\n  <h2>Explore More</h2>\n\n  <p>\n    Visit\n    <a href=\"https://developer.mozilla.org\">\n      MDN Web Docs\n    </a>\n    to learn about web development.\n  </p>\n\n  <p>\n    <a href=\"#contact\">Jump to Contact</a>\n  </p>\n\n  <h2 id=\"contact\">Contact Us</h2>\n\n  <p>\n    <a href=\"mailto:hello@example.com\">\n      Send an Email\n    </a>\n  </p>\n\n  <p>\n    <a href=\"tel:+2348012345678\">\n      Call Us\n    </a>\n  </p>\n\n</body>\n</html>"
      }
    ]
  },
  {
    "title": "2. Organizing Local and External Resources",
    "source": "2. Organizing Local and External Resources\n\n## Introduction\n\nWhen building a website, you will work with different files, including HTML documents, images, videos, audio files, and stylesheets.\n\nBut how does the browser know where to find these files?\n\nThe answer is **file paths**.\n\nAn HTML file path tells the browser where a resource is located within your project or at another address.\n\nFor example, when you write:\n\n```html\n<img src=\"images/profile.jpg\" alt=\"Profile photo\">\n```\n\nThe browser looks for an image named `profile.jpg` inside a folder called `images`.\n\nUnderstanding file paths helps you connect your website's resources correctly.\n\n## 1. Absolute File Paths\n\nAn absolute URL identifies a resource using its complete web address.\n\nIt usually includes the protocol, domain name, and resource location.\n\n### Example\n\n```html\n<img\n  src=\"https://images.example.com/photos/nature.jpg\"\n  alt=\"Beautiful natural landscape\"\n>\n```\n\n### How it works\n\nThe browser requests the image from the specified website.\n\nAbsolute URLs are useful when referencing resources hosted on another website or a separate domain.\n\n**Remember:** An absolute URL does not depend on the location of your current HTML file.\n\n## 2. Relative File Paths\n\nA relative file path identifies a resource based on the location of the current HTML file.\n\nImagine your website has this structure:\n\n```text\nmy-website/\n│\n├── index.html\n│\n├── about.html\n│\n├── images/\n│   ├── logo.png\n│   └── office.jpg\n│\n└── documents/\n    └── profile.pdf\n```\n\nFrom `index.html`, you can reference these resources using relative paths.\n\n### Example: Accessing an Image\n\n```html\n<img src=\"images/logo.png\" alt=\"Website logo\">\n```\n\nThe browser looks inside the `images` folder and loads `logo.png`.\n\n### Example: Accessing Another HTML Page\n\n```html\n<a href=\"about.html\">About Us</a>\n```\n\nThe browser looks for `about.html` in the same folder as `index.html`.\n\n### Example: Accessing a Document\n\n```html\n<a href=\"documents/profile.pdf\">\n  View Company Profile\n</a>\n```\n\nThe browser looks inside the `documents` folder.\n\n## 3. Understanding the Parent Folder (`../`)\n\nSometimes a resource is located in a folder above your current file.\n\nYou can use `../` to move up one directory level.\n\nImagine this project:\n\n```text\nmy-website/\n│\n├── index.html\n│\n├── images/\n│   └── logo.png\n│\n└── pages/\n    └── about.html\n```\n\nThe `about.html` file is inside the `pages` folder.\n\nTo access the logo from `about.html`, use:\n\n```html\n<img src=\"../images/logo.png\" alt=\"Website logo\">\n```\n\n### How it works\n\n- `..` moves up one folder level.\n- The browser returns to `my-website`.\n- `images/logo.png` points to the image.\n\nThe complete path is:\n\n```text\npages/about.html\n       |\n       | ../\n       v\nmy-website/\n       |\n       v\nimages/logo.png\n```\n\n## 4. Moving Up Multiple Folder Levels\n\nYou can use `../` more than once when you need to move up several folders.\n\nConsider this structure:\n\n```text\nmy-website/\n│\n├── images/\n│   └── banner.jpg\n│\n└── pages/\n    │\n    └── account/\n        └── profile.html\n```\n\nTo access `banner.jpg` from `profile.html`, use:\n\n```html\n<img src=\"../../images/banner.jpg\" alt=\"Website banner\">\n```\n\n### How it works\n\n- The first `../` moves from `account` to `pages`.\n- The second `../` moves from `pages` to `my-website`.\n- `images/banner.jpg` locates the image.\n\n## 5. Root-Relative Paths\n\nA root-relative path starts with `/` and identifies a resource from the website's root directory.\n\nFor example:\n\n```html\n<img src=\"/images/logo.png\" alt=\"Website logo\">\n```\n\nThis tells the browser to look for `images/logo.png` from the root of the website.\n\nRoot-relative paths are useful when different pages need to reference the same resources from different folder locations.\n\n**Important:** The meaning of the root depends on how the website is hosted. It is not necessarily the root of your computer's hard drive.\n\n## 6. Common File Path Mistakes\n\nIncorrect file paths are one of the common reasons images, links, and other resources fail to load.\n\nWatch out for these mistakes:\n\n**Wrong folder name**\n\n```html\n<img src=\"image/logo.png\" alt=\"Logo\">\n```\n\nBut the actual folder is named `images`.\n\n**Wrong filename**\n\n```html\n<img src=\"images/company-logo.png\" alt=\"Logo\">\n```\n\nBut the actual file is named `logo.png`.\n\n**Wrong directory level**\n\n```html\n<img src=\"images/logo.png\" alt=\"Logo\">\n```\n\nBut the current HTML file is inside a nested folder and needs `../images/logo.png`.\n\n### Best Practices\n\n- Check spelling in folder and file names.\n- Make sure the file extension is correct.\n- Use consistent folder names.\n- Avoid unnecessary spaces and complicated filenames.\n- Test your paths in the browser.\n- Remember that filenames can be case-sensitive on many web servers.\n\n## Complete File Paths Example\n\nConsider this project structure:\n\n```text\nmy-website/\n│\n├── index.html\n│\n├── pages/\n│   └── about.html\n│\n├── images/\n│   ├── logo.png\n│   └── team.jpg\n│\n└── documents/\n    └── brochure.pdf\n```\n\n### index.html\n\n```html\n<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\">\n  <title>File Paths Example</title>\n</head>\n<body>\n\n  <h1>Welcome to Our Website</h1>\n\n  <img src=\"images/logo.png\" alt=\"Company logo\">\n\n  <img src=\"images/team.jpg\" alt=\"Our team\">\n\n  <p>\n    <a href=\"pages/about.html\">About Us</a>\n  </p>\n\n  <p>\n    <a href=\"documents/brochure.pdf\">\n      View Our Brochure\n    </a>\n  </p>\n\n</body>\n</html>\n```\n\n### pages/about.html\n\n```html\n<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\">\n  <title>About Us</title>\n</head>\n<body>\n\n  <h1>About Our Company</h1>\n\n  <img src=\"../images/logo.png\" alt=\"Company logo\">\n\n  <p>We create digital experiences.</p>\n\n  <a href=\"../index.html\">Return Home</a>\n\n</body>\n</html>\n```\n\nNotice how the paths change depending on where each HTML file is located.\n\n## Key Takeaways\n\n- An absolute URL specifies a complete web address.\n- A relative path is based on the current file's location.\n- `../` moves up one directory level.\n- `/` at the beginning of a path refers to the website root.\n- Correct file paths are essential for loading images, documents, and other resources.\n\n---",
    "examples": [
      {
        "language": "html",
        "code": "<img src=\"images/profile.jpg\" alt=\"Profile photo\">"
      },
      {
        "language": "html",
        "code": "<img\n  src=\"https://images.example.com/photos/nature.jpg\"\n  alt=\"Beautiful natural landscape\"\n>"
      },
      {
        "language": "text",
        "code": "my-website/\n│\n├── index.html\n│\n├── about.html\n│\n├── images/\n│   ├── logo.png\n│   └── office.jpg\n│\n└── documents/\n    └── profile.pdf"
      },
      {
        "language": "html",
        "code": "<img src=\"images/logo.png\" alt=\"Website logo\">"
      },
      {
        "language": "html",
        "code": "<a href=\"about.html\">About Us</a>"
      },
      {
        "language": "html",
        "code": "<a href=\"documents/profile.pdf\">\n  View Company Profile\n</a>"
      },
      {
        "language": "text",
        "code": "my-website/\n│\n├── index.html\n│\n├── images/\n│   └── logo.png\n│\n└── pages/\n    └── about.html"
      },
      {
        "language": "html",
        "code": "<img src=\"../images/logo.png\" alt=\"Website logo\">"
      },
      {
        "language": "text",
        "code": "pages/about.html\n       |\n       | ../\n       v\nmy-website/\n       |\n       v\nimages/logo.png"
      },
      {
        "language": "text",
        "code": "my-website/\n│\n├── images/\n│   └── banner.jpg\n│\n└── pages/\n    │\n    └── account/\n        └── profile.html"
      },
      {
        "language": "html",
        "code": "<img src=\"../../images/banner.jpg\" alt=\"Website banner\">"
      },
      {
        "language": "html",
        "code": "<img src=\"/images/logo.png\" alt=\"Website logo\">"
      },
      {
        "language": "html",
        "code": "<img src=\"image/logo.png\" alt=\"Logo\">"
      },
      {
        "language": "html",
        "code": "<img src=\"images/company-logo.png\" alt=\"Logo\">"
      },
      {
        "language": "html",
        "code": "<img src=\"images/logo.png\" alt=\"Logo\">"
      },
      {
        "language": "text",
        "code": "my-website/\n│\n├── index.html\n│\n├── pages/\n│   └── about.html\n│\n├── images/\n│   ├── logo.png\n│   └── team.jpg\n│\n└── documents/\n    └── brochure.pdf"
      },
      {
        "language": "html",
        "code": "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\">\n  <title>File Paths Example</title>\n</head>\n<body>\n\n  <h1>Welcome to Our Website</h1>\n\n  <img src=\"images/logo.png\" alt=\"Company logo\">\n\n  <img src=\"images/team.jpg\" alt=\"Our team\">\n\n  <p>\n    <a href=\"pages/about.html\">About Us</a>\n  </p>\n\n  <p>\n    <a href=\"documents/brochure.pdf\">\n      View Our Brochure\n    </a>\n  </p>\n\n</body>\n</html>"
      },
      {
        "language": "html",
        "code": "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\">\n  <title>About Us</title>\n</head>\n<body>\n\n  <h1>About Our Company</h1>\n\n  <img src=\"../images/logo.png\" alt=\"Company logo\">\n\n  <p>We create digital experiences.</p>\n\n  <a href=\"../index.html\">Return Home</a>\n\n</body>\n</html>"
      }
    ]
  },
  {
    "title": "3. Adding Website Identity Icons",
    "source": "3. Adding Website Identity Icons\n\n## Introduction\n\nHave you ever noticed the small icon displayed beside a website's name in your browser tab?\n\nThat small image is called a **favicon**.\n\nA favicon helps visitors recognize a website quickly. It can also appear in bookmarks, browser history, and other browser interfaces.\n\nFor example, a website might use its company logo or a simplified version of its brand symbol as its favicon.\n\n## 1. What Is a Favicon?\n\nA favicon is a small icon associated with a website.\n\nIt is usually displayed in places such as:\n\n- Browser tabs.\n- Bookmarks and favorites.\n- Browser history.\n- Shortcuts and other browser interfaces.\n\nA favicon is commonly provided as a `.ico`, `.png`, or `.svg` file.\n\n## 2. Adding a Favicon to an HTML Page\n\nTo add a favicon, use the `<link>` element inside the document's `<head>` section.\n\nThe `rel=\"icon\"` attribute identifies the linked resource as the page icon.\n\n### Example\n\n```html\n<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\">\n  <title>My Website</title>\n\n  <link rel=\"icon\" type=\"image/png\" href=\"favicon.png\">\n</head>\n<body>\n\n  <h1>Welcome to My Website</h1>\n\n  <p>Look at the browser tab to see the website icon.</p>\n\n</body>\n</html>\n```\n\n### How it works\n\n- `<link>` connects the HTML document to an external resource.\n- `rel=\"icon\"` tells the browser that the resource is a favicon.\n- `type=\"image/png\"` identifies the image format.\n- `href=\"favicon.png\"` specifies the location of the icon.\n\nThe browser uses this information to locate the favicon.\n\n## 3. Organizing Your Favicon File\n\nYou can keep your favicon in the main project folder or place it inside a dedicated folder.\n\nFor example:\n\n```text\nmy-website/\n│\n├── index.html\n│\n├── images/\n│   └── logo.png\n│\n└── icons/\n    └── favicon.png\n```\n\nIf your favicon is inside the `icons` folder, update the HTML path:\n\n```html\n<link rel=\"icon\" type=\"image/png\" href=\"icons/favicon.png\">\n```\n\nRemember that the path must match the actual location of the icon.\n\n## 4. Using Different Favicon Formats\n\nFavicons can use different image formats.\n\n### PNG Favicon\n\n```html\n<link rel=\"icon\" type=\"image/png\" href=\"favicon.png\">\n```\n\nPNG supports transparency and is widely supported.\n\n### SVG Favicon\n\n```html\n<link rel=\"icon\" type=\"image/svg+xml\" href=\"favicon.svg\">\n```\n\nSVG is a scalable vector format that can remain sharp at different sizes. Browser support depends on the browser.\n\n### ICO Favicon\n\n```html\n<link rel=\"icon\" href=\"favicon.ico\">\n```\n\nICO is a traditional favicon format supported by browsers.\n\n## 5. Specifying Multiple Favicon Sizes\n\nYou can provide different icon sizes to help browsers and devices select an appropriate version.\n\n### Example\n\n```html\n<link\n  rel=\"icon\"\n  type=\"image/png\"\n  sizes=\"32x32\"\n  href=\"icons/favicon-32.png\"\n>\n\n<link\n  rel=\"icon\"\n  type=\"image/png\"\n  sizes=\"16x16\"\n  href=\"icons/favicon-16.png\"\n>\n```\n\n### How it works\n\n- `sizes=\"32x32\"` describes the dimensions of the first image.\n- `sizes=\"16x16\"` describes the dimensions of the second image.\n- The browser can select a suitable icon based on its requirements.\n\n## 6. A Complete Favicon Example\n\nLet's create a complete webpage that uses a favicon.\n\n### Project Structure\n\n```text\nmy-website/\n│\n├── index.html\n│\n└── icons/\n    ├── favicon-16.png\n    ├── favicon-32.png\n    └── favicon.svg\n```\n\n### index.html\n\n```html\n<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n\n  <title>CodeFlow Website</title>\n\n  <link\n    rel=\"icon\"\n    type=\"image/svg+xml\"\n    href=\"icons/favicon.svg\"\n  >\n\n  <link\n    rel=\"icon\"\n    type=\"image/png\"\n    sizes=\"32x32\"\n    href=\"icons/favicon-32.png\"\n  >\n\n  <link\n    rel=\"icon\"\n    type=\"image/png\"\n    sizes=\"16x16\"\n    href=\"icons/favicon-16.png\"\n  >\n</head>\n<body>\n\n  <h1>Welcome to CodeFlow</h1>\n\n  <p>Our website now has a custom browser icon.</p>\n\n</body>\n</html>\n```\n\nThe browser can choose from the favicon resources provided in the document head.\n\n## Important Things to Remember\n\n- A favicon is a small icon associated with a website.\n- The `<link>` element connects the favicon to the HTML document.\n- `rel=\"icon\"` identifies the resource as a favicon.\n- The favicon link belongs inside the `<head>` section.\n- The `href` attribute must point to the correct image location.\n- Common favicon formats include PNG, SVG, and ICO.",
    "examples": [
      {
        "language": "html",
        "code": "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\">\n  <title>My Website</title>\n\n  <link rel=\"icon\" type=\"image/png\" href=\"favicon.png\">\n</head>\n<body>\n\n  <h1>Welcome to My Website</h1>\n\n  <p>Look at the browser tab to see the website icon.</p>\n\n</body>\n</html>"
      },
      {
        "language": "text",
        "code": "my-website/\n│\n├── index.html\n│\n├── images/\n│   └── logo.png\n│\n└── icons/\n    └── favicon.png"
      },
      {
        "language": "html",
        "code": "<link rel=\"icon\" type=\"image/png\" href=\"icons/favicon.png\">"
      },
      {
        "language": "html",
        "code": "<link rel=\"icon\" type=\"image/png\" href=\"favicon.png\">"
      },
      {
        "language": "html",
        "code": "<link rel=\"icon\" type=\"image/svg+xml\" href=\"favicon.svg\">"
      },
      {
        "language": "html",
        "code": "<link rel=\"icon\" href=\"favicon.ico\">"
      },
      {
        "language": "html",
        "code": "<link\n  rel=\"icon\"\n  type=\"image/png\"\n  sizes=\"32x32\"\n  href=\"icons/favicon-32.png\"\n>\n\n<link\n  rel=\"icon\"\n  type=\"image/png\"\n  sizes=\"16x16\"\n  href=\"icons/favicon-16.png\"\n>"
      },
      {
        "language": "text",
        "code": "my-website/\n│\n├── index.html\n│\n└── icons/\n    ├── favicon-16.png\n    ├── favicon-32.png\n    └── favicon.svg"
      },
      {
        "language": "html",
        "code": "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n\n  <title>CodeFlow Website</title>\n\n  <link\n    rel=\"icon\"\n    type=\"image/svg+xml\"\n    href=\"icons/favicon.svg\"\n  >\n\n  <link\n    rel=\"icon\"\n    type=\"image/png\"\n    sizes=\"32x32\"\n    href=\"icons/favicon-32.png\"\n  >\n\n  <link\n    rel=\"icon\"\n    type=\"image/png\"\n    sizes=\"16x16\"\n    href=\"icons/favicon-16.png\"\n  >\n</head>\n<body>\n\n  <h1>Welcome to CodeFlow</h1>\n\n  <p>Our website now has a custom browser icon.</p>\n\n</body>\n</html>"
      }
    ]
  }
];

export default function HTMLHeadingsTutorial({ onLoadCode }: HTMLHeadingsTutorialProps) {
  return (
    <section className="html-course-section" aria-labelledby="html-course-heading">
      <h2 id="html-course-heading" className="html-course-heading">HTML + CSS + JavaScript lessons</h2>
      <p className="html-course-intro">Choose a module, then choose a topic to load its snippet into the engine.</p>
      <details className="html-course-module">
        <summary>Module 1: Text and Content Authoring</summary>
        <button
          type="button"
          className="html-course-topic"
          onClick={() => onLoadCode(htmlHeadingLessonCode, "headings")}
        >
          Creating Page Headings <span>Load lesson into editor →</span>
        </button>
        <button
          type="button"
          className="html-course-topic"
          onClick={() => onLoadCode(htmlTextLessonCode, "text")}
        >
          Writing and Structuring Text <span>Load lesson into editor →</span>
        </button>
        <button
          type="button"
          className="html-course-topic"
          onClick={() => onLoadCode(htmlQuotesLessonCode, "quotes")}
        >
          Displaying Quotes and References <span>Load lesson into editor →</span>
        </button>
        <button
          type="button"
          className="html-course-topic"
          onClick={() => onLoadCode(htmlFormattingLessonCode, "formatting", htmlFormattingLessonCss)}
        >
          Enhancing Text Presentation <span>Load lesson into editor →</span>
        </button>
        <button
          type="button"
          className="html-course-topic"
          onClick={() => onLoadCode(htmlColorsLessonCode, "colors", htmlColorsLessonCss)}
        >
          Presenting Code and Technical Colors <span>Load lesson into editor →</span>
        </button>
      </details>
      <details className="html-course-module">
        <summary>Module 2: Navigation and Resource Linking</summary>
        {MODULE_TWO_LESSONS.map((lesson, lessonIndex) => {
          const lessonId = (["links", "resources", "favicon"] as const)[lessonIndex];
          const lessonCss = [htmlLinksLessonCss, htmlResourcesLessonCss, htmlFaviconLessonCss][lessonIndex];
          const lessonNote = lesson.source.replace(/```[\s\S]*?```/g, "[Example shown below]");
          const firstHtmlExample = lesson.examples.find((example) => example.language === "html");
          return (
            <button
              type="button"
              className="html-course-topic"
              key={lesson.title}
              onClick={() => firstHtmlExample && onLoadCode(firstHtmlExample.code, lessonId, lessonCss, lessonNote, firstHtmlExample.language)}
            >
              {lesson.title.replace(/^\d+\.\s*/, "")} <span>Load lesson into editor →</span>
            </button>
          );
        })}
      </details>
    </section>
  );
}
