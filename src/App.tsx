import React from 'react';
import { TopHeader } from './components/layout/TopHeader';
import { ModuleSidebar } from './components/sidebar/ModuleSidebar';
import { BrainViewport } from './components/viewer/BrainViewport';
import { InspectorPanel } from './components/inspector/InspectorPanel';
import { DisclaimerModal } from './components/layout/DisclaimerModal';
import { useNeuroStore } from './store/useNeuroStore';
import { SCENARIOS_BY_ID } from './data';

export const App: React.FC = () => {
  const { activeScenarioId, activePhaseId, compareMode, compareScenarioId } = useNeuroStore();

  const scenarioA = SCENARIOS_BY_ID[activeScenarioId];
  const scenarioB = SCENARIOS_BY_ID[compareScenarioId];

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#f4f3ef] text-stone-900 dark:bg-[#09090b] dark:text-zinc-100">
      <TopHeader />

      <main className="flex min-h-0 flex-1 overflow-hidden">
        <ModuleSidebar />

        <section className="relative flex min-w-0 flex-1 overflow-hidden">
          {compareMode ? (
            <div className="grid h-full w-full grid-cols-1 divide-y divide-stone-200 dark:divide-zinc-800 xl:grid-cols-2 xl:divide-x xl:divide-y-0">
              <BrainViewport
                scenarioId={activeScenarioId}
                phaseId={activePhaseId}
                labelBadge={`A · ${scenarioA?.title ?? ''}`}
              />
              <BrainViewport
                scenarioId={compareScenarioId}
                labelBadge={`B · ${scenarioB?.title ?? ''}`}
                compact
              />
            </div>
          ) : (
            <BrainViewport scenarioId={activeScenarioId} phaseId={activePhaseId} />
          )}
        </section>

        <InspectorPanel />
      </main>

      <DisclaimerModal />
    </div>
  );
};

export default App;
