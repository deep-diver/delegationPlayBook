import type { ArchBlueprint } from './archTypes';
import { blueprintsPart1 } from './blueprintsPart1';
import { blueprintsPart2 } from './blueprintsPart2';
import { blueprintsPart3 } from './blueprintsPart3';

export const REQUIRED_BLUEPRINT_IDS = [
  'ch01-mail-triage',
  'ch01-workslop-gate',
  'ch02-reverse-interview',
  'ch02-voice-style-pipeline',
  'ch03-draft-only-inbox',
  'ch03-readonly-briefing',
  'ch04-offline-grid-verifier',
  'ch04-deterministic-split',
  'ch05-async-sandbox',
  'ch05-circuit-breakers',
  'ch06-context-hygiene',
  'ch06-three-drawers',
  'ch07-writer-critic',
  'ch07-parallel-bakeoff',
  'ch08-team-shared-notes',
  'ch08-disclosure-workflow',
  'ch09-pm-marketer-stack',
  'ch09-analyst-solo-dev-stack',
  'ch07-human-in-the-loop',
  'ch07-four-week-stack',
] as const;

export const ARCH_BLUEPRINTS: ArchBlueprint[] = [
  ...blueprintsPart1,
  ...blueprintsPart2,
  ...blueprintsPart3,
];

export const ARCH_BLUEPRINTS_BY_ID: Record<string, ArchBlueprint> = Object.fromEntries(
  ARCH_BLUEPRINTS.map((bp) => [bp.id, bp])
);

for (const reqId of REQUIRED_BLUEPRINT_IDS) {
  if (!ARCH_BLUEPRINTS_BY_ID[reqId]) {
    throw new Error(`[archBlueprints] Missing required blueprint ID: ${reqId}`);
  }
}
