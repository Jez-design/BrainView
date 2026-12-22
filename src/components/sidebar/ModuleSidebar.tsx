import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { ALL_SCENARIOS, getScenariosForModule, NEURO_MODULES } from '../../data';
import { useNeuroStore } from '../../store/useNeuroStore';
import { EvidenceLevel } from '../../types/neuro';

const EVIDENCE_META: Record<EvidenceLevel, { dot: string; label: string }> = {
  consensus: { dot: 'bg-emerald-600 dark:bg-emerald-500', label: 'Consenso' },
  moderate: { dot: 'bg-amber-600 dark:bg-amber-500', label: 'fMRI / EEG' },
  preliminary: { dot: 'bg-purple-500', label: 'Preliminar' },
};

export const ModuleSidebar: React.FC = () => {
  const { activeModuleId, activeScenarioId, leftCollapsed, setModule, setScenario } =
    useNeuroStore();
  const [query, setQuery] = useState('');

  const normalized = query.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!normalized) return [];
    return ALL_SCENARIOS.filter((sc) => {
      const hay = [
        sc.title,
        sc.subtitle,
        sc.tag ?? '',
        sc.studentDescription,
        ...(sc.receptors ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(normalized);
    });
  }, [normalized]);

  if (leftCollapsed) return null;

  const activeScenarios = getScenariosForModule(activeModuleId);
  const currentModule = NEURO_MODULES.find((m) => m.id === activeModuleId)!;
  const displayedScenarios = normalized ? searchResults : activeScenarios;

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-stone-200 bg-white dark:border-zinc-800/90 dark:bg-[#0d0d10]">
      {/* Global Instant Search */}
      <div className="border-b border-stone-200 px-3 py-2 dark:border-zinc-800/90">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-2 h-3.5 w-3.5 text-stone-400 dark:text-zinc-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Buscar en ${ALL_SCENARIOS.length} protocolos...`}
            className="w-full rounded border border-stone-200 bg-stone-50 py-1 pl-7 pr-6 text-[11.5px] text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-stone-400 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-600 dark:focus:bg-zinc-900"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-1.5 rounded p-0.5 text-stone-400 hover:text-stone-700 dark:text-zinc-500 dark:hover:text-zinc-200"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* Section 1: Swiss Numbered 10-Axis Editorial Index (hidden while filtering globally) */}
      {!normalized && (
        <div className="border-b border-stone-200 px-3 py-2 dark:border-zinc-800/90">
          <div className="mb-1 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-stone-400 dark:text-zinc-500">
              Ejes de Investigación
            </span>
            <span className="font-mono text-[10px] text-stone-400 dark:text-zinc-600">
              {String(currentModule.index).padStart(2, '0')}/10
            </span>
          </div>

          <nav className="-mx-3">
            {NEURO_MODULES.map((mod) => {
              const isActive = mod.id === activeModuleId;
              const count = getScenariosForModule(mod.id).length;
              return (
                <button
                  key={mod.id}
                  onClick={() => setModule(mod.id)}
                  className={`relative flex w-full items-center justify-between px-3 py-1.5 text-left transition ${
                    isActive
                      ? 'bg-stone-100/90 text-stone-950 dark:bg-zinc-900 dark:text-zinc-50'
                      : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900 dark:text-zinc-400 dark:hover:bg-zinc-900/50 dark:hover:text-zinc-200'
                  }`}
                >
                  {isActive && (
                    <span className="absolute bottom-0 left-0 top-0 w-[2px] bg-stone-900 dark:bg-zinc-100" />
                  )}
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`font-mono text-[10px] tabular-nums ${
                        isActive
                          ? 'text-stone-900 dark:text-zinc-100 font-semibold'
                          : 'text-stone-400 dark:text-zinc-600'
                      }`}
                    >
                      {String(mod.index).padStart(2, '0')}
                    </span>
                    <span
                      className={`truncate text-[12px] ${
                        isActive ? 'font-semibold' : 'font-normal'
                      }`}
                    >
                      {mod.shortTitle}
                    </span>
                  </div>
                  <span className="font-mono text-[9.5px] tabular-nums text-stone-400 dark:text-zinc-600">
                    {mod.isSpecial ? `Plus · ${count}` : count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* Section 2: Scenarios Table of Contents */}
      <div className="flex-1 overflow-y-auto">
        <div className="border-b border-stone-200/80 px-3 py-2 dark:border-zinc-800/70">
          {normalized ? (
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                Resultados de búsqueda
              </span>
              <span className="font-mono text-[10px] tabular-nums text-stone-400 dark:text-zinc-500">
                {displayedScenarios.length}
              </span>
            </div>
          ) : (
            <>
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-stone-700 dark:text-zinc-300">
                {currentModule.title}
              </h2>
              <p className="mt-0.5 text-[11px] leading-relaxed text-stone-500 dark:text-zinc-500">
                {currentModule.description}
              </p>
            </>
          )}
        </div>

        <div className="divide-y divide-stone-100 dark:divide-zinc-800/60">
          {displayedScenarios.map((sc) => {
            const isSelected = sc.id === activeScenarioId;
            const ev = EVIDENCE_META[sc.evidenceLevel];
            return (
              <button
                key={sc.id}
                onClick={() => setScenario(sc.id)}
                className={`relative block w-full px-3 py-2.5 text-left transition ${
                  isSelected
                    ? 'bg-stone-100/80 dark:bg-zinc-900/90'
                    : 'hover:bg-stone-50 dark:hover:bg-zinc-900/40'
                }`}
              >
                {isSelected && (
                  <span className="absolute bottom-0 left-0 top-0 w-[2px] bg-[#d95f36]" />
                )}
                <div className="text-[12px] font-medium leading-snug text-stone-900 dark:text-zinc-100">
                  {sc.title}
                </div>
                <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-stone-500 dark:text-zinc-400">
                  {sc.subtitle}
                </p>
                <div className="mt-1.5 flex items-center justify-between font-mono text-[9.5px] text-stone-400 dark:text-zinc-500">
                  <span className="truncate pr-2 uppercase tracking-wider">
                    {sc.tag ?? 'Protocolo'}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1">
                    <span className={`h-1.5 w-1.5 rounded-full ${ev.dot}`} />
                    {ev.label}
                  </span>
                </div>
              </button>
            );
          })}

          {displayedScenarios.length === 0 && (
            <div className="px-3 py-8 text-center text-[11.5px] text-stone-400 dark:text-zinc-500">
              Sin coincidencias para &quot;{query}&quot;. Prueba con términos como <em>epilepsia</em>,{' '}
              <em>migraña</em>, <em>dopamina</em> o <em>TOC</em>.
            </div>
          )}
        </div>
      </div>

      {/* Footer Evidence Scale */}
      <div className="flex items-center justify-between border-t border-stone-200 px-3 py-2 font-mono text-[9.5px] text-stone-400 dark:border-zinc-800/90 dark:text-zinc-500">
        <span className="inline-flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Consenso
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> fMRI/EEG
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-purple-500" /> Prelim.
        </span>
      </div>
    </aside>
  );
};
