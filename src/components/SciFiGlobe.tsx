'use client';

import React, { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { drawLandRing, loadLandRings } from '@/lib/world-map';

// ── Constants ──────────────────────────────────────────────
const GLOBE_RADIUS = 1.8;
const ROTATION_SPEED = 0.08;

const COLORS = {
  land: '#d8b2ff',
  grid: '#0a2040',
  marker: '#d8b2ff',
  arc: '#d8b2ff',
  atmosphere: [0.59, 0.27, 1.0] as const,
};

interface City {
  name: string;
  lat: number;
  lng: number;
}

const CITIES: City[] = [
  { name: 'TORONTO', lat: 43.6532, lng: -79.3832 },       // 0
  { name: 'NEWCASTLE', lat: 54.9783, lng: -1.6178 },      // 1
  { name: 'LONDON', lat: 51.5074, lng: -0.1278 },         // 2
  { name: 'VANCOUVER', lat: 49.2827, lng: -123.1207 },    // 3
  { name: 'DALIAN', lat: 38.914, lng: 121.6147 },         // 4
  { name: 'BEIJING', lat: 39.9042, lng: 116.4074 },       // 5
  { name: 'DUBAI', lat: 25.2048, lng: 55.2708 },          // 6
  { name: 'CANCUN', lat: 21.1619, lng: -86.8515 },        // 7
  { name: 'PARIS', lat: 48.8566, lng: 2.3522 },           // 8
  { name: 'NEW YORK', lat: 40.7128, lng: -74.006 },       // 9
];

const CONNECTIONS: [number, number][] = [
  [0, 3],  // Toronto ↔ Vancouver
  [0, 2],  // Toronto ↔ London
  [0, 9],  // Toronto ↔ New York
  [2, 1],  // London ↔ Newcastle
  [2, 5],  // London ↔ Beijing
  [2, 8],  // London ↔ Paris
  [5, 4],  // Beijing ↔ Dalian
  [3, 4],  // Vancouver ↔ Dalian
  [6, 5],  // Dubai ↔ Beijing
  [6, 8],  // Dubai ↔ Paris
  [7, 0],  // Cancun ↔ Toronto
  [9, 2],  // New York ↔ London
];

// ── Utilities ──────────────────────────────────────────────
function latLngToVec3(lat: number, lng: number, r = GLOBE_RADIUS): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta),
  );
}

function createArcPoints(from: City, to: City, segments = 64): [number, number, number][] {
  const start = latLngToVec3(from.lat, from.lng);
  const end = latLngToVec3(to.lat, to.lng);
  const pts: [number, number, number][] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = new THREE.Vector3().lerpVectors(start, end, t).normalize().multiplyScalar(GLOBE_RADIUS);
    const lift = Math.sin(t * Math.PI) * 0.12;
    p.multiplyScalar(1 + lift);
    pts.push([p.x, p.y, p.z]);
  }
  return pts;
}

