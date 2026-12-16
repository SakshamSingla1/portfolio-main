import { lazy, type ComponentType } from "react";
import type { PortfolioTemplateProps } from "./types";

/**
 * Every selectable portfolio template, keyed by the `templateKey` the backend
 * stores (TemplateKeyEnum). Each is code-split so a visitor only downloads the
 * template the portfolio actually uses.
 *
 * To add a template: create `<Name>Template.tsx` (+ its hero in
 * sections/hero/), add it here with its hero image width, and add the key to
 * the backend enum + CHECK constraint and to portfolio-fe's template picker.
 */
export const TEMPLATES = {
  CLASSIC: lazy(() => import("./ClassicTemplate")),
  MODERN: lazy(() => import("./ModernTemplate")),
  MINIMAL: lazy(() => import("./MinimalTemplate")),
  BOLD: lazy(() => import("./BoldTemplate")),
  TERMINAL: lazy(() => import("./TerminalTemplate")),
  ELEGANT: lazy(() => import("./ElegantTemplate")),
  CREATIVE: lazy(() => import("./CreativeTemplate")),
  BENTO: lazy(() => import("./BentoTemplate")),
  NOIR: lazy(() => import("./NoirTemplate")),
} satisfies Record<string, ComponentType<PortfolioTemplateProps>>;

export type TemplateKey = keyof typeof TEMPLATES;

export const DEFAULT_TEMPLATE: TemplateKey = "CLASSIC";

/**
 * Width (px) of the profile image each template's hero requests. Must match the
 * hero's own `getOptimizedImageUrl(..., { width })` exactly, otherwise the
 * preload fetches a Cloudinary variant the page never uses. `null` = that hero
 * never shows the photo (Minimal), so nothing is preloaded.
 */
export const HERO_IMAGE_WIDTH: Record<TemplateKey, number | null> = {
  CLASSIC: 800,
  MODERN: 400,
  MINIMAL: null,
  BOLD: 800,
  TERMINAL: 200,
  ELEGANT: 600,
  CREATIVE: 500,
  BENTO: 600,
  NOIR: 700,
};

/** Falls back to the default template for a missing or unknown key. */
export const resolveTemplateKey = (key: string | null | undefined): TemplateKey =>
  key && key in TEMPLATES ? (key as TemplateKey) : DEFAULT_TEMPLATE;
