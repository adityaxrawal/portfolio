import type {
  CompanionDoc,
  LedgerFact,
  NoteEntry,
  NoteTopic,
  TopBarStation,
} from '../types';

import { links } from '@/config';

export const NOTES_SITE = {
  ownerName: 'Aditya Rawal',
  ownerShort: 'AR',
  email: links.email,
  github: links.githubLink,
  linkedIn: links.linkedInLink,
  twitter: links.twitterLink,
  resume: links.resumeLink,
  portfolioRepo: links.portfolioRepoLink,
  tagline:
    'Good products make hard numbers feel simple. Now I’m learning the numbers behind markets.',
  origin: 'https://www.adityarawal.com',
  indexTitle: 'Notes | Aditya Rawal',
  indexDescription:
    'Short notes from Bengaluru on things I built, tested, and occasionally threw away: NIFTY 500 signal costs, local-first Rust finance apps, and 8-bit HTML5 canvases.',
  footerSections: [
    ['About', '/#about'],
    ['Work', '/#work'],
    ['Projects', '/#projects'],
    ['Research', '/#research'],
    ['Skills', '/#skills'],
    ['Contact', '/#contact'],
    ['Notes', '/notes'],
  ] as readonly (readonly [label: string, href: string])[],
} as const;

export const TOPBAR_STATIONS: readonly TopBarStation[] = [
  { id: 'home', label: 'Home', href: '/' },
  { id: 'notes', label: 'Notes', href: '/notes' },
  { id: 'research', label: 'Research', href: '/reports/vanta-nifty500.html' },
  { id: 'dinero', label: 'Dinero', href: '/projects/dinero.html' },
];

export const TOPIC_LABELS: Record<NoteTopic, string> = {
  research: 'Research',
  systems: 'Systems',
  frontend: 'Frontend',
};

export const NOTES_HERO = {
  kicker: 'STOP: NOTES · BENGALURU',
  title: 'Field notes',
  lede: 'Short write-ups on things I built, tested, and occasionally threw away after work.',
};

export const LEDGER_FACTS: readonly LedgerFact[] = [
  { value: '3', label: 'notes published' },
  { value: '1', label: 'research kill-report' },
  { value: '1', label: 'local-first Rust build' },
  { value: '0', label: 'sprite sheets used' },
];

export const COMPANION_DOCS: readonly CompanionDoc[] = [
  {
    kicker: 'Research report · 2011–2025',
    title: 'VANTA NIFTY 500 Research Report',
    summary:
      'Full §6.1 signal table, §6.2 strategy gates, 5-fold walk-forward splits, and why 0 of 12 plugins are live.',
    href: '/reports/vanta-nifty500.html',
    ctaLabel: 'Open report →',
  },
  {
    kicker: 'Architecture case study · macOS',
    title: 'Dinero Architecture Case Study',
    summary:
      'Dual-queue ingestion, 6-layer extraction with optional Metal LLM fallback, staging drafts, and the 5-host egress boundary.',
    href: '/projects/dinero.html',
    ctaLabel: 'Open case study →',
  },
];

