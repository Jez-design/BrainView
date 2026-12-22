import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BRAIN_REGIONS } from '../../data';
import {
  BioelectricCurrentProfile,
  LesionFocus,
  PhysiologicalConnection,
  RegionId,
  SynapseMechanismProfile,
  SynapseStateType,
} from '../../types/neuro';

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

function seededRng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// ============================================================================
// 1. GPU-ACCELERATED 3D SYNAPTIC FIRING & PRUNING FIELD ON REAL MRI VERTICES
// ============================================================================
const SYNAPSE_VERT = /* glsl */ `
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aSize;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uEntrained;
  uniform float uDepleted;
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vColor = aColor;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float t = uTime * aSpeed;
    // Coherent phase-locked wave (entrained) vs organic action-potential bursts
    float wave = mix(
      pow(max(0.0, sin(t + aPhase)), 5.0),
      0.28 + 0.72 * pow(0.5 + 0.5 * sin(uTime * 2.8 + position.z * 1.4), 2.5),
      uEntrained
    );

    // Depleted / pruned synapses flicker sparsely and dimly
    float sparkle = mix(wave, step(0.84, fract(sin(floor(t * 1.8) + aPhase * 13.7) * 43758.5453)) * 0.6, uDepleted);

    vAlpha = clamp(0.08 + sparkle * 0.92, 0.0, 1.0);
    float distScale = 240.0 / max(1.2, -mvPos.z);
    gl_PointSize = aSize * (0.65 + sparkle * 0.75) * distScale;
  }
`;

const SYNAPSE_FRAG = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Bright synaptic bouton core + soft bioluminescent halo
    float core = smoothstep(0.18, 0.02, d);
    float halo = exp(-d * d * 14.0);
    float intensity = halo * 0.75 + core * 0.65;
    vec3 col = mix(vColor, vec3(1.0, 0.98, 0.94), core * 0.65);
    gl_FragColor = vec4(col, intensity * vAlpha);
  }
