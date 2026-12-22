export type RegionId =
  | 'dlpfc'
  | 'vmpfc'
  | 'motor_premotor'
  | 'parietal'
  | 'temporal'
  | 'occipital'
  | 'insula'
  | 'acc'
  | 'pcc'
  | 'amygdala'
  | 'hippocampus'
  | 'thalamus'
  | 'hypothalamus'
  | 'striatum'
  | 'corpus_callosum'
  | 'brainstem'
  | 'cerebellum';

export type AnatomicalGroup = 'cortex' | 'limbic' | 'subcortical' | 'hindbrain';

export type EvidenceLevel = 'consensus' | 'moderate' | 'preliminary';

export type DepthMode = 'student' | 'researcher';

export type ModuleId =
  | 'physiology'
  | 'psychology'
  | 'pathologies'
  | 'stimuli'
  | 'substances'
  | 'trauma'
  | 'emotions'
  | 'sleep'
  | 'meditation'
  | 'rituals';

export type NeurotransmitterId =
  | 'dopamine'
  | 'serotonin'
  | 'gaba'
  | 'glutamate'
  | 'norepinephrine'
  | 'acetylcholine'
  | 'endorphins'
  | 'oxytocin'
  | 'cortisol';

export type NetworkId = 'DMN' | 'SN' | 'CEN' | 'MESOLIMBIC' | 'LIMBIC_HPA';

export interface EEGBands {
  delta: number; // 0.5-4 Hz (0..100 normalized relative power)
  theta: number; // 4-8 Hz
  alpha: number; // 8-13 Hz
  beta: number;  // 13-30 Hz
  gamma: number; // 30-80 Hz
}

export interface Citation {
  id: string;
  authors: string;
  year: number;
  title: string;
  journal: string;
  doi?: string;
  pmid?: string;
}

export interface BrainRegion {
  id: RegionId;
  name: string;
  shortName: string;
  latinName: string;
  brodmannAreas: string;
  group: AnatomicalGroup;
  isCortical: boolean;
  /** 3D focal point in scene coordinates (right hemisphere or midline) */
  anchor: [number, number, number];
  /** Camera position offset when focusing on this region */
  cameraOffset: [number, number, number];
  baseColor: string;
  studentSummary: string;
  researcherSummary: string;
  keyFunctions: string[];
  primaryNeurotransmitters: NeurotransmitterId[];
  vascularSupply: string;
  pubmedQuery: string;
}

export interface NeurotransmitterEffect {
  id: NeurotransmitterId;
  direction: 'increase' | 'decrease' | 'dysregulated' | 'modulated';
  note: string;
}

export interface NetworkEffect {
  id: NetworkId;
  state: 'hyperactive' | 'hypoactive' | 'coupled' | 'decoupled' | 'reorganized' | 'modulated' | 'dysregulated';
  note: string;
}

export interface ScenarioPhase {
  id: string;
  label: string;
  subtitle: string;
  /** -1.0 (strong inhibition/deactivation) to +1.0 (strong hyperactivation) */
  regionActivity: Partial<Record<RegionId, number>>;
  eeg: EEGBands;
  phaseNote: string;
}

export interface Scenario {
  id: string;
  moduleId: ModuleId;
  title: string;
  subtitle: string;
  tag?: string;
  tagTone?: 'positive' | 'negative' | 'legal' | 'controlled' | 'clinical' | 'neutral' | 'special';
  evidenceLevel: EvidenceLevel;
  evidenceNote: string;
  studentDescription: string;
  researcherDescription: string;
  methodologicalNote?: string;
  /** Default activation map if no phase or base state */
  regionActivity: Partial<Record<RegionId, number>>;
  /** Optional physiological hemispheric asymmetry (e.g. left-dominant language, left dlPFC in MDD) */
  hemisphericBias?: Partial<Record<RegionId, 'left' | 'right'>>;
  /** Key molecular receptor / ion channel targets involved */
  receptors?: string[];
  phases?: ScenarioPhase[];
  neurotransmitters: NeurotransmitterEffect[];
  networks: NetworkEffect[];
  eeg: EEGBands;
  citations: Citation[];
  pubmedQuery: string;
}