export const NOTES: readonly NoteEntry[] = [
  {
    slug: 'intraday-momentum-costs',
    topic: 'research',
    dateLabel: 'Dec 2026',
    readTime: '2 min read',
    projectLabel: 'VANTA NIFTY 500',
    title: 'Why a t = 6.42 intraday momentum signal died after costs',
    description:
      'Across 3,596 non-overlapping trading days, intraday-mom-20 hit t = 6.42 and still lost 28 bps per period after Indian intraday charges.',
    deck: 'A big sample size makes a small edge look convincing. Indian transaction costs don’t care.',
    summary:
      'I wanted to see if the strongest t-stat in my NIFTY 500 ledger could pay its way past Indian intraday charges. It couldn’t.',
    metricLabel: 't = 6.42 → net -28 bps',
    metricTone: 'fail',
    featured: true,
    leadLedger: {
      heading: 'intraday-mom-20 · 3,596 days',
      verdict: 'FAIL AFTER COSTS',
      metrics: [
        { label: 'Rank IC t-stat', value: '6.42', tone: 'amber' },
        { label: 'Gross spread', value: '+8 bps' },
        { label: 'RT cost', value: '18 bps' },
        { label: 'Net spread', value: '-28 bps', tone: 'negative' },
      ],
    },
    cta: {
      label: 'Read VANTA NIFTY 500 report →',
      href: '/reports/vanta-nifty500.html',
    },
    blocks: [
      {
        type: 'paragraph',
        content: [
          'I built VANTA to stop trusting pretty backtests. On paper, ',
          { code: 'intraday-mom-20' },
          ' looked like the strongest row in my entire research ledger: a rank IC t-statistic of ',
          { code: '6.42' },
          ' across ',
          { code: '3,596' },
          ' non-overlapping trading days (',
          { code: '2011-05-27 → 2025-11-28' },
          '), positive in every walk-forward fold.',
        ],
      },
      {
        type: 'paragraph',
        content: [
          'That is the trap with thousands of daily observations. Even a tiny effect produces a huge t-stat, right up until you ask whether the spread can pay for both legs of the trade.',
        ],
      },
      {
        type: 'heading',
        id: 'cost-model',
        number: '01',
        tocLabel: 'What costs did',
        text: 'What the cost model actually showed',
      },
      {
        type: 'paragraph',
        content: [
          'Every session, ',
          { code: 'intraday-mom-20' },
          ' buys at the next open and exits at that same day’s close. On the NSE, that pays brokerage, STT, stamp duty, SEBI fees, GST, exchange charges, and slippage (',
          { code: '5.0 bps' },
          ' assumed) on every round trip.',
        ],
      },
      {
        type: 'list',
        items: [
          [
            'Gross quantile spread per period: ',
            { code: '0.0008' },
            ' (8 bps)',
          ],
          ['Intraday round-trip cost: ', { code: '0.0018' }, ' (18 bps)'],
          ['Net quantile spread: ', { code: '-0.0028' }, ' (-28 bps)'],
        ],
      },
      {
        type: 'paragraph',
        content: [
          'Turnover looked calm (',
          { code: '0.174' },
          ') and IC decay stayed flat past 20 days. None of that rescues an 8 bps gross edge against an 18 bps intraday round trip.',
        ],
      },
      {
        type: 'heading',
        id: 'comparison',
        number: '02',
        tocLabel: 'Two killed signals',
        text: 'Same trap in 5-day reversal',
      },
      {
        type: 'paragraph',
        content: [
          { code: 'reversal-5d' },
          ' pulled the same trick. It printed ',
          { code: 't = 4.16' },
          ' over ',
          { code: '719' },
          ' non-overlapping 5-day periods, with a half-life of only ',
          { code: '2 days' },
          ' — shorter than its 5-day holding window — and turnover of ',
          { code: '0.796' },
          '. After CNC round-trip costs of ',
          { code: '0.0034' },
          ', the net spread dropped to ',
          { code: '-0.0043' },
          '.',
        ],
      },
      {
        type: 'table',
        caption: 'Killed signals after Indian transaction costs',
        columns: [
          { key: 'signal', label: 'Signal' },
          { key: 'tstat', label: 't-stat', align: 'right' },
          { key: 'gross', label: 'Gross', align: 'right' },
          { key: 'cost', label: 'RT cost', align: 'right' },
          { key: 'net', label: 'Net spread', align: 'right' },
          { key: 'turnover', label: 'Turnover', align: 'right' },
          { key: 'verdict', label: 'Verdict' },
        ],
        rows: [
          {
            signal: { kind: 'code', value: 'intraday-mom-20' },
            tstat: { kind: 'number', value: '6.42' },
            gross: { kind: 'number', value: '0.0008' },
            cost: { kind: 'number', value: '0.0018' },
            net: { kind: 'number', value: '-0.0028', tone: 'negative' },
            turnover: { kind: 'number', value: '0.174' },
            verdict: { kind: 'badge', label: 'FAIL', tone: 'fail' },
          },
          {
            signal: { kind: 'code', value: 'reversal-5d' },
            tstat: { kind: 'number', value: '4.16' },
            gross: { kind: 'number', value: '0.0011' },
            cost: { kind: 'number', value: '0.0034' },
            net: { kind: 'number', value: '-0.0043', tone: 'negative' },
            turnover: { kind: 'number', value: '0.796' },
            verdict: { kind: 'badge', label: 'FAIL', tone: 'fail' },
          },
        ],
      },
      {
        type: 'slip',
        label: 'Key takeaway',
        text: 'High t-stats measure predictability relative to noise. Trading profits measure gross spread minus real transaction costs.',
      },
      {
        type: 'heading',
        id: 'gates',
        number: '03',
        tocLabel: '§6.2 gate check',
        text: 'Why the equity sleeve still missed section 6.2',
      },
      {
        type: 'paragraph',
        content: [
          'I dropped both signals and combined the three survivors that cleared costs: ',
          { code: 'momentum-12-1' },
          ' (',
          { code: 't = 4.35' },
          '), ',
          { code: 'high-52w' },
          ' (',
          { code: 't = 3.60' },
          '), and ',
          { code: 'low-vol-252' },
          ' (',
          { code: 't = 3.30' },
          '). Across a 5-fold rolling walk-forward test, the combined sleeve still missed three pre-registered §6.2 gates.',
        ],
      },
      {
        type: 'gates',
        label: 'Failed §6.2 equity sleeve gates',
        items: [
          {
            name: 'OOS Net Sharpe',
            value: '0.2667',
            requirement: 'Gate: ≥ 0.8',
            status: 'fail',
          },
          {
            name: 'PBO (CSCV)',
            value: '0.3936',
            requirement: 'Gate: ≤ 0.2',
            status: 'fail',
          },
          {
            name: 'Max Drawdown',
            value: '21.82%',
            requirement: 'Gate: ≤ 10%',
            status: 'fail',
          },
        ],
      },
      {
        type: 'callout',
        tone: 'fail',
        lead: 'Result: 0 of 12 plugins live.',
        content: [
          ' The platform has 4,161 backend pytest tests behind it, and none of the strategy plugins have earned real capital yet. So nothing went live.',
        ],
      },
    ],
  },
  {
    slug: 'dinero-local-first',
    topic: 'systems',
    dateLabel: 'Dec 2026',
    readTime: '2 min read',
    projectLabel: 'Dinero',
    title: 'Keeping bank reconciliation off the cloud with Rust and SQLCipher',
    description:
      'How Dinero reconciles bank emails and PDF statements offline on macOS using Rust, Tauri v2, SQLCipher AES-256, and a five-endpoint egress boundary.',
    deck: 'Tracking monthly spend shouldn’t require uploading your bank statements to someone else’s server.',
    summary:
      'I didn’t want to hand my bank statements to another cloud app. So Dinero parses PDFs in memory and keeps every row encrypted on disk.',
    metricLabel: 'SQLCipher · Tauri v2',
    cta: {
      label: 'Read Dinero case study →',
      href: '/projects/dinero.html',
    },
    blocks: [
      {
        type: 'paragraph',
        content: [
          'I didn’t want to hand my bank statements to another cloud app. Most finance trackers ask for email access and a remote database before you can add up a single month of expenses. With Dinero, I wanted the automation on my Mac without the cloud data plane.',
        ],
      },
      {
        type: 'heading',
        id: 'encryption',
        number: '01',
        tocLabel: 'Encrypted by default',
        text: 'Encrypted by default, not as a toggle',
      },
      {
        type: 'paragraph',
        content: [
          'Every transaction, account, and derived balance sits in a local SQLite file encrypted with SQLCipher AES-256 (',
          { code: 'bundled-sqlcipher' },
          ' in WAL mode, pooled through ',
          { code: 'deadpool-sqlite' },
          '). Master keys and Gmail OAuth tokens stay inside macOS Keychain via native bindings.',
        ],
      },
      {
        type: 'heading',
        id: 'parsing',
        number: '02',
        tocLabel: 'Guarded parsing',
        text: 'Parsing messy statements without guessing',
      },
      {
        type: 'paragraph',
        content: [
          'Bank alerts run through a 4-worker Transaction Queue. PDF statements are parsed in memory through ',
          { code: 'pdfium-render' },
          ' so raw, unencrypted PDFs never touch disk.',
        ],
      },
      {
        type: 'paragraph',
        content: [
          'Regex rules handle regular layouts. When a statement breaks those patterns, an optional loopback-bound ',
          { code: 'llama.cpp' },
          ' sidecar (',
          { code: 'llama-server' },
          ' on Apple Silicon / Metal) takes over locally. Two checks block silent errors before anything enters the ledger:',
        ],
      },
      {
        type: 'list',
        items: [
          [
            { strong: 'Statement Instrument Gate:' },
            ' Halts ingestion when an account’s identity — keyed by ',
            { code: '(type, issuer_name, masked_identifier)' },
            ' — isn’t clear.',
          ],
          [
            { strongCode: 'statement_drafts' },
            { strong: ' staging:' },
            ' Holds parsed rows for review before one atomic ',
            { code: 'commit_staged_draft' },
            ' transaction writes to the canonical ledger.',
          ],
        ],
      },
      {
        type: 'flow',
        label: 'Ingestion boundary',
        badge: 'ON-DEVICE ONLY',
        steps: [
          { label: 'Email / PDF' },
          { label: 'In-memory parse' },
          { label: 'Statement Instrument Gate' },
          { label: 'statement_drafts' },
          { label: 'SQLCipher AES-256', tone: 'vault' },
        ],
      },
      {
        type: 'slip',
        label: 'Design rule',
        text: 'If the parser isn’t sure which card a PDF belongs to, it stops and asks instead of guessing into your balance sheet.',
      },
      {
        type: 'heading',
        id: 'egress',
        number: '03',
        tocLabel: 'Five egress hosts',
        text: 'Fail-closed egress',
      },
      {
        type: 'paragraph',
        content: [
          'The WebView UI never makes external network calls. All outbound requests sit inside the Rust core across five narrow endpoints, and none of them upload financial transactions.',
        ],
      },
      {
        type: 'egress',
        title: 'Allowed outbound hosts',
        badge: 'Rust core only',
        hosts: [
          {
            url: 'https://gmail.googleapis.com',
            description: 'Read-only alert polling across up to 10 accounts.',
          },
          {
            url: 'https://oauth2.googleapis.com',
            description: 'OAuth2 PKCE token exchange and refresh.',
          },
          {
            url: 'https://api.dinero.app',
            description: 'Device and licensing state only.',
          },
          {
            url: 'https://api.github.com',
            description: 'Release update checks.',
          },
          {
            url: 'https://huggingface.co',
            description: 'Optional one-time local LLM model download.',
          },
        ],
      },
    ],
  },
  {
    slug: 'pixel-bengaluru-canvas',
    topic: 'frontend',
    dateLabel: 'Dec 2026',
    readTime: '2 min read',
    projectLabel: 'Portfolio',
    title: 'Drawing an 8-bit Bengaluru on HTML5 canvases',
    description:
      'Every pixel scene on adityarawal.com is drawn directly in TypeScript on HTML5 canvases with zero sprite sheets, one IST clock, and cached offscreen layers.',
    deck: 'No sprite sheets, no scene images — just TypeScript, integer pixel grids, and one shared clock.',
    summary:
      'How the skyline, Purple Line metro, and night apartment stay synced to Bengaluru time with zero sprite sheets and predictable frame cost.',
    metricLabel: '0 sprite sheets',
    cta: {
      label: 'Browse source on GitHub ↗',
      href: links.portfolioRepoLink,
      external: true,
    },
    blocks: [
      {
        type: 'paragraph',
        content: [
          'Every pixel scene on ',
          { code: 'adityarawal.com' },
          ' — the skyline, the Purple Line metro, the work commute, the desk, the TV demos, and the night apartment footer — is drawn in TypeScript directly on HTML5 canvases in React 19. There are zero sprite sheets.',
        ],
      },
      {
        type: 'heading',
        id: 'clock',
        number: '01',
        tocLabel: 'Shared IST clock',
        text: 'One shared IST clock',
      },
      {
        type: 'paragraph',
        content: [
          'Both the header skyline and the footer apartment read from a single ',
          { code: 'cityClock' },
          ' module anchored to real Bengaluru time (IST). Scrubbing the sky slider or running the 10-second day-lapse updates both scenes at the same instant without triggering a React re-render on every frame.',
        ],
      },
      {
        type: 'heading',
        id: 'pillars',
        number: '02',
        tocLabel: 'Three guardrails',
        text: 'Three rules that keep it predictable',
      },
      {
        type: 'paragraph',
        content: [
          'Drawing a whole page procedurally gets messy fast unless you lock down time, caching, and randomness early. Three small patterns carry the whole site.',
        ],
      },
      {
        type: 'pillars',
        items: [
          {
            title: 'Shared IST clock',
            body: 'Header and footer scenes pull the current minute from one source and stay in sync during scrubs and day-lapse runs.',
            identifier: 'cityClock',
          },
          {
            title: 'Offscreen caching',
            body: 'Static apartment walls and lighting repaint only when the hour crosses a five-minute step or a lamp toggles.',
            identifier: '5-min step',
          },
          {
            title: 'Reduced motion & seeds',
            body: 'Deterministic PRNG seeds keep stars, trees, and skyline heights fixed while scaling cleanly on integer grids.',
            identifier: 'image-rendering: pixelated',
          },
        ],
      },
      {
        type: 'heading',
        id: 'motion',
        number: '03',
        tocLabel: 'Frame cost & motion',
        text: 'Frame cost and reduced motion',
      },
      {
        type: 'paragraph',
        content: [
          'When ',
          { code: 'prefers-reduced-motion' },
          ' is on, the LED ledger board renders once per resize or scroll change instead of looping, and the sleeping cursor buddy drops its redraw cadence to near-zero idle work.',
        ],
      },
      {
        type: 'slip',
        label: 'Takeaway',
        text: 'Keep the animation loop outside React state and cache the layers that only move with the clock. Crisp pixel art doesn’t need a constant 60fps repaint.',
      },
    ],
  },
];
