import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import css from "@webref/css";
import elements from "@webref/elements";

const [cssData, elementSpecs] = await Promise.all([
  css.listAll(),
  elements.listAll(),
]);

const compact = (items, fields) => items.map((item) => Object.fromEntries(
  fields.filter((field) => item[field] !== undefined).map((field) => [field, item[field]]),
));

const webElements = Object.values(elementSpecs)
  .flatMap(({ elements: specElements = [] }) => specElements)
  .reduce((index, element) => {
    const key = element.name.toLowerCase();
    const previous = index[key];
    if (!previous || (previous.obsolete && !element.obsolete)) {
      index[key] = {
        name: key,
        interface: element.interface,
        href: element.href,
        obsolete: element.obsolete ?? false,
      };
    }
    return index;
  }, {});

const catalog = {
  generatedAt: new Date().toISOString(),
  source: "W3C WebRef",
  htmlElements: webElements,
  css: {
    properties: compact(cssData.properties, ["name", "syntax", "initial", "appliesTo", "inherited", "prose", "href"]),
    selectors: compact(cssData.selectors, ["name", "syntax", "prose", "href"]),
    atrules: compact(cssData.atrules, ["name", "syntax", "prose", "href", "descriptors"]),
    functions: compact(cssData.functions, ["name", "syntax", "prose", "href"]),
    types: compact(cssData.types, ["name", "syntax", "prose", "href"]),
  },
};

const output = resolve("public/webref-catalog.json");
await mkdir(dirname(output), { recursive: true });
await writeFile(output, `${JSON.stringify(catalog)}\n`);
console.log(`Wrote WebRef catalog: ${Object.keys(webElements).length} HTML elements, ${cssData.properties.length} CSS properties, ${cssData.selectors.length} selectors, ${cssData.atrules.length} at-rules.`);
