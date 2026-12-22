import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Html,
  Lightformer,
  OrbitControls,
  useGLTF,
} from '@react-three/drei';
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  BRAIN_REGIONS,
  FUNCTIONAL_NETWORKS,
  NEUROTRANSMITTER_PATHWAYS,
  REGION_LIST,
} from '../../data';
import mriMetadata from '../../data/mriMetadata.json';
import {
  getAnatomicalRegionColor,
  getBiologicalTissueTextures,
  patchOrganicTissueShader,
} from '../../engine/tissueTextures';
import {
  BioelectricCurrents3D,
  ContextualConnections3D,
  LesionMarkers3D,
  SynapticField3D,
} from './PhysiologyEffects3D';
import { CameraGoal } from '../../store/useNeuroStore';
import {
  ClippingConfig,
  LayerVisibility,
  NetworkEffect,
  NeurotransmitterEffect,
  NeurotransmitterId,
  RegionId,
  ScenarioPhysiology,
  StereotaxicProbe,
  SurfaceViewMode,
} from '../../types/neuro';

const BASE_URL = import.meta.env.BASE_URL || '/';
const MODEL_URL = `${BASE_URL}models/fsaverage_brain.glb`;
const ATTRS_URL = `${BASE_URL}models/cortex_attrs_v2.bin`;
useGLTF.preload(MODEL_URL);

const CORTICAL_REGION_ORDER: RegionId[] = [
  'dlpfc',
  'vmpfc',
  'motor_premotor',
  'parietal',
  'temporal',
  'occipital',
  'insula',
  'acc',
  'pcc',
];

const SUBCORTICAL_IDS: RegionId[] = [
  'cerebellum',
  'brainstem',
  'hippocampus',
  'amygdala',
  'thalamus',
  'hypothalamus',
  'striatum',
  'corpus_callosum',
];

interface CortexAttrsV2 {
  regionIdx: Uint8Array;
  sulcAO: Float32Array;
  aparcIdx: Uint8Array;
  baIdx: Uint8Array;
  thicknessMm: Float32Array;
}

let cachedAttrsPromise: Promise<CortexAttrsV2> | null = null;
function loadCortexAttrsV2(): Promise<CortexAttrsV2> {
  if (!cachedAttrsPromise) {
    cachedAttrsPromise = fetch(ATTRS_URL)
      .then((r) => r.arrayBuffer())
      .then((buf) => {
        const bytes = new Uint8Array(buf);
        const n = bytes.length / 5;
        const regionIdx = bytes.slice(0, n);
        const aoBytes = bytes.slice(n, n * 2);
        const aparcIdx = bytes.slice(n * 2, n * 3);
        const baIdx = bytes.slice(n * 3, n * 4);
        const thickBytes = bytes.slice(n * 4, n * 5);

        const sulcAO = new Float32Array(n);
        const thicknessMm = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          sulcAO[i] = aoBytes[i] / 255.0;
          thicknessMm[i] = (thickBytes[i] / 255.0) * 5.0;
        }
        return { regionIdx, sulcAO, aparcIdx, baIdx, thicknessMm };
      });
  }
  return cachedAttrsPromise;
}

function threePointToMniMm(pt: THREE.Vector3): [number, number, number] {
  const [cx, cy, cz] = mriMetadata.centerThree;
  const s = mriMetadata.scaleMmPerUnit;
  const xMm = (pt.x + cx) * s;
  const yMm = (pt.z + cz) * s;
  const zMm = (pt.y - 0.06 + cy) * s;
  return [
    Math.round(xMm * 10) / 10,
    Math.round(yMm * 10) / 10,
    Math.round(zMm * 10) / 10,
  ];
}

interface BrainSceneProps {
  regionActivity: Partial<Record<RegionId, number>>;
  hemisphericBias?: Partial<Record<RegionId, 'left' | 'right'>>;
  physiology: ScenarioPhysiology;
  neurotransmitters: NeurotransmitterEffect[];
  networks: NetworkEffect[];
  selectedRegionId: RegionId | null;
  hoveredRegionId: RegionId | null;
  onSelectRegion: (id: RegionId | null, focusCamera?: boolean) => void;
  onHoverRegion: (id: RegionId | null) => void;
  onProbeChange?: (probe: StereotaxicProbe | null) => void;
  cortexOpacity: number;
  surfaceMode: SurfaceViewMode;
  clipping: ClippingConfig;
  layers: LayerVisibility;
  activeNeurotransmitter: NeurotransmitterId | 'all';
  cameraGoal: CameraGoal | null;
  onCameraGoalReached?: () => void;
  autoRotate: boolean;
  isDark: boolean;
  compact?: boolean;
}

