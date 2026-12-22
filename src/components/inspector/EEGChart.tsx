import React, { useEffect, useRef } from 'react';
import { EEGBands } from '../../types/neuro';

interface EEGChartProps {
  eeg: EEGBands;
  isDark: boolean;
}

const BANDS: { key: keyof EEGBands; label: string; hz: string }[] = [
  { key: 'delta', label: 'δ Delta', hz: '0.5–4' },
  { key: 'theta', label: 'θ Theta', hz: '4–8' },
  { key: 'alpha', label: 'α Alfa', hz: '8–13' },
  { key: 'beta', label: 'β Beta', hz: '13–30' },
  { key: 'gamma', label: 'γ Gamma', hz: '30–80' },
];

export const EEGChart: React.FC<EEGChartProps> = ({ eeg, isDark }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let phase = 0;

    const render = () => {
      phase += 0.04;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Clinical paper / oscilloscope millimeter grid
      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(24,24,27,0.07)';
      ctx.lineWidth = 1;
      for (let y = 14; y < h; y += 14) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      for (let x = 32; x < w; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }

      // Trace line
      ctx.beginPath();
      ctx.strokeStyle = isDark ? '#e4e4e7' : '#18181b';
      ctx.lineWidth = 1.35;

      const total = eeg.delta + eeg.theta + eeg.alpha + eeg.beta + eeg.gamma || 1;
      for (let x = 0; x < w; x++) {
        const t = (x / w) * Math.PI * 4.5 + phase;
        const yNorm =
          (Math.sin(t * 1.1) * eeg.delta +
            Math.sin(t * 2.6 + 0.7) * eeg.theta +
            Math.sin(t * 5.0 + 1.3) * eeg.alpha +
            Math.sin(t * 9.6 + 2.1) * eeg.beta +
            Math.sin(t * 16.5 + 0.4) * eeg.gamma) /
          total;
        const y = h / 2 + yNorm * (h * 0.37);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [eeg, isDark]);

  // Dominant band readout
  const dominant = BANDS.reduce((best, b) => (eeg[b.key] > eeg[best.key] ? b : best), BANDS[0]);

  return (
    <section className="border-t border-stone-200 pt-4 dark:border-zinc-800/90">
      <div className="mb-2 flex items-baseline justify-between">
        <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-500 dark:text-zinc-400">
          Electroencefalografía (EEG)
        </h3>
        <span className="font-mono text-[10px] text-stone-500 dark:text-zinc-400">
          Predom. <strong className="text-stone-900 dark:text-zinc-100">{dominant.label}</strong> ({dominant.hz} Hz)
        </span>
      </div>

      <canvas
        ref={canvasRef}
        width={320}
        height={56}
        className="mb-3 h-14 w-full rounded border border-stone-200 bg-stone-50 dark:border-zinc-800 dark:bg-[#09090b]"
      />

      <div className="grid grid-cols-5 gap-2">
        {BANDS.map((b) => {
          const val = eeg[b.key];
          const isDom = b.key === dominant.key;
          return (
            <div key={b.key} className="flex flex-col">
              <div className="h-10 w-full rounded-sm bg-stone-100 dark:bg-zinc-900 flex items-end overflow-hidden">
                <div
                  className={`w-full transition-all duration-500 ${
                    isDom ? 'bg-[#d95f36]' : 'bg-stone-400 dark:bg-zinc-600'
                  }`}
                  style={{ height: `${Math.max(6, val)}%` }}
                />
              </div>
              <span className="mt-1 font-mono text-[9.5px] font-medium text-stone-700 dark:text-zinc-300">
                {b.label.split(' ')[0]}
              </span>
              <span className="font-mono text-[9px] tabular-nums text-stone-400 dark:text-zinc-500">
                {val}%
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
};
