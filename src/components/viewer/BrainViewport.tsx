import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Loader2, RotateCw, Scissors } from 'lucide-react';
import { BrainScene } from './BrainScene';
import { StereotaxicProbeBar } from './StereotaxicProbeBar';
import { useNeuroStore } from '../../store/useNeuroStore';
import { getScenarioPhysiology, NEUROTRANSMITTER_PATHWAYS, SCENARIOS_BY_ID } from '../../data';
import {
  CameraViewPreset,
  NeurotransmitterId,
  RegionId,
  SurfaceViewMode,
} from '../../types/neuro';

interface BrainViewportProps {
  scenarioId: string;
  phaseId?: string | null;
  labelBadge?: string;
  compact?: boolean;
}

const LoadingOverlay: React.FC = () => (
  <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#09090b]/80 backdrop-blur-sm">
    <Loader2 className="h-5 w-5 animate-spin text-zinc-300" />
    <span className="mt-2 font-mono text-[11px] text-zinc-400">
      Cargando geometría MRI fsaverage6 (75.345 vértices)...
    </span>
  </div>
);

export const BrainViewport: React.FC<BrainViewportProps> = ({
  scenarioId,
  phaseId = null,
  labelBadge,
  compact = false,
}) => {
  // Note: intentionally NOT subscribing to `probe` here so hovering never re-renders Canvas!
  const selectedRegionId = useNeuroStore((s) => s.selectedRegionId);
  const hoveredRegionId = useNeuroStore((s) => s.hoveredRegionId);
  const selectRegion = useNeuroStore((s) => s.selectRegion);
  const hoverRegion = useNeuroStore((s) => s.hoverRegion);
  const setProbe = useNeuroStore((s) => s.setProbe);
  const cortexOpacity = useNeuroStore((s) => s.cortexOpacity);
  const setCortexOpacity = useNeuroStore((s) => s.setCortexOpacity);
  const surfaceMode = useNeuroStore((s) => s.surfaceMode);
  const setSurfaceMode = useNeuroStore((s) => s.setSurfaceMode);
  const clipping = useNeuroStore((s) => s.clipping);
  const setClipping = useNeuroStore((s) => s.setClipping);
  const layers = useNeuroStore((s) => s.layers);
  const toggleLayer = useNeuroStore((s) => s.toggleLayer);
  const activeNeurotransmitter = useNeuroStore((s) => s.activeNeurotransmitter);
  const setActiveNeurotransmitter = useNeuroStore((s) => s.setActiveNeurotransmitter);
  const cameraView = useNeuroStore((s) => s.cameraView);
  const setCameraView = useNeuroStore((s) => s.setCameraView);
  const cameraGoal = useNeuroStore((s) => s.cameraGoal);
  const clearCameraGoal = useNeuroStore((s) => s.clearCameraGoal);
  const autoRotate = useNeuroStore((s) => s.autoRotate);
  const setAutoRotate = useNeuroStore((s) => s.setAutoRotate);
  const theme = useNeuroStore((s) => s.theme);

  const scenario = SCENARIOS_BY_ID[scenarioId];
  const physiology = getScenarioPhysiology(scenarioId);
  const activePhase = phaseId ? scenario?.phases?.find((p) => p.id === phaseId) : null;
  const regionActivity: Partial<Record<RegionId, number>> =
    activePhase?.regionActivity ?? scenario?.regionActivity ?? {};

  const isDark = theme === 'dark';

  return (
    <div className="relative flex-1 h-full w-full overflow-hidden bg-[#f4f3ef] dark:bg-[#09090b] select-none">
      {/* 3D WebGL Specimen Viewport */}
      <Suspense fallback={<LoadingOverlay />}>
        <Canvas
          camera={{ position: [5.35, 1.65, 4.95], fov: 38, near: 0.1, far: 50 }}
          gl={{
            antialias: true,
            localClippingEnabled: true,
            powerPreference: 'high-performance',
          }}
          dpr={[1, 2]}
        >
          <BrainScene
            regionActivity={regionActivity}
            hemisphericBias={scenario?.hemisphericBias}
            physiology={physiology}
            neurotransmitters={scenario?.neurotransmitters ?? []}
            networks={scenario?.networks ?? []}
            selectedRegionId={selectedRegionId}
            hoveredRegionId={hoveredRegionId}
            onSelectRegion={selectRegion}
            onHoverRegion={hoverRegion}
            onProbeChange={compact ? undefined : setProbe}
            cortexOpacity={cortexOpacity}
            surfaceMode={surfaceMode}
            clipping={clipping}
            layers={layers}
            activeNeurotransmitter={activeNeurotransmitter}
            cameraGoal={cameraGoal}
            onCameraGoalReached={clearCameraGoal}
            autoRotate={autoRotate}
            isDark={isDark}
            compact={compact}
          />
        </Canvas>
      </Suspense>

      {/* Top Overlay: Minimalist Provenance + Stereotaxic Camera Planes */}
      {labelBadge ? (
        <div className="pointer-events-none absolute left-3 top-3 z-10 rounded border border-stone-300/80 bg-white/90 px-2.5 py-1 font-mono text-[11px] font-medium text-stone-800 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/85 dark:text-zinc-200">
          {labelBadge}
        </div>
      ) : (
        !compact && (
          <div className="pointer-events-none absolute left-4 right-4 top-3 z-10 flex flex-wrap items-start justify-between gap-2">
            <div className="font-mono text-[10px] leading-relaxed tracking-wide text-stone-500 dark:text-zinc-500">
              <div className="flex items-center gap-1.5 text-stone-700 dark:text-zinc-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-500" />
                <span>FREESURFER 6 · FSAVERAGE6</span>
              </div>
              <div className="hidden sm:block text-[9.5px] text-stone-400 dark:text-zinc-600">
                N=40 MRI · DESIKAN-KILLIANY · PALS-B12 BRODMANN · ASEG
              </div>
            </div>

            <div className="pointer-events-auto flex flex-col items-end gap-1.5">
              <div className="flex items-center divide-x divide-stone-200 overflow-hidden rounded border border-stone-300/80 bg-white/85 backdrop-blur-md dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950/85">
                {(
                  [
                    ['perspective', '3D'],
                    ['sagittal', 'Sag'],
                    ['coronal', 'Cor'],
                    ['axial', 'Ax'],
                  ] as [CameraViewPreset, string][]
                ).map(([preset, lbl]) => (
                  <button
                    key={preset}
                    onClick={() => setCameraView(preset)}
                    className={`px-2 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                      cameraView === preset
                        ? 'bg-stone-900 text-white dark:bg-zinc-100 dark:text-zinc-950 font-semibold'
                        : 'text-stone-600 hover:bg-stone-100 dark:text-zinc-400 dark:hover:bg-zinc-900'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
                <button
                  onClick={() => setAutoRotate(!autoRotate)}
                  title="Rotación orbital continua"
                  className={`px-2 py-1 transition ${
                    autoRotate
                      ? 'bg-stone-200 text-stone-900 dark:bg-zinc-800 dark:text-zinc-100'
                      : 'text-stone-500 hover:bg-stone-100 dark:text-zinc-500 dark:hover:bg-zinc-900'
                  }`}
                >
                  <RotateCw className={`h-3 w-3 ${autoRotate ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {surfaceMode === 'thickness' ? (
                <div className="w-44 rounded border border-stone-200/80 bg-white/80 px-2 py-1 backdrop-blur-md dark:border-zinc-800/90 dark:bg-zinc-950/80">
                  <div className="flex justify-between font-mono text-[9px] text-stone-500 dark:text-zinc-400">
                    <span>1.4 mm</span>
                    <span>ESPESOR</span>
                    <span>4.2 mm</span>
                  </div>
                  <div
                    className="mt-1 h-1.5 w-full rounded-sm"
                    style={{
                      background: 'linear-gradient(90deg, #248594 0%, #e0d4ad 50%, #c7472e 100%)',
                    }}
                  />
                </div>
              ) : (
                layers.heatmap && (
                  <div className="w-44 rounded border border-stone-200/80 bg-white/80 px-2 py-1 backdrop-blur-md dark:border-zinc-800/90 dark:bg-zinc-950/80">
                    <div className="flex justify-between font-mono text-[9px] text-stone-500 dark:text-zinc-400">
                      <span>−1.0</span>
                      <span>SEÑAL BOLD</span>
                      <span>+1.0</span>
                    </div>
                    <div
                      className="mt-1 h-1.5 w-full rounded-sm"
                      style={{
                        background: 'linear-gradient(90deg, #1f6bb3 0%, #c7b4ad 50%, #e04d2a 100%)',
                      }}
                    />
                  </div>
                )
              )}
            </div>
          </div>
        )
      )}

      {/* Bottom Area: Isolated Live MNI305 Probe + Single Unified Instrument Rail */}
      {!compact && (
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-10 flex flex-col items-center gap-2">
          <StereotaxicProbeBar />

          {(clipping.enabled || surfaceMode === 'holographic' || layers.neurotransmitters) && (
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 rounded border border-stone-300/80 bg-white/92 px-3 py-1.5 text-[11px] shadow-sm backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/92">
              {surfaceMode === 'holographic' && (
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase text-stone-500 dark:text-zinc-400">
                    Opacidad Corteza
                  </span>
                  <input
                    type="range"
                    min={0.12}
                    max={0.96}
                    step={0.02}
                    value={cortexOpacity}
                    onChange={(e) => setCortexOpacity(parseFloat(e.target.value))}
                    className="w-20"
                  />
                  <span className="w-8 font-mono text-[10px] tabular-nums text-stone-500">
                    {Math.round(cortexOpacity * 100)}%
                  </span>
                </div>
              )}

              {clipping.enabled && (
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase text-stone-500 dark:text-zinc-400">
                    Plano
                  </span>
                  <div className="flex divide-x divide-stone-200 overflow-hidden rounded border border-stone-300 dark:divide-zinc-700 dark:border-zinc-700">
                    {(['x', 'y', 'z'] as const).map((axis) => (
                      <button
                        key={axis}
                        onClick={() => setClipping({ axis })}
                        className={`px-1.5 py-0.5 font-mono text-[10px] uppercase ${
                          clipping.axis === axis
                            ? 'bg-stone-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                            : 'text-stone-600 dark:text-zinc-400'
                        }`}
                      >
                        {axis === 'x' ? 'Sag' : axis === 'y' ? 'Ax' : 'Cor'}
                      </button>
                    ))}
                  </div>
                  <input
                    type="range"
                    min={-0.95}
                    max={0.95}
                    step={0.04}
                    value={clipping.position}
                    onChange={(e) => setClipping({ position: parseFloat(e.target.value) })}
                    className="w-24"
                  />
                </div>
              )}

              {layers.neurotransmitters && (
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10px] uppercase text-stone-500 dark:text-zinc-400">
                    Vía
                  </span>
                  <select
                    value={activeNeurotransmitter}
                    onChange={(e) =>
                      setActiveNeurotransmitter(e.target.value as NeurotransmitterId | 'all')
                    }
                    className="rounded border border-stone-300 bg-white px-2 py-0.5 text-[11px] text-stone-800 outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                  >
                    <option value="all">Principales del escenario</option>
                    {Object.values(NEUROTRANSMITTER_PATHWAYS).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name.split(' (')[0]}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* Primary Single Unified Instrument Rail */}
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1 rounded border border-stone-300/90 bg-white/92 p-1 shadow-lg backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/92">
            <div className="flex items-center rounded-sm bg-stone-100 p-0.5 dark:bg-zinc-900">
              {(
                [
                  ['anatomical', 'Anatómico'],
                  ['thickness', 'Espesor (mm)'],
                  ['holographic', 'Rayos X'],
                ] as [SurfaceViewMode, string][]
              ).map(([mode, lbl]) => (
                <button
                  key={mode}
                  onClick={() => setSurfaceMode(mode)}
                  className={`rounded-sm px-2 py-1 text-[11px] font-medium transition ${
                    surfaceMode === mode
                      ? 'bg-white text-stone-950 shadow-sm dark:bg-zinc-800 dark:text-zinc-50'
                      : 'text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <span className="mx-0.5 h-4 w-px bg-stone-200 dark:bg-zinc-800" />

            {(
              [
                ['heatmap', 'fMRI'],
                ['synapses', 'Sinapsis'],
                ['currents', 'Corrientes'],
                ['connections', 'Conexiones'],
                ['lesions', physiology.lesions.length > 0 ? `Focos (${physiology.lesions.length})` : 'Focos'],
                ['vasculature', 'Vasos'],
                ['whiteMatter', 'Sust. Blanca'],
                ['neurotransmitters', 'Tractos NT'],
                ['networks', 'Redes'],
                ['labels', 'Etiquetas'],
              ] as const
            ).map(([key, lbl]) => {
              const active = layers[key];
              const isLesionAlert = key === 'lesions' && physiology.lesions.length > 0 && active;
              return (
                <button
                  key={key}
                  onClick={() => toggleLayer(key)}
                  className={`rounded-sm px-2 py-1 text-[11px] font-medium transition ${
                    isLesionAlert
                      ? 'bg-rose-600 text-white'
                      : active
                      ? 'bg-stone-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                      : 'text-stone-600 hover:bg-stone-100 dark:text-zinc-400 dark:hover:bg-zinc-900'
                  }`}
                >
                  {lbl}
                </button>
              );
            })}

            <span className="mx-0.5 h-4 w-px bg-stone-200 dark:bg-zinc-800" />

            <button
              onClick={() => setClipping({ enabled: !clipping.enabled })}
              className={`inline-flex items-center gap-1 rounded-sm px-2 py-1 text-[11px] font-medium transition ${
                clipping.enabled
                  ? 'bg-[#d95f36] text-white'
                  : 'text-stone-600 hover:bg-stone-100 dark:text-zinc-400 dark:hover:bg-zinc-900'
              }`}
            >
              <Scissors className="h-3 w-3" />
              <span>Corte</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
