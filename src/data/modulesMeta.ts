import { NeuroModule } from '../types/neuro';

export const NEURO_MODULES: NeuroModule[] = [
  {
    id: 'physiology',
    index: 1,
    title: 'Fisiología y Neuroanatomía Base',
    shortTitle: 'Fisiología',
    description:
      'Arquitectura funcional basal, integración tálamo-cortical, plasticidad sináptica (LTP) y sistemas neuromoduladores.',
    accentColor: '#38bdf8',
    iconName: 'Activity',
  },
  {
    id: 'psychology',
    index: 2,
    title: 'Psicología y Procesos Cognitivos',
    shortTitle: 'Psicología',
    description:
      'Memoria de trabajo, consolidación episódica, lenguaje, funciones ejecutivas y cognición social.',
    accentColor: '#6366f1',
    iconName: 'Brain',
  },
  {
    id: 'pathologies',
    index: 3,
    title: 'Anomalías y Enfermedades',
    shortTitle: 'Patologías',
    description:
      'Correlatos neurobiológicos de enfermedades neurodegenerativas, neurológicas y trastornos psiquiátricos.',
    accentColor: '#f43f5e',
    iconName: 'HeartPulse',
  },
  {
    id: 'stimuli',
    index: 4,
    title: 'Estímulos Externos (+ / −)',
    shortTitle: 'Estímulos',
    description:
      'Impacto cerebral de estímulos protectores (música, ejercicio, vínculo) frente a estresores (privación de sueño, estrés crónico).',
    accentColor: '#10b981',
    iconName: 'Sparkles',
  },
  {
    id: 'substances',
    index: 5,
    title: 'Estupefacientes y Sustancias (Legales / Ilegales)',
    shortTitle: 'Sustancias',
    description:
      'Neurofarmacología objetiva de receptores, efecto agudo vs. neuroadaptación crónica en sustancias legales y controladas.',
    accentColor: '#f59e0b',
    iconName: 'FlaskConical',
  },
  {
    id: 'trauma',
    index: 6,
    title: 'Traumas y Recuperación Neuroplástica',
    shortTitle: 'Traumas',
    description:
      'Respuesta al trauma agudo, TEPT, trauma complejo del desarrollo y recalibración prefrontal-límbica en terapia.',
    accentColor: '#ef4444',
    iconName: 'ShieldAlert',
  },
  {
    id: 'emotions',
    index: 7,
    title: 'Emociones y Regulación Afectiva',
    shortTitle: 'Emociones',
    description:
      'Circuitos del miedo, recompensa, tristeza, ira y empatía; interocepción insular y control prefrontal.',
    accentColor: '#ec4899',
    iconName: 'Heart',
  },
  {
    id: 'sleep',
    index: 8,
    title: 'Sueños y Arquitectura del Sueño',
    shortTitle: 'Sueños',
    description:
      'Transición de ondas lentas NREM a ensoñación REM, consolidación de la memoria, pesadillas y sueño lúcido.',
    accentColor: '#8b5cf6',
    iconName: 'Moon',
  },
  {
    id: 'meditation',
    index: 9,
    title: 'Meditación y Estados Contemplativos',
    shortTitle: 'Meditación',
    description:
      'Atención focalizada, mindfulness (monitoreo abierto) y compasión; modulación de la DMN y sincronía EEG.',
    accentColor: '#14b8a6',
    iconName: 'Wind',
  },
  {
    id: 'rituals',
    index: 10,
    title: 'Rituales Ancestrales y "Mágicos" (Evidencia)',
    shortTitle: 'Rituales (Plus)',
    description:
      'Neuroantropología basada en evidencia: trance rítmico, sincronía intercerebral, respuesta de significado/placebo y enteógenos.',
    accentColor: '#d946ef',
    iconName: 'Flame',
    isSpecial: true,
    epistemologicalBanner:
      'Marco epistemológico: la neurociencia no valida fuerzas sobrenaturales; estudia correlatos medibles (fMRI, EEG, PET, neuroquímica) de los estados alterados de conciencia, la sincronía social y la respuesta de significado durante prácticas rituales humanas.',
  },
];