`;

function getSynapseColors(state: SynapseStateType): [THREE.Color, THREE.Color] {
  switch (state) {
    case 'potentiated':
      return [new THREE.Color('#fbbf24'), new THREE.Color('#fef3c7')]; // warm LTP gold-ivory
    case 'hyperexcitable':
      return [new THREE.Color('#f97316'), new THREE.Color('#fb7185')]; // rapid vermilion-coral
    case 'inhibited':
      return [new THREE.Color('#38bdf8'), new THREE.Color('#60a5fa')]; // cool GABA cerulean
    case 'depleted':
      return [new THREE.Color('#94a3b8'), new THREE.Color('#c084fc')]; // sparse failing violet-slate
    case 'entropic':
      return [new THREE.Color('#e879f9'), new THREE.Color('#38bdf8')]; // cross-network 5-HT2A
    case 'entrained':
      return [new THREE.Color('#2dd4bf'), new THREE.Color('#c084fc')]; // rhythmic coherent teal-orchid
    default:
      return [new THREE.Color('#e4e4e7'), new THREE.Color('#93c5fd')]; // homeostatic ivory-blue
  }
}

export const SynapticField3D: React.FC<{
  synapse: SynapseMechanismProfile;
  cortexGeo: THREE.BufferGeometry | null;
  cortexRegionIdx: Uint8Array | null;
  subcorticalGeos: Partial<Record<RegionId, THREE.BufferGeometry>>;
}> = ({ synapse, cortexGeo, cortexRegionIdx, subcorticalGeos }) => {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const pointsGeo = useMemo(() => {
    if (!cortexGeo || !cortexRegionIdx) return null;

    const focusSet = new Set(synapse.focusRegions);
    const targetCount =
      synapse.state === 'depleted'
        ? 190
        : synapse.state === 'inhibited'
        ? 280
        : synapse.state === 'potentiated' || synapse.state === 'entropic'
        ? 560
        : 420;

    const posAttr = cortexGeo.attributes.position;
    const normAttr = cortexGeo.attributes.normal;
    const nCortex = posAttr.count;

    // Gather candidate cortical vertices in focus regions
    const corticalCandidates: number[] = [];
    for (let i = 0; i < nCortex; i += 3) {
      const regId = CORTICAL_REGION_ORDER[cortexRegionIdx[i]];
      if (regId && focusSet.has(regId)) {
        corticalCandidates.push(i);
      }
    }

    // Gather candidate subcortical positions in focus regions
    const subPositions: [number, number, number][] = [];
    for (const regId of synapse.focusRegions) {
      const g = subcorticalGeos[regId];
      if (!g) continue;
      const p = g.attributes.position;
      const step = Math.max(1, Math.floor(p.count / 90));
      for (let i = 0; i < p.count; i += step) {
        subPositions.push([p.getX(i), p.getY(i), p.getZ(i)]);
      }
    }

    const rng = seededRng(synapse.label.length * 913 + targetCount);
    const positions = new Float32Array(targetCount * 3);
    const phases = new Float32Array(targetCount);
    const speeds = new Float32Array(targetCount);
    const sizes = new Float32Array(targetCount);
    const colors = new Float32Array(targetCount * 3);

    const [colA, colB] = getSynapseColors(synapse.state);
    const baseSpeed = 0.7 + synapse.vesicleRate * 2.4;

    for (let k = 0; k < targetCount; k++) {
      let x = 0,
        y = 0,
        z = 0;
      const pickSub =
        subPositions.length > 0 &&
        (corticalCandidates.length === 0 || rng() < 0.35);

      if (pickSub) {
        const pt = subPositions[Math.floor(rng() * subPositions.length)];
        x = pt[0];
        y = pt[1];
        z = pt[2];
      } else if (corticalCandidates.length > 0) {
        const vIdx = corticalCandidates[Math.floor(rng() * corticalCandidates.length)];
        // Lift 0.018 outward along normal so synaptic sparks shimmer crisply right on the cortical ribbon
        x = posAttr.getX(vIdx) + normAttr.getX(vIdx) * 0.018;
        y = posAttr.getY(vIdx) + normAttr.getY(vIdx) * 0.018;
        z = posAttr.getZ(vIdx) + normAttr.getZ(vIdx) * 0.018;
      }

      positions[k * 3] = x;
      positions[k * 3 + 1] = y;
      positions[k * 3 + 2] = z;

      phases[k] = rng() * Math.PI * 2;
      speeds[k] = baseSpeed * (0.65 + rng() * 0.75);
      sizes[k] =
        synapse.state === 'potentiated'
          ? 0.24 + rng() * 0.16
          : synapse.state === 'depleted'
          ? 0.15 + rng() * 0.1
          : 0.18 + rng() * 0.14;

      const c = colA.clone().lerp(colB, rng());
      colors[k * 3] = c.r;
      colors[k * 3 + 1] = c.g;
      colors[k * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [synapse, cortexGeo, cortexRegionIdx, subcorticalGeos]);

  useEffect(() => () => pointsGeo?.dispose(), [pointsGeo]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uEntrained: { value: synapse.state === 'entrained' ? 1.0 : 0.0 },
      uDepleted: { value: synapse.state === 'depleted' ? 1.0 : 0.0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    if (!matRef.current) return;
    matRef.current.uniforms.uEntrained.value = synapse.state === 'entrained' ? 1.0 : 0.0;
    matRef.current.uniforms.uDepleted.value = synapse.state === 'depleted' ? 1.0 : 0.0;
  }, [synapse.state]);

  useFrame(({ clock }) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = clock.getElapsedTime();
    }
  });

  if (!pointsGeo) return null;

  return (
    <points geometry={pointsGeo} raycast={() => null}>
      <shaderMaterial
        ref={matRef}
        vertexShader={SYNAPSE_VERT}
        fragmentShader={SYNAPSE_FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

// ============================================================================
// 2. BIOELECTRICAL TRAVELING CURRENT WAVES (EEG-DRIVEN CORTICAL STREAMLINES)
// ============================================================================
const CURRENT_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CURRENT_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uAmplitude;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    // Traveling bioelectrical wave packets along streamline U
    float wave1 = pow(0.5 + 0.5 * sin(vUv.x * 14.0 - uTime * uSpeed * 3.8), 5.0);
    float wave2 = pow(0.5 + 0.5 * sin(vUv.x * 26.0 - uTime * uSpeed * 6.0 + 1.4), 7.0);
    float endFade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
    float alpha = (0.06 + (wave1 * 0.65 + wave2 * 0.45) * uAmplitude) * endFade;
    vec3 col = mix(uColor, vec3(1.0, 0.99, 0.95), wave1 * 0.45);
    gl_FragColor = vec4(col, alpha * 0.82);
  }
`;

