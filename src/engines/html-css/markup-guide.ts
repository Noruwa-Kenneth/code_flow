import type { TraceStep } from "@/lib/trace";

type WebRefFeature = { name: string; syntax?: string; initial?: string; appliesTo?: string; inherited?: string; prose?: string; href?: string; descriptors?: { name: string; syntax?: string; href?: string }[] };
type WebRefCatalog = { htmlElements: Record<string, { interface?: string; href: string; obsolete?: boolean }>; css: Record<"properties" | "selectors" | "atrules" | "functions" | "types", WebRefFeature[]> };
let standardElements: WebRefCatalog["htmlElements"] = {};
let cssPropertyCatalog = new Map<string, WebRefFeature>();
let cssSelectorCatalog = new Map<string, WebRefFeature>();
let cssAtRuleCatalog = new Map<string, WebRefFeature>();
let cssFunctionCatalog = new Map<string, WebRefFeature>();
let cssDescriptorCatalog = new Map<string, { name: string; syntax?: string; href?: string }>();
let catalogLoad: Promise<void> | null = null;

export function loadWebRefCatalog() {
  if (!catalogLoad) {
    catalogLoad = fetch("/webref-catalog.json").then(async (response) => {
      if (!response.ok) throw new Error("The HTML/CSS standards catalog could not be loaded. Restart the development server and try again.");
      const catalog = await response.json() as WebRefCatalog;
      standardElements = catalog.htmlElements;
      cssPropertyCatalog = new Map(catalog.css.properties.map((feature) => [feature.name, feature]));
      cssSelectorCatalog = new Map(catalog.css.selectors.map((feature) => [feature.name, feature]));
      cssAtRuleCatalog = new Map(catalog.css.atrules.map((feature) => [feature.name, feature]));
      cssFunctionCatalog = new Map(catalog.css.functions.map((feature) => [feature.name, feature]));
      cssDescriptorCatalog = new Map(catalog.css.atrules.flatMap((rule) =>
  (rule.descriptors ?? []).map((descriptor) => [`${rule.name}|${descriptor.name}`, descriptor] as const),
      ));
    }).catch((error) => {
      catalogLoad = null;
      throw error;
    });
  }
  return catalogLoad;
}

const htmlElements: Record<string, string> = {
  a: "Creates a hyperlink. The href attribute supplies its destination.", abbr: "Marks an abbreviation; title can provide its expanded form.", address: "Marks contact information for the nearest article or page.", area: "Defines a clickable region inside an image map.", article: "Groups self-contained content that could stand on its own, such as a post or news item.", aside: "Groups content that is related to the surrounding page but is separate from its main flow.", audio: "Embeds sound. Source elements can provide audio files and controls can show playback controls.",
  b: "Draws attention to text without saying it is more important.", base: "Sets the base URL or default link target for relative URLs in the document.", blockquote: "Marks a longer quotation from another source.", body: "Contains the visible document content.", br: "Starts a new line without starting a new paragraph.", button: "Creates a clickable button. Its type determines whether it submits a form or acts as a regular button.",
  canvas: "Provides a drawing surface that JavaScript can paint on. The canvas itself does not draw content.", caption: "Adds a title or description to a table.", cite: "Marks the title of a cited creative work.", code: "Marks a short piece of computer code.", col: "Defines shared column properties for a table.", colgroup: "Groups table columns so they can share presentation rules.", data: "Associates visible text with a machine-readable value.", datalist: "Provides suggested options for an input field.", dd: "Provides the description or value for a term in a description list.", del: "Marks content that was removed from a document.", details: "Creates a disclosure section that the reader can expand or collapse.", dfn: "Marks the term currently being defined.", dialog: "Represents a dialog box or other interactive window.", div: "A generic block container, commonly used to group content for layout or styling.", dl: "Groups terms and their descriptions.", dt: "Names a term in a description list.", em: "Marks text that should receive emphasis.", embed: "Embeds external content. This preview does not load embedded content.",
  fieldset: "Groups related form controls.", figcaption: "Provides a caption for a figure.", figure: "Groups self-contained media or examples with an optional caption.", footer: "Marks footer information for a page or section.", form: "Groups controls that collect and submit user input. This preview does not submit forms.", h1: "The highest-level heading, usually the main title.", h2: "A second-level heading for a major section.", h3: "A third-level heading for a subsection.", h4: "A fourth-level heading for a smaller subsection.", h5: "A fifth-level heading for a detailed subsection.", h6: "The lowest-level standard heading.", head: "Contains document metadata and references to resources, not the visible page content.", header: "Marks introductory content or a group of navigation links for a page or section.", hr: "Marks a thematic break between sections.", html: "The root element containing the whole HTML document.",
  i: "Marks text set apart from normal prose, such as a technical term or phrase in another language.", iframe: "Embeds another browsing context. Embedded pages are removed from this safe preview.", img: "Embeds an image. The alt attribute provides text when the image cannot be seen; external image files are blocked here.", input: "Creates a form control. Its type attribute chooses the control, such as a text field or checkbox.", ins: "Marks content that was added to a document.", kbd: "Marks keyboard input or another user-entered command.", label: "Names a form control and can make its label clickable.", legend: "Names a group of controls inside a fieldset.", li: "Represents one item in a list.", link: "Connects the document to an external resource such as a stylesheet. External links are removed from this preview.", main: "Marks the document's primary content.", map: "Groups clickable regions used by an image map.", mark: "Highlights text for reference.", menu: "Represents a list of commands or menu items.", meta: "Provides document metadata such as character encoding or viewport settings.", meter: "Shows a measurement within a known range.", nav: "Groups navigation links for moving around a site or page.", noscript: "Provides fallback content for browsers where scripts are unavailable.", object: "Embeds an external resource. Embedded content is removed from this preview.", ol: "Creates a numbered list.", optgroup: "Groups related choices inside a select control.", option: "Defines one selectable choice in a select control or datalist.", output: "Displays the result of a calculation or user action.", p: "Creates a paragraph of text.", picture: "Offers different image sources for different screen conditions.", pre: "Preserves whitespace and line breaks, often for code or preformatted text.", progress: "Shows progress toward completing a task.", q: "Marks a short quotation within a line of text.", rp: "Provides fallback punctuation for ruby annotations.", rt: "Provides pronunciation or annotation text for ruby characters.", ruby: "Groups ruby annotations, often used for pronunciation guides.", s: "Marks text that is no longer accurate or relevant.", samp: "Marks sample output from a program.", search: "Groups content related to searching or filtering.", section: "Groups a related thematic section, usually with a heading.", select: "Creates a control for choosing from a list of options.", slot: "Defines a placeholder in a web component's shadow tree.", small: "Marks side comments or fine print.", source: "Provides a media source for audio, video, or picture. External files are blocked in this preview.", span: "A generic inline container, commonly used to style a small piece of text.", strong: "Marks content with strong importance.", style: "Contains CSS rules. Use the separate CSS tab for rules that should appear in this walkthrough.", sub: "Displays subscript text.", summary: "Provides the visible label for a details disclosure section.", sup: "Displays superscript text.",
  table: "Creates a table for related rows and columns of data.", tbody: "Groups the main rows in a table body.", td: "Creates a data cell in a table row.", template: "Stores HTML that is not rendered until code explicitly uses it.", textarea: "Creates a multi-line text input.", tfoot: "Groups summary rows at the bottom of a table.", th: "Creates a header cell describing a table row or column.", thead: "Groups the header rows in a table.", time: "Marks a date or time; datetime can provide a machine-readable value.", title: "Sets the document title shown in the browser tab.", tr: "Creates a row in a table.", track: "Provides captions, subtitles, or other timed text for media.", u: "Marks text with a non-textual annotation, commonly rendered with an underline.", ul: "Creates a bulleted list.", var: "Marks a variable name in a mathematical expression or program.", video: "Embeds video. Source elements can provide video files and controls can show playback controls.", wbr: "Marks a possible line-break location in a long word.",
};

