export interface ExtractedPath {
  id: string;
  d: string;
  strokeWidth: number;
  length: number;
  transform?: string;
  clipPath?: string;
  mask?: string;
}

export interface ParsedSVGScript {
  id: string;
  language: string;
  viewBox: string;
  paths: ExtractedPath[];
  defsHTML?: string;
}

export interface DiscoveredSVGAsset {
  id: string;
  language: string;
  filename: string;
  type?: "svg" | "json";
}

interface BezierSegment {
  p0: [number, number, number?, number?];
  p1: [number, number, number?, number?];
  p2: [number, number, number?, number?];
  p3: [number, number, number?, number?];
}

interface HelloJSONPayload {
  strokes: BezierSegment[][];
}

function measurePathLength(d: string, transform?: string): number {
  if (typeof document === "undefined") return 100;
  try {
    const svgNS = "http://www.w3.org/2000/svg";
    const pathEl = document.createElementNS(svgNS, "path");
    pathEl.setAttribute("d", d);
    if (transform) pathEl.setAttribute("transform", transform);
    const len = pathEl.getTotalLength();
    return Number.isFinite(len) && len > 0 ? len : 100;
  } catch {
    return 100;
  }
}

function extractPathsRecursive(
  element: Element,
  parentTransform = "",
  parentClipPath = "",
  parentMask = "",
  collectedPaths: ExtractedPath[] = [],
  scriptId: string
): ExtractedPath[] {
  const currentTransform = element.getAttribute("transform") || "";
  const combinedTransform = [parentTransform, currentTransform]
    .filter(Boolean)
    .join(" ");

  const currentClipPath =
    element.getAttribute("clip-path") ||
    element.getAttribute("clipPath") ||
    parentClipPath;

  const currentMask = element.getAttribute("mask") || parentMask;
  const tagName = element.tagName.toLowerCase();

  if (tagName === "defs") return collectedPaths;

  if (tagName === "path") {
    const d = element.getAttribute("d") || "";
    if (d.trim().length > 0) {
      const fill = element.getAttribute("fill");
      const stroke = element.getAttribute("stroke");
      const rawStrokeWidth =
        element.getAttribute("stroke-width") ||
        element.getAttribute("strokeWidth") ||
        (element as HTMLElement).style?.strokeWidth;

      let strokeWidth = Number.parseFloat(rawStrokeWidth ?? "5");
      if ((!stroke || stroke === "none") && fill && fill !== "none") {
        strokeWidth = strokeWidth || 4.0;
      }

      collectedPaths.push({
        id: `${scriptId}-path-${collectedPaths.length}`,
        d,
        strokeWidth,
        length: measurePathLength(d, combinedTransform || undefined),
        transform: combinedTransform || undefined,
        clipPath: currentClipPath || undefined,
        mask: currentMask || undefined,
      });
    }
  }

  for (let i = 0; i < element.children.length; i++) {
    extractPathsRecursive(
      element.children[i],
      combinedTransform,
      currentClipPath,
      currentMask,
      collectedPaths,
      scriptId
    );
  }

  return collectedPaths;
}

function parseHelloJSON(
  json: HelloJSONPayload,
  item: DiscoveredSVGAsset
): ParsedSVGScript {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  const paths: ExtractedPath[] = [];

  const trackPoint = (x: number, y: number) => {
    const svgY = -y; // Flip Y-up font coordinates to SVG Y-down
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (svgY < minY) minY = svgY;
    if (svgY > maxY) maxY = svgY;
  };

  json.strokes.forEach((stroke, strokeIdx) => {
    if (!stroke || stroke.length === 0) return;

    const commands: string[] = [];
    let widthSum = 0;
    let widthCount = 0;

    stroke.forEach((seg, segIdx) => {
      const [x0, y0, , w0] = seg.p0;
      const [x1, y1] = seg.p1;
      const [x2, y2] = seg.p2;
      const [x3, y3, , w3] = seg.p3;

      trackPoint(x0, y0);
      trackPoint(x1, y1);
      trackPoint(x2, y2);
      trackPoint(x3, y3);

      if (typeof w0 === "number") {
        widthSum += w0;
        widthCount++;
      }
      if (typeof w3 === "number") {
        widthSum += w3;
        widthCount++;
      }

      if (segIdx === 0) {
        commands.push(`M ${x0.toFixed(2)} ${(-y0).toFixed(2)}`);
      }
      commands.push(
        `C ${x1.toFixed(2)} ${(-y1).toFixed(2)}, ${x2.toFixed(2)} ${(-y2).toFixed(2)}, ${x3.toFixed(2)} ${(-y3).toFixed(2)}`
      );
    });

    const d = commands.join(" ");
    const avgWidth = widthCount > 0 ? widthSum / widthCount : 30;
    const strokeWidth = Math.max(22, Math.min(44, avgWidth * 1.15));

    paths.push({
      id: `${item.id}-stroke-${strokeIdx}`,
      d,
      strokeWidth,
      length: measurePathLength(d),
    });
  });

  if (!Number.isFinite(minX)) {
    minX = 0;
    minY = -800;
    maxX = 2400;
    maxY = 100;
  }

  const pad = 75;
  const vbX = (minX - pad).toFixed(1);
  const vbY = (minY - pad).toFixed(1);
  const vbW = (maxX - minX + pad * 2).toFixed(1);
  const vbH = (maxY - minY + pad * 2).toFixed(1);

  return {
    id: item.id,
    language: item.language,
    viewBox: `${vbX} ${vbY} ${vbW} ${vbH}`,
    paths,
  };
}