export const BioelectricCurrents3D: React.FC<{
  current: BioelectricCurrentProfile;
  clippingPlanes: THREE.Plane[];
}> = ({ current, clippingPlanes }) => {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const mergedGeo = useMemo(() => {
    const curves: THREE.CatmullRomCurve3[] = [];
    const prop = current.propagation;

    for (const side of [-1, 1]) {
      if (prop === 'anterior_posterior' || prop === 'global_cross') {
        curves.push(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * 0.42, 0.36, 1.32),
            new THREE.Vector3(side * 0.84, 0.92, 0.52),
            new THREE.Vector3(side * 0.88, 0.96, -0.45),
            new THREE.Vector3(side * 0.48, 0.24, -1.42),
          ]),
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * 0.55, -0.18, 1.15),
            new THREE.Vector3(side * 1.18, -0.05, 0.12),
            new THREE.Vector3(side * 1.12, -0.15, -0.78),
            new THREE.Vector3(side * 0.52, -0.16, -1.36),
          ])
        );
      }
      if (prop === 'thalamocortical' || prop === 'global_cross') {
        curves.push(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * 0.22, 0.02, -0.04),
            new THREE.Vector3(side * 0.52, 0.52, 0.42),
            new THREE.Vector3(side * 0.62, 0.98, 0.12),
          ]),
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * 0.22, 0.02, -0.04),
            new THREE.Vector3(side * 0.56, 0.36, -0.68),
            new THREE.Vector3(side * 0.46, 0.05, -1.35),
          ])
        );
      }
      if (prop === 'limbic_cortical') {
        curves.push(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * 0.45, -0.46, 0.2),
            new THREE.Vector3(side * 0.72, -0.1, 0.35),
            new THREE.Vector3(side * 0.52, 0.48, 0.96),
          ]),
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * 0.48, -0.35, -0.15),
            new THREE.Vector3(side * 0.22, 0.36, -0.45),
            new THREE.Vector3(side * 0.2, 0.32, 0.78),
          ])
        );
      }
      if (prop === 'interhemispheric') {
        curves.push(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(-1.05, 0.22, side * 0.32),
            new THREE.Vector3(-0.35, 0.55, side * 0.26),
            new THREE.Vector3(0.35, 0.55, side * 0.26),
            new THREE.Vector3(1.05, 0.22, side * 0.32),
          ])
        );
      }
    }

    const tubes = curves.map((c) => new THREE.TubeGeometry(c, 40, 0.0085, 6, false));
    // Merge into a single BufferGeometry for 1 draw call
    let totalVerts = 0;
    let totalIdx = 0;
    tubes.forEach((g) => {
      totalVerts += g.attributes.position.count;
      totalIdx += g.index!.count;
    });
    const pos = new Float32Array(totalVerts * 3);
    const uv = new Float32Array(totalVerts * 2);
    const idx = new Uint32Array(totalIdx);
    let vOff = 0;
    let iOff = 0;
    tubes.forEach((g) => {
      pos.set(g.attributes.position.array as Float32Array, vOff * 3);
      uv.set(g.attributes.uv.array as Float32Array, vOff * 2);
      const gi = g.index!.array;
      for (let k = 0; k < gi.length; k++) {
        idx[iOff + k] = gi[k] + vOff;
      }
      vOff += g.attributes.position.count;
      iOff += gi.length;
      g.dispose();
    });
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    out.setIndex(new THREE.BufferAttribute(idx, 1));
    return out;
  }, [current.propagation]);

  useEffect(() => () => mergedGeo.dispose(), [mergedGeo]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSpeed: { value: current.speed },
      uAmplitude: { value: current.amplitude },
      uColor: { value: new THREE.Color(current.color) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    if (!matRef.current) return;
    matRef.current.uniforms.uSpeed.value = current.speed;
    matRef.current.uniforms.uAmplitude.value = current.amplitude;
    matRef.current.uniforms.uColor.value.set(current.color);
  }, [current.speed, current.amplitude, current.color]);

  useFrame(({ clock }) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = clock.getElapsedTime();
    }
  });

  return (
    <mesh geometry={mergedGeo} raycast={() => null}>
      <shaderMaterial
        ref={matRef}
        vertexShader={CURRENT_VERT}
        fragmentShader={CURRENT_FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        clippingPlanes={clippingPlanes}
      />
    </mesh>
  );
};

