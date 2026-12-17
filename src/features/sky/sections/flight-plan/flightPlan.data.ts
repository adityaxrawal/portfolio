/**
 * @file flightPlan.data.ts
 * @description The career path drawn at the bottom of the page.
 * `at` is where each waypoint sits along the path, from 0 to 1.
 */
import type { Waypoint } from './flightPlan.types';

export const FLIGHT_PLAN_SECTION = {
  eyebrow: '07 · Flight plan',
  title: 'Engineer →',
  titleAccent: 'quant researcher.',
};

export const WAYPOINTS: Waypoint[] = [
  {
    when: '2020 · TAKE-OFF',
    title: 'Software Engineer',
    note: 'Wipro. Microservices and my first production APIs.',
    at: 0,
  },
  {
    when: '2021–24 · CLIMB',
    title: 'Products at scale',
    note: 'DevelUp and LeadSquared. Performance, serverless, real traffic.',
    at: 0.3,
  },
  {
    when: 'NOW · CRUISE',
    title: 'Product Engineer II',
    note: 'MathCo analytics by day, options, CFA and C++ by night.',
    at: 0.58,
  },
  {
    when: 'NEXT',
    title: 'Quant Developer',
    note: 'Trading systems, backtesters and research tooling.',
    at: 0.8,
  },
  {
    when: 'DESTINATION',
    title: 'Quant Trader & Researcher',
    note: 'Finding edge, sizing it, and trading it.',
    at: 0.97,
    destination: true,
  },
];
