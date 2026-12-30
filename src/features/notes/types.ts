/**
 * Strict domain types for the Notes feature.
 * Prose uses typed inline segments instead of raw HTML strings so rendering
 * stays XSS-safe and CSP-clean with zero `dangerouslySetInnerHTML`.
 */

export type NoteTopic = 'research' | 'systems' | 'frontend';
export type TopicFilter = 'all' | NoteTopic;

export type TextSegment =
  | string
  | { readonly code: string }
  | { readonly strong: string }
  | { readonly strongCode: string };

export interface RichText {
  readonly segments: readonly TextSegment[];
}

export interface TableColumn {
  readonly key: string;
  readonly label: string;
  readonly align?: 'left' | 'right';
}

export type TableCell =
  | { readonly kind: 'text'; readonly value: string }
  | { readonly kind: 'code'; readonly value: string }
  | {
      readonly kind: 'number';
      readonly value: string;
      readonly tone?: 'default' | 'negative' | 'positive';
    }
  | {
      readonly kind: 'badge';
      readonly label: string;
      readonly tone: 'pass' | 'fail';
    };

export interface GateItem {
  readonly name: string;
  readonly value: string;
  readonly requirement: string;
  readonly status: 'pass' | 'fail';
}

export interface FlowStep {
  readonly label: string;
  readonly tone?: 'default' | 'vault';
}

export interface EgressHost {
  readonly url: string;
  readonly description: string;
}

export interface PillarItem {
  readonly title: string;
  readonly body: string;
  readonly identifier: string;
}

export type ArticleBlock =
  | { readonly type: 'paragraph'; readonly content: readonly TextSegment[] }
  | {
      readonly type: 'heading';
      readonly id: string;
      readonly number: string;
      readonly tocLabel: string;
      readonly text: string;
    }
  | {
      readonly type: 'list';
      readonly ordered?: boolean;
      readonly items: readonly (readonly TextSegment[])[];
    }
  | {
      readonly type: 'slip';
      readonly label: string;
      readonly text: string;
    }
  | {
      readonly type: 'callout';
      readonly tone: 'info' | 'fail';
      readonly lead?: string;
      readonly content: readonly TextSegment[];
    }
  | {
      readonly type: 'table';
      readonly caption: string;
      readonly columns: readonly TableColumn[];
      readonly rows: readonly Record<string, TableCell>[];
    }
  | {
      readonly type: 'gates';
      readonly label: string;
      readonly items: readonly GateItem[];
    }
  | {
      readonly type: 'flow';
      readonly label: string;
      readonly badge: string;
      readonly steps: readonly FlowStep[];
    }
  | {
      readonly type: 'egress';
      readonly title: string;
      readonly badge: string;
      readonly hosts: readonly EgressHost[];
    }
  | {
      readonly type: 'pillars';
      readonly items: readonly PillarItem[];
    };

export interface MiniLedgerMetric {
  readonly label: string;
  readonly value: string;
  readonly tone?: 'default' | 'amber' | 'negative';
}

export interface LeadLedgerSummary {
  readonly heading: string;
  readonly verdict: string;
  readonly metrics: readonly MiniLedgerMetric[];
}

export interface NoteCta {
  readonly label: string;
  readonly href: string;
  readonly external?: boolean;
}

export interface NoteEntry {
  readonly slug: string;
  readonly topic: NoteTopic;
  readonly dateLabel: string;
  readonly readTime: string;
  readonly projectLabel: string;
  readonly title: string;
  readonly description: string;
  readonly deck: string;
  readonly summary: string;
  readonly metricLabel: string;
  readonly metricTone?: 'default' | 'fail';
  readonly featured?: boolean;
  readonly leadLedger?: LeadLedgerSummary;
  readonly cta: NoteCta;
  readonly blocks: readonly ArticleBlock[];
}

export interface LedgerFact {
  readonly value: string;
  readonly label: string;
}

export interface CompanionDoc {
  readonly kicker: string;
  readonly title: string;
  readonly summary: string;
  readonly href: string;
  readonly ctaLabel: string;
}

export interface TocHeading {
  readonly id: string;
  readonly number: string;
  readonly label: string;
}

export interface TopBarStation {
  readonly id: 'home' | 'notes' | 'research' | 'dinero';
  readonly label: string;
  readonly href: string;
}
