import * as THREE from 'three';
import { RegionId } from '../types/neuro';

/**
 * Biological Tissue Textures & Custom Subsurface Scattering (SSS) Shader Injection.
 * Produces organic oxygenated brain parenchyma micro-variation, moist pia-arachnoid Fresnel rim,
 * and anatomically differentiated tissue tones across gray matter, myelinated white tracts,
 * cerebellum, and deep limbic nuclei.
 */

let cachedTextures: {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} | null = null;

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function getBiologicalTissueTextures() {
  if (cachedTextures) return cachedTextures;

  const size = 512;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#747474';
  rCtx.fillRect(0, 0, size, size);

  const rand = seededRandom(42071);

  // Organic parenchymal micro-mottling
  for (let i = 0; i < 4800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 5.0;
    const v = Math.floor(108 + rand() * 44);
    bCtx.fillStyle = `rgba(${v},${v},${v},0.15)`;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();

    const rv = Math.floor(86 + rand() * 72);
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.14)`;
    rCtx.beginPath();
    rCtx.arc(x, y, r * 1.25, 0, Math.PI * 2);
    rCtx.fill();
  }

  // Delicate pial capillary network imprinted softly into bump & gloss roughness
  const drawBranch = (
    ctxB: CanvasRenderingContext2D,
    ctxR: CanvasRenderingContext2D,
    x: number,
    y: number,
    angle: number,
    length: number,
    width: number,
    depth: number
  ) => {
    if (depth <= 0 || length < 4) return;
    let cx = x;
    let cy = y;
    let curAngle = angle;

    ctxB.strokeStyle = `rgba(210, 210, 210, ${0.12 + depth * 0.045})`;
    ctxB.lineWidth = width;
    ctxB.lineCap = 'round';
    ctxB.beginPath();
    ctxB.moveTo(cx, cy);

    ctxR.strokeStyle = `rgba(42, 42, 42, ${0.2 + depth * 0.05})`;
    ctxR.lineWidth = width * 1.15;
    ctxR.lineCap = 'round';
    ctxR.beginPath();
    ctxR.moveTo(cx, cy);

    const steps = 6;
    const stepLen = length / steps;
    for (let s = 0; s < steps; s++) {
      curAngle += (rand() - 0.5) * 0.58;
      cx += Math.cos(curAngle) * stepLen;
      cy += Math.sin(curAngle) * stepLen;
      ctxB.lineTo(cx, cy);
      ctxR.lineTo(cx, cy);

      if (s === 3 && depth > 1 && rand() > 0.35) {
        drawBranch(
          ctxB,
          ctxR,
          cx,
          cy,
          curAngle + (rand() > 0.5 ? 0.55 : -0.55),
          length * 0.62,
          width * 0.65,
          depth - 1
        );
      }
    }
    ctxB.stroke();
    ctxR.stroke();

    if (depth > 1) {
      drawBranch(
        ctxB,
        ctxR,
        cx,
        cy,
        curAngle + (rand() - 0.5) * 0.72,
        length * 0.68,
        width * 0.66,
        depth - 1
      );
    }
  };

  for (let i = 0; i < 42; i++) {
    drawBranch(
      bCtx,
      rCtx,
      rand() * size,
      rand() * size,
      rand() * Math.PI * 2,
      34 + rand() * 54,
      1.1 + rand() * 1.2,
      3
    );
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);
  bumpMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3, 3);
  roughnessMap.needsUpdate = true;

  cachedTextures = { bumpMap, roughnessMap };
  return cachedTextures;
}

/**
 * Injects seamless 3D biological micro-variation, warm hemoglobin Subsurface Scattering (SSS),
 * and moist pia-arachnoid grazing Fresnel sheen into a MeshPhysicalMaterial.
 */
export function patchOrganicTissueShader(
  shader: THREE.WebGLProgramParametersWithUniforms,
  sssStrength = 0.24
) {
  shader.uniforms.uSssStrength = { value: sssStrength };

  shader.vertexShader = shader.vertexShader
    .replace(
      '#include <common>',
      `#include <common>
      varying vec3 vObjPos;`
    )
    .replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      vObjPos = position;`
    );

  shader.fragmentShader = shader.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>
      uniform float uSssStrength;
      varying vec3 vObjPos;

      float organicTissueNoise(vec3 p) {
        float n1 = sin(p.x * 19.0 + cos(p.y * 17.0 + p.z * 15.0));
        float n2 = cos(p.y * 31.0 - sin(p.z * 27.0 + p.x * 23.0));
        float n3 = sin((p.x + p.y - p.z) * 43.0);
        return (n1 * 0.5 + n2 * 0.35 + n3 * 0.15) * 0.5 + 0.5;
      }`
    )
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      // Seamless 3D organic tissue mottling (zero UV seams)
      float mottle = organicTissueNoise(vObjPos * 1.35);
      diffuseColor.rgb *= mix(0.945, 1.045, mottle);`
    )
    .replace(
      '#include <dithering_fragment>',
      `
      // Biological Subsurface Scattering (warm vascular wrap-glow) + moist pia-arachnoid Fresnel veil
      vec3 viewDirFrag = normalize(vViewPosition);
      float ndotv = clamp(abs(dot(normalize(normal), viewDirFrag)), 0.0, 1.0);
      float fresnel = pow(1.0 - ndotv, 2.8);
      vec3 sssTint = vec3(0.86, 0.38, 0.32);
      vec3 arachnoidSheen = vec3(0.95, 0.88, 0.87);
      gl_FragColor.rgb += sssTint * fresnel * uSssStrength * 0.55;
      gl_FragColor.rgb += arachnoidSheen * pow(1.0 - ndotv, 4.6) * uSssStrength * 0.38;
      #include <dithering_fragment>`
    );
}

