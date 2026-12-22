import { create } from 'zustand';
import {
  CameraViewPreset,
  ClippingConfig,
  DepthMode,
  LayerVisibility,
  ModuleId,
  NeurotransmitterId,
  RegionId,
  StereotaxicProbe,
  SurfaceViewMode,
} from '../types/neuro';
import { BRAIN_REGIONS, getScenariosForModule, SCENARIOS_BY_ID } from '../data';

export interface CameraGoal {
  position: [number, number, number];
  target: [number, number, number];
  nonce: number;
}

const VIEW_GOALS: Record<CameraViewPreset, { position: [number, number, number]; target: [number, number, number] }> = {
  perspective: { position: [5.35, 1.65, 4.95], target: [0, -0.02, 0] },
  sagittal: { position: [6.6, 0.08, 0.05], target: [0, -0.02, 0] },
  coronal: { position: [0.05, 0.08, 6.6], target: [0, -0.02, 0] },
  axial: { position: [0.05, 6.85, 0.15], target: [0, -0.02, 0] },
};

interface NeuroState {
  activeModuleId: ModuleId;
  activeScenarioId: string;
  activePhaseId: string | null;

  compareMode: boolean;
  compareScenarioId: string;

  selectedRegionId: RegionId | null;
  hoveredRegionId: RegionId | null;
  probe: StereotaxicProbe | null;

  depthMode: DepthMode;
  theme: 'dark' | 'light';
  surfaceMode: SurfaceViewMode;

  cortexOpacity: number;
  autoRotate: boolean;
  cameraView: CameraViewPreset;
  cameraGoal: CameraGoal | null;

  clipping: ClippingConfig;
  layers: LayerVisibility;
  activeNeurotransmitter: NeurotransmitterId | 'all';

  rightTab: 'overview' | 'region' | 'literature' | 'compare';
  leftCollapsed: boolean;
  rightCollapsed: boolean;
  disclaimerOpen: boolean;

  setModule: (moduleId: ModuleId) => void;
  setScenario: (scenarioId: string) => void;
  setPhase: (phaseId: string | null) => void;
  setCompareMode: (enabled: boolean) => void;
  setCompareScenarioId: (scenarioId: string) => void;
  /** focusCamera=false inspects region without moving user's camera; focusCamera=true smoothly glides to it */
  selectRegion: (regionId: RegionId | null, focusCamera?: boolean) => void;
  hoverRegion: (regionId: RegionId | null) => void;
  setProbe: (probe: StereotaxicProbe | null) => void;
  setDepthMode: (mode: DepthMode) => void;
  toggleTheme: () => void;
  setSurfaceMode: (mode: SurfaceViewMode) => void;
  setCortexOpacity: (val: number) => void;
  toggleXRay: () => void;
  setAutoRotate: (val: boolean) => void;
  setCameraView: (view: CameraViewPreset) => void;
  clearCameraGoal: () => void;
  setClipping: (partial: Partial<ClippingConfig>) => void;
  toggleLayer: (key: keyof LayerVisibility) => void;
  setActiveNeurotransmitter: (nt: NeurotransmitterId | 'all') => void;
  setRightTab: (tab: 'overview' | 'region' | 'literature' | 'compare') => void;
  setLeftCollapsed: (collapsed: boolean) => void;
  setRightCollapsed: (collapsed: boolean) => void;
  setDisclaimerOpen: (open: boolean) => void;
}

let goalCounter = 1;

