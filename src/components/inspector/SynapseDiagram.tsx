import React from 'react';
import { BRAIN_REGIONS } from '../../data';
import { RegionId, ScenarioPhysiology, SynapseStateType } from '../../types/neuro';

interface SynapseDiagramProps {
  physiology: ScenarioPhysiology;
  onFocusRegion: (id: RegionId) => void;
}

const STATE_ACCENT: Record<SynapseStateType, { stroke: string; badge: string }> = {
  balanced: { stroke: '#93c5fd', badge: 'Homeostasis E/I' },
  potentiated: { stroke: '#f59e0b', badge: 'Potenciación LTP' },
  hyperexcitable: { stroke: '#ef4444', badge: 'Hiperexcitabilidad' },
  inhibited: { stroke: '#38bdf8', badge: 'Inhibición Sináptica' },
  depleted: { stroke: '#a78bfa', badge: 'Pérdida / Depleción' },
  entropic: { stroke: '#d946ef', badge: 'Entropía 5-HT2A' },
  entrained: { stroke: '#14b8a6', badge: 'Arrastre Sincrónico' },
};

const CONN_LEGEND: Record<string, { color: string; label: string }> = {
  hyperconnected: { color: '#f59e0b', label: 'Hiperconectada' },
  excitatory: { color: '#fb923c', label: 'Excitadora' },
  inhibitory: { color: '#38bdf8', label: 'Inhibidora' },
  entrained: { color: '#2dd4bf', label: 'Sincronizada' },
  attenuated: { color: '#a78bfa', label: 'Atenuada / Rota' },
};

