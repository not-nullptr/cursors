import manifestJson from "@/data/manifest.json";

export type SvgScore = { ok: boolean; alpha_iou: number; color_err: number };

export type Variant = {
  key: string;
  w: number;
  h: number;
  bpp: number;
  hotspot: [number, number];
  invert: boolean;
  bbox?: [number, number, number, number];
  png: string;
  svg?: string;
  svgScore?: SvgScore;
};

export type Animation = {
  key: string;
  bbox?: [number, number, number, number];
  frames: number;
  delays: number[];
  webp: string;
  apng: string;
  gif: string;
  framesDir: string;
  framesZip?: string;
};

export type Cursor = {
  name: string;
  title: string;
  role: string | null;
  file: string;
  animated: boolean;
  variants: Variant[];
  animations: Animation[];
  formats: Format[];
};

export type Group = {
  id: string;
  label: string;
  versions: string[];
  latest: string;
  logo: string;
  era: string;
  preVista: boolean;
  count: number;
  cursors: Cursor[];
};

export type Manifest = {
  generated: string;
  totalCursors: number;
  groups: Group[];
};

export const manifest = manifestJson as unknown as Manifest;

export type Format = "svg" | "png" | "frames" | "apng" | "webp" | "gif";

export const FORMAT_LABEL: Record<Format, string> = {
  svg: "SVG",
  png: "PNG",
  frames: "PNG sequence",
  apng: "APNG",
  webp: "WebP",
  gif: "GIF",
};

/** Order shown in the picker: vector first, then stills, then animation. */
export const FORMAT_ORDER: Format[] = ["svg", "png", "frames", "apng", "webp", "gif"];

const BASE = import.meta.env.BASE_URL;

export function assetUrl(groupId: string, rel: string): string {
  return `${BASE}${groupId}/${rel}`;
}

/** Smallest variant first, which is the order the dialog presents. */
export function variantsBySize(cursor: Cursor): Variant[] {
  return [...cursor.variants].sort((a, b) => a.w * a.h - b.w * b.h || a.bpp - b.bpp);
}

/** The dialog opens on the smallest variant: the least scaled copy in the file. */
export function defaultVariant(cursor: Cursor): Variant {
  return variantsBySize(cursor)[0];
}

/** Thumbnails want the most detail, so they take the far end of the same order. */
export function largestVariant(cursor: Cursor): Variant {
  const all = variantsBySize(cursor);
  return all[all.length - 1];
}

export function variantByKey(cursor: Cursor, key: string | null): Variant {
  if (!key) return defaultVariant(cursor);
  return cursor.variants.find((v) => v.key === key) ?? defaultVariant(cursor);
}

export function animationFor(cursor: Cursor, variantKey: string): Animation | undefined {
  return cursor.animations.find((a) => a.key === variantKey) ?? cursor.animations[0];
}

/** Which formats this exact variant can be delivered in. */
export function formatsFor(cursor: Cursor, variant: Variant): Format[] {
  const out: Format[] = [];
  if (variant.svg) out.push("svg");
  out.push("png");
  if (animationFor(cursor, variant.key)) out.push("webp", "gif", "apng", "frames");
  return out;
}

/** An animated cursor opens on its animation, not on a still of frame one. */
export function defaultFormat(cursor: Cursor, variant: Variant): Format {
  const available = formatsFor(cursor, variant);
  if (available.includes("webp")) return "webp";
  if (available.includes("svg")) return "svg";
  return "png";
}

export type Download = { href: string; filename: string; label: string };

/** One format, one variant, one file — what the single Download button hands over. */
export function downloadFor(
  cursor: Cursor,
  variant: Variant,
  format: Format,
  groupId: string,
): Download | null {
  const anim = animationFor(cursor, variant.key);
  const stem = `${cursor.name}_${variant.key}`;
  switch (format) {
    case "svg":
      return variant.svg
        ? { href: assetUrl(groupId, variant.svg), filename: `${stem}.svg`, label: "SVG" }
        : null;
    case "png":
      return { href: assetUrl(groupId, variant.png), filename: `${stem}.png`, label: "PNG" };
    case "frames":
      return anim?.framesZip
        ? {
            href: assetUrl(groupId, anim.framesZip),
            filename: `${stem}_frames.zip`,
            label: `${anim.frames} PNG frames`,
          }
        : null;
    case "apng":
      return anim
        ? { href: assetUrl(groupId, anim.apng), filename: `${stem}.apng.png`, label: "APNG" }
        : null;
    case "webp":
      return anim
        ? { href: assetUrl(groupId, anim.webp), filename: `${stem}.webp`, label: "WebP" }
        : null;
    case "gif":
      return anim
        ? { href: assetUrl(groupId, anim.gif), filename: `${stem}.gif`, label: "GIF" }
        : null;
    default:
      return null;
  }
}

export function groupById(id: string): Group | undefined {
  return manifest.groups.find((g) => g.id === id);
}

/** A still image to show while a format has nothing animated to display. */
export function stillUrl(variant: Variant, groupId: string): string {
  return assetUrl(groupId, variant.svg ?? variant.png);
}

export function previewUrl(cursor: Cursor, variant: Variant, format: Format, groupId: string): string {
  const anim = animationFor(cursor, variant.key);
  switch (format) {
    case "webp":
      return anim ? assetUrl(groupId, anim.webp) : stillUrl(variant, groupId);
    case "gif":
      return anim ? assetUrl(groupId, anim.gif) : stillUrl(variant, groupId);
    case "frames":
      return anim ? assetUrl(groupId, `${anim.framesDir}/000.png`) : stillUrl(variant, groupId);
    case "apng":
      return anim ? assetUrl(groupId, anim.apng) : stillUrl(variant, groupId);
    case "png":
      return assetUrl(groupId, variant.png);
    default:
      return stillUrl(variant, groupId);
  }
}

/** Animated sources must not be pixelated; PNG/SVG pixel art should be. */
export function isRasterPixelArt(format: Format): boolean {
  return format === "png" || format === "frames";
}