/**
 * Distinct authentic anatomical colors per subcortical / hindbrain structure
 * (white myelinated tracts vs rose-gray nuclei vs foliated cerebellum).
 */
const ANATOMICAL_STRUCTURE_BASE: Partial<Record<RegionId, string>> = {
  cerebellum: '#cda497',      // warmer rose-terracotta cerebellar cortex
  brainstem: '#e3d9ca',       // myelinated creamy white matter tracts
  corpus_callosum: '#ece4d7', // dense commissural white matter
  hippocampus: '#d3a899',     // pale rosy-ochre allocortex
  amygdala: '#c98e86',        // distinct deep limbic gray nucleus
  thalamus: '#d6bdb4',        // pearlescent diencephalic relay nuclei
  hypothalamus: '#d2a891',    // warm ventral diencephalic hub
  striatum: '#c9afa5',        // lentiform / caudate basal ganglia
};

export function getAnatomicalRegionColor(
  activity: number,
  options: {
    regionId?: RegionId;
    heatmapEnabled: boolean;
    renderStyle: 'anatomical' | 'holographic';
    isCortical: boolean;
    group: 'cortex' | 'limbic' | 'subcortical' | 'hindbrain';
    isDark: boolean;
  }
): { baseColor: THREE.Color; emissiveColor: THREE.Color; emissiveIntensity: number } {
  const { regionId, heatmapEnabled, renderStyle, group, isDark } = options;

  const anatomicalFallback: Record<typeof group, string> = {
    cortex: '#dfc0b7',
    limbic: '#d4a39c',
    subcortical: '#cbb4a4',
    hindbrain: '#d2b4aa',
  };

  const holographicBase: Record<typeof group, string> = {
    cortex: isDark ? '#5b7ea1' : '#7a95b3',
    limbic: '#8b5cf6',
    subcortical: '#38bdf8',
    hindbrain: '#6366f1',
  };

  const baseHex =
    renderStyle === 'anatomical'
      ? (regionId && ANATOMICAL_STRUCTURE_BASE[regionId]) || anatomicalFallback[group]
      : holographicBase[group];

  const base = new THREE.Color(baseHex);

  if (!heatmapEnabled || Math.abs(activity) < 0.04) {
    return {
      baseColor: base,
      emissiveColor:
        renderStyle === 'anatomical'
          ? new THREE.Color('#341917')
          : base.clone().multiplyScalar(0.32),
      emissiveIntensity: renderStyle === 'anatomical' ? 0.07 : 0.16,
    };
  }

  const abs = Math.min(1, Math.abs(activity));
  if (activity > 0) {
    const warmMid = new THREE.Color('#e88a3c');
    const warmHigh = new THREE.Color('#df492b');
    const target = abs < 0.5 ? warmMid : warmMid.clone().lerp(warmHigh, (abs - 0.5) * 2);
    const mixStrength = renderStyle === 'anatomical' ? 0.3 + abs * 0.52 : 0.48 + abs * 0.44;
    return {
      baseColor: base.clone().lerp(target, mixStrength),
      emissiveColor: target,
      emissiveIntensity: (renderStyle === 'anatomical' ? 0.2 : 0.45) + abs * 0.52,
    };
  } else {
    const coolMid = new THREE.Color('#2782c2');
    const coolDeep = new THREE.Color('#1f5eb0');
    const target = abs < 0.5 ? coolMid : coolMid.clone().lerp(coolDeep, (abs - 0.5) * 2);
    const mixStrength = renderStyle === 'anatomical' ? 0.3 + abs * 0.5 : 0.48 + abs * 0.44;
    return {
      baseColor: base.clone().lerp(target, mixStrength),
      emissiveColor: target,
      emissiveIntensity: (renderStyle === 'anatomical' ? 0.18 : 0.42) + abs * 0.45,
    };
  }
}