export const SynapseDiagram: React.FC<SynapseDiagramProps> = ({
  physiology,
  onFocusRegion,
}) => {
  const { synapse, current, lesions, connections } = physiology;
  const accent = STATE_ACCENT[synapse.state];
  const particleCount = Math.max(3, Math.round(synapse.vesicleRate * 10));
  const animDur = `${(2.6 - synapse.vesicleRate * 1.6).toFixed(2)}s`;

  const receptorCount =
    synapse.receptorStatus === 'upregulated'
      ? 5
      : synapse.receptorStatus === 'downregulated'
      ? 2
      : 4;

  return (
    <section className="space-y-4 border-t border-stone-200 pt-3.5 dark:border-zinc-800/90">
      {/* 1. LIVE SYNAPTIC CLEFT SCHEMATIC */}
      <div>
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-500 dark:text-zinc-400">
            Dinámica Sináptica (3D Activa)
          </h3>
          <span
            className="font-mono text-[9.5px] font-semibold uppercase"
            style={{ color: accent.stroke }}
          >
            {accent.badge}
          </span>
        </div>

        {/* Clean Swiss Vector Synaptic Cleft Animation */}
        <div className="rounded border border-stone-200 bg-stone-50 p-2.5 dark:border-zinc-800 dark:bg-[#09090b]">
          <svg
            viewBox="0 0 300 108"
            className="h-24 w-full"
            role="img"
            aria-label={`Esquema de hendidura sináptica: ${synapse.label}`}
          >
            {/* Presynaptic Axon Terminal (top) */}
            <path
              d="M 105 0 L 105 18 C 105 34, 80 42, 150 42 C 220 42, 195 34, 195 18 L 195 0"
              fill="none"
              stroke="currentColor"
              className="text-stone-400 dark:text-zinc-600"
              strokeWidth="1.5"
            />
            <text
              x="12"
              y="18"
              className="fill-stone-500 dark:fill-zinc-400 font-mono text-[8px]"
            >
              PRESINÁPTICA
            </text>
            <text
              x="12"
              y="29"
              className="fill-stone-400 dark:fill-zinc-500 font-mono text-[7px]"
            >
              Tasa: {Math.round(synapse.vesicleRate * 100)}%
            </text>

            {/* Animated Synaptic Vesicles inside Presynaptic Bouton */}
            {[128, 150, 172].map((cx, idx) => (
              <g key={cx}>
                <circle
                  cx={cx}
                  cy={24}
                  r={synapse.state === 'depleted' ? 3.2 : 4.8}
                  fill="none"
                  stroke={accent.stroke}
                  strokeWidth="1.1"
                  opacity={synapse.state === 'depleted' && idx === 1 ? 0.25 : 0.85}
                >
                  <animate
                    attributeName="cy"
                    values="14;33;14"
                    dur={animDur}
                    begin={`${idx * 0.35}s`}
                    repeatCount="indefinite"
                  />
                </circle>
              </g>
            ))}

            {/* Synaptic Cleft Zone */}
            <text
              x="12"
              y="58"
              className="fill-stone-500 dark:fill-zinc-400 font-mono text-[8px]"
            >
              HENDIDURA
            </text>
            <text
              x="288"
              y="58"
              textAnchor="end"
              className="font-mono text-[7.5px]"
              fill={accent.stroke}
            >
              {synapse.primaryMolecule.slice(0, 22)}
            </text>

            {/* Diffusing Neurotransmitter Molecules across cleft */}
            {Array.from({ length: particleCount }).map((_, i) => {
              const xPos = 112 + ((i * 76) / Math.max(1, particleCount - 1));
              return (
                <circle
                  key={i}
                  cx={xPos}
                  cy={46}
                  r={2.1}
                  fill={accent.stroke}
                  opacity={synapse.state === 'depleted' ? 0.45 : 0.92}
                >
                  <animate
                    attributeName="cy"
                    values="43;69"
                    dur={animDur}
                    begin={`${(i * 0.22).toFixed(2)}s`}
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="0;1;0.8;0"
                    dur={animDur}
                    begin={`${(i * 0.22).toFixed(2)}s`}
                    repeatCount="indefinite"
                  />
                </circle>
              );
            })}

            {/* Reuptake / Block indicator if blocked (e.g. Cocaine DAT, Caffeine A2A) */}
            {synapse.receptorStatus === 'blocked' && (
              <g>
                <rect
                  x="194"
                  y="40"
                  width="34"
                  height="13"
                  rx="2"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
                <text
                  x="211"
                  y="49"
                  textAnchor="middle"
                  fill="#ef4444"
                  className="font-mono text-[7px] font-semibold"
                >
                  BLOQ.
                </text>
              </g>
            )}

            {/* Postsynaptic Dendritic Spine Membrane (bottom) */}
            <path
              d="M 88 108 L 88 86 C 88 73, 118 70, 150 70 C 182 70, 212 73, 212 86 L 212 108"
              fill="none"
              stroke="currentColor"
              className="text-stone-400 dark:text-zinc-600"
              strokeWidth="1.5"
            />
            <text
              x="12"
              y="92"
              className="fill-stone-500 dark:fill-zinc-400 font-mono text-[8px]"
            >
              POSTSINÁPTICA
            </text>
            <text
              x="12"
              y="102"
              className="fill-stone-400 dark:fill-zinc-500 font-mono text-[7px]"
            >
              Recept.: {synapse.receptorStatus}
            </text>

            {/* Postsynaptic Receptor Channels */}
            {Array.from({ length: receptorCount }).map((_, idx) => {
              const rx = 115 + (idx * 70) / Math.max(1, receptorCount - 1);
              return (
                <rect
                  key={idx}
                  x={rx - 3.5}
                  y={67}
                  width={7}
                  height={8}
                  rx={1.5}
                  fill={accent.stroke}
                  opacity={synapse.receptorStatus === 'downregulated' ? 0.5 : 0.9}
                />
              );
            })}
          </svg>

          <div className="mt-2 space-y-1 border-t border-stone-200 pt-2 text-[11px] leading-snug dark:border-zinc-800/80">
            <div className="font-medium text-stone-900 dark:text-zinc-100">{synapse.label}</div>
            <p className="text-stone-600 dark:text-zinc-400">
              <strong className="font-mono text-[9.5px] uppercase text-stone-500">1. Pre: </strong>
              {synapse.presynapticEvent}
            </p>
            <p className="text-stone-600 dark:text-zinc-400">
              <strong className="font-mono text-[9.5px] uppercase text-stone-500">2. Hendidura: </strong>
              {synapse.cleftEvent}
            </p>
            <p className="text-stone-600 dark:text-zinc-400">
              <strong className="font-mono text-[9.5px] uppercase text-stone-500">3. Post: </strong>
              {synapse.postsynapticEvent}
            </p>
          </div>
        </div>
      </div>

      {/* 2. BIOELECTRIC CURRENT & ACTIVE CONNECTIONS SUMMARY */}
      <div>
        <div className="mb-1.5 flex items-baseline justify-between">
          <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-500 dark:text-zinc-400">
            Corrientes y Conexiones en el Modelo 3D
          </h3>
          <span className="font-mono text-[9.5px] text-stone-500 dark:text-zinc-400">
            {current.frequencyHz}
          </span>
        </div>
        <p className="mb-2 text-[11px] leading-snug text-stone-500 dark:text-zinc-400">
          {current.description}
        </p>

        <div className="divide-y divide-stone-100 text-[11px] dark:divide-zinc-800/60">
          {connections.map((c, idx) => {
            const meta = CONN_LEGEND[c.kind] ?? CONN_LEGEND.excitatory;
            return (
              <div key={idx} className="flex items-start justify-between gap-2 py-1.5">
                <div className="min-w-0">
                  <div className="font-mono text-[10px] text-stone-800 dark:text-zinc-200">
                    {BRAIN_REGIONS[c.from].shortName} → {BRAIN_REGIONS[c.to].shortName}
                  </div>
                  <div className="text-[10.5px] text-stone-500 dark:text-zinc-400">{c.label}</div>
                </div>
                <span
                  className="shrink-0 font-mono text-[9px] uppercase tracking-wider"
                  style={{ color: meta.color }}
                >
                  {meta.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. FOCAL LESIONS / PATHOLOGY LOCI (WHEN PRESENT) */}
      {lesions.length > 0 && (
        <div className="border-t border-stone-200 pt-3 dark:border-zinc-800/90">
          <h3 className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-rose-600 dark:text-rose-400">
            Focos de Lesión / Alteración Marcados en 3D ({lesions.length})
          </h3>
          <div className="space-y-2">
            {lesions.map((l, idx) => (
              <button
                key={idx}
                onClick={() => onFocusRegion(l.regionId)}
                className="block w-full border-l-2 border-rose-500/80 pl-2.5 text-left transition hover:bg-stone-50 dark:hover:bg-zinc-900/60 py-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-medium text-stone-900 dark:text-zinc-100">
                    {l.label}
                  </span>
                  <span className="font-mono text-[9.5px] text-stone-400">
                    {BRAIN_REGIONS[l.regionId].shortName}
                  </span>
                </div>
                <p className="mt-0.5 text-[10.5px] leading-snug text-stone-500 dark:text-zinc-400">
                  {l.mechanism}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