const globalAttributes: Record<string, string> = {
  accesskey: "Sets a keyboard shortcut that can focus or activate this element.", autocapitalize: "Hints whether typed text should be automatically capitalized.", autofocus: "Requests focus when the page opens. Browsers may limit automatic focus.", class: "Assigns one or more class names. CSS selectors and JavaScript can use these names to find or style the element.", contenteditable: "Controls whether the element's content can be edited by the user.", dir: "Sets the text direction, such as left-to-right or right-to-left.", draggable: "Specifies whether the element can be dragged.", hidden: "Hides the element from the rendered page and usually from assistive technology.", id: "Gives the element a unique identifier for links, CSS selectors, and scripts.", inert: "Makes the element and its descendants unavailable for interaction and focus.", lang: "Identifies the language of this element's text.", part: "Exposes a named part of a web component so outside CSS can style it.", slot: "Assigns this content to a named slot in a web component.", spellcheck: "Hints whether the browser should check spelling in editable text.", style: "Adds CSS declarations directly to this element. This app explains external CSS separately; inline style is omitted from the safe preview.", tabindex: "Controls whether and where the element can receive keyboard focus.", title: "Provides extra advisory text, often shown as a tooltip.", translate: "Hints whether the element's text should be translated.", role: "Supplies an accessibility role when native HTML does not express the intended role.",
};

