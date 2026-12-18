/**
 * @file flightPlan.types.ts
 * @description Content types for the flight plan (career route).
 */

export interface Waypoint {
  when: string;
  title: string;
  note: string;
  /** Position along the path, 0 to 1. */
  at: number;
  destination?: boolean;
}
