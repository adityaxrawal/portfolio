/**
 * @file skillIcons.ts
 * @description Maps the `icon` keys used in `skills.data.ts` to icon
 * components. Brand marks come from Simple Icons (react-icons/si), the rest
 * from Lucide. To add a skill with a new icon, add its key here, and check
 * the icon exists in the installed lucide-react (1.16.0) or react-icons
 * (5.6.0); a missing name breaks the whole page at load.
 */
import {
  Activity,
  Archive,
  ArrowLeftRight,
  Boxes,
  Calculator,
  ChartCandlestick,
  ChartColumn,
  ChartPie,
  FlaskConical,
  History,
  Layers,
  Sigma,
  SquareFunction,
} from 'lucide-react';
import type { ComponentType, SVGProps } from 'react';
import {
  SiAngular,
  SiApachekafka,
  SiCplusplus,
  SiDocker,
  SiExpress,
  SiFastapi,
  SiGithubactions,
  SiJavascript,
  SiJsonwebtokens,
  SiMongodb,
  SiNextdotjs,
  SiNodedotjs,
  SiOpenjdk,
  SiPostgresql,
  SiPython,
  SiReact,
  SiRedis,
  SiSpringboot,
  SiTailwindcss,
  SiTerraform,
  SiTypescript,
} from 'react-icons/si';

export type SkillIcon = ComponentType<
  SVGProps<SVGSVGElement> & { className?: string }
>;

export const SKILL_ICONS: Record<string, SkillIcon> = {
  typescript: SiTypescript,
  javascript: SiJavascript,
  python: SiPython,
  java: SiOpenjdk,
  cplusplus: SiCplusplus,
  react: SiReact,
  nextjs: SiNextdotjs,
  angular: SiAngular,
  tailwind: SiTailwindcss,
  chart: ChartColumn,
  node: SiNodedotjs,
  express: SiExpress,
  fastapi: SiFastapi,
  spring: SiSpringboot,
  rest: ArrowLeftRight,
  boxes: Boxes,
  jwt: SiJsonwebtokens,
  postgres: SiPostgresql,
  mongodb: SiMongodb,
  redis: SiRedis,
  kafka: SiApachekafka,
  lambda: SquareFunction,
  archive: Archive,
  docker: SiDocker,
  terraform: SiTerraform,
  githubActions: SiGithubactions,
  calculator: Calculator,
  sigma: Sigma,
  activity: Activity,
  pie: ChartPie,
  layers: Layers,
  flask: FlaskConical,
  history: History,
  candles: ChartCandlestick,
};
