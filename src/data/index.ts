import { NEURO_MODULES } from './modulesMeta';
import { SCENARIOS_PART_1 } from './scenariosPart1';
import { SCENARIOS_PART_2 } from './scenariosPart2';
import { SCENARIOS_PART_3 } from './scenariosPart3';
import { BRAIN_REGIONS, REGION_LIST } from './regions';
import { FUNCTIONAL_NETWORKS, NEUROTRANSMITTER_PATHWAYS } from './pathways';
import { getScenarioPhysiology, SCENARIO_PHYSIOLOGY } from './physiologyProfiles';
import { ModuleId, Scenario } from '../types/neuro';

export const ALL_SCENARIOS: Scenario[] = [
  ...SCENARIOS_PART_1,
  ...SCENARIOS_PART_2,
  ...SCENARIOS_PART_3,
];

export const SCENARIOS_BY_ID: Record<string, Scenario> = Object.fromEntries(
  ALL_SCENARIOS.map((s) => [s.id, s])
);

export function getScenariosForModule(moduleId: ModuleId): Scenario[] {
  return ALL_SCENARIOS.filter((s) => s.moduleId === moduleId);
}

export {
  NEURO_MODULES,
  BRAIN_REGIONS,
  REGION_LIST,
  FUNCTIONAL_NETWORKS,
  NEUROTRANSMITTER_PATHWAYS,
  SCENARIO_PHYSIOLOGY,
  getScenarioPhysiology,
};
