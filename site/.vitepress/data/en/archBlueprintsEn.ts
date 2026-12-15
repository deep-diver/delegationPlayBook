import type { ArchBlueprint } from '../archTypes';
import { blueprintsEnPart1 } from './blueprintsEnPart1';
import { blueprintsEnPart2 } from './blueprintsEnPart2';
import { blueprintsEnPart3 } from './blueprintsEnPart3';

export const REQUIRED_BLUEPRINT_IDS_EN = [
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

export const ARCH_BLUEPRINTS_EN: ArchBlueprint[] = [
  ...blueprintsEnPart1,
  ...blueprintsEnPart2,
  ...blueprintsEnPart3,
];

export const ARCH_BLUEPRINTS_EN_BY_ID: Record<string, ArchBlueprint> = Object.fromEntries(
  ARCH_BLUEPRINTS_EN.map((bp) => [bp.id, bp])
);

for (const reqId of REQUIRED_BLUEPRINT_IDS_EN) {
  if (!ARCH_BLUEPRINTS_EN_BY_ID[reqId]) {
    throw new Error(`[archBlueprintsEn] Missing required English blueprint ID: ${reqId}`);
  }
}

export function getBlueprintByIdEn(id: string): ArchBlueprint | undefined {
  return ARCH_BLUEPRINTS_EN_BY_ID[id];
}