export const useNeuroStore = create<NeuroState>((set) => ({
  activeModuleId: 'physiology',
  activeScenarioId: 'phys_resting_state',
  activePhaseId: null,

  compareMode: false,
  compareScenarioId: 'phys_resting_state',

  selectedRegionId: null,
  hoveredRegionId: null,
  probe: null,

  depthMode: 'student',
  theme: 'dark',
  surfaceMode: 'anatomical',

  cortexOpacity: 0.96,
  autoRotate: false,
  cameraView: 'perspective',
  cameraGoal: null,

  clipping: {
    enabled: false,
    axis: 'x',
    position: 0.0,
    inverted: false,
  },
  layers: {
    heatmap: true,
    synapses: true,
    currents: true,
    connections: true,
    lesions: true,
    vasculature: true,
    whiteMatter: false,
    ventricles: true,
    neurotransmitters: false,
    networks: false,
    labels: false,
  },
  activeNeurotransmitter: 'all',

  rightTab: 'overview',
  leftCollapsed: false,
  rightCollapsed: false,
  disclaimerOpen: false,

  setModule: (moduleId) => {
    const scenarios = getScenariosForModule(moduleId);
    const first = scenarios[0];
    set({
      activeModuleId: moduleId,
      activeScenarioId: first ? first.id : 'phys_resting_state',
      activePhaseId: first?.phases?.[0]?.id ?? null,
      rightTab: 'overview',
    });
  },

  setScenario: (scenarioId) => {
    const scenario = SCENARIOS_BY_ID[scenarioId];
    if (!scenario) return;
    set({
      activeModuleId: scenario.moduleId,
      activeScenarioId: scenarioId,
      activePhaseId: scenario.phases?.[0]?.id ?? null,
    });
  },

  setPhase: (phaseId) => set({ activePhaseId: phaseId }),

  setCompareMode: (enabled) =>
    set((state) => ({
      compareMode: enabled,
      rightTab: enabled ? 'compare' : state.rightTab === 'compare' ? 'overview' : state.rightTab,
    })),

  setCompareScenarioId: (scenarioId) => set({ compareScenarioId: scenarioId }),

  selectRegion: (regionId, focusCamera = false) =>
    set((state) => {
      let nextGoal = state.cameraGoal;
      if (regionId && focusCamera) {
        const reg = BRAIN_REGIONS[regionId];
        nextGoal = {
          position: reg.cameraOffset,
          target: [reg.anchor[0] * 0.4, reg.anchor[1] * 0.4, reg.anchor[2] * 0.4],
          nonce: ++goalCounter,
        };
      }
      const isDeep =
        regionId !== null &&
        [
          'amygdala',
          'hippocampus',
          'thalamus',
          'hypothalamus',
          'striatum',
          'corpus_callosum',
          'insula',
          'acc',
          'pcc',
        ].includes(regionId);

      return {
        selectedRegionId: regionId,
        rightTab: regionId ? 'region' : state.rightTab,
        rightCollapsed: regionId ? false : state.rightCollapsed,
        cameraGoal: nextGoal,
        cortexOpacity:
          isDeep && focusCamera && state.cortexOpacity > 0.35 ? 0.24 : state.cortexOpacity,
      };
    }),

  hoverRegion: (regionId) =>
    set((state) => (state.hoveredRegionId === regionId ? state : { hoveredRegionId: regionId })),

  setProbe: (probe) => set({ probe }),

  setDepthMode: (mode) => set({ depthMode: mode }),

  toggleTheme: () =>
    set((state) => {
      const next = state.theme === 'dark' ? 'light' : 'dark';
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', next === 'dark');
      }
      return { theme: next };
    }),

  setSurfaceMode: (mode) =>
    set({
      surfaceMode: mode,
      cortexOpacity: mode === 'holographic' ? 0.24 : 0.96,
    }),

  setCortexOpacity: (val) => set({ cortexOpacity: Math.max(0.12, Math.min(1, val)) }),

  toggleXRay: () =>
    set((state) => ({
      cortexOpacity: state.cortexOpacity > 0.35 ? 0.22 : 0.96,
    })),

  setAutoRotate: (val) => set({ autoRotate: val }),

  setCameraView: (view) =>
    set({
      cameraView: view,
      cameraGoal: {
        ...VIEW_GOALS[view],
        nonce: ++goalCounter,
      },
    }),

  clearCameraGoal: () => set({ cameraGoal: null }),

  setClipping: (partial) =>
    set((state) => {
      const nextClip = { ...state.clipping, ...partial };
      return {
        clipping: nextClip,
        layers:
          partial.enabled !== undefined
            ? { ...state.layers, whiteMatter: partial.enabled }
            : state.layers,
      };
    }),

  toggleLayer: (key) =>
    set((state) => ({
      layers: { ...state.layers, [key]: !state.layers[key] },
    })),

  setActiveNeurotransmitter: (nt) => set({ activeNeurotransmitter: nt }),

  setRightTab: (tab) => set({ rightTab: tab, rightCollapsed: false }),

  setLeftCollapsed: (leftCollapsed) => set({ leftCollapsed }),
  setRightCollapsed: (rightCollapsed) => set({ rightCollapsed }),
  setDisclaimerOpen: (disclaimerOpen) => set({ disclaimerOpen }),
}));
