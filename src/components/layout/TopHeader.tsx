import React from 'react';
import {
  Columns2,
  Info,
  Moon,
  PanelLeft,
  PanelRight,
  Sun,
} from 'lucide-react';
import { NEURO_MODULES, SCENARIOS_BY_ID } from '../../data';
import { useNeuroStore } from '../../store/useNeuroStore';

export const TopHeader: React.FC = () => {
  const {
    activeModuleId,
    activeScenarioId,
    depthMode,
    setDepthMode,
    compareMode,
    setCompareMode,
    theme,
    toggleTheme,
    leftCollapsed,
    setLeftCollapsed,
    rightCollapsed,
    setRightCollapsed,
    setDisclaimerOpen,
  } = useNeuroStore();

  const mod = NEURO_MODULES.find((m) => m.id === activeModuleId);
  const scenario = SCENARIOS_BY_ID[activeScenarioId];

  return (
    <header className="flex h-11 shrink-0 items-center justify-between border-b border-stone-200 bg-white px-3 dark:border-zinc-800/90 dark:bg-[#0d0d10]">
      {/* Left: Drawer Toggle + Monochrome Wordmark + Spec */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => setLeftCollapsed(!leftCollapsed)}
          title={leftCollapsed ? 'Mostrar índice anatómico' : 'Ocultar índice anatómico'}
          className="rounded p-1 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <div className="flex items-baseline gap-2.5">
          <span className="text-[13px] font-semibold tracking-[0.14em] text-stone-900 dark:text-zinc-100">
            NEUROATLAS
          </span>
          <span className="hidden font-mono text-[10px] tracking-tight text-stone-400 dark:text-zinc-500 sm:inline">
            fsaverage6 · MNI305
          </span>
        </div>

        <span className="hidden h-3.5 w-px bg-stone-200 dark:bg-zinc-800 md:inline-block" />

        {/* Active Study Breadcrumb */}
        {mod && scenario && (
          <div className="hidden items-center gap-1.5 truncate text-xs md:flex">
            <span className="font-mono text-[11px] text-stone-400 dark:text-zinc-500">
              {String(mod.index).padStart(2, '0')}
            </span>
            <span className="text-stone-500 dark:text-zinc-400">{mod.shortTitle}</span>
            <span className="text-stone-300 dark:text-zinc-700">/</span>
            <span className="truncate max-w-[260px] lg:max-w-[360px] font-medium text-stone-800 dark:text-zinc-200">
              {scenario.title}
            </span>
          </div>
        )}
      </div>

      {/* Right: Instrument Controls */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* Depth Mode Segmented Switch */}
        <div className="flex items-center rounded border border-stone-200 bg-stone-50 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
          <button
            onClick={() => setDepthMode('student')}
            className={`rounded-sm px-2 py-0.5 text-[11px] font-medium transition ${
              depthMode === 'student'
                ? 'bg-white text-stone-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100'
                : 'text-stone-500 hover:text-stone-800 dark:text-zinc-500 dark:hover:text-zinc-300'
            }`}
          >
            Divulgación
          </button>
          <button
            onClick={() => setDepthMode('researcher')}
            className={`rounded-sm px-2 py-0.5 text-[11px] font-medium transition ${
              depthMode === 'researcher'
                ? 'bg-white text-stone-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100'
                : 'text-stone-500 hover:text-stone-800 dark:text-zinc-500 dark:hover:text-zinc-300'
            }`}
          >
            Investigador
          </button>
        </div>

        <button
          onClick={() => setCompareMode(!compareMode)}
          className={`flex items-center gap-1.5 rounded border px-2 py-1 text-[11px] font-medium transition ${
            compareMode
              ? 'border-stone-900 bg-stone-900 text-white dark:border-zinc-200 dark:bg-zinc-100 dark:text-zinc-950'
              : 'border-stone-200 bg-transparent text-stone-600 hover:bg-stone-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800/80'
          }`}
        >
          <Columns2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Comparar</span>
        </button>

        <button
          onClick={() => setDisclaimerOpen(true)}
          title="Marco científico y ético"
          className="rounded border border-stone-200 p-1 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <Info className="h-3.5 w-3.5" />
        </button>

        <button
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Cambiar a modo papel clínico' : 'Cambiar a modo estudio oscuro'}
          className="rounded border border-stone-200 p-1 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>

        <button
          onClick={() => setRightCollapsed(!rightCollapsed)}
          title={rightCollapsed ? 'Mostrar dossier científico' : 'Ocultar dossier científico'}
          className="rounded p-1 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <PanelRight className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
};