// ── Land mass: filled polygons and outlines ──
function LandMass() {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    let cancelled = false;
    let landTexture: THREE.CanvasTexture | undefined;

    loadLandRings().then(rings => {
      if (cancelled) return;
      const canvas = document.createElement('canvas');
      canvas.width = 2048;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      for (const ring of rings) drawLandRing(ctx, ring);
      const mask = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = COLORS.land;

      for (let y = 9; y < canvas.height; y += 12) {
        // Increase longitudinal spacing near the poles to keep dot density even.
        const latitudeScale = Math.sin(y * Math.PI / canvas.height);
        const columns = Math.max(3, Math.round(170 * latitudeScale));
        const step = canvas.width / columns;
        const radiusX = Math.min(step / 3, 1.6 / latitudeScale);
        for (let x = step / 2; x < canvas.width; x += step) {
          const alpha = mask[(y * canvas.width + Math.floor(x)) * 4 + 3];
          if (alpha < 128) continue;
          ctx.beginPath();
          ctx.ellipse(x, y, radiusX, 1.6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      landTexture = new THREE.CanvasTexture(canvas);
      landTexture.colorSpace = THREE.SRGBColorSpace;
      setTexture(landTexture);
    }).catch(() => {
      // City markers and connections render independently of the land texture.
    });

    return () => {
      cancelled = true;
      landTexture?.dispose();
    };
  }, []);

  if (!texture) return null;
  return (
    <mesh renderOrder={1}>
      <sphereGeometry args={[GLOBE_RADIUS * 0.999, 64, 64]} />
      <meshBasicMaterial map={texture} transparent opacity={0.72} depthWrite={false} />
    </mesh>
  );
}

function CityMarker({ city, markerRef, reducedMotion }: {
  city: City;
  reducedMotion: boolean;
  markerRef: (marker: THREE.Group | null) => void;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const position = useMemo(
    () => latLngToVec3(city.lat, city.lng, GLOBE_RADIUS * 1.005),
    [city],
  );

  useFrame(({ clock }) => {
    ringRef.current?.scale.setScalar(reducedMotion ? 1 : 1 + Math.sin(clock.elapsedTime * 2.5) * 0.25);
  });

  return (
    <group ref={markerRef} name={city.name} position={position}>
      {/* The original invisible hit sphere also masked the pulse ring. */}
      <mesh>
        <sphereGeometry args={[0.06, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.02, 12, 12]} />
        <meshBasicMaterial color={COLORS.marker} />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.03, 0.05, 24]} />
        <meshBasicMaterial
          color={COLORS.marker}
          transparent
          opacity={0.35}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

// ── Glowing connection arcs ─────────────────────────────────
function ConnectionArcs() {
  const arcs = useMemo(
    () =>
      CONNECTIONS.map(([a, b]) => createArcPoints(CITIES[a], CITIES[b])),
    [],
  );

  return (
    <>
      {arcs.map((pts, i) => (
        <Line
          key={i}
          points={pts}
          color={COLORS.arc}
          lineWidth={0.8}
          transparent
          opacity={0.16}
        />
      ))}
    </>
  );
}

// ── Fresnel atmosphere glow ─────────────────────────────────
const atmosphereVertex = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    vWorldNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const atmosphereFragment = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  void main() {
    float fresnel = 1.0 - abs(dot(vViewDir, vWorldNormal));
    float intensity = pow(fresnel, 3.0) * 0.15;
    gl_FragColor = vec4(${COLORS.atmosphere.join(',')}, intensity);
  }
`;

function Atmosphere() {
  return (
    <mesh>
      <sphereGeometry args={[GLOBE_RADIUS * 1.022, 64, 64]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        side={THREE.BackSide}
        vertexShader={atmosphereVertex}
        fragmentShader={atmosphereFragment}
      />
    </mesh>
  );
}

// ── Assembled scene ─────────────────────────────────────────
function GlobeScene({ pointerRef, tooltipRef, reducedMotion }: {
  reducedMotion: boolean;
  pointerRef: React.RefObject<{ x: number; y: number } | null>;
  tooltipRef: React.RefObject<HTMLDivElement | null>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const markerRefs = useRef<(THREE.Group | null)[]>([]);
  const projected = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera, size }, delta) => {
    const group = groupRef.current;
    const tooltip = tooltipRef.current;
    if (!group || !tooltip) return;

    if (!reducedMotion) group.rotation.y += delta * ROTATION_SPEED;
    const pointer = pointerRef.current;
    if (!pointer) {
      tooltip.hidden = true;
      return;
    }

    group.updateWorldMatrix(true, false);

    let closestDistance = 12 ** 2;
    let closestCity: City | undefined;
    let closestX = 0;
    let closestY = 0;

    markerRefs.current.forEach((marker, index) => {
      if (!marker) return;

      projected.copy(marker.position).applyMatrix4(group.matrixWorld).project(camera);
      const x = (projected.x + 1) * size.width / 2;
      const y = (1 - projected.y) * size.height / 2;
      const distance = (x - pointer.x) ** 2 + (y - pointer.y) ** 2;
      if (distance >= closestDistance) return;

      closestDistance = distance;
      closestCity = CITIES[index];
      closestX = x;
      closestY = y;
    });

    tooltip.hidden = !closestCity;
    if (closestCity) {
      if (tooltip.textContent !== closestCity.name) tooltip.textContent = closestCity.name;
      const halfWidth = tooltip.offsetWidth / 2;
      tooltip.style.left = Math.max(halfWidth, Math.min(size.width - halfWidth, closestX)) + 'px';
      tooltip.style.top = (closestY - 10) + 'px';
    }
  });

  return (
    <>
      {/* Rotating globe group */}
      <group ref={groupRef} rotation={[0.1, -2.35, 0.08]}>
        <LandMass />
        <ConnectionArcs />
        {CITIES.map((city, index) => (
          <CityMarker
            key={city.name}
            city={city}
            reducedMotion={reducedMotion}
            markerRef={(marker) => { markerRefs.current[index] = marker; }}
          />
        ))}
      </group>
      {/* Atmosphere sits outside the rotating group for correct Fresnel */}
      <Atmosphere />
    </>
  );
}

// ── WebGL support check ─────────────────────────────────────
function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

// ── Main export ─────────────────────────────────────────────
export default function SciFiGlobe({ reducedMotion }: { reducedMotion: boolean }) {
  const [supported, setSupported] = useState(isWebGLAvailable);
  const invalidate = useRef<(() => void) | undefined>(undefined);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  if (!supported) return null; // Graceful fallback — hide globe if no WebGL

  return (
    <div
      className="relative h-full w-full"
      onPointerMove={(event) => {
        const { left, top } = event.currentTarget.getBoundingClientRect();
        pointerRef.current = { x: event.clientX - left, y: event.clientY - top };
        invalidate.current?.();
      }}
      onPointerLeave={() => { pointerRef.current = null; invalidate.current?.(); }}
    >
      <Canvas
        frameloop={reducedMotion ? 'demand' : 'always'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.3, 5.5], fov: 45 }}
        style={{ background: 'transparent' }}
        gl={{ alpha: true, antialias: true, failIfMajorPerformanceCaveat: false }}
        onCreated={({ gl, invalidate: scheduleFrame }) => {
          gl.setClearColor(0x000000, 0);
          invalidate.current = scheduleFrame;
        }}
        onError={() => setSupported(false)}
      >
        <GlobeScene pointerRef={pointerRef} tooltipRef={tooltipRef} reducedMotion={reducedMotion} />
      </Canvas>
      <div
        ref={tooltipRef}
        hidden
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-full whitespace-nowrap border border-accent/30 bg-portfolio-panel px-2 py-1 text-xs tracking-wide text-accent-soft"
      />
    </div>
  );
}