const attributeMeanings: Record<string, string> = {
  "a.href": "Sets the link destination. A fragment such as #features jumps to an element with that id.", "a.target": "Chooses where to open the linked page, such as the current tab or a new tab.", "a.rel": "Describes the relationship to the linked page and can add security behavior when opening a new tab.", "a.download": "Hints that the linked resource should be downloaded.",
  "img.src": "Names the image file to display. External files are blocked in this preview.", "img.alt": "Provides a text alternative that describes the image for screen readers or when the image is unavailable.", "img.loading": "Hints whether the browser should defer loading the image until it is near the viewport.",
  "button.type": "Chooses the button behavior: submit a form, reset a form, or act as a regular button.", "button.disabled": "Prevents the button from being focused or activated.", "button.name": "Names this control when its form is submitted.", "button.value": "Sets the value submitted for this button.",
  "input.type": "Chooses the input control and its built-in validation, such as email, password, checkbox, or text.", "input.name": "Names this field in form data.", "input.value": "Sets the field's initial or current value.", "input.placeholder": "Shows a short hint inside an empty field; it is not a replacement for a label.", "input.required": "Requires a value before a form can be submitted.", "input.disabled": "Disables the field and excludes it from submitted form data.", "input.checked": "Starts a checkbox or radio button in the selected state.", "input.autocomplete": "Hints how the browser may autofill this field.", "input.min": "Sets the lowest permitted numeric or date value.", "input.max": "Sets the highest permitted numeric or date value.", "input.step": "Sets the allowed increment between numeric values.", "input.accept": "Hints which file types a file picker should offer.",
  "label.for": "Connects this label to the form control whose id matches this value.", "form.action": "Sets the destination that receives submitted form data. Forms are not submitted in this preview.", "form.method": "Chooses how form data is sent, commonly GET or POST. Forms are not submitted in this preview.", "form.enctype": "Chooses how submitted form data is encoded.",
  "script.src": "Names an external JavaScript file. Scripts are not executed in this app's preview.", "script.type": "Identifies the script format or marks a module script. Scripts are not executed here.", "script.defer": "Asks the browser to run an external script after HTML parsing; scripts are not executed here.", "script.async": "Asks the browser to run an external script as soon as it is ready; scripts are not executed here.",
  "link.href": "Names the resource to connect, often a stylesheet. External resource links are removed in the safe preview.", "link.rel": "Describes the relationship of the linked resource, for example stylesheet or icon.", "meta.name": "Names a kind of document metadata, such as viewport settings or a page description.", "meta.content": "Provides the value for the metadata named by the name or property attribute.",
  "td.colspan": "Makes this table cell span more than one column.", "td.rowspan": "Makes this table cell span more than one row.", "th.scope": "States whether this header describes a row, column, or group of rows or columns.", "th.colspan": "Makes this header cell span more than one column.", "th.rowspan": "Makes this header cell span more than one row.",
  "ol.start": "Sets the starting number for a numbered list.", "ol.reversed": "Numbers the list in descending order.", "li.value": "Sets this item's number in an ordered list.", "details.open": "Makes the disclosure content visible when the page first loads.", "dialog.open": "Marks a dialog as open in the document; native modal behavior requires JavaScript.",
  "video.controls": "Shows browser playback controls.", "audio.controls": "Shows browser playback controls.", "video.autoplay": "Requests automatic playback; browsers commonly restrict autoplay.", "audio.autoplay": "Requests automatic playback; browsers commonly restrict autoplay.", "video.muted": "Starts the video without sound.", "audio.muted": "Starts the audio without sound.", "video.poster": "Names a still image to show before video playback. External files are blocked in this preview.",
};

