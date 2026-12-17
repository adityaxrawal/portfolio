/**
 * @file flightPlan.data.ts
 * @description The career path drawn at the bottom of the page.
 * `at` is where each waypoint sits along the path, from 0 to 1.
 */
import type { Waypoint } from './flightPlan.types';

export const FLIGHT_PLAN_SECTION = {
  eyebrow: '07 · Flight plan',
  title: 'Where I’m',
  titleAccent: 'heading.',
};

export const WAYPOINTS: Waypoint[] = [
  {
    when: '2022 · TAKE-OFF',
    title: 'Software Engineer',
    note: 'Wipro. Microservices and my first production APIs.',
    at: 0,
  },
  {
    when: '2023–25 · CLIMB',
    title: 'Products at scale',
    note: 'DevelUp and LeadSquared. Performance, serverless, real traffic.',
    at: 0.3,
  },
  {
    when: 'NOW · CRUISE',
    title: 'Product Engineer II',
    note: 'MathCo analytics by day, CFA and markets on the side.',
    at: 0.58,
  },
  {
    when: 'NEXT',
    title: 'Fintech & trading systems',
    note: 'Engineering where software meets money: platforms, data and research tools.',
    at: 0.8,
  },
  {
    when: 'DESTINATION',
    title: 'Engineer with an edge',
    note: 'Building products and research tools for how money moves.',
    at: 0.97,
    destination: true,
  },
];
