import React, { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Loader2, Search } from 'lucide-react';
import {
  ALL_SCENARIOS,
  BRAIN_REGIONS,
  FUNCTIONAL_NETWORKS,
  getScenarioPhysiology,
  NEURO_MODULES,
  NEUROTRANSMITTER_PATHWAYS,
  REGION_LIST,
  SCENARIOS_BY_ID,
} from '../../data';
import { useNeuroStore } from '../../store/useNeuroStore';
import {
  formatAPA,
  formatBibTeX,
  formatLiteratureBibTeX,
  searchScientificLiterature,
} from '../../services/literature';
import { EvidenceLevel, LiteratureResult, RegionId } from '../../types/neuro';
import { EEGChart } from './EEGChart';
import { SynapseDiagram } from './SynapseDiagram';

const EVIDENCE_LABEL: Record<EvidenceLevel, { text: string; dot: string }> = {
  consensus: { text: 'Consenso científico sólido', dot: 'bg-emerald-500' },
  moderate: { text: 'Evidencia empírica moderada (fMRI/EEG)', dot: 'bg-amber-500' },
  preliminary: { text: 'Evidencia preliminar / exploratoria', dot: 'bg-purple-500' },
};

export const InspectorPanel: React.FC = () => {
  const {
    activeScenarioId,
    activePhaseId,
    setPhase,
    compareMode,
    setCompareMode,
    compareScenarioId,
    setCompareScenarioId,
    selectedRegionId,
    selectRegion,
    depthMode,
    theme,
    rightTab,
    setRightTab,
    rightCollapsed,
  } = useNeuroStore();

  const scenario = SCENARIOS_BY_ID[activeScenarioId] ?? ALL_SCENARIOS[0];
  const physiology = getScenarioPhysiology(scenario.id);
  const compareScenario = SCENARIOS_BY_ID[compareScenarioId] ?? ALL_SCENARIOS[0];
  const currentModule = NEURO_MODULES.find((m) => m.id === scenario.moduleId)!;
  const activePhase = activePhaseId
    ? scenario.phases?.find((p) => p.id === activePhaseId)
    : scenario.phases?.[0] ?? null;

  const regionActivity = activePhase?.regionActivity ?? scenario.regionActivity;
  const currentEeg = activePhase?.eeg ?? scenario.eeg;
  const selectedRegion = selectedRegionId ? BRAIN_REGIONS[selectedRegionId] : null;

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const [litQuery, setLitQuery] = useState(scenario.pubmedQuery);
  const [litSource, setLitSource] = useState<'OpenAlex' | 'PubMed'>('OpenAlex');
  const [litResults, setLitResults] = useState<LiteratureResult[]>([]);
  const [litLoading, setLitLoading] = useState(false);
  const [litError, setLitError] = useState<string | null>(null);

  useEffect(() => {
    if (selectedRegion && rightTab === 'literature') {
      setLitQuery(selectedRegion.pubmedQuery);
    } else {
      setLitQuery(scenario.pubmedQuery);
    }
  }, [scenario.pubmedQuery, selectedRegion, rightTab]);

  const runSearch = async (queryOverride?: string, sourceOverride?: 'OpenAlex' | 'PubMed') => {
    const q = queryOverride ?? litQuery;
    const src = sourceOverride ?? litSource;
    setLitLoading(true);
    setLitError(null);
    try {
      const results = await searchScientificLiterature(q, src);
      setLitResults(results);
    } catch (err) {
      setLitError(
        err instanceof Error ? `Error al consultar ${src}: ${err.message}` : 'Error de red.'
      );
    } finally {
      setLitLoading(false);
    }
  };

  useEffect(() => {
    if (rightTab === 'literature' && litResults.length === 0 && !litLoading) {
      runSearch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rightTab]);

  if (rightCollapsed) return null;

  const rankedRegions = Object.entries(regionActivity)
    .filter(([, val]) => Math.abs(val ?? 0) >= 0.15)
    .sort((a, b) => Math.abs(b[1] ?? 0) - Math.abs(a[1] ?? 0)) as [RegionId, number][];

  const comparisonRows = REGION_LIST.map((r) => {
    const valA = regionActivity[r.id] ?? 0;
    const valB = compareScenario.regionActivity[r.id] ?? 0;
    return { region: r, valA, valB, delta: valA - valB };
  })
    .filter((row) => Math.abs(row.valA) >= 0.1 || Math.abs(row.valB) >= 0.1)
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));

  const ev = EVIDENCE_LABEL[scenario.evidenceLevel];

  return (
    <aside className="flex h-full w-80 xl:w-[356px] shrink-0 flex-col border-l border-stone-200 bg-white dark:border-zinc-800/90 dark:bg-[#0d0d10]">
      {/* Swiss Hairline Underline Tabs */}
      <div className="grid grid-cols-4 border-b border-stone-200 dark:border-zinc-800/90">
        {(
          [
            ['overview', 'Síntesis'],
            ['region', 'Anatomía'],
            ['compare', 'Comparar'],
            ['literature', 'Papers'],
          ] as const
        ).map(([id, label]) => {
          const active = rightTab === id;
          return (
            <button
              key={id}
              onClick={() => {
                setRightTab(id);
                if (id === 'compare' && !compareMode) setCompareMode(true);
              }}
              className={`relative py-2.5 text-[11px] font-medium transition ${
                active
                  ? 'text-stone-950 dark:text-zinc-50 font-semibold'
                  : 'text-stone-400 hover:text-stone-700 dark:text-zinc-500 dark:hover:text-zinc-300'
              }`}
            >
              {label}
              {active && (
                <span className="absolute bottom-0 left-3 right-3 h-[2px] bg-stone-900 dark:bg-zinc-100" />
              )}
            </button>
          );
        })}
      </div>

      {/* Editorial Scrollable Dossier */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
        {/* ================= TAB 1: SCENARIO MONOGRAPH ================= */}
        {rightTab === 'overview' && (
          <>
            {/* Epistemological Callout (Module 10) */}
            {currentModule.epistemologicalBanner && (
              <div className="border-l-2 border-purple-500 pl-3 text-[11px] leading-relaxed text-stone-600 dark:text-zinc-300">
                <div className="mb-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                  Marco Epistemológico
                </div>
                {currentModule.epistemologicalBanner}
              </div>
            )}

            {/* Title & Evidence Classification */}
            <div>
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                <span className={`h-1.5 w-1.5 rounded-full ${ev.dot}`} />
                <span>{ev.text}</span>
              </div>
              <h2 className="mt-1.5 text-[16px] font-semibold leading-snug tracking-tight text-stone-950 dark:text-zinc-50">
                {scenario.title}
              </h2>
              <p className="mt-1 text-[12px] leading-relaxed text-stone-500 dark:text-zinc-400">
                {scenario.subtitle}
              </p>
            </div>

            {/* Phase Stepper (when scenario has temporal/clinical phases) */}
            {scenario.phases && scenario.phases.length > 0 && (
              <section className="border-t border-stone-200 pt-3.5 dark:border-zinc-800/90">
                <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.12em] text-stone-400 dark:text-zinc-500">
                  Fases / Evolución Temporal
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {scenario.phases.map((ph) => {
                    const isCurrent = (activePhase?.id ?? scenario.phases?.[0].id) === ph.id;
                    return (
                      <button
                        key={ph.id}
                        onClick={() => setPhase(ph.id)}
                        className={`rounded border px-2 py-1 text-[11px] font-medium transition ${
                          isCurrent
                            ? 'border-stone-900 bg-stone-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                            : 'border-stone-200 text-stone-600 hover:border-stone-400 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-600'
                        }`}
                      >
                        {ph.label}
                      </button>
                    );
                  })}
                </div>
                {activePhase && (
                  <p className="mt-2.5 text-[11.5px] leading-relaxed text-stone-600 dark:text-zinc-300">
                    <strong className="font-semibold text-stone-900 dark:text-zinc-100">
                      {activePhase.subtitle}.{' '}
                    </strong>
                    {activePhase.phaseNote}
                  </p>
                )}
              </section>
            )}

            {/* Editorial Narrative (Depth-Adaptive) */}
            <section className="border-t border-stone-200 pt-3.5 dark:border-zinc-800/90">
              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-stone-400 dark:text-zinc-500">
                {depthMode === 'student'
                  ? 'Síntesis Divulgativa'
                  : 'Análisis Neurofisiológico (Nivel Investigador)'}
              </div>
              <p className="text-[12.5px] leading-[1.65] text-stone-700 dark:text-zinc-300">
                {depthMode === 'student'
                  ? scenario.studentDescription
                  : scenario.researcherDescription}
              </p>

              {/* Molecular Receptor Targets + Hemispheric Lateralization */}
              {(scenario.receptors || scenario.hemisphericBias) && (
                <div className="mt-3 space-y-2 border-t border-stone-100 pt-2.5 dark:border-zinc-800/60">
                  {scenario.receptors && (
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="mr-1 font-mono text-[9.5px] uppercase text-stone-400 dark:text-zinc-500">
                        Dianas:
                      </span>
                      {scenario.receptors.map((rec) => (
                        <span
                          key={rec}
                          className="rounded border border-stone-200 bg-stone-50 px-1.5 py-0.5 font-mono text-[10px] text-stone-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                        >
                          {rec}
                        </span>
                      ))}
                    </div>
                  )}
                  {scenario.hemisphericBias && (
                    <div className="font-mono text-[10px] text-stone-500 dark:text-zinc-400">
                      Asimetría hemisférica:{' '}
                      {Object.entries(scenario.hemisphericBias)
                        .map(
                          ([r, side]) =>
                            `${BRAIN_REGIONS[r as RegionId].shortName} (${
                              side === 'left' ? 'predom. izq.' : 'predom. der.'
                            })`
                        )
                        .join(', ')}
                    </div>
                  )}
                </div>
              )}

              <p className="mt-2.5 text-[10.5px] text-stone-400 dark:text-zinc-500">
                Respaldo: {scenario.evidenceNote}
              </p>
            </section>

            {/* Methodological Limits */}
            {scenario.methodologicalNote && (
              <div className="border-l-2 border-amber-500 pl-3 text-[11px] leading-relaxed text-stone-600 dark:text-zinc-300">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Límites metodológicos ·{' '}
                </span>
                {scenario.methodologicalNote}
              </div>
            )}

            {/* Live Synaptic Cleft Schematic, Active Currents, Connections & Focal Lesions */}
            <SynapseDiagram
              physiology={physiology}
              onFocusRegion={(regId) => selectRegion(regId, true)}
            />

            {/* Diverging Scientific Regional Activation Plot */}
            <section className="border-t border-stone-200 pt-3.5 dark:border-zinc-800/90">
              <div className="mb-2.5 flex items-baseline justify-between">
                <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-500 dark:text-zinc-400">
                  Perfil Hemodinámico Regional
                </h3>
                <span className="font-mono text-[9.5px] text-stone-400 dark:text-zinc-500">
                  −100% · 0 · +100%
                </span>
              </div>

              <div className="space-y-1.5">
                {rankedRegions.map(([regId, val]) => {
                  const reg = BRAIN_REGIONS[regId];
                  const pct = Math.round(val * 100);
                  const isPos = val > 0;
                  const widthPct = Math.min(50, Math.abs(pct) / 2);

                  return (
                    <button
                      key={regId}
                      onClick={() => selectRegion(regId, true)}
                      className="group flex w-full items-center gap-2 rounded py-1 text-left transition hover:bg-stone-50 dark:hover:bg-zinc-900/70"
                    >
                      <span className="w-28 shrink-0 truncate text-[11.5px] font-medium text-stone-700 group-hover:text-stone-950 dark:text-zinc-300 dark:group-hover:text-white">
                        {reg.shortName}
                      </span>

                      {/* Center-zero diverging bar */}
                      <div className="relative h-2 flex-1 rounded-sm bg-stone-100 dark:bg-zinc-900">
                        <span className="absolute bottom-0 left-1/2 top-0 w-px bg-stone-300 dark:bg-zinc-700" />
                        <span
                          className={`absolute bottom-0 top-0 rounded-sm ${
                            isPos ? 'bg-[#d95f36]' : 'bg-[#3889cc]'
                          }`}
                          style={
                            isPos
                              ? { left: '50%', width: `${widthPct}%` }
                              : { right: '50%', width: `${widthPct}%` }
                          }
                        />
                      </div>

                      <span
                        className={`w-10 shrink-0 text-right font-mono text-[10.5px] font-semibold tabular-nums ${
                          isPos ? 'text-[#d95f36]' : 'text-[#3889cc]'
                        }`}
                      >
                        {isPos ? `+${pct}` : pct}%
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Neurochemistry & Functional Networks Table */}
            <section className="border-t border-stone-200 pt-3.5 dark:border-zinc-800/90">
              <h3 className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-500 dark:text-zinc-400">
                Neuroquímica y Redes Funcionales
              </h3>
              <div className="divide-y divide-stone-100 text-[11.5px] dark:divide-zinc-800/60">
                {scenario.neurotransmitters.map((nt) => {
                  const def = NEUROTRANSMITTER_PATHWAYS[nt.id];
                  return (
                    <div key={nt.id} className="py-2">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 font-medium text-stone-900 dark:text-zinc-100">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: def.color }}
                          />
                          {def.name.split(' (')[0]}
                        </span>
                        <span className="font-mono text-[10px] text-stone-500 dark:text-zinc-400">
                          {nt.direction === 'increase'
                            ? '↑ Incremento'
                            : nt.direction === 'decrease'
                            ? '↓ Descenso'
                            : nt.direction === 'dysregulated'
                            ? '± Desregulación'
                            : '≈ Modulación'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-stone-500 dark:text-zinc-400">
                        {nt.note}
                      </p>
                    </div>
                  );
                })}
                {scenario.networks.map((net) => {
                  const def = FUNCTIONAL_NETWORKS[net.id];
                  return (
                    <div key={net.id} className="py-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-stone-900 dark:text-zinc-100">
                          {def.acronym} · {def.name}
                        </span>
                        <span className="font-mono text-[10px] uppercase text-stone-500 dark:text-zinc-400">
                          {net.state}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-stone-500 dark:text-zinc-400">
                        {net.note}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* EEG Oscilloscope */}
            <EEGChart eeg={currentEeg} isDark={theme === 'dark'} />

            {/* Academic Bibliography */}
            <section className="border-t border-stone-200 pt-3.5 dark:border-zinc-800/90">
              <div className="mb-2 flex items-baseline justify-between">
                <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-500 dark:text-zinc-400">
                  Referencias ({scenario.citations.length})
                </h3>
                <button
                  onClick={() => setRightTab('literature')}
                  className="font-mono text-[10px] text-stone-600 underline-offset-2 hover:underline dark:text-zinc-300"
                >
                  Explorar OpenAlex / PubMed →
                </button>
              </div>
              <ol className="space-y-3 text-[11px]">
                {scenario.citations.map((cit, idx) => (
                  <li key={cit.id} className="leading-relaxed">
                    <div className="font-medium text-stone-900 dark:text-zinc-100">
                      <span className="mr-1.5 font-mono text-[10px] text-stone-400 dark:text-zinc-500">
                        [{idx + 1}]
                      </span>
                      {cit.title}
                    </div>
                    <div className="mt-0.5 text-stone-500 dark:text-zinc-400">
                      {cit.authors} ({cit.year}). <em>{cit.journal}</em>.
                    </div>
                    <div className="mt-1.5 flex items-center gap-2 font-mono text-[10px]">
                      {cit.doi && (
                        <a
                          href={`https://doi.org/${cit.doi}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-0.5 text-stone-700 hover:underline dark:text-zinc-300"
                        >
                          DOI <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      )}
                      <button
                        onClick={() => copyText(`apa_${cit.id}`, formatAPA(cit))}
                        className="inline-flex items-center gap-1 text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                      >
                        {copiedId === `apa_${cit.id}` ? (
                          <Check className="h-2.5 w-2.5 text-emerald-500" />
                        ) : (
                          <Copy className="h-2.5 w-2.5" />
                        )}
                        APA
                      </button>
                      <button
                        onClick={() => copyText(`bib_${cit.id}`, formatBibTeX(cit))}
                        className="inline-flex items-center gap-1 text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                      >
                        {copiedId === `bib_${cit.id}` ? (
                          <Check className="h-2.5 w-2.5 text-emerald-500" />
                        ) : (
                          <Copy className="h-2.5 w-2.5" />
                        )}
                        BibTeX
                      </button>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </>
        )}

        {/* ================= TAB 2: NEUROANATOMY INSPECTOR ================= */}
        {rightTab === 'region' && (
          <>
            {selectedRegion ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-stone-400 dark:text-zinc-500">
                      {selectedRegion.brodmannAreas}
                    </div>
                    <h2 className="mt-1 text-[16px] font-semibold leading-snug text-stone-950 dark:text-zinc-50">
                      {selectedRegion.name}
                    </h2>
                    <p className="text-[11px] italic text-stone-500 dark:text-zinc-400">
                      {selectedRegion.latinName}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => selectRegion(selectedRegion.id, true)}
                      className="rounded border border-stone-200 px-2 py-0.5 font-mono text-[10px] text-stone-600 hover:text-stone-950 dark:border-zinc-800 dark:text-zinc-300 dark:hover:text-zinc-100"
                    >
                      Enfocar 3D
                    </button>
                    <button
                      onClick={() => selectRegion(null, false)}
                      className="rounded border border-stone-200 px-2 py-0.5 font-mono text-[10px] text-stone-500 hover:text-stone-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100"
                    >
                      Índice
                    </button>
                  </div>
                </div>

                {/* Metric Row */}
                <div className="grid grid-cols-2 gap-3 border-y border-stone-200 py-2.5 dark:border-zinc-800/90">
                  <div>
                    <div className="font-mono text-[9.5px] uppercase text-stone-400 dark:text-zinc-500">
                      Señal BOLD Actual
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-stone-900 dark:text-zinc-100">
                      {Math.round((regionActivity[selectedRegion.id] ?? 0) * 100)}%
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[9.5px] uppercase text-stone-400 dark:text-zinc-500">
                      Irrigación Arterial
                    </div>
                    <div className="mt-0.5 text-[11px] text-stone-700 dark:text-zinc-300">
                      {selectedRegion.vascularSupply}
                    </div>
                  </div>
                </div>

                <p className="text-[12.5px] leading-[1.65] text-stone-700 dark:text-zinc-300">
                  {depthMode === 'student'
                    ? selectedRegion.studentSummary
                    : selectedRegion.researcherSummary}
                </p>

                <div className="border-t border-stone-200 pt-3 dark:border-zinc-800/90">
                  <h3 className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-stone-400 dark:text-zinc-500">
                    Funciones Principales
                  </h3>
                  <ul className="space-y-1 text-[12px] text-stone-700 dark:text-zinc-300">
                    {selectedRegion.keyFunctions.map((fn) => (
                      <li key={fn} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-stone-400 dark:bg-zinc-500" />
                        <span>{fn}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-stone-200 pt-3 dark:border-zinc-800/90">
                  <h3 className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-stone-400 dark:text-zinc-500">
                    Sistemas Neuroquímicos Dominantes
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedRegion.primaryNeurotransmitters.map((ntId) => (
                      <span
                        key={ntId}
                        className="rounded border border-stone-200 px-2 py-0.5 font-mono text-[10px] text-stone-700 dark:border-zinc-800 dark:text-zinc-300"
                      >
                        {NEUROTRANSMITTER_PATHWAYS[ntId].name.split(' (')[0]}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setLitQuery(selectedRegion.pubmedQuery);
                    setRightTab('literature');
                    runSearch(selectedRegion.pubmedQuery);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded bg-stone-900 py-2 text-xs font-medium text-white transition hover:bg-stone-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  <Search className="h-3.5 w-3.5" />
                  Consultar literatura sobre {selectedRegion.shortName}
                </button>
              </div>
            ) : (
              <div>
                <p className="mb-3 text-[11.5px] leading-relaxed text-stone-500 dark:text-zinc-400">
                  Selecciona una estructura directamente en el modelo MRI 3D o desde el catálogo anatómico:
                </p>
                <div className="divide-y divide-stone-100 dark:divide-zinc-800/60">
                  {REGION_LIST.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => selectRegion(r.id, true)}
                      className="flex w-full items-baseline justify-between py-2 text-left transition hover:bg-stone-50 dark:hover:bg-zinc-900/60"
                    >
                      <div className="pr-2">
                        <div className="text-[12px] font-medium text-stone-900 dark:text-zinc-100">
                          {r.name}
                        </div>
                        <div className="font-mono text-[10px] text-stone-400 dark:text-zinc-500">
                          {r.brodmannAreas}
                        </div>
                      </div>
                      <span className="font-mono text-[9.5px] uppercase text-stone-400 dark:text-zinc-600">
                        {r.group}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* ================= TAB 3: CONTRASTIVE COMPARISON A vs B ================= */}
        {rightTab === 'compare' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3 dark:border-zinc-800/90">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-500 dark:text-zinc-400">
                Contraste Dual 3D
              </span>
              <button
                onClick={() => setCompareMode(!compareMode)}
                className={`rounded border px-2 py-0.5 font-mono text-[10px] font-medium ${
                  compareMode
                    ? 'border-stone-900 bg-stone-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                    : 'border-stone-300 text-stone-600 dark:border-zinc-700 dark:text-zinc-300'
                }`}
              >
                {compareMode ? 'Split Activo' : 'Activar Split'}
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div>
                <div className="font-mono text-[9.5px] uppercase text-stone-400 dark:text-zinc-500">
                  Condición A (Principal)
                </div>
                <div className="mt-0.5 font-medium text-stone-900 dark:text-zinc-100">
                  {scenario.title}
                </div>
              </div>
              <div>
                <label className="font-mono text-[9.5px] uppercase text-stone-400 dark:text-zinc-500">
                  Condición B (Contraste)
                </label>
                <select
                  value={compareScenarioId}
                  onChange={(e) => setCompareScenarioId(e.target.value)}
                  className="mt-1 w-full rounded border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-800 outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                >
                  {ALL_SCENARIOS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="border-t border-stone-200 pt-3 dark:border-zinc-800/90">
              <div className="mb-2 flex justify-between font-mono text-[10px] uppercase tracking-wider text-stone-400 dark:text-zinc-500">
                <span>Región</span>
                <span>A / B / Δ</span>
              </div>
              <div className="divide-y divide-stone-100 dark:divide-zinc-800/60">
                {comparisonRows.map(({ region, valA, valB, delta }) => (
                  <button
                    key={region.id}
                    onClick={() => selectRegion(region.id, true)}
                    className="flex w-full items-center justify-between py-1.5 text-left hover:bg-stone-50 dark:hover:bg-zinc-900/60"
                  >
                    <span className="text-[11.5px] font-medium text-stone-800 dark:text-zinc-200">
                      {region.shortName}
                    </span>
                    <div className="flex items-center gap-2 font-mono text-[10.5px] tabular-nums">
                      <span className="text-stone-400 dark:text-zinc-500">
                        {Math.round(valA * 100)} / {Math.round(valB * 100)}
                      </span>
                      <span
                        className={`w-11 text-right font-semibold ${
                          delta > 0.05
                            ? 'text-[#d95f36]'
                            : delta < -0.05
                            ? 'text-[#3889cc]'
                            : 'text-stone-400'
                        }`}
                      >
                        {delta > 0 ? `+${Math.round(delta * 100)}` : Math.round(delta * 100)}%
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 4: LIVE SCHOLARLY LITERATURE ================= */}
        {rightTab === 'literature' && (
          <div className="space-y-3.5">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-500 dark:text-zinc-400">
                  Consulta Bibliográfica en Vivo
                </span>
                <div className="flex rounded border border-stone-200 bg-stone-50 p-0.5 font-mono text-[10px] dark:border-zinc-800 dark:bg-zinc-900">
                  {(['OpenAlex', 'PubMed'] as const).map((src) => (
                    <button
                      key={src}
                      onClick={() => {
                        setLitSource(src);
                        runSearch(litQuery, src);
                      }}
                      className={`rounded-sm px-2 py-0.5 ${
                        litSource === src
                          ? 'bg-stone-900 text-white dark:bg-zinc-100 dark:text-zinc-950 font-semibold'
                          : 'text-stone-500 dark:text-zinc-400'
                      }`}
                    >
                      {src}
                    </button>
                  ))}
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runSearch();
                }}
                className="flex gap-1.5"
              >
                <input
                  type="text"
                  value={litQuery}
                  onChange={(e) => setLitQuery(e.target.value)}
                  placeholder="Término en inglés (ej. insula fMRI)..."
                  className="flex-1 rounded border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-900 outline-none focus:border-stone-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-400"
                />
                <button
                  type="submit"
                  disabled={litLoading}
                  className="rounded bg-stone-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  {litLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Search className="h-3.5 w-3.5" />
                  )}
                </button>
              </form>
            </div>

            {litError && (
              <div className="border-l-2 border-rose-500 pl-3 text-xs text-rose-600 dark:text-rose-400">
                {litError}
              </div>
            )}

            {litLoading ? (
              <div className="flex flex-col items-center justify-center py-10 font-mono text-[11px] text-stone-400 dark:text-zinc-500">
                <Loader2 className="mb-2 h-4 w-4 animate-spin" />
                Consultando {litSource}...
              </div>
            ) : (
              <div className="divide-y divide-stone-100 dark:divide-zinc-800/60">
                {litResults.map((item) => (
                  <article key={item.id} className="py-3 text-xs">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium leading-snug text-stone-900 hover:underline dark:text-zinc-100"
                    >
                      {item.title}
                    </a>
                    <p className="mt-1 text-[11px] text-stone-500 dark:text-zinc-400">
                      {item.authors} ({item.year}) · <em>{item.journal}</em>
                    </p>
                    <div className="mt-1.5 flex items-center justify-between font-mono text-[10px]">
                      <div className="flex items-center gap-3">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-0.5 text-stone-700 hover:underline dark:text-zinc-300"
                        >
                          Artículo <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                        <button
                          onClick={() => copyText(item.id, formatLiteratureBibTeX(item))}
                          className="inline-flex items-center gap-1 text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                        >
                          {copiedId === item.id ? (
                            <Check className="h-2.5 w-2.5 text-emerald-500" />
                          ) : (
                            <Copy className="h-2.5 w-2.5" />
                          )}
                          BibTeX
                        </button>
                      </div>
                      {item.citedByCount !== undefined && (
                        <span className="tabular-nums text-stone-400 dark:text-zinc-500">
                          {item.citedByCount.toLocaleString()} citas
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