const cssProperties: Record<string, string> = {
  display: "Chooses how this element participates in layout, for example block, flex, grid, or none.", position: "Chooses the positioning model used to place the element: normal flow, relative, absolute, fixed, or sticky.", top: "Offsets a positioned element from its top edge reference.", right: "Offsets a positioned element from its right edge reference.", bottom: "Offsets a positioned element from its bottom edge reference.", left: "Offsets a positioned element from its left edge reference.", inset: "Sets one or more offsets from the element's containing block.", "z-index": "Controls the stacking order of positioned elements and stacking contexts.", float: "Moves the element to a side so inline content can wrap around it.", clear: "Controls whether an element can sit beside floated elements.",
  width: "Sets the content box's preferred width.", height: "Sets the content box's preferred height.", "min-width": "Sets the smallest width the element may shrink to.", "max-width": "Sets the largest width the element may grow to.", "min-height": "Sets the smallest height the element may shrink to.", "max-height": "Sets the largest height the element may grow to.", "box-sizing": "Controls whether declared width and height include padding and borders.", "aspect-ratio": "Sets a preferred width-to-height ratio for the box.",
  margin: "Adds space outside the border, separating the element from nearby content.", "margin-top": "Adds space above the element's border.", "margin-right": "Adds space to the right of the element's border.", "margin-bottom": "Adds space below the element's border.", "margin-left": "Adds space to the left of the element's border.", "margin-inline": "Sets the margins at the start and end of the current writing direction.", "margin-block": "Sets the margins before and after the current writing direction.", padding: "Adds space inside the border, between the content and the element's edges.", "padding-top": "Adds inner space above the content.", "padding-right": "Adds inner space to the right of the content.", "padding-bottom": "Adds inner space below the content.", "padding-left": "Adds inner space to the left of the content.", "padding-inline": "Sets inner space at the start and end of the current writing direction.", "padding-block": "Sets inner space before and after the current writing direction.",
  border: "Sets the border's width, style, and color on all sides.", "border-top": "Sets the top border's width, style, and color.", "border-right": "Sets the right border's width, style, and color.", "border-bottom": "Sets the bottom border's width, style, and color.", "border-left": "Sets the left border's width, style, and color.", "border-width": "Sets the thickness of the border edges.", "border-style": "Chooses how the border edge is drawn.", "border-color": "Sets the border edge color.", "border-radius": "Rounds the element's corners.", outline: "Draws an outline outside the border without taking up layout space.", "outline-color": "Sets the outline color.", "outline-style": "Chooses how the outline is drawn.", "outline-width": "Sets the outline thickness.",
  "background": "Sets the background color, image, and related background painting options.", "background-color": "Sets the element's background color.", "background-image": "Sets one or more background images or gradients.", "background-size": "Controls the size of each background image.", "background-position": "Sets where a background image is placed.", "background-repeat": "Controls whether a background image repeats.", "background-attachment": "Controls whether a background image scrolls with the content or viewport.", "background-clip": "Sets which box area the background is painted into.", "background-origin": "Sets the box area used to position the background image.", color: "Sets the foreground color, usually the text color.", opacity: "Sets how transparent the element and its contents appear.",
  "font": "Sets several font properties together, such as style, weight, size, and family.", "font-family": "Chooses the typeface, with fallbacks if an earlier font is unavailable.", "font-size": "Sets the size of the text.", "font-weight": "Sets how heavy or bold the text appears.", "font-style": "Chooses normal, italic, or oblique text styling.", "font-variant": "Selects alternate typographic forms, such as small capitals.", "line-height": "Sets the height of each line box, affecting vertical text spacing.", "letter-spacing": "Adds or removes space between characters.", "word-spacing": "Adds or removes space between words.", "text-align": "Aligns inline content within the line box.", "text-decoration": "Adds or removes text decoration such as underline or strike-through.", "text-transform": "Changes letter casing for display without changing the source text.", "text-indent": "Indents the first line of a text block.", "text-shadow": "Draws a shadow behind text.", "text-overflow": "Controls how clipped inline text is indicated, for example with an ellipsis.", "white-space": "Controls how spaces, tabs, and line breaks are collapsed or wrapped.", "word-break": "Controls where words may break across lines.", "overflow-wrap": "Allows long words or strings to break to prevent overflow.", "hyphens": "Controls whether words can be hyphenated when they wrap.", "writing-mode": "Sets whether text lines flow horizontally or vertically.",
  "text-decoration-line": "Chooses the line decoration, such as underline or line-through.", "text-decoration-color": "Sets the color of a text decoration line.", "text-decoration-style": "Chooses the pattern used to draw a text decoration line.", "text-decoration-thickness": "Sets the thickness of a text decoration line.", "text-underline-offset": "Sets the distance between underlined text and its underline.", "text-wrap": "Controls how text wraps across lines.",
  "flex": "Sets an item's grow, shrink, and basis values inside a flex container.", "flex-basis": "Sets an item's starting main-axis size before free space is distributed.", "flex-direction": "Sets the main axis direction for items in a flex container.", "flex-flow": "Sets flex direction and wrapping together.", "flex-grow": "Sets how much an item can grow to use extra space.", "flex-shrink": "Sets how much an item can shrink when space is limited.", "flex-wrap": "Controls whether flex items stay on one line or wrap onto more lines.", order: "Changes the visual order of an item inside a flex or grid container.", "justify-content": "Distributes items along the container's main axis.", "justify-items": "Aligns grid items along the inline axis of their grid areas.", "justify-self": "Aligns one grid or flex item along the inline axis.", "align-content": "Distributes rows or columns along the cross axis when there is extra space.", "align-items": "Aligns items along the cross axis. In a row, center lines them up vertically.", "align-self": "Overrides the container's cross-axis alignment for one item.", "place-content": "Sets align-content and justify-content together.", "place-items": "Sets align-items and justify-items together.", "place-self": "Sets align-self and justify-self together.", gap: "Sets the spacing between rows and columns in flex, grid, or multicolumn layout.", "row-gap": "Sets the space between rows.", "column-gap": "Sets the space between columns.",
  "grid-template": "Sets explicit grid rows and columns together.", "grid-template-columns": "Defines the sizes and number of explicit grid columns.", "grid-template-rows": "Defines the sizes and number of explicit grid rows.", "grid-template-areas": "Names areas in the grid so items can be placed into them.", "grid-auto-flow": "Controls how automatically placed grid items fill the grid.", "grid-auto-columns": "Sets the size of columns created automatically.", "grid-auto-rows": "Sets the size of rows created automatically.", "grid-column": "Sets the grid column lines an item starts and ends at.", "grid-row": "Sets the grid row lines an item starts and ends at.", "grid-area": "Places an item into a named grid area or sets its grid lines.",
  overflow: "Controls how content that does not fit the box is handled.", "overflow-x": "Controls horizontal overflow when content is wider than the box.", "overflow-y": "Controls vertical overflow when content is taller than the box.", "overscroll-behavior": "Controls what happens when scrolling reaches the edge of a scroll container.", "object-fit": "Controls how replaced content such as an image is resized inside its box.", "object-position": "Sets the alignment of replaced content inside its box.", visibility: "Controls whether the element is visible while keeping its layout space.",
  "box-shadow": "Draws one or more shadows around the element's box.", "filter": "Applies visual effects such as blur, brightness, or grayscale.", "backdrop-filter": "Applies visual effects to the content behind a translucent element.", "mix-blend-mode": "Controls how the element's colors blend with the backdrop.", "clip-path": "Clips the visible area to a shape.", "cursor": "Chooses the pointer shape shown when the pointer is over the element.", "pointer-events": "Controls whether the element can be the target of pointer interaction.", "user-select": "Controls whether the user can select the element's text.", "touch-action": "Controls which touch gestures the browser handles on the element.", resize: "Allows the user to resize the element in the directions specified.", "accent-color": "Sets the accent color used by supported form controls.", "color-scheme": "Hints which light or dark color scheme the element and browser controls should use.", appearance: "Controls whether a control uses the browser's native appearance.",
  transform: "Moves, rotates, scales, or skews the element without changing normal document flow.", "transform-origin": "Sets the point around which a transform is applied.", "transform-style": "Controls whether transformed children are rendered in 3D space.", perspective: "Sets the viewing distance for 3D transformed children.", transition: "Animates changes to selected CSS properties over time.", "transition-property": "Chooses which property changes should animate.", "transition-duration": "Sets how long a transition takes.", "transition-delay": "Sets how long to wait before a transition starts.", "transition-timing-function": "Controls the rate of change during a transition.", animation: "Sets an animation name, timing, duration, and other animation options.", "animation-name": "Selects the keyframes animation to run.", "animation-duration": "Sets how long one animation cycle takes.", "animation-delay": "Sets how long to wait before an animation starts.", "animation-iteration-count": "Sets how many times an animation repeats.", "animation-direction": "Controls whether alternate animation cycles play forward or backward.", "animation-fill-mode": "Sets which styles apply before or after an animation runs.", "animation-play-state": "Pauses or resumes an animation.", "animation-timing-function": "Controls the rate of change during each animation cycle.",
  "list-style": "Sets a list marker's type, position, and image together.", "list-style-type": "Chooses the marker used for list items, such as a disc or decimal number.", "list-style-position": "Sets whether the marker sits inside or outside the list item's text box.", "list-style-image": "Sets an image to use as the list marker.", content: "Sets generated content for pseudo-elements such as ::before and ::after.", "counter-reset": "Creates or resets a CSS counter.", "counter-increment": "Increases or decreases a CSS counter.", "table-layout": "Controls how a table calculates column widths.", "border-collapse": "Controls whether adjacent table cell borders are separate or shared.", "caption-side": "Sets which side of a table the caption is placed on.",
};

