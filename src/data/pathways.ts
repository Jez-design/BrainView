import {
  NetworkDefinition,
  NetworkId,
  NeurotransmitterId,
  PathwayDefinition,
} from '../types/neuro';

export const NEUROTRANSMITTER_PATHWAYS: Record<NeurotransmitterId, PathwayDefinition> = {
  dopamine: {
    id: 'dopamine',
    name: 'Dopamina (Mesolímbica / Mesocortical / Nigroestriatal)',
    color: '#22d3ee',
    description: 'Motivación, error de predicción de recompensa, aprendizaje, control ejecutivo y fluidez motora.',
    tracts: [
      ['brainstem', 'striatum'],
      ['brainstem', 'dlpfc'],
      ['brainstem', 'vmpfc'],
      ['striatum', 'motor_premotor'],
    ],
  },
  serotonin: {
    id: 'serotonin',
    name: 'Serotonina (Proyecciones de los Núcleos del Rafe)',
    color: '#a78bfa',
    description: 'Estado de ánimo, regulación afectiva, sueño, percepción sensorial (5-HT2A) y flexibilidad cognitiva.',
    tracts: [
      ['brainstem', 'vmpfc'],
      ['brainstem', 'acc'],
      ['brainstem', 'hippocampus'],
      ['brainstem', 'occipital'],
    ],
  },
  norepinephrine: {
    id: 'norepinephrine',
    name: 'Noradrenalina (Locus Coeruleus)',
    color: '#f97316',
    description: 'Alerta, vigilancia, respuesta de lucha/huida, atención sostenida y consolidación de memoria emocional.',
    tracts: [
      ['brainstem', 'amygdala'],
      ['brainstem', 'dlpfc'],
      ['brainstem', 'thalamus'],
      ['brainstem', 'parietal'],
    ],
  },
  gaba: {
    id: 'gaba',
    name: 'GABA (Inhibición Sináptica Principal)',
    color: '#38bdf8',
    description: 'Principal neurotransmisor inhibidor: estabiliza circuitos corticales, induce calma, sueño y frena la hiperexcitabilidad.',
    tracts: [
      ['thalamus', 'dlpfc'],
      ['vmpfc', 'amygdala'],
      ['striatum', 'thalamus'],
      ['cerebellum', 'thalamus'],
    ],
  },
  glutamate: {
    id: 'glutamate',
    name: 'Glutamato (Excitación y Plasticidad LTP)',
    color: '#facc15',
    description: 'Principal neurotransmisor excitador: esencial para transmisión rápida, aprendizaje y potenciación sináptica (NMDA/AMPA).',
    tracts: [
      ['thalamus', 'parietal'],
      ['hippocampus', 'dlpfc'],
      ['temporal', 'dlpfc'],
      ['occipital', 'parietal'],
    ],
  },
  acetylcholine: {
    id: 'acetylcholine',
    name: 'Acetilcolina (Atención, Memoria y Sueño REM)',
    color: '#34d399',
    description: 'Modula la atención sostenida, codificación de memoria hipocampal y activación cortical durante el sueño REM.',
    tracts: [
      ['brainstem', 'thalamus'],
      ['hippocampus', 'temporal'],
      ['thalamus', 'occipital'],
    ],
  },
  endorphins: {
    id: 'endorphins',
    name: 'Endorfinas / Sistema Opioide Endógeno',
    color: '#f472b6',
    description: 'Analgesia endógena, alivio del estrés, euforia inducida por ejercicio, vínculo social y analgesia placebo.',
    tracts: [
      ['hypothalamus', 'brainstem'],
      ['acc', 'brainstem'],
      ['insula', 'striatum'],
    ],
  },
  oxytocin: {
    id: 'oxytocin',
    name: 'Oxitocina (Vínculo Social y Regulación del Miedo)',
    color: '#fb7185',
    description: 'Apego, confianza interpersonal, empatía, sincronía social y atenuación de la reactividad amigdalina.',
    tracts: [
      ['hypothalamus', 'amygdala'],
      ['hypothalamus', 'insula'],
      ['hypothalamus', 'striatum'],
    ],
  },
  cortisol: {
    id: 'cortisol',
    name: 'Eje HPA / Cortisol (Respuesta Endocrina al Estrés)',
    color: '#ef4444',
    description: 'Movilización energética ante amenazas; en exposición crónica afecta la plasticidad hipocampal y prefrontal.',
    tracts: [
      ['amygdala', 'hypothalamus'],
      ['hypothalamus', 'hippocampus'],
      ['hypothalamus', 'dlpfc'],
    ],
  },
};

export const FUNCTIONAL_NETWORKS: Record<NetworkId, NetworkDefinition> = {
  DMN: {
    id: 'DMN',
    name: 'Red Neuronal por Defecto',
    acronym: 'DMN',
    color: '#a855f7',
    description:
      'Activa en reposo introspectivo, memoria autobiográfica y pensamiento autorreferencial; suele modularse o atenuarse en meditación profunda, trance y estados psicodélicos.',
    nodes: ['vmpfc', 'pcc', 'hippocampus', 'parietal'],
    edges: [
      ['vmpfc', 'pcc'],
      ['pcc', 'hippocampus'],
      ['pcc', 'parietal'],
      ['vmpfc', 'hippocampus'],
    ],
  },
  CEN: {
    id: 'CEN',
    name: 'Red Ejecutiva Central',
    acronym: 'CEN',
    color: '#06b6d4',
    description:
      'Sostiene la atención dirigida a metas, memoria de trabajo, razonamiento analítico y control cognitivo top-down.',
    nodes: ['dlpfc', 'parietal', 'acc', 'cerebellum'],
    edges: [
      ['dlpfc', 'parietal'],
      ['dlpfc', 'acc'],
      ['dlpfc', 'cerebellum'],
    ],
  },
  SN: {
    id: 'SN',
    name: 'Red de Saliencia',
    acronym: 'SN',
    color: '#f59e0b',
    description:
      'Detecta estímulos relevantes (internos o externos) y actúa como interruptor dinámico entre la DMN (mundo interno) y la CEN (acción orientada a tareas).',
    nodes: ['insula', 'acc', 'amygdala', 'thalamus'],
    edges: [
      ['insula', 'acc'],
      ['insula', 'amygdala'],
      ['acc', 'thalamus'],
    ],
  },
  MESOLIMBIC: {
    id: 'MESOLIMBIC',
    name: 'Sistema Mesolímbico de Recompensa',
    acronym: 'Recompensa',
    color: '#10b981',
    description:
      'Circuito dopaminérgico de motivación, aprendizaje por refuerzo, placer anticipatorio y vulnerabilidad a conductas adictivas.',
    nodes: ['brainstem', 'striatum', 'vmpfc', 'amygdala'],
    edges: [
      ['brainstem', 'striatum'],
      ['striatum', 'vmpfc'],
      ['striatum', 'amygdala'],
    ],
  },
  LIMBIC_HPA: {
    id: 'LIMBIC_HPA',
    name: 'Circuito Límbico–Eje HPA de Amenaza y Estrés',
    acronym: 'Límbico-HPA',
    color: '#f43f5e',
    description:
      'Coordina detección de peligro, respuesta emocional intensa, activación autonómica y regulación hormonal del estrés.',
    nodes: ['amygdala', 'hypothalamus', 'hippocampus', 'vmpfc', 'brainstem'],
    edges: [
      ['amygdala', 'hypothalamus'],
      ['hypothalamus', 'brainstem'],
      ['vmpfc', 'amygdala'],
      ['hippocampus', 'hypothalamus'],
    ],
  },
};
