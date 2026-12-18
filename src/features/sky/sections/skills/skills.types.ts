/**
 * @file skills.types.ts
 * @description Content types for the skill clouds and the runway.
 */

export interface Skill {
  name: string;
  /** Key into `SKILL_ICONS` in `./components/skillIcons.ts`. */
  icon: string;
}

export interface SkillCloud {
  title: string;
  note: string;
  skills: Skill[];
  /** The dark "where I'm headed" cloud. */
  dark?: boolean;
}

export interface RunwayItem {
  title: string;
  note: string;
}