export interface NeuroModule {
  id: ModuleId;
  index: number;
  title: string;
  shortTitle: string;
  description: string;
  accentColor: string;
  iconName: string;
  isSpecial?: boolean;
  epistemologicalBanner?: string;
}

export interface PathwayDefinition {
  id: NeurotransmitterId;
  name: string;
  color: string;
  description: string;
  tracts: [RegionId, RegionId][];
}

export interface NetworkDefinition {
  id: NetworkId;
  name: string;
  acronym: string;
  color: string;
  description: string;
  nodes: RegionId[];
  edges: [RegionId, RegionId][];
}

export type CameraViewPreset = 'perspective' | 'sagittal' | 'coronal' | 'axial';

export interface ClippingConfig {
  enabled: boolean;
  axis: 'x' | 'y' | 'z';
  position: number; // -1 to 1 normalized
  inverted: boolean;
}

export type SynapseStateType =
  | 'balanced'
  | 'potentiated'
  | 'hyperexcitable'
  | 'inhibited'
  | 'depleted'
  | 'entropic'
  | 'entrained';

export interface LesionFocus {
  regionId: RegionId;
  kind:
    | 'atrophy'
    | 'degeneration'
    | 'hyperexcitable_focus'
    | 'metabolic_deficit'
    | 'respiratory_suppression'
    | 'disconnection';
  severity: number; // 0.3..1.0
  label: string;
  mechanism: string;
}

export interface BioelectricCurrentProfile {
  waveType:
    | 'coherent_alpha'
    | 'slow_delta'
    | 'theta_entrainment'
    | 'gamma_synchrony'
    | 'beta_pathological'
    | 'desynchronized_alert'
    | 'entropic_high_freq';
  frequencyHz: string;
  propagation:
    | 'anterior_posterior'
    | 'thalamocortical'
    | 'limbic_cortical'
    | 'interhemispheric'
    | 'global_cross';
  amplitude: number;
  speed: number;
  color: string;
  description: string;
}

export interface SynapseMechanismProfile {
  state: SynapseStateType;
  label: string;
  primaryMolecule: string;
  presynapticEvent: string;
  cleftEvent: string;
  postsynapticEvent: string;
  vesicleRate: number; // 0.15..1.0
  receptorStatus: 'normal' | 'upregulated' | 'downregulated' | 'blocked' | 'hyperactivated';
  focusRegions: RegionId[];
}

export interface PhysiologicalConnection {
  from: RegionId;
  to: RegionId;
  kind: 'excitatory' | 'inhibitory' | 'attenuated' | 'hyperconnected' | 'entrained';
  label: string;
}

export interface ScenarioPhysiology {
  synapse: SynapseMechanismProfile;
  current: BioelectricCurrentProfile;
  lesions: LesionFocus[];
  connections: PhysiologicalConnection[];
}

export type SurfaceViewMode = 'anatomical' | 'thickness' | 'holographic';

export interface LayerVisibility {
  heatmap: boolean;
  synapses: boolean;
  currents: boolean;
  connections: boolean;
  lesions: boolean;
  vasculature: boolean;
  whiteMatter: boolean;
  ventricles: boolean;
  neurotransmitters: boolean;
  networks: boolean;
  labels: boolean;
}

export interface StereotaxicProbe {
  mni: [number, number, number];
  hemisphere: 'Izquierdo' | 'Derecho' | 'Línea Media';
  regionId: RegionId;
  gyrusName: string;
  brodmann: string;
  thicknessMm?: number;
  activity: number;
}

export interface LiteratureResult {
  id: string;
  title: string;
  authors: string;
  year: string;
  journal: string;
  doi?: string;
  url: string;
  source: 'OpenAlex' | 'PubMed';
  citedByCount?: number;
}