// ============================================================================
// 3. CONTEXTUAL PHYSIOLOGICAL CONNECTIONS (EXCITATORY / INHIBITORY / ATTENUATED)
// ============================================================================
const CONN_STYLE: Record<
  PhysiologicalConnection['kind'],
  { color: string; radius: number; speed: number; opacity: number; dashed: boolean }
> = {
  hyperconnected: { color: '#f59e0b', radius: 0.014, speed: 0.42, opacity: 0.62, dashed: false },
  excitatory: { color: '#fb923c', radius: 0.01, speed: 0.32, opacity: 0.48, dashed: false },
  inhibitory: { color: '#38bdf8', radius: 0.01, speed: 0.24, opacity: 0.46, dashed: false },
  entrained: { color: '#2dd4bf', radius: 0.012, speed: 0.28, opacity: 0.56, dashed: false },
  attenuated: { color: '#a78bfa', radius: 0.007, speed: 0.14, opacity: 0.26, dashed: true },
};

const ContextualConnectionItem: React.FC<{
  conn: PhysiologicalConnection;
  index: number;
  clippingPlanes: THREE.Plane[];
}> = ({ conn, index, clippingPlanes }) => {
  const pulseRef = useRef<THREE.Mesh>(null);
  const style = CONN_STYLE[conn.kind];

  const { curve, tubeGeo } = useMemo(() => {
    const a = new THREE.Vector3(...BRAIN_REGIONS[conn.from].anchor);
    const b = new THREE.Vector3(...BRAIN_REGIONS[conn.to].anchor);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    mid.y += 0.22 + (index % 3) * 0.06;
    const c = new THREE.CatmullRomCurve3([a, mid, b]);
    return {
      curve: c,
      tubeGeo: new THREE.TubeGeometry(c, 32, style.radius, 7, false),
    };
  }, [conn.from, conn.to, index, style.radius]);

  useEffect(() => () => tubeGeo.dispose(), [tubeGeo]);

  useFrame(({ clock }) => {
    if (!pulseRef.current) return;
    const t = (clock.getElapsedTime() * style.speed + index * 0.27) % 1;
    pulseRef.current.position.copy(curve.getPointAt(t));
    const env = Math.sin(t * Math.PI);
    // Attenuated connections sputter faintly mid-way
    const s = conn.kind === 'attenuated' ? (0.3 + env * 0.4) * (Math.sin(t * 24) > 0 ? 1 : 0.25) : 0.4 + env * 0.85;
    pulseRef.current.scale.setScalar(s);
  });

  return (
    <group>
      <mesh geometry={tubeGeo} raycast={() => null}>
        <meshBasicMaterial
          color={style.color}
          transparent
          opacity={style.opacity}
          wireframe={style.dashed}
          depthWrite={false}
          clippingPlanes={clippingPlanes}
        />
      </mesh>
      <mesh ref={pulseRef} raycast={() => null}>
        <sphereGeometry args={[conn.kind === 'hyperconnected' ? 0.032 : 0.024, 10, 10]} />
        <meshBasicMaterial
          color={style.color}
          transparent
          opacity={conn.kind === 'attenuated' ? 0.45 : 0.92}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};

export const ContextualConnections3D: React.FC<{
  connections: PhysiologicalConnection[];
  clippingPlanes: THREE.Plane[];
}> = ({ connections, clippingPlanes }) => (
  <group>
    {connections.map((conn, idx) => (
      <ContextualConnectionItem
        key={`${conn.from}-${conn.to}-${conn.kind}-${idx}`}
        conn={conn}
        index={idx}
        clippingPlanes={clippingPlanes}
      />
    ))}
  </group>
);

// ============================================================================
// 4. CLINICAL 3D FOCAL LESION / ATROPHY / PATHOLOGY LOCI
// ============================================================================
const LESION_COLORS: Record<LesionFocus['kind'], string> = {
  atrophy: '#c084fc',
  degeneration: '#e11d48',
  hyperexcitable_focus: '#f97316',
  metabolic_deficit: '#38bdf8',
  respiratory_suppression: '#ef4444',
  disconnection: '#a78bfa',
};

const LesionNode3D: React.FC<{
  lesion: LesionFocus;
  clippingPlanes: THREE.Plane[];
}> = ({ lesion, clippingPlanes }) => {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  const anchor = BRAIN_REGIONS[lesion.regionId].anchor;
  const color = LESION_COLORS[lesion.kind];
  const radius = 0.14 + lesion.severity * 0.12;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.45;
      ring1Ref.current.rotation.x = Math.PI * 0.35 + Math.sin(t * 0.6) * 0.15;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y = -t * 0.38;
      ring2Ref.current.rotation.z = Math.PI * 0.25;
    }
    if (coreRef.current) {
      const pulse = 0.9 + Math.sin(t * 2.6) * 0.14;
      coreRef.current.scale.setScalar(pulse);
    }
  });

  // Render bilaterally for non-midline lesions so anatomy reads clearly from any orbit angle
  const positions: [number, number, number][] =
    Math.abs(anchor[0]) > 0.18
      ? [anchor, [-anchor[0], anchor[1], anchor[2]]]
      : [anchor];

  return (
    <group>
      {positions.map((pos, i) => (
        <group key={i} position={pos}>
          {/* Volumetric focal pathology aura */}
          <mesh ref={i === 0 ? coreRef : undefined} raycast={() => null}>
            <sphereGeometry args={[radius * 0.72, 16, 16]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.22}
              depthWrite={false}
              clippingPlanes={clippingPlanes}
            />
          </mesh>
          {/* Stereotaxic concentric lesion locator rings */}
          <mesh ref={i === 0 ? ring1Ref : undefined} raycast={() => null}>
            <torusGeometry args={[radius, 0.007, 8, 36]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.82}
              toneMapped={false}
              clippingPlanes={clippingPlanes}
            />
          </mesh>
          <mesh ref={i === 0 ? ring2Ref : undefined} raycast={() => null}>
            <torusGeometry args={[radius * 1.24, 0.005, 8, 36]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.42}
              clippingPlanes={clippingPlanes}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const LesionMarkers3D: React.FC<{
  lesions: LesionFocus[];
  clippingPlanes: THREE.Plane[];
}> = ({ lesions, clippingPlanes }) => (
  <group>
    {lesions.map((l, idx) => (
      <LesionNode3D key={`${l.regionId}-${l.kind}-${idx}`} lesion={l} clippingPlanes={clippingPlanes} />
    ))}
  </group>
);