function makeStep(line: number, file: "html" | "css", kind: "markup" | "style", title: string, explanation: string): TraceStep {
  return { line, file, kind, title, explanation, variables: {}, output: [], callStack: [] };
}

function htmlAttributeMeaning(tag: string, attribute: string, value: string | undefined) {
  const name = attribute.toLowerCase();
  const specific = attributeMeanings[`${tag}.${name}`];
  if (specific) return specific;
  if (globalAttributes[name]) return globalAttributes[name];
  if (name.startsWith("aria-")) return `Provides accessibility information named “${name.slice(5)}” for assistive technology. The value is “${value ?? "(empty)"}”.`;
  if (name.startsWith("data-")) return `Stores custom, machine-readable data named “${name.slice(5)}” on this element for scripts or CSS to read.`;
  if (name.startsWith("on")) return `Names a JavaScript event handler for ${name.slice(2) || "an event"}. This app never runs inline handlers.`;
  const common: Record<string, string> = {
    href: "Sets the URL or page fragment that this element points to.", target: "Chooses the browsing context where a linked or submitted result opens.", rel: "Describes the relationship between this element and its linked resource.", type: "Selects the element's specific format or behavior.", name: "Gives the field or resource a name used by forms or scripts.", value: "Sets the element's value or submitted form value.", src: "Names a source file for this element. External resources are blocked in this preview.", alt: "Provides replacement text for content that cannot be seen.", width: "Sets or hints the element's width.", height: "Sets or hints the element's height.", title: "Adds advisory text describing this element.", placeholder: "Shows a short hint while a form field is empty.", required: "Requires a value before a form can be submitted.", disabled: "Disables interaction with this form control.", checked: "Starts a checkbox or radio control in the selected state.", selected: "Marks this option as selected initially.", for: "Connects a label to the form control with the matching id.", scope: "Identifies which table cells a header describes.", colspan: "Makes a table cell span multiple columns.", rowspan: "Makes a table cell span multiple rows.", controls: "Requests visible browser controls for a media element.", autoplay: "Requests automatic media playback; browsers may restrict it.", muted: "Starts media without sound.", loop: "Requests that media restart when it reaches the end.", loading: "Hints whether a resource should load eagerly or lazily.",
  };
  if (common[name]) return common[name];
  return `Adds the “${name}” attribute to <${tag}>. It has the value “${value ?? "(boolean attribute: present)"}”. If it is not a standard attribute for this element, the browser may ignore it.`;
}

