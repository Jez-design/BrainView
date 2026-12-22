import React from 'react';
import { X } from 'lucide-react';
import { useNeuroStore } from '../../store/useNeuroStore';

export const DisclaimerModal: React.FC = () => {
  const { disclaimerOpen, setDisclaimerOpen } = useNeuroStore();
  if (!disclaimerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded border border-stone-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-[#111114]">
        <div className="flex items-start justify-between border-b border-stone-200 pb-3 dark:border-zinc-800">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-stone-400 dark:text-zinc-500">
              Nota Metodológica y Ética
            </div>
            <h2 className="mt-1 text-base font-semibold text-stone-950 dark:text-zinc-50">
              Alcance Científico de NeuroAtlas 3D
            </h2>
          </div>
          <button
            onClick={() => setDisclaimerOpen(false)}
            className="rounded p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-[12px] leading-relaxed text-stone-600 dark:text-zinc-300">
          <p>
            <strong className="text-stone-900 dark:text-zinc-100">1. Geometría Anatómica Real:</strong>{' '}
            La corteza cerebral, el espesor cortical y la sustancia blanca proceden de la plantilla estándar{' '}
            <span className="font-mono text-[11px]">FreeSurfer 6 fsaverage6</span> (promedio de 40 resonancias T1 humanas), con parcellación{' '}
            <em>Desikan-Killiany</em>, áreas de <em>Brodmann (PALS-B12)</em> y segmentación subcortical{' '}
            <span className="font-mono text-[11px]">aseg.mgz</span>.
          </p>
          <p>
            <strong className="text-stone-900 dark:text-zinc-100">2. Fines Educativos e Investigativos:</strong>{' '}
            Los mapas hemodinámicos (−1.0 a +1.0) sintetizan tendencias normalizadas de la literatura revisada por pares. Esta herramienta no sustituye diagnóstico clínico, neuroimagen diagnóstica individual ni prescripción médica.
          </p>
          <p>
            <strong className="text-stone-900 dark:text-zinc-100">3. Sustancias Psicoactivas:</strong>{' '}
            Se exponen mecanismos de receptores, neuroadaptación y riesgos documentados con objetividad farmacológica; no fomenta el consumo de ninguna sustancia.
          </p>
          <p>
            <strong className="text-stone-900 dark:text-zinc-100">4. Neuroantropología de Rituales:</strong>{' '}
            Se distinguen estrictamente los correlatos neurobiológicos verificados empíricamente (arrastre auditivo, sincronía intercerebral, opioides endógenos/placebo, enteógenos) de interpretaciones sobrenaturales no falsables.
          </p>
        </div>

        <div className="mt-5 flex justify-end border-t border-stone-200 pt-3.5 dark:border-zinc-800">
          <button
            onClick={() => setDisclaimerOpen(false)}
            className="rounded bg-stone-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-stone-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