export async function loadSVGScript(
  item: DiscoveredSVGAsset
): Promise<ParsedSVGScript> {
  if (item.type === "json" || item.filename.endsWith(".json")) {
    const response = await fetch(`/assets/json/${item.filename}`);
    if (!response.ok) {
      throw new Error(`Failed to load JSON stroke file: ${item.filename}`);
    }
    const json: HelloJSONPayload = await response.json();
    return parseHelloJSON(json, item);
  }

  const response = await fetch(`/assets/svg/${item.filename}`);
  if (!response.ok) {
    throw new Error(`Failed to load SVG file: ${item.filename}`);
  }

  const svgText = await response.text();
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgText, "image/svg+xml");

  const svgElement = doc.querySelector("svg");
  if (!svgElement) {
    throw new Error(`Invalid SVG markup in ${item.filename}`);
  }

  const viewBox = svgElement.getAttribute("viewBox") || "0 0 500 200";
  const defsElement = doc.querySelector("defs");
  const defsHTML = defsElement?.outerHTML;

  const extractedPaths = extractPathsRecursive(
    svgElement,
    "",
    "",
    "",
    [],
    item.id
  );

  return {
    id: item.id,
    language: item.language,
    viewBox,
    paths: extractedPaths,
    defsHTML,
  };
}

export function getFallbackHelloScript(): ParsedSVGScript {
  const d =
    "M 35 125 C 75 95, 115 40, 108 18 C 102 2, 82 6, 78 26 C 72 56, 70 110, 68 148 C 76 112, 96 86, 118 86 C 136 86, 134 148, 152 148 C 172 148, 198 118, 196 96 C 194 80, 174 82, 168 102 C 162 126, 178 148, 204 148 C 232 148, 268 78, 266 24 C 264 6, 246 8, 242 28 C 236 64, 236 148, 268 148 C 296 148, 326 78, 324 24 C 322 6, 304 8, 300 28 C 294 64, 294 148, 326 148 C 350 148, 366 122, 366 102 C 366 84, 396 84, 402 104 C 408 124, 394 148, 376 148 C 358 148, 358 104, 382 94 C 404 85, 424 102, 434 114";
  return {
    id: "fallback-en",
    language: "English",
    viewBox: "15 -5 440 175",
    paths: [
      {
        id: "fallback-stroke-0",
        d,
        strokeWidth: 7,
        length: measurePathLength(d),
      },
    ],
  };
}

export async function loadAllSVGScripts(): Promise<ParsedSVGScript[]> {
  try {
    const res = await fetch("/api/hello-assets");
    if (!res.ok) {
      return [getFallbackHelloScript()];
    }

    const data: { assets?: DiscoveredSVGAsset[] } = await res.json();
    const assets: DiscoveredSVGAsset[] = data.assets || [];

    if (assets.length === 0) {
      return [getFallbackHelloScript()];
    }

    const loadedScripts = await Promise.all(
      assets.map(async (asset) => {
        try {
          return await loadSVGScript(asset);
        } catch (err) {
          console.error(`Error loading asset "${asset.filename}":`, err);
          return null;
        }
      })
    );

    const valid = loadedScripts.filter(
      (script): script is ParsedSVGScript =>
        script !== null && script.paths.length > 0
    );

    return valid.length > 0 ? valid : [getFallbackHelloScript()];
  } catch {
    return [getFallbackHelloScript()];
  }
}