function explainHtml(source: string): TraceStep[] {
  const steps: TraceStep[] = [];
  const tokenPattern = /<!--[\s\S]*?-->|<!doctype\b[^>]*>|<\/?[a-z][\s\S]*?>/gi;
  let lastIndex = 0;
  const addText = (text: string, start: number) => {
    text.split("\n").forEach((part, offset) => {
      if (!part.trim()) return;
      const line = source.slice(0, start).split("\n").length + offset;
      steps.push(makeStep(line, "html", "markup", "Text node", `This text appears inside its parent element: “${part.trim()}”.`));
    });
  };
  let match: RegExpExecArray | null;
  while ((match = tokenPattern.exec(source))) {
    addText(source.slice(lastIndex, match.index), lastIndex);
    lastIndex = tokenPattern.lastIndex;
    const token = match[0];
    const line = source.slice(0, match.index).split("\n").length;
    if (token.startsWith("<!--")) {
      steps.push(makeStep(line, "html", "markup", "HTML comment", "This is a note for people reading the source. Browsers do not display comment text as page content."));
      continue;
    }
    if (/^<!doctype/i.test(token)) {
      steps.push(makeStep(line, "html", "markup", "Document type", "Declares an HTML document so the browser uses modern standards mode."));
      continue;
    }
    const close = /^<\s*\//.test(token);
    const nameMatch = token.match(/^<\s*\/?\s*([a-z][\w:-]*)/i);
    if (!nameMatch) continue;
    const tag = nameMatch[1].toLowerCase();
    if (close) {
      steps.push(makeStep(line, "html", "markup", `Close </${tag}>`, `Ends the <${tag}> element. Closing it tells the browser that the following content belongs outside this element.`));
      continue;
    }
    const standard = standardElements[tag];
    const description = htmlElements[tag] ?? (standard
      ? `This is a standard web platform element${standard.interface ? ` represented by the ${standard.interface} browser interface` : ""}.${standard.obsolete ? " It is marked obsolete, so newer HTML should usually be preferred." : ""} Reference: ${standard.href}`
      : tag.includes("-")
      ? `This is a custom element named <${tag}>. A web component can define its behavior; this preview displays its markup but does not run component scripts.`
      : `Creates an <${tag}> element. This name is not in the built-in HTML reference, so check its spelling or confirm that a custom component is intended.`);
    steps.push(makeStep(line, "html", "markup", `Element <${tag}>`, description));

    const attrStart = nameMatch[0].length;
    const attrSource = token.slice(attrStart, token.length - 1);
    const attrPattern = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let attr: RegExpExecArray | null;
    while ((attr = attrPattern.exec(attrSource))) {
      const attrName = attr[1];
      if (attrName === "/" || attrName === "!") continue;
      const value = attr[2] ?? attr[3] ?? attr[4];
      const attrLine = line + token.slice(attrStart, attrStart + attr.index).split("\n").length - 1;
      const valueDescription = htmlAttributeMeaning(tag, attrName, value);
      steps.push(makeStep(attrLine, "html", "markup", `Attribute ${attrName}${value === undefined ? "" : `=“${value}”`}`, valueDescription));
    }
  }
  addText(source.slice(lastIndex), lastIndex);
  return steps;
}

