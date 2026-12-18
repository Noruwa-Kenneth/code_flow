"use client";

type HTMLHeadingsTutorialProps = {
  onLoadCode: (code: string, lesson: "headings" | "text" | "quotes" | "formatting" | "colors" | "links" | "resources" | "favicon" | "images", css?: string, lessonNote?: string, exampleLanguage?: string) => void;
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

export const htmlImagesLessonCode = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Embedding Images in Web Documents</title>
</head>
<body>
  <header class="lesson-header">
    <p>MODULE 3 · IMAGES AND CONTENT ORGANIZATION</p>
    <h1>Embedding Images in Web Documents</h1>
    <p>Learn how to display images, describe them accessibly, and choose the right image for different screens.</p>
  </header>

  <main>
    <section>
      <h2>1. Introduction to HTML Images</h2>
      <p>Images make websites more engaging and help explain ideas, display products, and tell stories. HTML uses the img void element to embed an image file. The image is loaded separately from the HTML document.</p>
      <img class="sample-image" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4MDAgNDUwIj48cmVjdCB3aWR0aD0iODAwIiBoZWlnaHQ9IjQ1MCIgZmlsbD0iI2RiZWFmZSIvPjxjaXJjbGUgY3g9IjY1MCIgY3k9IjkwIiByPSI0NSIgZmlsbD0iI2ZiYmYyNCIvPjxwYXRoIGQ9Ik0wIDM2MCAyMjAgMTAwbDE5MCAyNjBaIiBmaWxsPSIjNjQ3NDhiIi8+PHBhdGggZD0ibTMwMCAzNjAgMjMwLTI5MCAyNzAgMjkwWiIgZmlsbD0iIzQ3NTU2OSIvPjxwYXRoIGQ9Ik0wIDM2MGg4MDB2OTBIMFoiIGZpbGw9IiM4NmVmYWMiLz48L3N2Zz4=" alt="Illustration of mountain peaks beneath a sunny sky" width="800" height="450">
      <pre><code>&lt;img src="photo.jpg" alt="A beautiful landscape"&gt;</code></pre>
      <ul><li>img displays the image.</li><li>src specifies its file location.</li><li>alt provides alternative text.</li></ul>
    </section>

    <section>
      <h2>2. The HTML Image Element: src and alt</h2>
      <h3>The src attribute</h3>
      <p>src means source. The browser uses it to locate the image. If the path is wrong or the file is unavailable, the image cannot load.</p>
      <pre><code>&lt;img src="images/camera.jpg" alt="Digital camera"&gt;</code></pre>
      <h3>The alt attribute</h3>
      <p>Alternative text describes meaningful image content for screen readers and provides a text alternative if an image cannot load.</p>
      <pre><code>&lt;img src="images/office.jpg" alt="Employees working together in an office"&gt;</code></pre>
      <h3>Good and poor alt text</h3>
      <table><thead><tr><th>Image</th><th>Poor alt</th><th>Better alt</th></tr></thead>
      <tbody><tr><td>Dog</td><td>image1.jpg</td><td>A brown dog playing in a garden</td></tr>
      <tr><td>Laptop</td><td>laptop</td><td>A laptop displaying a code editor</td></tr>
      <tr><td>Logo</td><td>logo</td><td>CodeFlow company logo</td></tr></tbody></table>
      <p>For a decorative image that adds no information, use an empty alt attribute:</p>
      <pre><code>&lt;img src="images/divider.png" alt=""&gt;</code></pre>
    </section>

    <section>
      <h2>3. Image File Paths</h2>
      <p>Image paths are resolved from the location of the HTML document.</p>
      <pre><code>my-website/
├── index.html
├── images/
│   ├── logo.png
│   ├── product.jpg
│   └── banner.webp
└── pages/
    └── about.html</code></pre>
      <h3>Same folder</h3><pre><code>&lt;img src="photo.jpg" alt="A mountain"&gt;</code></pre>
      <h3>Inside a folder</h3><pre><code>&lt;img src="images/product.jpg" alt="A product"&gt;</code></pre>
      <h3>Parent folder</h3><p>From pages/about.html, use ../ to move up one folder:</p>
      <pre><code>&lt;img src="../images/logo.png" alt="Company logo"&gt;</code></pre>
      <h3>Image hosted on another website</h3>
      <pre><code>&lt;img src="https://images.example.com/landscape.jpg" alt="A mountain landscape"&gt;</code></pre>
      <p>Always check that the path matches the real file location.</p>
    </section>

    <section>
      <h2>4. Image Width, Height, and Aspect Ratio</h2>
      <p>width and height describe the displayed dimensions in CSS pixels. Providing them helps the browser reserve space while the image loads.</p>
      <pre><code>&lt;img src="images/city.jpg" alt="A city skyline" width="600" height="400"&gt;</code></pre>
      <p>An aspect ratio is the relationship between width and height. Common ratios include 1:1, 4:3, 3:2, and 16:9. Changing dimensions independently can stretch an image.</p>
      <pre><code>&lt;img src="images/city.jpg" alt="A city skyline" class="responsive-image" width="1200" height="800"&gt;</code></pre>
      <p>Separate CSS:</p><pre><code>.responsive-image {
  max-width: 100%;
  height: auto;
}</code></pre>
    </section>

    <section>
      <h2>5. The title Attribute</h2>
      <p>title can provide optional extra information, sometimes shown as a tooltip. It does not replace alt text.</p>
      <pre><code>&lt;img src="images/camera.jpg" alt="A professional digital camera" title="Professional camera"&gt;</code></pre>
    </section>

    <section>
      <h2>6. Image File Formats</h2>
      <div class="format-grid">
        <article><h3>JPEG / JPG</h3><p>Photographs; lossy compression; no transparency.</p></article>
        <article><h3>PNG</h3><p>Logos and graphics; lossless compression; supports transparency.</p></article>
        <article><h3>GIF</h3><p>Simple animations; limited to 256 colors per frame.</p></article>
        <article><h3>SVG</h3><p>Vector graphics that scale sharply; useful for logos and icons.</p></article>
        <article><h3>WebP</h3><p>Efficient format supporting lossy/lossless compression, transparency, and animation.</p></article>
        <article><h3>AVIF</h3><p>Modern format with efficient compression and support for transparency and animation.</p></article>
      </div>
      <table><thead><tr><th>Format</th><th>Best use</th><th>Transparency</th><th>Animation</th></tr></thead>
      <tbody><tr><td>JPEG</td><td>Photographs</td><td>No</td><td>No</td></tr><tr><td>PNG</td><td>Logos and graphics</td><td>Yes</td><td>No</td></tr><tr><td>GIF</td><td>Simple animation</td><td>Limited</td><td>Yes</td></tr><tr><td>SVG</td><td>Vector artwork</td><td>Yes</td><td>Possible</td></tr><tr><td>WebP</td><td>General web images</td><td>Yes</td><td>Yes</td></tr><tr><td>AVIF</td><td>Optimized web images</td><td>Yes</td><td>Yes</td></tr></tbody></table>
      <p>Example image references:</p>
      <pre><code>&lt;img src="images/travel-photo.jpg" alt="A beach at sunset"&gt;
&lt;img src="images/company-logo.png" alt="Company logo"&gt;
&lt;img src="images/animation.gif" alt="An animated loading indicator"&gt;
&lt;img src="images/logo.svg" alt="Website logo"&gt;
&lt;img src="images/product.webp" alt="A modern smartphone"&gt;
&lt;img src="images/landscape.avif" alt="A green mountain landscape"&gt;</code></pre>
    </section>

    <section>
      <h2>7. Using Images as Links</h2>
      <p>Place an image inside an anchor when the image itself should be clickable. Its alt text should describe the link's purpose.</p>
      <pre><code>&lt;a href="https://www.example.com"&gt;
  &lt;img src="images/company-logo.png" alt="Visit the company website"&gt;
&lt;/a&gt;</code></pre>
      <a class="image-link" href="#gallery"><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4MDAgNDUwIj48cmVjdCB3aWR0aD0iODAwIiBoZWlnaHQ9IjQ1MCIgZmlsbD0iI2RiZWFmZSIvPjxjaXJjbGUgY3g9IjY1MCIgY3k9IjkwIiByPSI0NSIgZmlsbD0iI2ZiYmYyNCIvPjxwYXRoIGQ9Ik0wIDM2MCAyMjAgMTAwbDE5MCAyNjBaIiBmaWxsPSIjNjQ3NDhiIi8+PHBhdGggZD0ibTMwMCAzNjAgMjMwLTI5MCAyNzAgMjkwWiIgZmlsbD0iIzQ3NTU2OSIvPjxwYXRoIGQ9Ik0wIDM2MGg4MDB2OTBIMFoiIGZpbGw9IiM4NmVmYWMiLz48L3N2Zz4=" alt="Jump to the image gallery" width="140" height="80"><span>Explore the gallery</span></a>
    </section>

    <section>
      <h2>8. Floating Images with CSS</h2>
      <p>float positions an image to one side so nearby text flows around it. It is useful for simple editorial layouts; use Flexbox or Grid for larger page layouts.</p>
      <pre><code>.article-image {
  width: 180px;
  float: left;
  margin: 0 18px 12px 0;
}</code></pre>
      <div class="float-demo"><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4MDAgNDUwIj48cmVjdCB3aWR0aD0iODAwIiBoZWlnaHQ9IjQ1MCIgZmlsbD0iI2RiZWFmZSIvPjxjaXJjbGUgY3g9IjY1MCIgY3k9IjkwIiByPSI0NSIgZmlsbD0iI2ZiYmYyNCIvPjxwYXRoIGQ9Ik0wIDM2MCAyMjAgMTAwbDE5MCAyNjBaIiBmaWxsPSIjNjQ3NDhiIi8+PHBhdGggZD0ibTMwMCAzNjAgMjMwLTI5MCAyNzAgMjkwWiIgZmlsbD0iIzQ3NTU2OSIvPjxwYXRoIGQ9Ik0wIDM2MGg4MDB2OTBIMFoiIGZpbGw9IiM4NmVmYWMiLz48L3N2Zz4=" alt="Mountain illustration"><p>Forests, mountains, and other natural environments provide habitats for wildlife and support biodiversity. Text can flow beside a floated image.</p></div>
    </section>

    <section>
      <h2>9. Responsive Images</h2>
      <p>Responsive images fit the available space on phones, tablets, and desktop screens.</p>
      <pre><code>.responsive-image {
  max-width: 100%;
  height: auto;
}</code></pre>
      <img class="responsive-image" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4MDAgNDUwIj48cmVjdCB3aWR0aD0iODAwIiBoZWlnaHQ9IjQ1MCIgZmlsbD0iI2RiZWFmZSIvPjxjaXJjbGUgY3g9IjY1MCIgY3k9IjkwIiByPSI0NSIgZmlsbD0iI2ZiYmYyNCIvPjxwYXRoIGQ9Ik0wIDM2MCAyMjAgMTAwbDE5MCAyNjBaIiBmaWxsPSIjNjQ3NDhiIi8+PHBhdGggZD0ibTMwMCAzNjAgMjMwLTI5MCAyNzAgMjkwWiIgZmlsbD0iIzQ3NTU2OSIvPjxwYXRoIGQ9Ik0wIDM2MGg4MDB2OTBIMFoiIGZpbGw9IiM4NmVmYWMiLz48L3N2Zz4=" alt="A mountain landscape that scales with its container" width="800" height="450">
    </section>

    <section>
      <h2>10. The picture Element</h2>
      <p>picture works with source elements and a fallback img. The browser selects a source based on media conditions or supported formats.</p>
      <pre><code>&lt;picture&gt;
  &lt;source media="(max-width: 600px)" srcset="images/mobile-banner.jpg"&gt;
  &lt;source media="(min-width: 601px)" srcset="images/desktop-banner.jpg"&gt;
  &lt;img src="images/desktop-banner.jpg" alt="A mountain landscape"&gt;
&lt;/picture&gt;</code></pre>
      <p>Modern formats can be offered before a fallback:</p>
      <pre><code>&lt;picture&gt;
  &lt;source srcset="images/product.avif" type="image/avif"&gt;
  &lt;source srcset="images/product.webp" type="image/webp"&gt;
  &lt;img src="images/product.jpg" alt="A new product"&gt;
&lt;/picture&gt;</code></pre>
      <picture><source media="(max-width: 600px)" srcset="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4MDAgNDUwIj48cmVjdCB3aWR0aD0iODAwIiBoZWlnaHQ9IjQ1MCIgZmlsbD0iI2RiZWFmZSIvPjxjaXJjbGUgY3g9IjY1MCIgY3k9IjkwIiByPSI0NSIgZmlsbD0iI2ZiYmYyNCIvPjxwYXRoIGQ9Ik0wIDM2MCAyMjAgMTAwbDE5MCAyNjBaIiBmaWxsPSIjNjQ3NDhiIi8+PHBhdGggZD0ibTMwMCAzNjAgMjMwLTI5MCAyNzAgMjkwWiIgZmlsbD0iIzQ3NTU2OSIvPjxwYXRoIGQ9Ik0wIDM2MGg4MDB2OTBIMFoiIGZpbGw9IiM4NmVmYWMiLz48L3N2Zz4="><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4MDAgNDUwIj48cmVjdCB3aWR0aD0iODAwIiBoZWlnaHQ9IjQ1MCIgZmlsbD0iI2RiZWFmZSIvPjxjaXJjbGUgY3g9IjY1MCIgY3k9IjkwIiByPSI0NSIgZmlsbD0iI2ZiYmYyNCIvPjxwYXRoIGQ9Ik0wIDM2MCAyMjAgMTAwbDE5MCAyNjBaIiBmaWxsPSIjNjQ3NDhiIi8+PHBhdGggZD0ibTMwMCAzNjAgMjMwLTI5MCAyNzAgMjkwWiIgZmlsbD0iIzQ3NTU2OSIvPjxwYXRoIGQ9Ik0wIDM2MGg4MDB2OTBIMFoiIGZpbGw9IiM4NmVmYWMiLz48L3N2Zz4=" alt="A mountain illustration" width="800" height="450"></picture>
    </section>

    <section>
      <h2>11. The srcset and sizes Attributes</h2>
      <p>srcset lists image candidates. A width descriptor such as 400w must match the actual pixel width of that file. sizes tells the browser how much layout width the image is expected to use at different viewport sizes.</p>
      <pre><code>&lt;img
  src="images/flower-800.jpg"
  srcset="images/flower-400.jpg 400w, images/flower-800.jpg 800w, images/flower-1200.jpg 1200w"
  sizes="(max-width: 600px) 100vw, 50vw"
  alt="A colorful flower"
  width="1200"
  height="800"
&gt;</code></pre>
    </section>

    <section>
      <h2>12. Lazy Loading Images</h2>
      <p>loading="lazy" allows the browser to defer images until they are near the visible area. Use it for off-screen images.</p>
      <pre><code>&lt;img src="images/gallery-photo.jpg" alt="A mountain view" loading="lazy" width="800" height="600"&gt;</code></pre>
      <p>For an important image near the top of the page, use the default behavior or loading="eager". Avoid lazy-loading the main hero image by default.</p>
    </section>

    <section>
      <h2>13. Image Decoding</h2>
      <p>decoding is a hint for when the browser should decode an image:</p>
      <ul><li>async — decode asynchronously where possible.</li><li>sync — request synchronous decoding.</li><li>auto — let the browser decide.</li></ul>
      <pre><code>&lt;img src="images/gallery.jpg" alt="A photo gallery" decoding="async"&gt;</code></pre>
    </section>

    <section>
      <h2>14. Aspect Ratio and object-fit</h2>
      <p>aspect-ratio defines the image box's proportions. object-fit controls how the image fills that box: cover may crop, contain shows the whole image, and fill may distort it.</p>
      <pre><code>.product-image {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}</code></pre>
      <div class="fit-grid"><figure><img class="cover" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4MDAgNDUwIj48cmVjdCB3aWR0aD0iODAwIiBoZWlnaHQ9IjQ1MCIgZmlsbD0iI2RiZWFmZSIvPjxjaXJjbGUgY3g9IjY1MCIgY3k9IjkwIiByPSI0NSIgZmlsbD0iI2ZiYmYyNCIvPjxwYXRoIGQ9Ik0wIDM2MCAyMjAgMTAwbDE5MCAyNjBaIiBmaWxsPSIjNjQ3NDhiIi8+PHBhdGggZD0ibTMwMCAzNjAgMjMwLTI5MCAyNzAgMjkwWiIgZmlsbD0iIzQ3NTU2OSIvPjxwYXRoIGQ9Ik0wIDM2MGg4MDB2OTBIMFoiIGZpbGw9IiM4NmVmYWMiLz48L3N2Zz4=" alt="Image fitted with cover"><figcaption>object-fit: cover</figcaption></figure><figure><img class="contain" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4MDAgNDUwIj48cmVjdCB3aWR0aD0iODAwIiBoZWlnaHQ9IjQ1MCIgZmlsbD0iI2RiZWFmZSIvPjxjaXJjbGUgY3g9IjY1MCIgY3k9IjkwIiByPSI0NSIgZmlsbD0iI2ZiYmYyNCIvPjxwYXRoIGQ9Ik0wIDM2MCAyMjAgMTAwbDE5MCAyNjBaIiBmaWxsPSIjNjQ3NDhiIi8+PHBhdGggZD0ibTMwMCAzNjAgMjMwLTI5MCAyNzAgMjkwWiIgZmlsbD0iIzQ3NTU2OSIvPjxwYXRoIGQ9Ik0wIDM2MGg4MDB2OTBIMFoiIGZpbGw9IiM4NmVmYWMiLz48L3N2Zz4=" alt="Image fitted with contain"><figcaption>object-fit: contain</figcaption></figure></div>
    </section>

    <section>
      <h2>15. Figure and Figcaption</h2>
      <p>figure groups self-contained content. figcaption provides its caption or explanation.</p>
      <figure class="featured-figure"><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4MDAgNDUwIj48cmVjdCB3aWR0aD0iODAwIiBoZWlnaHQ9IjQ1MCIgZmlsbD0iI2RiZWFmZSIvPjxjaXJjbGUgY3g9IjY1MCIgY3k9IjkwIiByPSI0NSIgZmlsbD0iI2ZiYmYyNCIvPjxwYXRoIGQ9Ik0wIDM2MCAyMjAgMTAwbDE5MCAyNjBaIiBmaWxsPSIjNjQ3NDhiIi8+PHBhdGggZD0ibTMwMCAzNjAgMjMwLTI5MCAyNzAgMjkwWiIgZmlsbD0iIzQ3NTU2OSIvPjxwYXRoIGQ9Ik0wIDM2MGg4MDB2OTBIMFoiIGZpbGw9IiM4NmVmYWMiLz48L3N2Zz4=" alt="Mountain peaks beneath a sunny sky" width="800" height="450"><figcaption>A mountain landscape beneath a sunny sky.</figcaption></figure>
      <pre><code>&lt;figure&gt;
  &lt;img src="images/waterfall.jpg" alt="A waterfall in a forest"&gt;
  &lt;figcaption&gt;A waterfall surrounded by forest.&lt;/figcaption&gt;
&lt;/figure&gt;</code></pre>
    </section>

    <section>
      <h2>16. Background Images Versus HTML Images</h2>
      <p>Use img for meaningful content that needs alternative text. Use CSS background images for decoration, visual atmosphere, or layered backgrounds. Background images do not have an alt attribute.</p>
      <pre><code>&lt;section class="hero"&gt;
  &lt;h2&gt;Discover Something New&lt;/h2&gt;
&lt;/section&gt;</code></pre>
      <pre><code>.hero {
  background-image: url("images/hero.jpg");
  background-size: cover;
  background-position: center;
}</code></pre>
    </section>

    <section>
      <h2>17. Image Accessibility</h2>
      <ul><li>Write useful alt text for meaningful images.</li><li>Use alt="" for decorative images.</li><li>Do not use filenames as descriptions.</li><li>Describe the destination when an image is a link.</li><li>Do not put essential information only in an image.</li></ul>
    </section>

    <section>
      <h2>18. Image Optimization</h2>
      <ul><li>Choose a suitable format.</li><li>Resize images close to their display dimensions.</li><li>Compress files without unacceptable quality loss.</li><li>Use srcset and sizes when multiple image sizes are useful.</li><li>Lazy-load off-screen images.</li><li>Provide width and height to reduce layout shifts.</li></ul>
    </section>

    <section id="gallery">
      <h2>Complete Practical Example: Image Gallery</h2>
      <p>Project structure:</p>
      <pre><code>image-gallery/
├── index.html
├── css/
│   └── styles.css
└── images/
    ├── mountain.jpg
    ├── beach.webp
    ├── forest.jpg
    └── city.jpg</code></pre>
      <div class="gallery">
        <figure><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4MDAgNDUwIj48cmVjdCB3aWR0aD0iODAwIiBoZWlnaHQ9IjQ1MCIgZmlsbD0iI2RiZWFmZSIvPjxjaXJjbGUgY3g9IjY1MCIgY3k9IjkwIiByPSI0NSIgZmlsbD0iI2ZiYmYyNCIvPjxwYXRoIGQ9Ik0wIDM2MCAyMjAgMTAwbDE5MCAyNjBaIiBmaWxsPSIjNjQ3NDhiIi8+PHBhdGggZD0ibTMwMCAzNjAgMjMwLTI5MCAyNzAgMjkwWiIgZmlsbD0iIzQ3NTU2OSIvPjxwYXRoIGQ9Ik0wIDM2MGg4MDB2OTBIMFoiIGZpbGw9IiM4NmVmYWMiLz48L3N2Zz4=" alt="Mountain peaks under a clear sky" width="800" height="450" loading="lazy"><figcaption>Mountain Adventures</figcaption></figure>
        <figure><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4MDAgNDUwIj48cmVjdCB3aWR0aD0iODAwIiBoZWlnaHQ9IjQ1MCIgZmlsbD0iI2RiZWFmZSIvPjxjaXJjbGUgY3g9IjY1MCIgY3k9IjkwIiByPSI0NSIgZmlsbD0iI2ZiYmYyNCIvPjxwYXRoIGQ9Ik0wIDM2MCAyMjAgMTAwbDE5MCAyNjBaIiBmaWxsPSIjNjQ3NDhiIi8+PHBhdGggZD0ibTMwMCAzNjAgMjMwLTI5MCAyNzAgMjkwWiIgZmlsbD0iIzQ3NTU2OSIvPjxwYXRoIGQ9Ik0wIDM2MGg4MDB2OTBIMFoiIGZpbGw9IiM4NmVmYWMiLz48L3N2Zz4=" alt="A natural landscape" width="800" height="450" loading="lazy"><figcaption>Explore Nature</figcaption></figure>
        <figure><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4MDAgNDUwIj48cmVjdCB3aWR0aD0iODAwIiBoZWlnaHQ9IjQ1MCIgZmlsbD0iI2RiZWFmZSIvPjxjaXJjbGUgY3g9IjY1MCIgY3k9IjkwIiByPSI0NSIgZmlsbD0iI2ZiYmYyNCIvPjxwYXRoIGQ9Ik0wIDM2MCAyMjAgMTAwbDE5MCAyNjBaIiBmaWxsPSIjNjQ3NDhiIi8+PHBhdGggZD0ibTMwMCAzNjAgMjMwLTI5MCAyNzAgMjkwWiIgZmlsbD0iIzQ3NTU2OSIvPjxwYXRoIGQ9Ik0wIDM2MGg4MDB2OTBIMFoiIGZpbGw9IiM4NmVmYWMiLz48L3N2Zz4=" alt="A mountain landscape" width="800" height="450" loading="lazy"><figcaption>Outdoor Escapes</figcaption></figure>
        <figure><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4MDAgNDUwIj48cmVjdCB3aWR0aD0iODAwIiBoZWlnaHQ9IjQ1MCIgZmlsbD0iI2RiZWFmZSIvPjxjaXJjbGUgY3g9IjY1MCIgY3k9IjkwIiByPSI0NSIgZmlsbD0iI2ZiYmYyNCIvPjxwYXRoIGQ9Ik0wIDM2MCAyMjAgMTAwbDE5MCAyNjBaIiBmaWxsPSIjNjQ3NDhiIi8+PHBhdGggZD0ibTMwMCAzNjAgMjMwLTI5MCAyNzAgMjkwWiIgZmlsbD0iIzQ3NTU2OSIvPjxwYXRoIGQ9Ik0wIDM2MGg4MDB2OTBIMFoiIGZpbGw9IiM4NmVmYWMiLz48L3N2Zz4=" alt="A sunny mountain scene" width="800" height="450" loading="lazy"><figcaption>Scenic Views</figcaption></figure>
      </div>
      <p>The preview uses embedded sample artwork so images can render safely in CodeFlow's isolated preview. In a real project, save your image files in images/ and use paths such as images/mountain.jpg.</p>
    </section>

    <section class="takeaway"><h2>Final Takeaway</h2><p>You can now embed images, describe them accessibly, organize file paths, choose formats, create responsive image experiences, and improve loading performance.</p></section>
  </main>
</body>
</html>`;

export const htmlImagesLessonCss = `body { margin: 0; padding: 24px; color: #202938; background: #f4f7fb; font: 15px/1.65 Arial, sans-serif; }
.lesson-header, main { max-width: 900px; margin: 0 auto; }
.lesson-header { padding: 26px; border-radius: 16px; color: white; background: linear-gradient(130deg, #17324d, #315f78); }
.lesson-header p:first-child { color: #b8f27c; font-weight: 700; letter-spacing: .1em; }
h1 { margin: 8px 0; font-size: 30px; }
h2 { margin-top: 0; color: #17324d; }
section { margin: 22px 0; padding: 22px; border: 1px solid #dce5ed; border-radius: 14px; background: white; }
pre { overflow-x: auto; padding: 14px; border-radius: 9px; color: #e2e8f0; background: #172333; white-space: pre-wrap; }
pre code { color: inherit; }
code { color: #27624a; }
table { width: 100%; border-collapse: collapse; margin: 14px 0; }
th, td { padding: 9px; border: 1px solid #dce5ed; text-align: left; }
th { background: #edf4f8; }
.sample-image, .responsive-image, .featured-figure img { display: block; max-width: 100%; height: auto; border-radius: 10px; }
.format-grid, .gallery, .fit-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.format-grid article, .gallery figure, .fit-grid figure { margin: 0; padding: 12px; border: 1px solid #dce5ed; border-radius: 12px; background: #fbfdff; }
.gallery img { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 8px; }
figcaption { padding: 8px 2px; color: #425466; font-weight: 600; }
.image-link { display: inline-flex; align-items: center; gap: 10px; padding: 10px; border-radius: 10px; background: #edf4f8; }
.float-demo { min-height: 150px; }
.float-demo img { float: left; width: 180px; height: auto; margin: 0 16px 10px 0; border-radius: 8px; }
.fit-grid img { width: 100%; height: 130px; background: #edf4f8; }
.cover { object-fit: cover; }
.contain { object-fit: contain; }
.featured-figure { max-width: 640px; margin: 0; padding: 12px; border-radius: 12px; background: #f8fafc; }
.featured-figure img { width: 100%; }
.takeaway { border-color: #c9e6ae; background: #f7fbed; }
@media (max-width: 620px) { body { padding: 12px; } section { padding: 15px; } .format-grid, .gallery, .fit-grid { grid-template-columns: 1fr; } .float-demo img { float: none; width: 100%; margin: 0 0 10px; } table { font-size: 12px; } }`;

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
      <details className="html-course-module" open>
        <summary>Module 3: Images and Content Organization</summary>
        <button type="button" className="html-course-topic" onClick={() => onLoadCode(htmlImagesLessonCode, "images", htmlImagesLessonCss, "Embedding Images in Web Documents — follow image markup, accessibility, formats, responsive sources, and optimization.", "html")}>
          Embedding Images in Web Documents <span>Load full lesson into editor →</span>
        </button>
      </details>
    </section>
  );
}
