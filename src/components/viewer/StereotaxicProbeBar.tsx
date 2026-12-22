import React from 'react';
import { useNeuroStore } from '../../store/useNeuroStore';

function fmtMm(v: number): string {
  return `${v >= 0 ? '+' : ''}${v.toFixed(1)}`;
}

/**
 * Isolated subscriber for the 30Hz Stereotaxic MNI305 Probe.
 * Keeping this in its own component ensures mouse hovering over 75k cortical vertices
 * NEVER triggers React re-renders of BrainViewport or the WebGL Canvas!
 */
export const StereotaxicProbeBar: React.FC = () => {
  const probe = useNeuroStore((s) => s.probe);

  return (
    <div className="max-w-full rounded border border-stone-300/80 bg-white/92 px-3 py-1.5 font-mono text-[10px] text-stone-700 shadow-sm backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/92 dark:text-zinc-300">
      {probe ? (
        <div className="flex flex-col items-center gap-0.5 text-center">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <span className="font-sans text-[11.5px] font-semibold text-stone-900 dark:text-zinc-100">
              {probe.gyrusName}
            </span>
            <span className="rounded bg-stone-100 px-1.5 py-0.2 text-[9.5px] text-stone-600 dark:bg-zinc-800 dark:text-zinc-300">
              {probe.brodmann}
            </span>
            {Math.abs(probe.activity) >= 0.05 && (
              <span
                className={`font-semibold tabular-nums ${
                  probe.activity > 0 ? 'text-[#d95f36]' : 'text-[#3889cc]'
                }`}
              >
                {probe.activity > 0
                  ? `+${Math.round(probe.activity * 100)}%`
                  : `${Math.round(probe.activity * 100)}%`}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 text-[9.5px] tabular-nums text-stone-500 dark:text-zinc-400">
            <span>
              MNI ({fmtMm(probe.mni[0])}, {fmtMm(probe.mni[1])}, {fmtMm(probe.mni[2])}) mm
            </span>
            <span className="text-stone-300 dark:text-zinc-700">·</span>
            <span>Hem. {probe.hemisphere}</span>
            {probe.thicknessMm !== undefined && (
              <>
                <span className="text-stone-300 dark:text-zinc-700">·</span>
                <span>Espesor {probe.thicknessMm.toFixed(2)} mm</span>
              </>
            )}
          </div>
        </div>
      ) : (
        <span className="text-[10px] text-stone-400 dark:text-zinc-500">
          SONDA ESTEREOTÁXICA MNI305 · Arrastra para rotar libremente · Pasa el cursor para leer giro, Brodmann y espesor
        </span>
      )}
    </div>
  );
};
