// Standalone SVG files for the illustrations, served at /art/<key>.svg (src/app/art/[file]/route.ts). Lists and pages
// show them with <img>, so the browser downloads each drawing once and caches it, instead of every page carrying
// 116 inline drawings in its HTML and again in its RSC payload. A standalone file can't read the site's CSS
// variables, so the theme here uses the literal token values from globals.css (keep them in step). Lit faces and
// ground are paper, not pure white, because the shop is paper throughout (owner, 2026-12-03: no white mixed with bone).
// Next doesn't allow react-dom/server in the app, so the drawing's element tree is written out by the small
// serializer below. It only needs what the drawings use: plain SVG elements, fragments, arrays and props-only
// function components (no hooks, no context).
import { Fragment, isValidElement, type ReactNode } from "react";
import { HatchDef, type IsoTheme } from "@/components/art/iso-kit";
import { fitBox, trackedIso } from "./kit";
import { ART } from "./scenes";

const dayLiteral: IsoTheme = {
  line: "#092357", // navy-900
  top: "#f7f4ee", // paper
  side: "#e3e8f2", // navy-100
  hatch: "#7f93bf", // navy-400
  live: "#ff3131", // signal
  ground: "#f7f4ee", // paper
};

// SVG attributes that keep their camelCase name; every other camelCase prop becomes kebab-case (strokeWidth).
const CAMEL = new Set([
  "viewBox", "preserveAspectRatio", "patternUnits", "patternContentUnits", "patternTransform", "gradientUnits",
  "gradientTransform", "spreadMethod", "clipPathUnits", "maskUnits", "maskContentUnits", "markerUnits", "markerWidth",
  "markerHeight", "refX", "refY", "pathLength", "textLength", "lengthAdjust", "startOffset", "stdDeviation",
]);

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

function attrName(name: string) {
  if (name === "className") return "class";
  if (name === "xlinkHref") return "xlink:href";
  if (name.startsWith("aria") || name.startsWith("data")) return kebab(name);
  return CAMEL.has(name) ? name : kebab(name);
}

function attrs(props: Record<string, unknown>) {
  let out = "";
  for (const [name, value] of Object.entries(props)) {
    if (name === "children" || name === "key" || name === "ref" || value == null || value === false) continue;
    if (typeof value === "function") continue;
    const text =
      name === "style" && typeof value === "object"
        ? Object.entries(value as Record<string, unknown>)
            .filter(([, v]) => v != null && v !== "")
            .map(([k, v]) => `${kebab(k)}:${v}`)
            .join(";")
        : value === true
          ? ""
          : String(value);
    out += ` ${attrName(name)}="${escape(text)}"`;
  }
  return out;
}

function serialize(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number" || typeof node === "bigint") return escape(String(node));
  if (Array.isArray(node)) return node.map(serialize).join("");
  if (!isValidElement(node)) return "";
  const { type } = node;
  const props = node.props as Record<string, unknown> & { children?: ReactNode };
  if (type === Fragment) return serialize(props.children);
  if (typeof type === "function") return serialize((type as (p: unknown) => ReactNode)(props));
  if (typeof type !== "string") return "";
  const inner = serialize(props.children);
  return inner ? `<${type}${attrs(props)}>${inner}</${type}>` : `<${type}${attrs(props)}/>`;
}

/** The drawing as a complete SVG document, or null for an unknown key. */
export function artSvg(key: string): string | null {
  const def = ART[key];
  if (!def) return null;
  const { iso, bounds } = trackedIso(def.u);
  const hatchId = "h";
  // Build first: trackedIso collects the drawing's bounds while it is built.
  const content = serialize(def.build({ iso, t: dayLiteral, hatchId }));
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${fitBox(bounds)}">` +
    `<title>${escape(def.label)}</title>` +
    `<defs>${serialize(<HatchDef id={hatchId} t={dayLiteral} />)}</defs>` +
    content +
    `</svg>`
  );
}