function createOrganicFasciculusCurves(from: RegionId, to: RegionId): THREE.CatmullRomCurve3[] {
  const a = new THREE.Vector3(...BRAIN_REGIONS[from].anchor);
  const b = new THREE.Vector3(...BRAIN_REGIONS[to].anchor);
  const dir = b.clone().sub(a);
  const dist = dir.length();
  const up = new THREE.Vector3(0, 1, 0);
  const side = new THREE.Vector3().crossVectors(dir, up).normalize();
  if (side.lengthSq() < 0.01) side.set(1, 0, 0);
  const perp = new THREE.Vector3().crossVectors(side, dir).normalize();

  // 3 gently braided organic axonal strands per fasciculus
  const offsets = [
    { s: 0, p: 0.16 * dist },
    { s: 0.045, p: 0.21 * dist },
    { s: -0.045, p: 0.12 * dist },
  ];

  return offsets.map(({ s, p }, idx) => {
    const p1 = a
      .clone()
      .lerp(b, 0.33)
      .addScaledVector(perp, p * 0.85)
      .addScaledVector(side, s * (idx % 2 === 0 ? 1 : -1));
    const p2 = a
      .clone()
      .lerp(b, 0.67)
      .addScaledVector(perp, p * 0.9)
      .addScaledVector(side, -s * 0.7);
    return new THREE.CatmullRomCurve3([a, p1, p2, b]);
  });
}

/**
 * Organic multi-strand axonal fasciculus with soft, tapering action-potential pulses
 * that fade smoothly at synaptic origin and terminal (replacing rigid single tubes).
 */
const AxonalFasciculus: React.FC<{
  from: RegionId;
  to: RegionId;
  color: string;
  speed: number;
  clippingPlanes: THREE.Plane[];
}> = ({ from, to, color, speed, clippingPlanes }) => {
  const pulse0Ref = useRef<THREE.Mesh>(null);
  const pulse1Ref = useRef<THREE.Mesh>(null);

  const { curves, geometries } = useMemo(() => {
    const cs = createOrganicFasciculusCurves(from, to);
    const geos = cs.map((c, idx) => new THREE.TubeGeometry(c, 32, idx === 0 ? 0.008 : 0.005, 6, false));
    return { curves: cs, geometries: geos };
  }, [from, to]);

  useEffect(() => () => geometries.forEach((g) => g.dispose()), [geometries]);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime() * speed;
    const refs = [pulse0Ref, pulse1Ref];
    refs.forEach((ref, idx) => {
      if (!ref.current) return;
      const t = (elapsed + idx * 0.5) % 1;
      ref.current.position.copy(curves[idx % curves.length].getPointAt(t));
      // Smooth biological envelope: swells in mid-axon, fades organically at terminals
      const env = Math.sin(t * Math.PI);
      const scale = 0.35 + env * 0.85;
      ref.current.scale.setScalar(scale);
    });
  });

  return (
    <group>
      {geometries.map((geo, idx) => (
        <mesh key={idx} geometry={geo} raycast={() => null}>
          <meshBasicMaterial
            color={color}
            transparent
            opacity={idx === 0 ? 0.42 : 0.24}
            depthWrite={false}
            clippingPlanes={clippingPlanes}
          />
        </mesh>
      ))}
      <mesh ref={pulse0Ref} raycast={() => null}>
        <sphereGeometry args={[0.026, 10, 10]} />
        <meshBasicMaterial color={color} transparent opacity={0.92} toneMapped={false} />
      </mesh>
      <mesh ref={pulse1Ref} raycast={() => null}>
        <sphereGeometry args={[0.02, 10, 10]} />
        <meshBasicMaterial color={color} transparent opacity={0.75} toneMapped={false} />
      </mesh>
    </group>
  );
};

const NetworkRibbon: React.FC<{
  from: RegionId;
  to: RegionId;
  color: string;
  decoupled: boolean;
  clippingPlanes: THREE.Plane[];
}> = ({ from, to, color, decoupled, clippingPlanes }) => {
  const geo = useMemo(() => {
    const a = new THREE.Vector3(...BRAIN_REGIONS[from].anchor);
    const b = new THREE.Vector3(...BRAIN_REGIONS[to].anchor);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    mid.y += 0.34;
    const c = new THREE.CatmullRomCurve3([a, mid, b]);
    return new THREE.TubeGeometry(c, 36, decoupled ? 0.008 : 0.015, 8, false);
  }, [from, to, decoupled]);

  useEffect(() => () => geo.dispose(), [geo]);

  return (
    <mesh geometry={geo} raycast={() => null}>
      <meshBasicMaterial
        color={color}
        transparent
        opacity={decoupled ? 0.24 : 0.68}
        wireframe={decoupled}
        toneMapped={false}
        depthWrite={false}
        clippingPlanes={clippingPlanes}
      />
    </mesh>
  );
};