function selectorMeaning(selector: string) {
  const value = selector.trim();
  const knownSelector = cssSelectorCatalog.get(value);
  if (knownSelector?.prose) return `${knownSelector.prose}${knownSelector.href ? ` Reference: ${knownSelector.href}` : ""}`;
  if (value.startsWith("@media")) return `Responsive rule. It applies its nested styles only when the viewport matches “${value.slice(6).trim()}”.`;
  if (value.startsWith("@supports")) return `Feature query. Its nested styles apply only when the browser supports “${value.slice(9).trim()}”.`;
  if (value.startsWith("@keyframes") || value.startsWith("@-webkit-keyframes")) return "Defines the named animation's keyframes. The animation property can refer to this name.";
  if (value.startsWith("@font-face")) return "Declares a font face that CSS can use by its font-family name. External font files are removed from this preview.";
  if (value.startsWith("@")) return `Starts the “${value.split(/\s/)[0]}” at-rule, which changes how the rules inside this block are interpreted.`;
  if (value === ":root") return "Selects the document root element. It is often used for shared CSS variables and page-wide defaults.";
  if (value === "*") return "The universal selector matches every element in the document.";
  if (/^#[\w-]+$/.test(value)) return `Selects the element whose id is “${value.slice(1)}”.`;
  if (/^\.[\w-]+$/.test(value)) return `Selects every element with the class “${value.slice(1)}”.`;
  if (/^[a-z][\w-]*$/i.test(value)) return `Selects every <${value}> element.`;
  const compound = value.match(/^\.([\w-]+)\s+([a-z][\w-]*)$/i);
  if (compound) return `Selects <${compound[2]}> elements nested inside an element with class “${compound[1]}”.`;
  if (value.includes(":hover")) return `Selects “${value.replace(/:hover/g, "")}” while the pointer is over it. This is a temporary interaction state.`;
  if (value.includes(":focus")) return `Selects “${value.replace(/:focus(?:-visible|-within)?/g, "")}” when it or a related control has keyboard or input focus.`;
  if (value.includes("::before") || value.includes("::after")) return `Selects a generated pseudo-element for “${value.replace(/::(?:before|after)/g, "") || "the matched element"}”. The content property can add its text.`;
  return `Selects elements matching “${value}”. Combinators, classes, ids, attributes, and pseudo-classes in this selector determine which elements receive the declarations.`;
}

function valueMeaning(property: string, value: string) {
  const normalized = value.trim().toLowerCase();
  if (property === "display") {
    const descriptions: Record<string, string> = { flex: "Its children become flex items arranged along a main axis.", grid: "Its children become grid items placed in rows and columns.", none: "The element is removed from layout and is not displayed.", block: "The element starts on a new line and normally takes the available width.", inline: "The element flows within a line of text.", "inline-flex": "The element stays inline while its children use flexbox.", "inline-block": "The element stays in the line but accepts box dimensions." };
    if (descriptions[normalized]) return descriptions[normalized];
  }
  if (property === "position") {
    const descriptions: Record<string, string> = { static: "The element stays in normal document flow.", relative: "The element stays in normal flow and can be offset from its original position.", absolute: "The element is positioned relative to its nearest positioned ancestor.", fixed: "The element is positioned relative to the viewport and stays there while scrolling.", sticky: "The element scrolls normally until it reaches its sticky offset, then stays in view." };
    if (descriptions[normalized]) return descriptions[normalized];
  }
  if (property === "justify-content" || property === "align-items" || property === "align-content") {
    const alignments: Record<string, string> = { center: "centers the items on this axis.", "space-between": "places the first and last items at opposite ends and distributes the remaining space between items.", "space-around": "distributes space around each item.", "space-evenly": "distributes equal gaps around and between items.", start: "packs items at the start of this axis.", end: "packs items at the end of this axis.", stretch: "expands eligible items to fill the available space." };
    if (alignments[normalized]) return alignments[normalized];
  }
  if (property === "flex-direction") {
    const directions: Record<string, string> = { row: "places flex items from left to right in the current writing direction.", column: "stacks flex items vertically.", "row-reverse": "places flex items in a row in reverse order.", "column-reverse": "stacks flex items vertically in reverse order." };
    if (directions[normalized]) return directions[normalized];
  }
  if (property === "text-align" && normalized === "center") return "centers the inline text and content within the line box.";
  if (property === "box-sizing" && normalized === "border-box") return "includes padding and borders inside the declared width and height.";
  if (property === "box-sizing" && normalized === "content-box") return "measures width and height on the content only; padding and borders are added outside.";
  if (property === "font-weight" && normalized === "700") return "uses a bold font weight.";
  if (property === "font-weight" && normalized === "400") return "uses the regular font weight.";
  if (property === "text-decoration" && normalized === "none") return "removes the usual text decoration, such as a link underline.";
  if (normalized === "none") return "turns this feature off for the matched element.";
  if (normalized === "auto") return "lets the browser choose a suitable value.";
  if (normalized.endsWith("%")) return `uses ${value} relative to a reference size, such as the containing block or font size depending on this property.`;
  if (/^-?\d+(\.\d+)?(px|rem|em|vh|vw|ch|ex|vmin|vmax)$/.test(normalized)) return `uses a length of ${value}. The unit determines whether it is fixed (px) or relative (rem, em, viewport units).`;
  if (/^#[0-9a-f]{3,8}$/i.test(value) || /^(rgb|rgba|hsl|hsla|oklch)\(/i.test(value)) return `uses ${value} as a color value.`;
  if (normalized.includes("var(--")) return `reads the custom property ${normalized.match(/var\((--[\w-]+)/)?.[1] ?? "named inside var()"}; that variable can be defined elsewhere in the stylesheet.`;
  return `uses “${value}” as the value for this property.`;
}

function cssValueReference(value: string) {
  const names = [...value.matchAll(/([a-z-]+)\(/gi)].map((match) => `${match[1].toLowerCase()}()`);
  const features = [...new Set(names)].map((name) => cssFunctionCatalog.get(name)).filter((feature): feature is WebRefFeature => Boolean(feature));
  if (!features.length) return "";
  return ` CSS functions used here: ${features.map((feature) => `${feature.name}${feature.syntax ? ` accepts ${feature.syntax}` : ""}${feature.prose ? ` — ${feature.prose}` : ""}${feature.href ? ` (Reference: ${feature.href})` : ""}`).join("; ")}.`;
}

function cssPropertyMeaning(property: string, value: string, selector: string) {
  const name = property.trim().toLowerCase();
  if (name.startsWith("--")) return `Defines the custom property “${name}” with value “${value}”. Other rules can reuse it with var(${name}).`;
  if (name.startsWith("-") && !cssProperties[name]) return `Sets the vendor-prefixed property “${name}” to “${value}”. The prefix targets a browser-specific or older implementation.`;
  const description = cssProperties[name];
  const standard = cssPropertyCatalog.get(name);
  if (!description) {
    const descriptorRule = selector.startsWith("@") ? selector.split(/[\s({]/)[0] : "";
    const descriptor = cssDescriptorCatalog.get(`${descriptorRule}|${name}`);
    if (descriptor) return `“${name}: ${value}” is a descriptor for ${descriptorRule}; it configures that at-rule rather than styling an ordinary element.${descriptor.syntax ? ` Its expected syntax is ${descriptor.syntax}.` : ""}${descriptor.href ? ` Reference: ${descriptor.href}` : ""}`;
    if (standard) {
      const details = [
        standard.syntax ? `Allowed value pattern: ${standard.syntax}.` : "",
        standard.initial ? `Initial value: ${standard.initial}.` : "",
        standard.appliesTo ? `Applies to: ${standard.appliesTo}.` : "",
        standard.inherited ? `Inherited by children: ${standard.inherited}.` : "",
      ].filter(Boolean).join(" ");
      return `“${name}: ${value}” sets this standard CSS property on elements matched by “${selector}”. ${details}${cssValueReference(value)}${standard.href ? ` Reference: ${standard.href}` : ""}`;
    }
    // CSS.supports(name, value) checks both halves of a declaration. Testing
    // `initial` separately lets the guide still recognize a real property when
    // an AI-generated snippet contains a misspelled or unsupported value.
    const propertyKnown = typeof CSS !== "undefined" && typeof CSS.supports === "function"
      ? CSS.supports(name, "initial")
      : null;
    const declarationSupported = typeof CSS !== "undefined" && typeof CSS.supports === "function"
      ? CSS.supports(name, value)
      : null;
    if (propertyKnown === true && declarationSupported === false) return `“${name}” is a CSS property, but this browser does not accept “${value}” as its value. The browser may ignore this declaration. Check the value's spelling and allowed forms.`;
    if (propertyKnown === false && declarationSupported === false) return `This browser does not recognize “${name}: ${value}” as a supported CSS declaration. It may be a typo, a property from a newer browser, or a framework-specific token.`;
    if (propertyKnown === true || declarationSupported === true) return `“${name}” is a browser-recognized CSS property. It changes the matching element's ${name.replace(/-/g, " ")} behavior using “${value}”. CodeFlow has not yet added a property-specific lesson for it.`;
    return `Sets “${name}” to “${value}” on elements matching “${selector}”. The browser applies this if it recognizes the property.`;
  }
  return `${description} The value “${value}” ${valueMeaning(name, value)}${cssValueReference(value)} Applies to elements selected by “${selector}”.`;
}

function splitDeclarations(text: string) {
  const declarations: string[] = [];
  let start = 0; let depth = 0; let quote = ""; let comment = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]; const next = text[index + 1];
    if (comment) { if (char === "*" && next === "/") { comment = false; index += 1; } continue; }
    if (quote) { if (char === "\\") index += 1; else if (char === quote) quote = ""; continue; }
    if (char === "/" && next === "*") { comment = true; index += 1; continue; }
    if (char === "\"" || char === "'") { quote = char; continue; }
    if (char === "(" || char === "[") depth += 1;
    else if (char === ")" || char === "]") depth = Math.max(0, depth - 1);
    else if (char === ";" && depth === 0) { declarations.push(text.slice(start, index)); start = index + 1; }
  }
  if (text.slice(start).trim()) declarations.push(text.slice(start));
  return declarations;
}

function explainCss(source: string): TraceStep[] {
  const steps: TraceStep[] = [];
  const lines = source.split("\n");
  let selector = "the current rule";
  const stack: string[] = [];
  let inComment = false;
  lines.forEach((raw, index) => {
    let line = raw.trim();
    if (!line) return;
    if (inComment) {
      if (line.includes("*/")) inComment = false;
      return;
    }
    if (line.startsWith("/*")) { if (!line.includes("*/")) inComment = true; return; }
    line = line.replace(/\/\*[\s\S]*?\*\//g, "").trim();
    if (!line) return;
    const lineNumber = index + 1;
    let body = line;
    const openAt = line.indexOf("{");
    if (openAt >= 0) {
      const newSelector = line.slice(0, openAt).trim();
      if (newSelector) {
        selector = newSelector;
        const atRuleName = newSelector.startsWith("@") ? newSelector.split(/[\s({]/)[0] : "";
        const atRule = atRuleName ? cssAtRuleCatalog.get(atRuleName) : undefined;
        const atRuleExplanation = atRule?.prose
          ? `${atRule.prose}${atRule.syntax ? ` Syntax: ${atRule.syntax}.` : ""}${atRule.href ? ` Reference: ${atRule.href}` : ""}`
          : selectorMeaning(newSelector);
        steps.push(makeStep(lineNumber, "css", "style", atRuleName ? `At-rule ${atRuleName}` : `Selector ${newSelector}`, atRuleExplanation));
        stack.push(newSelector);
      }
      body = line.slice(openAt + 1);
    }
    const closeAt = body.lastIndexOf("}");
    if (closeAt >= 0) body = body.slice(0, closeAt);
    for (const declaration of splitDeclarations(body)) {
      const colon = declaration.indexOf(":");
      if (colon <= 0) continue;
      const property = declaration.slice(0, colon).trim();
      const value = declaration.slice(colon + 1).trim();
      if (!property || !value) continue;
      steps.push(makeStep(lineNumber, "css", "style", `${property}: ${value}`, cssPropertyMeaning(property, value, selector)));
    }
    if (closeAt >= 0) {
      steps.push(makeStep(lineNumber, "css", "style", "Rule closes", `Closes the “${stack.pop() ?? selector}” block. Its declarations no longer apply outside that block.`));
      selector = [...stack].reverse().find((item) => !item.startsWith("@")) ?? "the current rule";
    }
  });
  return steps;
}

export function explainMarkup(html: string, css: string): TraceStep[] {
  return [...explainHtml(html), ...explainCss(css)];
}
