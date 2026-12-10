/**
 * Brand colors and icons for technologies shown in project cards.
 * Kept out of TechBadge.tsx so that file only exports components (Fast Refresh).
 */

import { Network, BrainCircuit, BarChart3, Cloud } from 'lucide-react';
import type { ComponentType } from 'react';
import {
  SiPython,
  SiTypescript,
  SiJavascript,
  SiReact,
  SiNextdotjs,
  SiFastapi,
  SiNodedotjs,
  SiExpress,
  SiPostgresql,
  SiMongodb,
  SiRedis,
  SiApachekafka,
  SiDocker,
  SiTailwindcss,
  SiPandas,
  SiSwift,
  SiApple,
} from 'react-icons/si';

// ─── Color map ───────────────────────────────────────────────────────────────

export const TECH_COLORS: Record<string, string> = {
  Python: '#3776AB',
  TypeScript: '#3178C6',
  JavaScript: '#F7DF1E',
  React: '#61DAFB',
  'Next.js': '#000000',
  FastAPI: '#009688',
  'Node.js': '#339939',
  Express: '#000000',
  PostgreSQL: '#4169E1',
  MongoDB: '#47A248',
  Redis: '#DC382D',
  Kafka: '#231F20',
  WebSocket: '#7C3AED',
  Docker: '#2496ED',
  AWS: '#232F3E',
  'Chart.js': '#FF6384',
  'Tailwind CSS': '#06B6D4',
  Pandas: '#150458',
  Swift: '#F05138',
  'AI/ML': '#8B5CF6',
  macOS: '#000000',
};

// ─── Icon Map ────────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const TECH_ICONS: Record<string, ComponentType<any>> = {
  Python: SiPython,
  TypeScript: SiTypescript,
  JavaScript: SiJavascript,
  React: SiReact,
  'Next.js': SiNextdotjs,
  FastAPI: SiFastapi,
  'Node.js': SiNodedotjs,
  Express: SiExpress,
  PostgreSQL: SiPostgresql,
  MongoDB: SiMongodb,
  Redis: SiRedis,
  Kafka: SiApachekafka,
  WebSocket: Network,
  Docker: SiDocker,
  AWS: Cloud,
  'Chart.js': BarChart3,
  'Tailwind CSS': SiTailwindcss,
  Pandas: SiPandas,
  Swift: SiSwift,
  'AI/ML': BrainCircuit,
  macOS: SiApple,
};