export const BrainScene: React.FC<BrainSceneProps> = ({
  regionActivity,
  hemisphericBias,
  physiology,
  neurotransmitters,
  networks,
  selectedRegionId,
  hoveredRegionId,
  onSelectRegion,
  onHoverRegion,
  onProbeChange,
  cortexOpacity,
  surfaceMode,
  clipping,
  layers,
  activeNeurotransmitter,
  cameraGoal,
  onCameraGoalReached,
  autoRotate,
  isDark,
  compact = false,
}) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const specimenGroupRef = useRef<THREE.Group>(null);
  const { nodes } = useGLTF(MODEL_URL);
  const textures = useMemo(() => getBiologicalTissueTextures(), []);

  // Drag lock & throttling refs so OrbitControls is 100% sovereign and jitter-free
  const isDraggingRef = useRef(false);
  const lastProbeTimeRef = useRef(0);
  const activeCamGoalRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const lastGoalNonceRef = useRef<number>(0);

  const [cortexAttrs, setCortexAttrs] = useState<CortexAttrsV2 | null>(null);

  useEffect(() => {
    let active = true;
    loadCortexAttrsV2().then((data) => {
      if (active) setCortexAttrs(data);
    });
    return () => {
      active = false;
    };
  }, []);

  // Only start a smooth camera glide when an EXPLICIT cameraGoal nonce is dispatched (preset or dossier click)
  useEffect(() => {
    if (!cameraGoal || compact) return;
    if (cameraGoal.nonce === lastGoalNonceRef.current) return;
    lastGoalNonceRef.current = cameraGoal.nonce;
    activeCamGoalRef.current = {
      pos: new THREE.Vector3(...cameraGoal.position),
      target: new THREE.Vector3(...cameraGoal.target),
    };
  }, [cameraGoal, compact]);

  // Clone continuous fsaverage6 cortex geometry per viewport instance
  const cortexGeo = useMemo(() => {
    const mesh = nodes['cortex_surface'] as THREE.Mesh | undefined;
    if (!mesh || !mesh.geometry) return null;
    const cloned = mesh.geometry.clone();
    const n = cloned.attributes.position.count;
    cloned.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    return cloned;
  }, [nodes]);

  useEffect(() => () => cortexGeo?.dispose(), [cortexGeo]);

  const auxGeos = useMemo(() => {
    const getG = (name: string) => (nodes[name] as THREE.Mesh | undefined)?.geometry ?? null;
    return {
      whiteMatter: getG('white_matter'),
      arteries: getG('arteries_pial'),
      veins: getG('veins_pial'),
      ventricles: getG('ventricles'),
    };
  }, [nodes]);

  const subcorticalGeos = useMemo(() => {
    const map: Partial<Record<RegionId, THREE.BufferGeometry>> = {};
    for (const id of SUBCORTICAL_IDS) {
      const obj = nodes[id] as THREE.Mesh | undefined;
      if (obj && obj.geometry) map[id] = obj.geometry;
    }
    return map;
  }, [nodes]);

  // STAGE A (CACHED): Compute 10-pass Laplacian fMRI diffusion ONLY when scenario/heatmap changes!
  // Never re-runs on hover or selection -> ZERO mouse drag stutter!
  const diffusedActivity = useMemo(() => {
    if (!cortexGeo || !cortexAttrs) return null;
    const { regionIdx } = cortexAttrs;
    const n = cortexGeo.attributes.position.count;
    if (regionIdx.length !== n) return null;

    const lhCount = mriMetadata.lhVertexCount;
    const act = new Float32Array(n);

    if (layers.heatmap) {
      for (let i = 0; i < n; i++) {
        const regId = CORTICAL_REGION_ORDER[regionIdx[i]];
        let val = regId ? regionActivity[regId] ?? 0 : 0;
        if (val !== 0 && regId && hemisphericBias?.[regId]) {
          const isLeft = i < lhCount;
          const bias = hemisphericBias[regId];
          if ((bias === 'left' && !isLeft) || (bias === 'right' && isLeft)) {
            val *= 0.25;
          }
        }
        act[i] = val;
      }

      const indexAttr = cortexGeo.index;
      if (indexAttr) {
        const idxArr = indexAttr.array;
        const triCount = idxArr.length;
        const nextAct = new Float32Array(n);
        const counts = new Float32Array(n);

        for (let pass = 0; pass < 10; pass++) {
          nextAct.fill(0);
          counts.fill(0);
          for (let t = 0; t < triCount; t += 3) {
            const a = idxArr[t];
            const b = idxArr[t + 1];
            const c = idxArr[t + 2];
            const sumA = act[a] + act[b] + act[c];
            nextAct[a] += sumA;
            nextAct[b] += sumA;
            nextAct[c] += sumA;
            counts[a] += 3;
            counts[b] += 3;
            counts[c] += 3;
          }
          for (let i = 0; i < n; i++) {
            if (counts[i] > 0) {
              act[i] = act[i] * 0.22 + (nextAct[i] / counts[i]) * 0.78;
            }
          }
        }
      }
    }
    return act;
  }, [cortexGeo, cortexAttrs, regionActivity, hemisphericBias, layers.heatmap]);

  // STAGE B (INSTANT ~1ms): Paint vertex colors from cached diffusedActivity + lightweight highlight
  useEffect(() => {
    if (!cortexGeo || !cortexAttrs || !diffusedActivity) return;
    const { regionIdx, sulcAO, thicknessMm } = cortexAttrs;
    const n = cortexGeo.attributes.position.count;
    const colorAttr = cortexGeo.attributes.color as THREE.BufferAttribute;
    const out = colorAttr.array as Float32Array;

    const selIdx = selectedRegionId ? CORTICAL_REGION_ORDER.indexOf(selectedRegionId) : -1;
    const hovIdx = hoveredRegionId ? CORTICAL_REGION_ORDER.indexOf(hoveredRegionId) : -1;

    if (surfaceMode === 'thickness') {
      for (let i = 0; i < n; i++) {
        const tNorm = Math.max(0, Math.min(1, (thicknessMm[i] - 1.35) / 2.85));
        const ao = sulcAO[i];
        const rIdx = regionIdx[i];
        const hi = rIdx === selIdx ? 0.28 : rIdx === hovIdx ? 0.14 : 0;

        let r: number, g: number, b: number;
        if (tNorm < 0.5) {
          const u = tNorm * 2;
          r = 0.14 + (0.88 - 0.14) * u;
          g = 0.52 + (0.83 - 0.52) * u;
          b = 0.58 + (0.68 - 0.58) * u;
        } else {
          const u = (tNorm - 0.5) * 2;
          r = 0.88 + (0.78 - 0.88) * u;
          g = 0.83 + (0.28 - 0.83) * u;
          b = 0.68 + (0.18 - 0.68) * u;
        }
        if (hi > 0) {
          r += (0.98 - r) * hi;
          g += (0.96 - g) * hi;
          b += (0.90 - b) * hi;
        }
        out[i * 3] = r * Math.min(1.0, ao * 1.05);
        out[i * 3 + 1] = g * Math.min(1.0, ao * 0.98);
        out[i * 3 + 2] = b * Math.min(1.0, ao * 0.95);
      }
      colorAttr.needsUpdate = true;
      return;
    }

    const isAnat = surfaceMode === 'anatomical';
    const baseR = isAnat ? 0.88 : isDark ? 0.42 : 0.52;
    const baseG = isAnat ? 0.72 : isDark ? 0.52 : 0.60;
    const baseB = isAnat ? 0.67 : isDark ? 0.64 : 0.70;

    for (let i = 0; i < n; i++) {
      const v = diffusedActivity[i];
      const rIdx = regionIdx[i];
      const hi = rIdx === selIdx ? 0.26 : rIdx === hovIdx ? 0.12 : 0;
      const ao = sulcAO[i];

      let r = baseR;
      let g = baseG;
      let b = baseB;

      if (v > 0.025) {
        const k = Math.min(1, v);
        const tr = 0.95;
        const tg = k < 0.5 ? 0.56 - k * 0.2 : 0.46 - (k - 0.5) * 0.62;
        const tb = k < 0.5 ? 0.16 : 0.14;
        const mix = (isAnat ? 0.2 : 0.35) + k * 0.65;
        r += (tr - r) * mix;
        g += (tg - g) * mix;
        b += (tb - b) * mix;
      } else if (v < -0.025) {
        const k = Math.min(1, -v);
        const tr = k < 0.5 ? 0.1 : 0.12;
        const tg = k < 0.5 ? 0.58 : 0.58 - (k - 0.5) * 0.46;
        const tb = 0.92;
        const mix = (isAnat ? 0.2 : 0.35) + k * 0.63;
        r += (tr - r) * mix;
        g += (tg - g) * mix;
        b += (tb - b) * mix;
      }

      if (hi > 0) {
        r += (0.98 - r) * hi;
        g += (0.95 - g) * hi;
        b += (0.88 - b) * hi;
      }

      // Rich organic deep-sulcal vascular warmth
      const crevice = 1.0 - ao;
      const aoR = Math.min(1.0, ao * 1.04 + crevice * (isAnat ? 0.15 : 0.02));
      const aoG = Math.min(1.0, ao * 0.92 + crevice * (isAnat ? 0.02 : 0.0));
      const aoB = Math.min(1.0, ao * 0.89);

      const boost = 1.0 + Math.max(0, Math.abs(v) - 0.68) * 0.44 + hi * 0.25;

      out[i * 3] = Math.min(1.32, r * aoR * boost);
      out[i * 3 + 1] = Math.min(1.32, g * aoG * boost);
      out[i * 3 + 2] = Math.min(1.32, b * aoB * boost);
    }

    colorAttr.needsUpdate = true;
  }, [cortexGeo, cortexAttrs, diffusedActivity, selectedRegionId, hoveredRegionId, surfaceMode, isDark]);

  const clippingPlanes = useMemo(() => {
    if (!clipping.enabled) return [];
    const normal = new THREE.Vector3(
      clipping.axis === 'x' ? 1 : 0,
      clipping.axis === 'y' ? 1 : 0,
      clipping.axis === 'z' ? 1 : 0
    );
    if (clipping.inverted) normal.negate();
    const constant = clipping.inverted ? -clipping.position * 1.75 : clipping.position * 1.75;
    return [new THREE.Plane(normal, constant)];
  }, [clipping.enabled, clipping.axis, clipping.position, clipping.inverted]);

  // Smooth clamped camera glide + subliminal organic cardiac/respiratory pulsation
  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);

    // Subtle biological tissue breathing (almost subliminal, ~0.2% amplitude, like living brain pulsatility)
    if (specimenGroupRef.current && surfaceMode === 'anatomical') {
      const t = state.clock.elapsedTime;
      const pulse = 1.0 + (Math.sin(t * 1.35) * 0.0018 + Math.sin(t * 2.7) * 0.0007);
      specimenGroupRef.current.scale.setScalar(pulse);
    } else if (specimenGroupRef.current) {
      specimenGroupRef.current.scale.setScalar(1.0);
    }

    // Only glide camera if an explicit cameraGoal is active AND user is NOT dragging
    if (activeCamGoalRef.current && !isDraggingRef.current && controlsRef.current) {
      const { pos, target } = activeCamGoalRef.current;
      const alpha = 1 - Math.exp(-dt * 6.5);
      camera.position.lerp(pos, alpha);
      controlsRef.current.target.lerp(target, alpha);
      controlsRef.current.update();

      if (camera.position.distanceTo(pos) < 0.03 && controlsRef.current.target.distanceTo(target) < 0.03) {
        activeCamGoalRef.current = null;
        onCameraGoalReached?.();
      }
    }
  });

  const visiblePathways = useMemo(() => {
    if (!layers.neurotransmitters) return [];
    const scenarioNtIds = new Set(neurotransmitters.map((n) => n.id));
    if (activeNeurotransmitter !== 'all') {
      return [NEUROTRANSMITTER_PATHWAYS[activeNeurotransmitter]];
    }
    return Array.from(scenarioNtIds)
      .slice(0, 3)
      .map((id) => NEUROTRANSMITTER_PATHWAYS[id]);
  }, [layers.neurotransmitters, neurotransmitters, activeNeurotransmitter]);

  const visibleNetworks = useMemo(() => {
    if (!layers.networks) return [];
    return networks.map((eff) => ({
      def: FUNCTIONAL_NETWORKS[eff.id],
      decoupled: eff.state === 'decoupled' || eff.state === 'hypoactive',
    }));
  }, [layers.networks, networks]);

  const isCortexTransparent = cortexOpacity < 0.94;
  const effectiveRenderStyle = surfaceMode === 'holographic' ? 'holographic' : 'anatomical';

  return (
    <>
      <color attach="background" args={[isDark ? '#09090b' : '#f4f3ef']} />
      <fog attach="fog" args={[isDark ? '#09090b' : '#f4f3ef', 11, 22]} />

      {/* Studio Medical Photography HDRI Reflections */}
      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={isDark ? 1.85 : 2.1}
          color="#fff8f1"
          position={[0, 6, 3.5]}
          rotation={[Math.PI / 2.3, 0, 0]}
          scale={[8, 4, 1]}
        />
        <Lightformer
          form="ring"
          intensity={isDark ? 1.05 : 0.85}
          color="#e2e8f0"
          position={[-6, 2.5, -4]}
          rotation={[0, Math.PI / 3, 0]}
          scale={5}
        />
        <Lightformer
          form="circle"
          intensity={0.95}
          color="#ffe4e6"
          position={[5, -3.5, 3]}
          rotation={[-Math.PI / 4, -Math.PI / 3, 0]}
          scale={4}
        />
      </Environment>

      {/* Calibrated 3-point clinical museum lighting */}
      <ambientLight intensity={isDark ? 0.36 : 0.66} />
      <hemisphereLight
        args={[isDark ? '#fafaf9' : '#ffffff', isDark ? '#18181b' : '#d4d4d8', isDark ? 0.52 : 0.76]}
      />
      <directionalLight position={[4.5, 6.5, 5.2]} intensity={isDark ? 1.65 : 1.35} color="#fffcf7" />
      <directionalLight position={[-5.2, 2.8, -4.5]} intensity={0.7} color="#e0f2fe" />
      <pointLight position={[0, -3.5, 2.5]} intensity={0.42} color="#fda4af" />

      {/* Rock-Solid, Damped, Sovereign OrbitControls */}
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.075}
        rotateSpeed={0.65}
        zoomSpeed={0.8}
        panSpeed={0.6}
        minDistance={2.35}
        maxDistance={10.5}
        minPolarAngle={0.12}
        maxPolarAngle={Math.PI - 0.12}
        autoRotate={autoRotate}
        autoRotateSpeed={0.6}
        onStart={() => {
          isDraggingRef.current = true;
          activeCamGoalRef.current = null;
          onCameraGoalReached?.();
          document.body.style.cursor = 'grabbing';
        }}
        onEnd={() => {
          isDraggingRef.current = false;
          document.body.style.cursor = 'auto';
        }}
      />

      <group ref={specimenGroupRef} position={[0, 0.06, 0]}>
        {/* 1. Continuous 4x-Resolution fsaverage6 Real MRI Cerebral Cortex with Organic SSS */}
        {cortexGeo && (
          <mesh
            geometry={cortexGeo}
            onClick={(e) => {
              e.stopPropagation();
              // Strictly ignore orbit drag releases (delta > 4 px)!
              if (e.delta > 4 || isDraggingRef.current) return;
              if (e.face && cortexAttrs) {
                const regId = CORTICAL_REGION_ORDER[cortexAttrs.regionIdx[e.face.a]];
                // Select without hijacking user's current camera angle!
                if (regId) onSelectRegion(regId, false);
              }
            }}
            onPointerMove={(e) => {
              e.stopPropagation();
              // Completely skip hover/probe raywork while orbiting -> butter-smooth 60 FPS drag!
              if (isDraggingRef.current || e.buttons !== 0) return;
              if (!e.face || !cortexAttrs) return;

              const vIdx = e.face.a;
              const regId = CORTICAL_REGION_ORDER[cortexAttrs.regionIdx[vIdx]];
              if (regId && regId !== hoveredRegionId) {
                onHoverRegion(regId);
              }
              document.body.style.cursor = 'pointer';

              if (onProbeChange && performance.now() - lastProbeTimeRef.current > 45) {
                lastProbeTimeRef.current = performance.now();
                const aparcName =
                  mriMetadata.aparcTable[cortexAttrs.aparcIdx[vIdx]] ?? BRAIN_REGIONS[regId].name;
                const baName =
                  mriMetadata.baTable[cortexAttrs.baIdx[vIdx]] ?? BRAIN_REGIONS[regId].brodmannAreas;
                const isLeft = vIdx < mriMetadata.lhVertexCount;
                onProbeChange({
                  mni: threePointToMniMm(e.point),
                  hemisphere: isLeft ? 'Izquierdo' : 'Derecho',
                  regionId: regId,
                  gyrusName: aparcName,
                  brodmann: baName,
                  thicknessMm: Math.round(cortexAttrs.thicknessMm[vIdx] * 100) / 100,
                  activity: regionActivity[regId] ?? 0,
                });
              }
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              if (isDraggingRef.current) return;
              onHoverRegion(null);
              onProbeChange?.(null);
              document.body.style.cursor = 'auto';
            }}
          >
            <meshPhysicalMaterial
              key={`cortex-mat-${surfaceMode}`}
              vertexColors
              color="#ffffff"
              emissive={
                surfaceMode === 'anatomical'
                  ? '#241110'
                  : surfaceMode === 'thickness'
                  ? '#101012'
                  : '#0f172a'
              }
              emissiveIntensity={surfaceMode === 'holographic' ? 0.22 : 0.08}
              bumpMap={surfaceMode === 'anatomical' ? textures.bumpMap : null}
              bumpScale={0.01}
              roughnessMap={surfaceMode === 'anatomical' ? textures.roughnessMap : null}
              roughness={surfaceMode === 'anatomical' ? 0.4 : surfaceMode === 'thickness' ? 0.52 : 0.28}
              metalness={surfaceMode === 'holographic' ? 0.14 : 0.02}
              clearcoat={surfaceMode === 'anatomical' ? 0.65 : 0.35}
              clearcoatRoughness={0.2}
              sheen={surfaceMode === 'anatomical' ? 0.4 : 0.12}
              sheenRoughness={0.55}
              sheenColor={surfaceMode === 'anatomical' ? '#ffe4e6' : '#cbd5e1'}
              transparent={isCortexTransparent}
              opacity={cortexOpacity}
              depthWrite={!isCortexTransparent}
              side={clipping.enabled || isCortexTransparent ? THREE.DoubleSide : THREE.FrontSide}
              clippingPlanes={clippingPlanes}
              onBeforeCompile={
                surfaceMode === 'anatomical'
                  ? (shader) => patchOrganicTissueShader(shader, 0.28)
                  : undefined
              }
            />
          </mesh>
        )}

        {/* 2. Delicate Organic Pial Vasculature Embedded Under Pia-Arachnoid */}
        {layers.vasculature && auxGeos.arteries && (
          <mesh geometry={auxGeos.arteries} raycast={() => null}>
            <meshPhysicalMaterial
              color="#781c26"
              emissive="#2e070c"
              emissiveIntensity={0.2}
              roughness={0.28}
              metalness={0.03}
              clearcoat={0.85}
              clearcoatRoughness={0.18}
              transparent
              opacity={isCortexTransparent ? Math.max(0.16, cortexOpacity * 0.72) : 0.84}
              clippingPlanes={clippingPlanes}
            />
          </mesh>
        )}
        {layers.vasculature && auxGeos.veins && (
          <mesh geometry={auxGeos.veins} raycast={() => null}>
            <meshPhysicalMaterial
              color="#2f294d"
              emissive="#110e24"
              emissiveIntensity={0.14}
              roughness={0.34}
              metalness={0.03}
              clearcoat={0.72}
              clearcoatRoughness={0.22}
              transparent
              opacity={isCortexTransparent ? Math.max(0.14, cortexOpacity * 0.65) : 0.7}
              clippingPlanes={clippingPlanes}
            />
          </mesh>
        )}

        {/* 3. Real FreeSurfer Inner Myelinated White Matter Core */}
        {layers.whiteMatter && auxGeos.whiteMatter && (
          <mesh geometry={auxGeos.whiteMatter} raycast={() => null}>
            <meshPhysicalMaterial
              color="#ede5d8"
              roughness={0.56}
              metalness={0.02}
              clearcoat={0.2}
              side={THREE.DoubleSide}
              clippingPlanes={clippingPlanes}
            />
          </mesh>
        )}

        {/* 4. Glassy Real MRI CSF Ventricular System */}
        {layers.ventricles && auxGeos.ventricles && (isCortexTransparent || clipping.enabled) && (
          <mesh geometry={auxGeos.ventricles} raycast={() => null}>
            <meshPhysicalMaterial
              color="#bae6fd"
              emissive="#0284c7"
              emissiveIntensity={0.18}
              roughness={0.08}
              metalness={0.04}
              clearcoat={1.0}
              transparent
              opacity={0.34}
              depthWrite={false}
              side={THREE.DoubleSide}
              clippingPlanes={clippingPlanes}
            />
          </mesh>
        )}

        {/* 5. Real MRI aseg.mgz Subcortical & Hindbrain Structures with Differentiated Organic Tissue */}
        {SUBCORTICAL_IDS.map((regId) => {
          const geometry = subcorticalGeos[regId];
          if (!geometry) return null;
          const region = BRAIN_REGIONS[regId];
          const activity = regionActivity[regId] ?? 0;
          const isSelected = selectedRegionId === regId;
          const isHovered = hoveredRegionId === regId;

          const { baseColor, emissiveColor, emissiveIntensity } = getAnatomicalRegionColor(
            activity,
            {
              regionId: regId,
              heatmapEnabled: layers.heatmap && surfaceMode !== 'thickness',
              renderStyle: effectiveRenderStyle,
              isCortical: false,
              group: region.group,
              isDark,
            }
          );

          const finalEmissive = isSelected
            ? new THREE.Color('#f4f4f5')
            : isHovered
            ? baseColor.clone().lerp(new THREE.Color('#ffffff'), 0.28)
            : emissiveColor;

          const finalEmissiveIntensity = isSelected
            ? 0.58
            : isHovered
            ? Math.max(0.35, emissiveIntensity + 0.16)
            : emissiveIntensity;

          return (
            <mesh
              key={regId}
              geometry={geometry}
              onClick={(e) => {
                e.stopPropagation();
                if (e.delta > 4 || isDraggingRef.current) return;
                onSelectRegion(regId, false);
              }}
              onPointerMove={(e) => {
                e.stopPropagation();
                if (isDraggingRef.current || e.buttons !== 0) return;
                if (hoveredRegionId !== regId) onHoverRegion(regId);
                document.body.style.cursor = 'pointer';
                if (onProbeChange && performance.now() - lastProbeTimeRef.current > 45) {
                  lastProbeTimeRef.current = performance.now();
                  const mni = threePointToMniMm(e.point);
                  onProbeChange({
                    mni,
                    hemisphere:
                      Math.abs(mni[0]) < 4
                        ? 'Línea Media'
                        : mni[0] < 0
                        ? 'Izquierdo'
                        : 'Derecho',
                    regionId: regId,
                    gyrusName: region.name,
                    brodmann: region.brodmannAreas,
                    activity,
                  });
                }
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                if (isDraggingRef.current) return;
                if (hoveredRegionId === regId) onHoverRegion(null);
                onProbeChange?.(null);
                document.body.style.cursor = 'auto';
              }}
            >
              <meshPhysicalMaterial
                key={`sub-${regId}-${surfaceMode}`}
                vertexColors
                color={baseColor}
                emissive={finalEmissive}
                emissiveIntensity={finalEmissiveIntensity}
                bumpMap={surfaceMode === 'anatomical' ? textures.bumpMap : null}
                bumpScale={0.008}
                roughness={surfaceMode === 'anatomical' ? 0.42 : 0.3}
                metalness={0.03}
                clearcoat={0.5}
                clearcoatRoughness={0.22}
                side={clipping.enabled ? THREE.DoubleSide : THREE.FrontSide}
                clippingPlanes={clippingPlanes}
                onBeforeCompile={
                  surfaceMode === 'anatomical'
                    ? (shader) => patchOrganicTissueShader(shader, 0.2)
                    : undefined
                }
              />
            </mesh>
          );
        })}

        {/* 6. Contextual 3D Synaptic Firing & Pruning Field on Real MRI Vertices */}
        {layers.synapses && (
          <SynapticField3D
            synapse={physiology.synapse}
            cortexGeo={cortexGeo}
            cortexRegionIdx={cortexAttrs?.regionIdx ?? null}
            subcorticalGeos={subcorticalGeos}
          />
        )}

        {/* 7. Contextual 3D Bioelectrical Traveling Current Waves (EEG-Synchronized) */}
        {layers.currents && (
          <BioelectricCurrents3D current={physiology.current} clippingPlanes={clippingPlanes} />
        )}

        {/* 8. Contextual Directional Physiological Connections (Excitatory / Inhibitory / Attenuated) */}
        {layers.connections && (
          <ContextualConnections3D
            connections={physiology.connections}
            clippingPlanes={clippingPlanes}
          />
        )}

        {/* 9. Clinical 3D Focal Lesion / Atrophy / Degeneration Markers */}
        {layers.lesions && physiology.lesions.length > 0 && (
          <LesionMarkers3D lesions={physiology.lesions} clippingPlanes={clippingPlanes} />
        )}

        {/* Organic Multi-Strand Axonal Neurotransmitter Fasciculi */}
        {visiblePathways.map((pathway, pIdx) =>
          pathway.tracts.map(([from, to], tIdx) => (
            <AxonalFasciculus
              key={`${pathway.id}-${tIdx}`}
              from={from}
              to={to}
              color={pathway.color}
              speed={0.22 + ((pIdx + tIdx) % 3) * 0.06}
              clippingPlanes={clippingPlanes}
            />
          ))
        )}

        {/* Organic Functional Connectivity Ribbons */}
        {visibleNetworks.map(({ def, decoupled }) =>
          def.edges.map(([from, to], idx) => (
            <NetworkRibbon
              key={`${def.id}-${idx}`}
              from={from}
              to={to}
              color={def.color}
              decoupled={decoupled}
              clippingPlanes={clippingPlanes}
            />
          ))
        )}

        {/* Clean Scientific Callout Pins */}
        {layers.labels &&
          !compact &&
          REGION_LIST.filter((r) => {
            const act = Math.abs(regionActivity[r.id] ?? 0);
            return act >= 0.45 || selectedRegionId === r.id || hoveredRegionId === r.id;
          }).map((region) => {
            const act = regionActivity[region.id] ?? 0;
            const isActive = selectedRegionId === region.id || hoveredRegionId === region.id;
            return (
              <Html
                key={`label-${region.id}`}
                position={region.anchor}
                center
                distanceFactor={7.2}
                style={{ pointerEvents: 'none' }}
              >
                <div
                  className={`whitespace-nowrap rounded border px-1.5 py-0.5 font-mono text-[10px] tracking-tight shadow-md backdrop-blur-md transition-all ${
                    isActive
                      ? 'border-zinc-200 bg-zinc-900/95 text-white'
                      : isDark
                      ? 'border-zinc-700/80 bg-zinc-950/85 text-zinc-200'
                      : 'border-stone-300 bg-white/90 text-stone-800'
                  }`}
                >
                  <span>{region.shortName}</span>
                  {Math.abs(act) >= 0.1 && (
                    <span
                      className={`ml-1.5 font-semibold ${
                        act > 0 ? 'text-amber-400' : 'text-sky-400'
                      }`}
                    >
                      {act > 0 ? `+${Math.round(act * 100)}` : `${Math.round(act * 100)}`}
                    </span>
                  )}
                </div>
              </Html>
            );
          })}

        <ContactShadows
          position={[0, -1.62, 0]}
          opacity={isDark ? 0.5 : 0.25}
          scale={6.4}
          blur={2.6}
          far={3.6}
        />
      </group>

      {!compact && (
        <EffectComposer multisampling={4}>
          <Bloom
            mipmapBlur
            luminanceThreshold={0.98}
            intensity={isDark ? 0.34 : 0.14}
            radius={0.52}
          />
          <Vignette eskil={false} offset={0.32} darkness={isDark ? 0.38 : 0.14} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </>
  );
};
