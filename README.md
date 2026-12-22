# NeuroAtlas 3D — Estación de Mapeo Cerebral MRI

Aplicación web interactiva de investigación y divulgación científica para explorar el cerebro humano en 3D con anatomía real basada en resonancias magnéticas (**FreeSurfer 6 `fsaverage6`**) y literatura neurocientífica revisada por pares.

## Características principales

### Atlas anatómico MRI real (`fsaverage6` · MNI305)
- **Corteza cerebral de alta resolución:** 75.345 vértices / 149.934 triángulos reconstruidos a partir de la plantilla promedio humana `FreeSurfer 6 fsaverage6` ($N=40$ resonancias T1).
- **Estructuras internas reales (`aseg.mgz` + `white`):** sustancia blanca interna (`lh.white` / `rh.white`), sistema ventricular con LCR (ventrículos laterales, 3.º y 4.º), cerebelo con folias, tronco encefálico, hipocampo, amígdala, tálamo, hipotálamo, ganglios basales/estriado y cuerpo calloso.
- **Vasculatura pial embebida:** ramas principales de la Arteria Cerebral Media (cisura de Silvio y surco central), Arteria Cerebral Anterior, Arteria Cerebral Posterior y venas corticales puente (Trolard y Labbé).
- **Sonda estereotáxica MNI305 en tiempo real:** al desplazar el cursor sobre cualquier punto del cerebro, informa el giro exacto **Desikan-Killiany** (34 regiones), **Área de Brodmann (`PALS-B12`)**, coordenadas **MNI305 en milímetros $(X, Y, Z)$**, hemisferio y **espesor cortical real (mm)**.
- **Renderizado biológico orgánico:** shader GLSL con *Subsurface Scattering* (SSS) vascular, velo aracnoideo Fresnel, oclusión sulcal real (`.sulc` + `.curv`), iluminación HDRI de estudio, postprocesado `ACES_FILMIC` + Bloom selectivo y difusión laplaciana suave de señal fMRI/BOLD con lateralización hemisférica.

### 10 ejes temáticos de investigación (49 protocolos revisados por pares)
1. **Fisiología y Neuroanatomía Base** *(reposo DMN, plasticidad LTP, integración tálamo-cortical)*
2. **Psicología y Procesos Cognitivos** *(memoria de trabajo, lenguaje lateralizado, toma de decisiones y Teoría de la Mente)*
3. **Anomalías y Enfermedades Neurológicas y Psiquiátricas** *(Alzheimer, Parkinson, Depresión Mayor, Esquizofrenia, TDAH, Epilepsia del Lóbulo Temporal, ACV Isquémico ACM izq., TOC, TEA, Trastorno Bipolar, Migraña con aura CSD)*
4. **Estímulos Externos y Reacciones** *(música emocional, ejercicio aeróbico/BDNF, estrés crónico, privación de sueño, dolor agudo vs. crónico, aislamiento social, naturaleza y luz circadiana)*
5. **Sustancias Psicoactivas y Psicofármacos** *(cafeína, alcohol agudo/crónico, nicotina, cannabis/THC, cocaína, opioides, psicodélicos 5-HT2A, MDMA, ISRS vs. benzodiacepinas)*
6. **Traumas y Recuperación Neuroplástica** *(TEPT con fase de recuperación terapéutica, trauma complejo del desarrollo)*
7. **Emociones y Regulación Afectiva** *(miedo, alegría/recompensa, empatía, tristeza/duelo, ira y control inhibitorio)*
8. **Sueños y Arquitectura del Sueño** *(NREM N3 → REM → Sueño Lúcido, pesadillas y parálisis del sueño)*
9. **Meditación y Prácticas Contemplativas** *(atención focalizada / mindfulness novato vs. experto, compasión Metta)*
10. **Plus — Neuroantropología de Rituales Ancestrales y "Mágicos" (Evidencia)** *(trance chamánico por percusión, sincronía intercerebral colectiva, sanación ritual/placebo, ayahuasca, hipnosis y respiración ritual)*

## Publicación en GitHub Pages
La aplicación está compilada y lista en la rama `gh-pages` (con ruta base `/BrainView/`). Al activar **Settings → Pages → Deploy from a branch → `gh-pages` / `(root)`** en GitHub, queda publicada en:

> `https://jez-design.github.io/BrainView/`

### Herramientas investigativas y pedagógicas
- **Modo Divulgación / Investigador** con dianas receptoras moleculares, asimetría hemisférica y clasificación explícita del nivel de evidencia científica.
- **Contraste Dual A/B** con doble visor 3D y tabla de deltas hemodinámicos ($\Delta = A - B$).
- **Visualizador EEG en tiempo real** (osciloscopio clínico y potencia relativa $\delta, \theta, \alpha, \beta, \gamma$).
- **Consulta bibliográfica en vivo** conectada a **OpenAlex** y **PubMed (NCBI E-utilities)** con exportación de citas en **APA** y **BibTeX**.
- **Tema Obsidiana (estudio oscuro) y Papel Clínico (claro docente)**.

## Stack tecnológico
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Zustand
- **Motor 3D:** Three.js, React Three Fiber, Drei, `@react-three/postprocessing`
- **Datos anatómicos:** FreeSurfer 6 `fsaverage6`, Desikan-Killiany (`aparc.annot`), `PALS_B12_Brodmann.annot`, `aseg.mgz`

## Desarrollo local

```bash
npm install
npm run dev
```

Compilación de producción:

```bash
npm run build
npm run preview
```

## Aviso científico y ético
Esta herramienta tiene fines exclusivamente educativos, divulgativos y de apoyo a la investigación. No sustituye diagnóstico clínico, neuroimagen médica individual ni tratamiento profesional.
