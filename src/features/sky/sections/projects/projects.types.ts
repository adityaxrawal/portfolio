/**
 * @file projects.types.ts
 * @description Content types for the project bento and the research bench.
 */

export type ProjectCategory = 'quant' | 'data' | 'fin';

export type ProjectStatus = 'active' | 'built' | 'prototype' | 'planned';

/** Interactive illustration inside a project card. */
export type ProjectVisual =
  | 'equityPipeline'
  | 'monteCarlo'
  | 'eventFeed'
  | 'monthlyBars'
  | 'reconcile'
  | 'formulas'
  | 'none';

export interface Project {
  id: string;
  title: string;
  status: ProjectStatus;
  category: ProjectCategory;
  /** `feature` spans 2×2, `wide` spans 2×1, `normal` is 1×1. */
  size: 'feature' | 'wide' | 'normal';
  description: string;
  stack: string[];
  /**
   * Repository name under the owner's GitHub account. The link and the
   * "updated" date are built from it, the date from live GitHub data.
   */
  repo: string;
  visual: ProjectVisual;
  /** Extra numbers shown on the featured card. */
  facts?: { value: string; label: string }[];
  /** Scrolling list, e.g. strategy plugin names. */
  marquee?: string[];
  /** Pipeline steps for the `eventFeed` visual. */
  flow?: string[];
  /** Label shown under an illustration that uses made-up data. */
  sampleNote?: string;
}

/** A formula card for the `formulas` visual. Text is plain, no markup. */
export interface FormulaCard {
  name: string;
  /** Rendered left to right; `frac` draws a fraction. */
  parts: (string | { num: string; den: string })[];
}

export interface PlannedProject {
  name: string;
  description: string;
  stack: string[];
}

export interface ProjectFilter {
  id: 'all' | ProjectCategory;
  label: string;
}
