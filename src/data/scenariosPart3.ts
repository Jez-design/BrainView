import { Scenario } from '../types/neuro';

export const SCENARIOS_PART_3: Scenario[] = [
  // =========================================================================
  // MÓDULO 3: NUEVAS PATOLOGÍAS CLÍNICAS DE ALTA RELEVANCIA
  // =========================================================================
  {
    id: 'path_epilepsy_tle',
    moduleId: 'pathologies',
    title: 'Epilepsia del Lóbulo Temporal (Esclerosis Mesial)',
    subtitle: 'Descarga paroxística hipersincrónica hipocampo-amigdalina y propagación límbica',
    tag: 'Neurológica',
    tagTone: 'clinical',
    evidenceLevel: 'consensus',
    evidenceNote: 'Sólido consenso en EEG intracraneal, MRI de esclerosis hipocampal y PET interictal.',
    studentDescription:
      'Es la epilepsia focal más frecuente en adultos. Se origina cuando un grupo de neuronas del hipocampo o la amígdala pierde su freno inhibidor y dispara descargas eléctricas masivas y sincronizadas, provocando auras viscerales, déjà vu intenso o desconexión temporal.',
    researcherDescription:
      'La esclerosis hipocampal mesial (pérdida piramidal en CA1/CA3 y brotación de fibras musgosas en el giro dentado) genera hiperexcitabilidad recurrente glutamatérgica y déficit inhibitorio GABAérgico. En fase ictal, la descarga rítmica temporal medial se propaga hacia la ínsula, tálamo y corteza frontal/temporal; en estado interictal suele observarse hipometabolismo FDG-PET temporal.',
    regionActivity: {
      hippocampus: 0.96,
      amygdala: 0.9,
      temporal: 0.85,
      insula: 0.68,
      thalamus: 0.58,
      dlpfc: -0.45,
      pcc: -0.4,
    },
    hemisphericBias: {
      temporal: 'left',
    },
    receptors: ['GABA-A (Déficit)', 'AMPA / NMDA', 'Canales Na⁺ (Nav1.1)'],
    phases: [
      {
        id: 'ictal',
        label: 'Crisis Ictal Focal',
        subtitle: 'Tormenta eléctrica hipersincrónica temporal medial',
        regionActivity: {
          hippocampus: 0.98,
          amygdala: 0.92,
          temporal: 0.88,
          insula: 0.72,
          thalamus: 0.64,
          dlpfc: -0.52,
          pcc: -0.48,
        },
        eeg: { delta: 44, theta: 82, alpha: 22, beta: 86, gamma: 92 },
        phaseNote: 'Descargas punta-onda y actividad rápida de bajo voltaje (LVFA) en el foco epileptógeno mesial.',
      },
      {
        id: 'interictal',
        label: 'Estado Interictal',
        subtitle: 'Hipometabolismo temporal medial entre crisis',
        regionActivity: {
          hippocampus: -0.68,
          temporal: -0.52,
          amygdala: -0.35,
          pcc: -0.25,
        },
        eeg: { delta: 30, theta: 56, alpha: 52, beta: 34, gamma: 24 },
        phaseNote: 'Entre crisis, el tejido con esclerosis mesial presenta hipometabolismo FDG-PET y puntas epileptiformes aisladas.',
      },
    ],
    neurotransmitters: [
      { id: 'glutamate', direction: 'increase', note: 'Hiperexcitabilidad recurrente paroxística en circuitos hipocampales.' },
      { id: 'gaba', direction: 'decrease', note: 'Pérdida de interneuronas inhibidoras que normalmente contienen la descarga.' },
    ],
    networks: [
      { id: 'LIMBIC_HPA', state: 'hyperactive', note: 'Propagación rápida por circuitos temporolímbicos.' },
      { id: 'DMN', state: 'decoupled', note: 'Alteración transitoria de la conciencia en crisis focales complejas.' },
    ],
    eeg: { delta: 44, theta: 82, alpha: 22, beta: 86, gamma: 92 },
    citations: [
      {
        id: 'blumcke2013',
        authors: 'Blümcke, I., Thom, M., Aronica, E., et al.',
        year: 2013,
        title: 'International consensus classification of hippocampal sclerosis in temporal lobe epilepsy: A Task Force report from the ILAE',
        journal: 'Epilepsia, 54(7), 1315–1329',
        doi: '10.1111/epi.12220',
      },
    ],
    pubmedQuery: 'temporal lobe epilepsy hippocampal sclerosis fMRI EEG network',
  },
  {
    id: 'path_stroke_mca',
    moduleId: 'pathologies',
    title: 'ACV Isquémico (Arteria Cerebral Media Izquierda)',
    subtitle: 'Infarto focal perisilviano, penumbra excitotóxica y plasticidad perilesional',
    tag: 'Cerebrovascular',
    tagTone: 'clinical',
    evidenceLevel: 'consensus',
    evidenceNote: 'Fisiopatología de la cascada isquémica y neurorehabilitación ampliamente establecida.',
    studentDescription:
      'Cuando se obstruye una rama de la arteria cerebral media izquierda, la falta de oxígeno y glucosa paraliza rápidamente las áreas del lenguaje y el movimiento del lado derecho del cuerpo. Durante los meses siguientes, las zonas vecinas sanas y el hemisferio opuesto pueden reorganizarse parcialmente mediante rehabilitación.',
    researcherDescription:
      'La oclusión de la ACM izquierda produce un núcleo isquémico con fallo energético ATP y una zona de penumbra vulnerable a excitotoxicidad glutamatérgica (Ca²⁺/NMDA). Afecta típicamente la corteza motora primaria (M1), ínsula, área de Broca/Wernicke y cápsula interna. La recuperación depende de reperfusión temprana y plasticidad perilesional dependiente de experiencia.',
    regionActivity: {
      motor_premotor: -0.94,
      temporal: -0.84,
      dlpfc: -0.82,
      insula: -0.78,
      parietal: -0.68,
      cerebellum: -0.35, // diasquisis cerebelosa cruzada
    },
    hemisphericBias: {
      motor_premotor: 'left',
      temporal: 'left',
      dlpfc: 'left',
      insula: 'left',
      parietal: 'left',
    },
    receptors: ['NMDA (Excitotoxicidad)', 'AMPA', 'GABA-A (Tónico perilesional)'],
    phases: [
      {
        id: 'acute_ischemia',
        label: 'Fase Isquémica Aguda',
        subtitle: 'Déficit metabólico severo en territorio ACM izquierda',
        regionActivity: {
          motor_premotor: -0.96,
          temporal: -0.88,
          dlpfc: -0.85,
          insula: -0.82,
          parietal: -0.72,
          cerebellum: -0.4,
        },
        eeg: { delta: 86, theta: 62, alpha: 18, beta: 14, gamma: 10 },
        phaseNote: 'Ondas delta focales polimorfas sobre el territorio isquémico y diasquisis cruzada en cerebelo contralateral.',
      },
      {
        id: 'rehab_recovery',
        label: 'Reorganización / Rehabilitación',
        subtitle: 'Reclutamiento perilesional y compensación motora',
        regionActivity: {
          motor_premotor: 0.62,
          parietal: 0.58,
          dlpfc: 0.55,
          cerebellum: 0.68,
          corpus_callosum: 0.52,
          temporal: -0.32,
        },
        eeg: { delta: 32, theta: 44, alpha: 54, beta: 58, gamma: 44 },
        phaseNote: 'La neurorehabilitación intensiva favorece remapeo sináptico en corteza premotora, SMA y tejido perilesional.',
      },
    ],
    neurotransmitters: [
      { id: 'glutamate', direction: 'dysregulated', note: 'Liberación excitotóxica aguda en la penumbra isquémica.' },
      { id: 'gaba', direction: 'increase', note: 'Inhibición tónica perilesional elevada en fase subaguda.' },
    ],
    networks: [
      { id: 'CEN', state: 'decoupled', note: 'Interrupción de redes ejecutivas y perisilvianas izquierdas.' },
      { id: 'SN', state: 'hypoactive', note: 'Compromiso insular cuando el infarto abarca el opérculo.' },
    ],
    eeg: { delta: 86, theta: 62, alpha: 18, beta: 14, gamma: 10 },
    citations: [
      {
        id: 'dirnagl1999',
        authors: 'Dirnagl, U., Iadecola, C., & Moskowitz, M. A.',
        year: 1999,
        title: 'Pathobiology of ischaemic stroke: An integrated view',
        journal: 'Trends in Neurosciences, 22(9), 391–397',
        doi: '10.1016/S0166-2236(99)01401-0',
      },
    ],
    pubmedQuery: 'middle cerebral artery ischemic stroke neuroplasticity fMRI recovery',
  },
  {
    id: 'path_ocd',
    moduleId: 'pathologies',
    title: 'Trastorno Obsesivo-Compulsivo (TOC)',
    subtitle: 'Hiperactividad persistente del bucle córtico-estriado-tálamo-cortical (CSTC)',
    tag: 'Psiquiátrica',
    tagTone: 'clinical',
    evidenceLevel: 'consensus',
    evidenceNote: 'Modelo neurocircuitario CSTC replicado en PET, fMRI y estimulación cerebral profunda.',
    studentDescription:
      'En el TOC, el circuito que detecta errores y verifica si algo está "bien hecho" queda atascado en encendido: la corteza orbitofrontal, el cíngulo anterior, el estriado (caudado) y el tálamo se retroalimentan sin descanso, generando pensamientos intrusivos y urgencia por repetir rituales de alivio.',
    researcherDescription:
      'Hipermetabolismo e hiperconectividad funcional en el bucle orbitofronto-estriado-talámico (OFC/vmPFC, dACC, núcleo caudado y tálamo mediodorsal), produciendo señales exageradas de error (ERN aumentada en EEG) junto con déficit en extinción del miedo y control inhibitorio lateral.',
    regionActivity: {
      vmpfc: 0.9,
      acc: 0.88,
      striatum: 0.86,
      thalamus: 0.78,
      insula: 0.65,
      amygdala: 0.58,
      dlpfc: -0.45,
    },
    receptors: ['Serotonina (SERT / 5-HT2A)', 'Glutamato (Corticoestriatal)', 'D2'],
    neurotransmitters: [
      { id: 'serotonin', direction: 'dysregulated', note: 'Regulación afectiva e inhibitoria modulada por tratamientos serotoninérgicos.' },
      { id: 'glutamate', direction: 'increase', note: 'Hipertransmisión excitatoria en proyecciones OFC → caudado.' },
      { id: 'dopamine', direction: 'modulated', note: 'Refuerzo de hábitos compulsivos en estriado.' },
    ],
    networks: [
      { id: 'SN', state: 'hyperactive', note: 'Señal persistente de error e incertidumbre (dACC/ínsula).' },
      { id: 'CEN', state: 'hypoactive', note: 'Menor flexibilidad cognitiva para desconectar la obsesión.' },
    ],
    eeg: { delta: 16, theta: 44, alpha: 32, beta: 84, gamma: 56 },
    citations: [
      {
        id: 'milad2012ocd',
        authors: 'Milad, M. R., & Rauch, S. L.',
        year: 2012,
        title: 'Obsessive-compulsive disorder: Beyond segregated cortico-striatal pathways',
        journal: 'Trends in Cognitive Sciences, 16(1), 43–51',
        doi: '10.1016/j.tics.2011.11.003',
      },
    ],
    pubmedQuery: 'obsessive compulsive disorder orbitofrontal caudate CSTC loop fMRI',
  },
  {
    id: 'path_autism',
    moduleId: 'pathologies',
    title: 'Trastorno del Espectro Autista (TEA)',
    subtitle: 'Hiperconectividad sensorial local y perfil diferencial de redes sociales',
    tag: 'Neurodesarrollo',
    tagTone: 'clinical',
    evidenceLevel: 'consensus',
    evidenceNote: 'Hallazgos convergentes en grandes consorcios de neuroimagen (ABIDE, ENIGMA-ASD).',
    studentDescription:
      'El cerebro autista procesa el mundo con una arquitectura de conexiones distinta: suele presentar hiperconectividad local en cortezas sensoriales (explicando hipersensibilidad a sonidos, luces o texturas y gran atención al detalle) junto con diferencias en la integración a larga distancia de señales sociales.',
    researcherDescription:
      'Conectómica heterogénea caracterizada por sobreconectividad local/subcortico-sensorial (tálamo, corteza auditiva/visual, ínsula) coexistiendo con hipoconectividad funcional de larga distancia fronto-posterior (DMN/TPJ/STS) y equilibrio excitación/inhibición (E/I) sináptico diferencial.',
    regionActivity: {
      occipital: 0.72,
      temporal: 0.65,
      thalamus: 0.64,
      insula: 0.6,
      parietal: 0.45,
      vmpfc: -0.42,
      pcc: -0.45,
      corpus_callosum: -0.38,
    },
    receptors: ['GABA / Glutamato (Balance E/I)', 'Oxitocina (OXTR)', 'Serotonina'],
    neurotransmitters: [
      { id: 'gaba', direction: 'modulated', note: 'Diferencias en el balance sináptico E/I en cortezas sensoriales.' },
      { id: 'oxytocin', direction: 'modulated', note: 'Variabilidad en circuitos de saliencia social.' },
      { id: 'serotonin', direction: 'modulated', note: 'Alteraciones tempranas en neurodesarrollo serotoninérgico.' },
    ],
    networks: [
      { id: 'SN', state: 'reorganized', note: 'Saliencia intensificada hacia estímulos sensoriales y patrones.' },
      { id: 'DMN', state: 'reorganized', note: 'Menor sincronización anterior-posterior en procesamiento social.' },
    ],
    eeg: { delta: 24, theta: 46, alpha: 42, beta: 64, gamma: 68 },
    citations: [
      {
        id: 'dimartino2014abide',
        authors: 'Di Martino, A., Yan, C. G., Li, Q., et al. (ABIDE)',
        year: 2014,
        title: 'The autism brain imaging data exchange: Towards a large-scale evaluation of the intrinsic brain architecture in autism',
        journal: 'Molecular Psychiatry, 19(6), 659–667',
        doi: '10.1038/mp.2013.78',
      },
    ],
    pubmedQuery: 'autism spectrum disorder functional connectivity ABIDE sensory cortex fMRI',
  },
  {
    id: 'path_bipolar',
    moduleId: 'pathologies',
    title: 'Trastorno Bipolar (Manía ↔ Depresión)',
    subtitle: 'Oscilación extrema entre hiperactivación recompensa-amígdala y control prefrontal',
    tag: 'Psiquiátrica',
    tagTone: 'clinical',
    evidenceLevel: 'consensus',
    evidenceNote: 'Respaldado por metaanálisis fMRI de regulación emocional y recompensa (Phillips & Swartz).',
    studentDescription:
      'Se caracteriza por cambios profundos entre fases de manía (energía extrema, impulsividad, menor necesidad de sueño por hiperactivación del sistema de recompensa y caída del freno frontal) y fases depresivas (hipoactividad ejecutiva y alta carga emocional límbica).',
    researcherDescription:
      'Desacoplamiento persistente de circuitos ventrolaterales/ventromediales prefronto-límbicos. En episodio maníaco predomina la hipoactivación de vlPFC/dlPFC derecha junto con hiperactivación estriatal ventral (NAc) y amigdalina; en fase depresiva bipolar reaparece la hiporreactividad estriatal con hiperactividad límbica/sgACC.',
    regionActivity: {
      striatum: 0.92,
      amygdala: 0.84,
      vmpfc: 0.65,
      brainstem: 0.72,
      dlpfc: -0.78,
      acc: -0.42,
    },
    receptors: ['D2 / D3', 'Glutamato', 'GSK-3β / Inositol (Diana Litio)'],
    phases: [
      {
        id: 'mania',
        label: 'Episodio Maníaco',
        subtitle: 'Hiperactividad estriatal/amigdalina y desinhibición frontal',
        regionActivity: {
          striatum: 0.94,
          amygdala: 0.86,
          brainstem: 0.76,
          motor_premotor: 0.62,
          dlpfc: -0.8,
          acc: -0.45,
        },
        eeg: { delta: 12, theta: 24, alpha: 24, beta: 90, gamma: 78 },
        phaseNote: 'Hipersensibilidad a la recompensa, taquipsiquia, disminución de sueño y pérdida del freno inhibitorio prefrontal.',
      },
      {
        id: 'bipolar_depression',
        label: 'Depresión Bipolar',
        subtitle: 'Hipoactivación prefrontal/estriatal e hiperactividad límbica',
        regionActivity: {
          dlpfc: -0.76,
          striatum: -0.68,
          hippocampus: -0.48,
          amygdala: 0.78,
          acc: 0.74,
          pcc: 0.58,
        },
        eeg: { delta: 28, theta: 50, alpha: 62, beta: 34, gamma: 20 },
        phaseNote: 'Predomina anhedonia, enlentecimiento psicomotor y rumiación negativa.',
      },
    ],
    neurotransmitters: [
      { id: 'dopamine', direction: 'dysregulated', note: 'Exceso mesolímbico en manía; hipofunción en fase depresiva.' },
      { id: 'glutamate', direction: 'dysregulated', note: 'Excitabilidad cortical oscilante sensible a estabilizadores del ánimo.' },
      { id: 'norepinephrine', direction: 'increase', note: 'Aceleración autonómica y reducción de sueño en fase maníaca.' },
    ],
    networks: [
      { id: 'MESOLIMBIC', state: 'hyperactive', note: 'Sobreactivación extrema de saliencia motivacional en manía.' },
      { id: 'CEN', state: 'hypoactive', note: 'Menor regulación inhibitoria prefrontal.' },
    ],
    eeg: { delta: 12, theta: 24, alpha: 24, beta: 90, gamma: 78 },
    citations: [
      {
        id: 'phillips2014',
        authors: 'Phillips, M. L., & Swartz, H. A.',
        year: 2014,
        title: 'A critical appraisal of neuroimaging studies of bipolar disorder: Toward a new conceptualization of underlying neural circuitry',
        journal: 'American Journal of Psychiatry, 171(8), 829–843',
        doi: '10.1176/appi.ajp.2014.13081008',
      },
    ],
    pubmedQuery: 'bipolar disorder mania depression ventral striatum amygdala prefrontal fMRI',
  },
  {
    id: 'path_migraine',
    moduleId: 'pathologies',
    title: 'Migraña con Aura (Depresión Propagada Cortical)',
    subtitle: 'Onda bioeléctrica occipital (CSD) y activación trigeminovascular del dolor',
    tag: 'Neurológica',
    tagTone: 'clinical',
    evidenceLevel: 'consensus',
    evidenceNote: 'Documentada directamente en humanos mediante fMRI de alta resolución (Hadjikhani et al., PNAS).',
    studentDescription:
      'Antes del dolor pulsátil, el aura visual (luces en zigzag o puntos ciegos) ocurre por una onda lenta de despolarización eléctrica que nace en la corteza visual (occipital) y avanza hacia adelante, seguida por la activación del sistema trigeminovascular (tronco, tálamo e ínsula) que dispara el dolor y la fotofobia.',
    researcherDescription:
      'La Depresión Propagada Cortical (CSD) produce una onda transitoria de hiperemia seguida de oligoemia que avanza a ~3.5 mm/min desde V1/V3A (occipital). Esto sensibiliza aferentes meníngeos trigeminales con liberación de CGRP, activando el complejo trigeminocervical (tronco encefálico), hipotálamo, tálamo posterior e ínsula.',
    regionActivity: {
      occipital: 0.92,
      brainstem: 0.85,
      hypothalamus: 0.78,
      thalamus: 0.74,
      insula: 0.78,
      acc: 0.62,
      parietal: 0.55,
      dlpfc: -0.35,
    },
    receptors: ['CGRP (Péptido Trigeminovascular)', '5-HT1B / 5-HT1D (Triptanes)', 'Glutamato'],
    neurotransmitters: [
      { id: 'serotonin', direction: 'dysregulated', note: 'Modulación vascular y trigeminal (diana de agonistas 5-HT1B/1D).' },
      { id: 'glutamate', direction: 'increase', note: 'Despolarización cortical masiva que propaga el aura (CSD).' },
    ],
    networks: [
      { id: 'SN', state: 'hyperactive', note: 'Hipersensibilidad al dolor, luz (fotofobia) y sonido (fonofobia).' },
      { id: 'LIMBIC_HPA', state: 'hyperactive', note: 'Activación hipotalámica prodrómica previa a la cefalea.' },
    ],
    eeg: { delta: 48, theta: 58, alpha: 24, beta: 46, gamma: 40 },
    citations: [
      {
        id: 'hadjikhani2001',
        authors: 'Hadjikhani, N., Sanchez del Rio, M., Wu, O., et al.',
        year: 2001,
        title: 'Mechanisms of migraine aura revealed by functional MRI in human visual cortex',
        journal: 'Proceedings of the National Academy of Sciences (PNAS), 98(8), 4687–4692',
        doi: '10.1073/pnas.071582498',
      },
      {
        id: 'goadsby2017',
        authors: 'Goadsby, P. J., Holland, P. R., Martins-Oliveira, M., et al.',
        year: 2017,
        title: 'Pathophysiology of migraine: A disorder of sensory processing',
        journal: 'Physiological Reviews, 97(2), 553–622',
        doi: '10.1152/physrev.00034.2015',
      },
    ],
    pubmedQuery: 'migraine aura cortical spreading depression visual cortex CGRP fMRI',
  },

  // =========================================================================
  // MÓDULO 4: NUEVOS ESTÍMULOS EXTERNOS Y REACCIONES
  // =========================================================================
  {
    id: 'stim_acute_pain',
    moduleId: 'stimuli',
    title: 'Dolor Físico Agudo → Cronificación del Dolor',
    subtitle: 'De la matriz nociceptiva sensorial a la reorganización corticolímbica emocional',
    tag: 'Reacción Somática',
    tagTone: 'negative',
    evidenceLevel: 'consensus',
    evidenceNote: 'Estudio longitudinal clave de Hashmi & Apkarian (Brain, 2013) y matriz del dolor (Tracey).',
    studentDescription:
      'El dolor agudo enciende las áreas sensoriales (tálamo, parietal S1, ínsula y ACC) como señal protectora. Sin embargo, cuando el dolor dura meses, la representación cerebral migra desde circuitos sensoriales hacia centros emocionales (amígdala, vmPFC y estriado), haciéndolo mucho más angustiante.',
    researcherDescription:
      'La nocicepción aguda activa el sistema espinotalámico → tálamo VPL/VPM → S1/S2, ínsula posterior/anterior y dACC (componente afectivo-motivacional). En la transición a dolor crónico (>1 año), Hashmi et al. (2013) demostraron un desplazamiento funcional hacia conectividad vmPFC–núcleo accumbens–amígdala.',
    regionActivity: {
      insula: 0.94,
      acc: 0.88,
      thalamus: 0.84,
      parietal: 0.82,
      brainstem: 0.65,
      amygdala: 0.58,
    },
    receptors: ['TRPV1 / Nociceptores', 'NMDA (Sensibilización)', 'μ-Opioide (PAG)'],
    phases: [
      {
        id: 'acute_pain',
        label: 'Dolor Nociceptivo Agudo',
        subtitle: 'Activación clásica de la matriz sensorial-afectiva del dolor',
        regionActivity: {
          insula: 0.94,
          acc: 0.88,
          thalamus: 0.86,
          parietal: 0.85,
          brainstem: 0.65,
          amygdala: 0.48,
        },
        eeg: { delta: 14, theta: 34, alpha: 20, beta: 80, gamma: 86 },
        phaseNote: 'Respuesta gamma somatosensorial/insular intensa que localiza y prioriza el daño tisular.',
      },
      {
        id: 'chronic_pain',
        label: 'Dolor Crónico (>1 año)',
        subtitle: 'Desplazamiento hacia circuitos emocionales vmPFC–Amígdala–NAc',
        regionActivity: {
          vmpfc: 0.88,
          amygdala: 0.84,
          striatum: 0.78,
          insula: 0.8,
          acc: 0.72,
          dlpfc: -0.58,
          hippocampus: -0.42,
        },
        eeg: { delta: 24, theta: 68, alpha: 28, beta: 74, gamma: 46 },
        phaseNote: 'Disritmia tálamo-cortical theta y fuerte acoplamiento afectivo-emocional del dolor persistente.',
      },
    ],
    neurotransmitters: [
      { id: 'glutamate', direction: 'increase', note: 'Sensibilización central en vías nociceptivas ascendentes.' },
      { id: 'endorphins', direction: 'modulated', note: 'Modulación descendente inhibitoria desde la PAG.' },
      { id: 'dopamine', direction: 'dysregulated', note: 'Alteración mesolímbica en el paso a dolor crónico.' },
    ],
    networks: [
      { id: 'SN', state: 'hyperactive', note: 'Captura prioritaria de atención por la ínsula y dACC.' },
      { id: 'LIMBIC_HPA', state: 'hyperactive', note: 'Dominante durante la cronificación del dolor.' },
    ],
    eeg: { delta: 14, theta: 34, alpha: 20, beta: 80, gamma: 86 },
    citations: [
      {
        id: 'hashmi2013',
        authors: 'Hashmi, J. A., Baliki, M. N., Huang, L., et al.',
        year: 2013,
        title: 'Shape shifting pain: Chronification of back pain shifts brain representation from nociceptive to emotional circuits',
        journal: 'Brain, 136(9), 2751–2768',
        doi: '10.1093/brain/awt211',
      },
    ],
    pubmedQuery: 'acute chronic pain shift emotional circuits insula vmPFC amygdala fMRI',
  },
  {
    id: 'stim_social_isolation',
    moduleId: 'stimuli',
    title: 'Aislamiento Social Prolongado y Soledad',
    subtitle: 'Craving social mesolímbico, vigilancia amigdalina y remodelación de la DMN',
    tag: 'Estímulo Negativo',
    tagTone: 'negative',
    evidenceLevel: 'consensus',
    evidenceNote: 'Estudios UK Biobank (N ≈ 40.000, Spreng et al., 2020) y aislamiento agudo (Tomova et al., MIT).',
    studentDescription:
      'El cerebro humano evolucionó como órgano social: el aislamiento prolongado activa señales de "hambre social" en el mesencéfalo similares al hambre física, mantiene en alerta a la amígdala y fortalece la divagación introspectiva (DMN) para compensar la falta de vínculos reales.',
    researcherDescription:
      'En el estudio poblacional de Spreng et al. (2020, Nature Communications), la soledad percibida se asoció a mayor volumen y conectividad funcional intrínseca de la DMN (especialmente vía fórnix/hipocampo y vmPFC/PCC), mientras Tomova et al. (2020) demostraron activación de VTA/sustancia negra ante claves sociales tras aislamiento.',
    regionActivity: {
      pcc: 0.78,
      vmpfc: 0.72,
      amygdala: 0.68,
      insula: 0.62,
      acc: 0.65,
      brainstem: 0.58,
      dlpfc: -0.42,
      hippocampus: -0.35,
    },
    receptors: ['Oxitocina (↓ Señal social)', 'Dopamina VTA (Craving social)', 'GR (Cortisol)'],
    neurotransmitters: [
      { id: 'cortisol', direction: 'increase', note: 'Elevación basal de alerta e inflamación leve.' },
      { id: 'oxytocin', direction: 'decrease', note: 'Menor amortiguación social del estrés.' },
      { id: 'dopamine', direction: 'dysregulated', note: 'Señal de anhelo social en mesencéfalo (VTA/SNc).' },
    ],
    networks: [
      { id: 'DMN', state: 'hyperactive', note: 'Simulación mental intensificada de escenarios sociales y recuerdos.' },
      { id: 'SN', state: 'hyperactive', note: 'Hipervigilancia ante señales de rechazo social.' },
    ],
    eeg: { delta: 22, theta: 48, alpha: 54, beta: 58, gamma: 30 },
    citations: [
      {
        id: 'spreng2020',
        authors: 'Spreng, R. N., Dimas, E., Mwilambwe-Tshilobo, L., et al.',
        year: 2020,
        title: 'The default network of the human brain is associated with perceived social isolation',
        journal: 'Nature Communications, 11, 6393',
        doi: '10.1038/s41467-020-20039-w',
      },
      {
        id: 'tomova2020',
        authors: 'Tomova, L., Wang, K. L., Thompson, T., et al.',
        year: 2020,
        title: 'Acute social isolation evokes midbrain craving responses similar to hunger',
        journal: 'Nature Neuroscience, 23(12), 1597–1605',
        doi: '10.1038/s41593-020-00742-z',
      },
    ],
    pubmedQuery: 'social isolation loneliness default mode network midbrain craving fMRI',
  },
  {
    id: 'stim_nature_sunlight',
    moduleId: 'stimuli',
    title: 'Exposición a Naturaleza y Luz Solar Circadiana',
    subtitle: 'Reducción amigdalina y de rumiación sgACC + sincronización hipotalámica',
    tag: 'Estímulo Positivo',
    tagTone: 'positive',
    evidenceLevel: 'moderate',
    evidenceNote: 'Estudios experimentales fMRI aleatorizados (Bratman et al., PNAS 2015; Sudimac et al., Mol. Psychiatry 2022).',
    studentDescription:
      'Caminar una hora en un entorno natural reduce mediblemente la activación de la amígdala ante el estrés y calma la corteza cingulada subgenual asociada a la rumiación mental, mientras la luz solar matinal sincroniza el reloj biológico en el hipotálamo.',
    researcherDescription:
      'Sudimac et al. (2022) demostraron mediante fMRI pre-post una caída significativa de la reactividad amigdalina tras una caminata en bosque frente a un entorno urbano; Bratman et al. (2015) reportaron menor perfusión en sgACC y menor rumiación. La luz azul-espectral activa células ganglionares ipRGC → núcleo supraquiasmático (hipotálamo) optimizando ritmo circadiano y tono serotoninérgico.',
    regionActivity: {
      hypothalamus: 0.68,
      dlpfc: 0.45,
      occipital: 0.55,
      insula: 0.42,
      amygdala: -0.64,
      acc: -0.58,
      pcc: -0.45,
    },
    receptors: ['Melanopsina ipRGC → SCN', 'Serotonina', 'GABA'],
    neurotransmitters: [
      { id: 'serotonin', direction: 'increase', note: 'La exposición a luz natural potencia la tasa de recambio serotoninérgico.' },
      { id: 'cortisol', direction: 'decrease', note: 'Descenso significativo del cortisol salival y activación parasimpática.' },
    ],
    networks: [
      { id: 'LIMBIC_HPA', state: 'hypoactive', note: 'Amortiguación rápida de la respuesta de alarma al estrés.' },
      { id: 'DMN', state: 'modulated', note: 'Reducción de rumiación autorreferencial negativa.' },
    ],
    eeg: { delta: 12, theta: 42, alpha: 82, beta: 32, gamma: 34 },
    citations: [
      {
        id: 'sudimac2022',
        authors: 'Sudimac, S., Sale, V., & Kühn, S.',
        year: 2022,
        title: 'How nature nurtures: Amygdala activity decreases as the result of a one-hour walk in nature',
        journal: 'Molecular Psychiatry, 27(11), 4446–4452',
        doi: '10.1038/s41380-022-01720-6',
      },
      {
        id: 'bratman2015',
        authors: 'Bratman, G. N., Hamilton, J. P., Hahn, K. S., Daily, G. C., & Gross, J. J.',
        year: 2015,
        title: 'Nature experience reduces rumination and subgenual prefrontal cortex activation',
        journal: 'Proceedings of the National Academy of Sciences (PNAS), 112(28), 8567–8572',
        doi: '10.1073/pnas.1510459112',
      },
    ],
    pubmedQuery: 'nature walk amygdala sgACC rumination fMRI Sudimac Bratman',
  },

  // =========================================================================
  // MÓDULO 5: NUEVAS SUSTANCIAS LEGALES, CLÍNICAS Y CONTROLADAS
  // =========================================================================
  {
    id: 'sub_nicotine',
    moduleId: 'substances',
    title: 'Nicotina (Agonista Colinérgico Nicotínico)',
    subtitle: 'Activación α4β2 en VTA, descarga dopaminérgica rápida y fuerte dependencia',
    tag: 'Legal / Adictiva',
    tagTone: 'legal',
    evidenceLevel: 'consensus',
    evidenceNote: 'Neurofarmacología de receptores nicotínicos y circuito de dependencia totalmente caracterizada.',
    studentDescription:
      'Al llegar al cerebro en menos de 10 segundos tras inhalarse, la nicotina imita a la acetilcolina, despierta transitoriamente la atención prefrontal y dispara dopamina en el núcleo accumbens. Su rápido pico y caída genera una de las dependencias físicas más intensas conocidas.',
    researcherDescription:
      'Agonismo directo sobre receptores colinérgicos nicotínicos pentaméricos (especialmente α4β2 y α7) en el área tegmental ventral (VTA), induciendo liberación fásica de dopamina en el núcleo accumbens y modulación tálamo-prefrontal. La exposición crónica induce desensibilización y marcada upregulation de receptores α4β2, generando síndrome de abstinencia e hiperreactividad insular al craving.',
    regionActivity: {
      striatum: 0.86,
      brainstem: 0.78,
      insula: 0.76,
      thalamus: 0.68,
      dlpfc: 0.56,
      acc: 0.52,
    },
    receptors: ['nAChR α4β2 (Upregulation)', 'nAChR α7', 'D2 Estriatal'],
    neurotransmitters: [
      { id: 'acetylcholine', direction: 'increase', note: 'Agonismo nicotínico directo sobre circuitos atencionales.' },
      { id: 'dopamine', direction: 'increase', note: 'Refuerzo ultrarrápido VTA → núcleo accumbens.' },
      { id: 'norepinephrine', direction: 'increase', note: 'Incremento agudo de alerta simpática.' },
    ],
    networks: [
      { id: 'MESOLIMBIC', state: 'hyperactive', note: 'Condicionamiento rápido de hábito y búsqueda compulsiva.' },
      { id: 'SN', state: 'hyperactive', note: 'La ínsula anterior media intensamente el deseo urgente (craving).' },
    ],
    eeg: { delta: 10, theta: 22, alpha: 42, beta: 82, gamma: 56 },
    citations: [
      {
        id: 'benowitz2010',
        authors: 'Benowitz, N. L.',
        year: 2010,
        title: 'Nicotine addiction',
        journal: 'New England Journal of Medicine, 362(24), 2295–2303',
        doi: '10.1056/NEJMra0809890',
      },
    ],
    pubmedQuery: 'nicotine addiction alpha4beta2 nAChR insula nucleus accumbens fMRI',
  },
  {
    id: 'sub_mdma',
    moduleId: 'substances',
    title: 'MDMA (Entactógeno / Investigación Clínica en TEPT)',
    subtitle: 'Liberación masiva serotoninérgica y oxitocinérgica con atenuación amigdalina',
    tag: 'Controlada / Ensayos Clínicos',
    tagTone: 'controlled',
    evidenceLevel: 'moderate',
    evidenceNote: 'Estudios fMRI controlados (Carhart-Harris et al.) y ensayos clínicos Fase 3 en TEPT asistido.',
    studentDescription:
      'Invierte los transportadores de serotonina provocando una liberación masiva de serotonina, oxitocina y dopamina. Reduce drásticamente la respuesta de miedo de la amígdala (por lo que se investiga en psicoterapia controlada para TEPT severo), pero conlleva riesgos reales de depleción serotoninérgica posterior, hipertermia y toxicidad neurovascular.',
    researcherDescription:
      'Inversión de los transportadores monoaminérgicos (SERT >> NET > DAT) + liberación hipotalámica de oxitocina. Estudios fMRI muestran marcada disminución de flujo sanguíneo y conectividad en amígdala e hipocampo derecho ante recuerdos negativos, con preservación del control ejecutivo vmPFC. El uso recreativo repetido o a dosis altas se asocia a riesgo de neurotoxicidad axónica serotoninérgica.',
    methodologicalNote:
      'Los hallazgos terapéuticos positivos provienen estrictamente de protocolos clínicos supervisados con dosis puras y psicoterapia; el consumo recreativo conlleva riesgos graves de adulteración, hiponatremia, hipertermia y depleción afectiva.',
    regionActivity: {
      striatum: 0.78,
      vmpfc: 0.72,
      hypothalamus: 0.82,
      insula: 0.65,
      amygdala: -0.82,
      hippocampus: -0.52,
    },
    receptors: ['SERT (Inversión masiva)', '5-HT1A / 5-HT2A', 'OXTR (Oxitocina)', 'NET'],
    neurotransmitters: [
      { id: 'serotonin', direction: 'dysregulated', note: 'Liberación aguda masiva seguida de depleción transitoria posterior.' },
      { id: 'oxytocin', direction: 'increase', note: 'Intenso aumento prosocial, confianza y empatía.' },
      { id: 'dopamine', direction: 'increase', note: 'Contribución estimulante y motivacional.' },
    ],
    networks: [
      { id: 'LIMBIC_HPA', state: 'hypoactive', note: 'Profunda atenuación de miedo y defensa en la amígdala.' },
      { id: 'MESOLIMBIC', state: 'hyperactive', note: 'Elevación de saliencia afectiva positiva.' },
    ],
    eeg: { delta: 18, theta: 44, alpha: 28, beta: 68, gamma: 60 },
    citations: [
      {
        id: 'carhartharris2015mdma',
        authors: 'Carhart-Harris, R. L., Murphy, K., Leech, R., et al.',
        year: 2015,
        title: 'The effects of acutely administered 3,4-methylenedioxymethamphetamine on spontaneous brain function in healthy volunteers measured with arterial spin labeling and BOLD fMRI',
        journal: 'Biological Psychiatry, 78(8), 554–562',
        doi: '10.1016/j.biopsych.2013.12.015',
      },
      {
        id: 'mitchell2021mdma',
        authors: 'Mitchell, J. M., Bogenschutz, M., Lilienstein, A., et al.',
        year: 2021,
        title: 'MDMA-assisted therapy for severe PTSD: A randomized, double-blind, placebo-controlled phase 3 study',
        journal: 'Nature Medicine, 27(6), 1025–1033',
        doi: '10.1038/s41591-021-01336-3',
      },
    ],
    pubmedQuery: 'MDMA fMRI amygdala oxytocin SERT PTSD neuroimaging',
  },
  {
    id: 'sub_clinical_psychopharm',
    moduleId: 'substances',
    title: 'Psicofármacos de Referencia: ISRS vs. Benzodiacepinas',
    subtitle: 'Contraste entre remodelación neuroplástica serotoninérgica y freno GABA-A inmediato',
    tag: 'Farmacología Clínica',
    tagTone: 'legal',
    evidenceLevel: 'consensus',
    evidenceNote: 'Mecanismos receptores y efectos neuroimagen ampliamente documentados en psicofarmacología clínica.',
    studentDescription:
      'Aunque ambos se recetan para ansiedad o depresión, actúan distinto: las benzodiacepinas potencian de inmediato el freno GABA (calman rápido la amígdala, pero causan sedación y tolerancia), mientras los ISRS aumentan la serotonina sináptica gradualmente, reduciendo sesgos emocionales negativos y estimulando neuroplasticidad hipocampal tras semanas.',
    researcherDescription:
      'Las benzodiacepinas actúan como moduladores alostéricos positivos del sitio BZD en receptores GABA-A (incrementando frecuencia de apertura del canal Cl⁻), generando ansiólisis y sedación inmediata con riesgo de dependencia. Los ISRS bloquean SERT incrementando 5-HT extracelular; su eficacia clínica diferida (2–6 semanas) involucra desensibilización de autorreceptores 5-HT1A, señalización BDNF/TrkB y normalización progresiva del sesgo amigdalino y sgACC.',
    regionActivity: {
      amygdala: -0.68,
      acc: -0.52,
      hippocampus: 0.65,
      dlpfc: 0.52,
      vmpfc: 0.48,
    },
    receptors: ['SERT / 5-HT1A / TrkB (ISRS)', 'GABA-A sitio BZD (Benzodiacepinas)'],
    phases: [
      {
        id: 'ssri_chronic',
        label: 'ISRS (Tratamiento ≥4 Semanas)',
        subtitle: 'Recalibración amigdalina y plasticidad BDNF hipocampal-prefrontal',
        regionActivity: {
          hippocampus: 0.68,
          dlpfc: 0.56,
          vmpfc: 0.52,
          amygdala: -0.64,
          acc: -0.55,
        },
        eeg: { delta: 16, theta: 34, alpha: 64, beta: 48, gamma: 42 },
        phaseNote: 'Normalización gradual de hiperreactividad amigdalina y soporte a neurogénesis/sinaptogénesis hipocampal.',
      },
      {
        id: 'benzo_acute',
        label: 'Benzodiacepinas (Efecto Agudo)',
        subtitle: 'Freno rápido GABA-A: ansiólisis inmediata y sedación cortical',
        regionActivity: {
          amygdala: -0.78,
          dlpfc: -0.62,
          hippocampus: -0.68,
          cerebellum: -0.52,
          thalamus: -0.48,
        },
        eeg: { delta: 34, theta: 42, alpha: 28, beta: 82, gamma: 18 },
        phaseNote: 'Firma EEG característica de husos beta rápidos (14–25 Hz) junto a amnesia anterógrada leve y sedación.',
      },
    ],
    neurotransmitters: [
      { id: 'serotonin', direction: 'increase', note: 'Bloqueo SERT sostenido en ISRS favorece plasticidad y resiliencia afectiva.' },
      { id: 'gaba', direction: 'increase', note: 'Potenciación alostérica directa GABA-A en benzodiacepinas.' },
    ],
    networks: [
      { id: 'LIMBIC_HPA', state: 'hypoactive', note: 'Reducción de alarma afectiva excesiva.' },
      { id: 'CEN', state: 'modulated', note: 'Recuperada con ISRS; atenuada agudamente por benzodiacepinas.' },
    ],
    eeg: { delta: 16, theta: 34, alpha: 64, beta: 48, gamma: 42 },
    citations: [
      {
        id: 'harmer2017',
        authors: 'Harmer, C. J., Duman, R. S., & Cowen, P. J.',
        year: 2017,
        title: 'How do antidepressants work? New perspectives for refining future treatment approaches',
        journal: 'The Lancet Psychiatry, 4(5), 409–418',
        doi: '10.1016/S2215-0366(17)30015-9',
      },
    ],
    pubmedQuery: 'SSRI amygdala neuroplasticity benzodiazepine GABA-A fMRI review',
  },

  // =========================================================================
  // MÓDULO 7: NUEVAS EMOCIONES FUNDAMENTALES
  // =========================================================================
  {
    id: 'emo_grief_sadness',
    moduleId: 'emotions',
    title: 'Tristeza Profunda y Duelo (Pérdida Vincular)',
    subtitle: 'Coactivación de dolor afectivo (dACC/ínsula), memoria autobiográfica y anhelo vincular',
    tag: 'Emoción Básica',
    tagTone: 'neutral',
    evidenceLevel: 'consensus',
    evidenceNote: 'Estudios fMRI de duelo agudo y duelo prolongado (O’Connor et al., 2008; Gündel et al.).',
    studentDescription:
      'El duelo combina dos circuitos potentes: el dolor afectivo de la pérdida (corteza cingulada anterior e ínsula) junto con la búsqueda persistente del ser querido en el hipocampo y el núcleo accumbens (anhelo), mientras baja la energía ejecutiva prefrontal.',
    researcherDescription:
      'Activación simultánea de la red de dolor social (dACC, ínsula anterior, PAG), integración autobiográfica (PCC, hipocampo) y, particularmente en duelo prolongado/anhelo intenso, activación paradójica del núcleo accumbens (O’Connor et al., 2008) reflejando expectativa predictiva no satisfecha del vínculo.',
    regionActivity: {
      acc: 0.86,
      insula: 0.82,
      pcc: 0.76,
      hippocampus: 0.68,
      amygdala: 0.64,
      striatum: 0.58, // anhelo vincular en NAc
      dlpfc: -0.52,
    },
    receptors: ['μ-Opioide (Dolor de separación)', 'Oxitocina', 'Cortisol'],
    neurotransmitters: [
      { id: 'endorphins', direction: 'decrease', note: 'Caída opioide vinculada al dolor afectivo de separación.' },
      { id: 'cortisol', direction: 'increase', note: 'Estrés fisiológico agudo durante el duelo temprano.' },
      { id: 'oxytocin', direction: 'dysregulated', note: 'Anhelo del vínculo ausente.' },
    ],
    networks: [
      { id: 'DMN', state: 'hyperactive', note: 'Evocación constante de recuerdos compartidos.' },
      { id: 'SN', state: 'hyperactive', note: 'Procesamiento intenso del dolor emocional.' },
    ],
    eeg: { delta: 24, theta: 56, alpha: 52, beta: 36, gamma: 24 },
    citations: [
      {
        id: 'oconnor2008',
        authors: 'O’Connor, M. F., Wellisch, D. K., Stanton, A. L., Eisenberger, N. I., Irwin, M. R., & Lieberman, M. D.',
        year: 2008,
        title: 'Craving love? Enduring grief activates brain’s reward center',
        journal: 'NeuroImage, 42(2), 969–972',
        doi: '10.1016/j.neuroimage.2008.04.256',
      },
    ],
    pubmedQuery: 'grief bereavement nucleus accumbens anterior cingulate insula fMRI',
  },
  {
    id: 'emo_anger_rage',
    moduleId: 'emotions',
    title: 'Ira, Frustración y Control Inhibitorio',
    subtitle: 'Circuito reactivo amígdala–hipotálamo–PAG frente al freno orbitofrontal',
    tag: 'Emoción Básica',
    tagTone: 'negative',
    evidenceLevel: 'consensus',
    evidenceNote: 'Circuitos de agresión reactiva y regulación de ira replicados en neurociencia afectiva (Blair, Denson).',
    studentDescription:
      'La ira prepara al organismo para enfrentar un obstáculo o injusticia: enciende la amígdala, el hipotálamo y la sustancia gris periacueductal (energía defensiva y tensión motora), mientras exige un esfuerzo intenso a la corteza orbitofrontal y prefrontal para frenar reacciones impulsivas.',
    researcherDescription:
      'Activación rápida del circuito de amenaza/agresión reactiva (amígdala → hipotálamo medial → PAG dorsal en tronco encefálico), ínsula anterior y dACC, con asimetría frontal izquierda de aproximación (EEG). La contención conductual depende del reclutamiento inhibitorio de OFC/vmPFC y dlPFC.',
    regionActivity: {
      amygdala: 0.9,
      hypothalamus: 0.84,
      brainstem: 0.82,
      insula: 0.78,
      acc: 0.74,
      motor_premotor: 0.56,
      vmpfc: -0.48,
      dlpfc: -0.35,
    },
    hemisphericBias: {
      dlpfc: 'left',
    },
    receptors: ['5-HT1A/2A (Control impulsivo)', 'Noradrenalina', 'Testosterona / Cortisol'],
    neurotransmitters: [
      { id: 'norepinephrine', direction: 'increase', note: 'Movilización autonómica intensa y presión arterial elevada.' },
      { id: 'serotonin', direction: 'decrease', note: 'Baja transmisión serotoninérgica prefrontal reduce el freno impulsivo.' },
      { id: 'dopamine', direction: 'increase', note: 'Motivación de aproximación / confrontación.' },
    ],
    networks: [
      { id: 'LIMBIC_HPA', state: 'hyperactive', note: 'Activación reactiva de defensa activa.' },
      { id: 'CEN', state: 'hypoactive', note: 'Menor deliberación fría si el pico emocional supera el freno frontal.' },
    ],
    eeg: { delta: 12, theta: 28, alpha: 24, beta: 88, gamma: 70 },
    citations: [
      {
        id: 'blair2012',
        authors: 'Blair, R. J. R.',
        year: 2012,
        title: 'Considering anger from a cognitive neuroscience perspective',
        journal: 'Wiley Interdisciplinary Reviews: Cognitive Science, 3(1), 65–74',
        doi: '10.1002/wcs.154',
      },
    ],
    pubmedQuery: 'anger reactive aggression amygdala hypothalamus PAG orbitofrontal fMRI',
  },

  // =========================================================================
  // MÓDULO 8: PESADILLAS Y PARÁLISIS DEL SUEÑO
  // =========================================================================
  {
    id: 'sleep_nightmares_paralysis',
    moduleId: 'sleep',
    title: 'Pesadillas y Parálisis del Sueño (Disociación REM)',
    subtitle: 'Fallo de extinción nocturna en pesadillas y despertar cortical con atonía pontina',
    tag: 'Parasomnia REM',
    tagTone: 'negative',
    evidenceLevel: 'moderate',
    evidenceNote: 'Modelos neurocognitivos respaldados por polisomnografía y neuroimagen de sueño REM (Nielsen, Levin, Jalal).',
    studentDescription:
      'En una pesadilla, el estrés nocturno impide que la corteza prefrontal calme la amígdala durante el sueño REM. En la parálisis del sueño, el cerebro despierta parcialmente (corteza consciente activa) segundos antes de que el tronco encefálico libere la parálisis muscular protectora del REM, provocando miedo intenso y alucinaciones de "presencias".',
    researcherDescription:
      'El modelo AND (Affect Network Dysfunction) describe la pesadilla como fallo en la extinción de memorias de miedo en la red AMY–HIP–mPFC–ACC durante REM, a menudo con tono noradrenérgico residual. La parálisis del sueño representa una disociación de estados REM–vigilia: desinhibición cortical parietal/frontopolar coexistiendo con atonía motora mediada por GABA/glicina pontobulbar e hiperactivación amigdalina.',
    regionActivity: {
      amygdala: 0.94,
      brainstem: 0.88,
      occipital: 0.82,
      insula: 0.78,
      parietal: 0.68,
      motor_premotor: -0.9,
      vmpfc: -0.74,
    },
    receptors: ['Acetilcolina REM', 'GABA/Glicina (Atonía bulbar)', 'Noradrenalina residual'],
    phases: [
      {
        id: 'nightmare',
        label: 'Pesadilla REM',
        subtitle: 'Hiperdescarga amigdalina y fallo de extinción vmPFC',
        regionActivity: {
          amygdala: 0.96,
          insula: 0.84,
          occipital: 0.86,
          hippocampus: 0.76,
          brainstem: 0.82,
          vmpfc: -0.78,
          dlpfc: -0.82,
          motor_premotor: -0.76,
        },
        eeg: { delta: 16, theta: 70, alpha: 24, beta: 78, gamma: 64 },
        phaseNote: 'Imaginería amenazante hiperrealista con activación simpática que suele provocar microdespertar.',
      },
      {
        id: 'sleep_paralysis',
        label: 'Parálisis del Sueño',
        subtitle: 'Conciencia prefrontal/parietal despierta atrapada en atonía motora REM',
        regionActivity: {
          amygdala: 0.92,
          brainstem: 0.9,
          parietal: 0.76,
          dlpfc: 0.64,
          occipital: 0.78,
          insula: 0.82,
          motor_premotor: -0.95,
        },
        eeg: { delta: 14, theta: 62, alpha: 68, beta: 72, gamma: 58 },
        phaseNote: 'Mezcla simultánea de ritmo alfa de vigilia y ondas theta REM; el TPJ parietal distorsionado puede generar sensación de "intruso".',
      },
    ],
    neurotransmitters: [
      { id: 'acetylcholine', direction: 'increase', note: 'Intrusión colinérgica REM con imaginería vívida.' },
      { id: 'gaba', direction: 'increase', note: 'Inhibición motora descendente mantiene la parálisis corporal.' },
      { id: 'norepinephrine', direction: 'increase', note: 'Activación de pánico en amígdala e ínsula.' },
    ],
    networks: [
      { id: 'LIMBIC_HPA', state: 'hyperactive', note: 'Alarma extrema sin respuesta motora posible.' },
      { id: 'SN', state: 'hyperactive', note: 'Sensación visceral de opresión torácica y amenaza.' },
    ],
    eeg: { delta: 14, theta: 62, alpha: 68, beta: 72, gamma: 58 },
    citations: [
      {
        id: 'nielsen2007',
        authors: 'Nielsen, T., & Levin, R.',
        year: 2007,
        title: 'Nightmares: A new neurocognitive model',
        journal: 'Sleep Medicine Reviews, 11(4), 295–310',
        doi: '10.1016/j.smrv.2007.03.004',
      },
    ],
    pubmedQuery: 'sleep paralysis REM dissociation nightmares amygdala parietal TPJ',
  },

  // =========================================================================
  // MÓDULO 9: COMPASIÓN (METTA)
  // =========================================================================
  {
    id: 'med_compassion_metta',
    moduleId: 'meditation',
    title: 'Meditación de Compasión (Metta / Karuna)',
    subtitle: 'Activación de circuitos de afiliación y recompensa frente al distrés empático',
    tag: 'Contemplativa Prosocial',
    tagTone: 'positive',
    evidenceLevel: 'consensus',
    evidenceNote: 'Estudios longitudinales fMRI de entrenamiento en compasión (Klimecki & Singer, Lutz et al.).',
    studentDescription:
      'Mientras la empatía sin regulación puede agotar emocionalmente (activando dolor en ínsula y ACC), entrenar la compasión activa el circuito de cuidado y calidez (núcleo accumbens, corteza orbitofrontal medial y VTA), protegiendo frente al desgaste emocional.',
    researcherDescription:
      'Klimecki et al. (2013, 2014) mostraron que el entrenamiento en compasión reorganiza la respuesta al sufrimiento ajeno desde redes de dolor afectivo hacia una red de afiliación y afecto positivo (estriado ventral, mOFC/vmPFC, área preóptica y VTA), acompañada en practicantes expertos de sincronía EEG gamma de alta amplitud (Lutz et al., 2004).',
    regionActivity: {
      striatum: 0.88,
      vmpfc: 0.86,
      insula: 0.78,
      acc: 0.72,
      brainstem: 0.65,
      amygdala: -0.52,
      pcc: -0.58,
    },
    receptors: ['Oxitocina (OXTR)', 'Dopamina mesolímbica', 'μ-Opioide endógeno'],
    neurotransmitters: [
      { id: 'oxytocin', direction: 'increase', note: 'Facilita calidez prosocial y conducta de cuidado.' },
      { id: 'dopamine', direction: 'increase', note: 'Sostiene motivación resiliente de ayuda sin agotamiento.' },
      { id: 'endorphins', direction: 'increase', note: 'Afecto positivo estable y calma somática.' },
    ],
    networks: [
      { id: 'MESOLIMBIC', state: 'coupled', note: 'Recompensa intrínseca vinculada al altruismo.' },
      { id: 'DMN', state: 'hypoactive', note: 'Menor foco egocéntrico defensivo.' },
    ],
    eeg: { delta: 14, theta: 62, alpha: 68, beta: 40, gamma: 94 },
    citations: [
      {
        id: 'klimecki2014',
        authors: 'Klimecki, O. M., Leiberg, S., Ricard, M., & Singer, T.',
        year: 2014,
        title: 'Differential pattern of functional brain plasticity after compassion and empathy training',
        journal: 'Social Cognitive and Affective Neuroscience, 9(6), 873–879',
        doi: '10.1093/scan/nst060',
      },
    ],
    pubmedQuery: 'compassion meditation training ventral striatum mOFC gamma synchrony fMRI',
  },

  // =========================================================================
  // MÓDULO 10: HIPNOSIS, SUGESTIÓN Y RESPIRACIÓN RITUAL
  // =========================================================================
  {
    id: 'ritual_hypnosis_breathwork',
    moduleId: 'rituals',
    title: 'Hipnosis Clínica, Sugestión y Respiración Intensa Ritual',
    subtitle: 'Desacople dlPFC–DMN, control somático insular y efectos neurovasculares del CO₂',
    tag: 'Neurociencia de la Sugestión',
    tagTone: 'special',
    evidenceLevel: 'moderate',
    evidenceNote: 'Estudio fMRI en Stanford (Jiang et al., 2017, Cerebral Cortex) y fisiología respiratoria cerebrovascular.',
    studentDescription:
      'Muchos rituales ancestrales de trance combinan sugestión verbal intensa y respiración rítmica acelerada. La neuroimagen explica ambos efectos sin apelar a lo sobrenatural: la hipnosis desconecta la autocrítica (DMN) y refuerza el control de la corteza prefrontal sobre el cuerpo (ínsula), mientras la hiperventilación baja el CO₂ en sangre produciendo hormigueos y alteraciones perceptuales reales.',
    researcherDescription:
      'Jiang et al. (2017) identificaron 3 firmas fMRI reproducibles durante hipnosis profunda: (1) disminución de actividad en dACC (menor conflicto/monitoreo), (2) aumento de conectividad funcional entre dlPFC e ínsula (mayor regulación mente-cuerpo) y (3) reducción de conectividad entre dlPFC y DMN (PCC/mPFC), explicando la disociación entre acción y reflexión autoconsciente. Paralelamente, la respiración ritual rápida induce hipocapnia, vasoconstricción cerebral transitoria y alcalosis respiratoria modulando excitabilidad neuronal.',
    methodologicalNote:
      'Mecanismos fisiológicos y cognitivos completamente medibles; explica experiencias de "trance", analgesia sugestiva o visiones en prácticas respiratorias sin requerir hipótesis paranormales.',
    regionActivity: {
      dlpfc: 0.76,
      insula: 0.82,
      occipital: 0.54,
      acc: -0.74,
      pcc: -0.68,
      vmpfc: -0.52,
      amygdala: -0.45,
    },
    receptors: ['GABA / Glutamato (Sensible a pH/CO₂)', 'Dopamina frontal', 'Opioides endógenos'],
    neurotransmitters: [
      { id: 'dopamine', direction: 'modulated', note: 'Asociada a susceptibilidad atencional y absorción cognitiva.' },
      { id: 'gaba', direction: 'modulated', note: 'Cambios transitorios de excitabilidad cortical por hipocapnia.' },
      { id: 'endorphins', direction: 'increase', note: 'Contribuye a analgesia sugestiva.' },
    ],
    networks: [
      { id: 'CEN', state: 'reorganized', note: 'Fuerte acoplamiento dlPFC–ínsula con desacople frente a la DMN.' },
      { id: 'SN', state: 'modulated', note: 'Atenuación selectiva en dACC reduce el monitoreo crítico.' },
      { id: 'DMN', state: 'decoupled', note: 'Suspensión transitoria de la autoconciencia evaluativa.' },
    ],
    eeg: { delta: 22, theta: 78, alpha: 66, beta: 32, gamma: 44 },
    citations: [
      {
        id: 'jiang2017hypnosis',
        authors: 'Jiang, H., White, M. P., Greicius, M. D., Waelde, L. C., & Spiegel, D.',
        year: 2017,
        title: 'Brain activity and functional connectivity associated with hypnosis',
        journal: 'Cerebral Cortex, 27(8), 4083–4093',
        doi: '10.1093/cercor/bhw220',
      },
    ],
    pubmedQuery: 'hypnosis fMRI dlPFC insula dACC default mode network Jiang Spiegel',
  },
];
