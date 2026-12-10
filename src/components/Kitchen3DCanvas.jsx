import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
const COUNTER_Y = 0.075; // top of the counter surface

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeTexture(w, h, draw, repeat = [1, 1]) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 8;
  return tex;
}

function drawWood(ctx, w, h) {
  const r = rng(21);
  ctx.fillStyle = '#c9a374';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    const y = r() * h;
    const dark = r() > 0.45;
    ctx.strokeStyle = dark ? `rgba(92,58,28,${0.04 + r() * 0.12})` : `rgba(240,212,170,${0.05 + r() * 0.1})`;
    ctx.lineWidth = 0.6 + r() * 2.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    const amp = 2 + r() * 7;
    ctx.bezierCurveTo(w * 0.3, y + (r() - 0.5) * amp, w * 0.65, y + (r() - 0.5) * amp, w, y + (r() - 0.5) * 3);
    ctx.stroke();
  }
  // plank seams
  for (let p = 1; p < 5; p++) {
    ctx.fillStyle = 'rgba(70,42,20,0.28)';
    ctx.fillRect(0, (h / 5) * p - 1, w, 2);
  }
}

function drawTiles(ctx, w, h) {
  const r = rng(5);
  ctx.fillStyle = '#d6cfc2';
  ctx.fillRect(0, 0, w, h);
  const tw = 128;
  const th = 64;
  const rows = h / th;
  const cols = w / tw;
  for (let y = 0; y < rows; y++) {
    for (let x = -1; x < cols + 1; x++) {
      const ox = (y % 2) * (tw / 2);
      const px = x * tw + ox;
      const py = y * th;
      const shade = 238 + Math.floor(r() * 12) - 6;
      const g = ctx.createLinearGradient(px, py, px + tw, py + th);
      g.addColorStop(0, `rgb(${shade + 3},${shade},${shade - 8})`);
      g.addColorStop(1, `rgb(${shade - 8},${shade - 10},${shade - 18})`);
      ctx.fillStyle = g;
      ctx.fillRect(px + 3, py + 3, tw - 6, th - 6);
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fillRect(px + 3, py + 3, tw - 6, 2);
    }
  }
}

function useSmoothed(target, speed = 3.2) {
  const [value, setValue] = useState(target);
  const ref = useRef(target);
  useFrame((_, dt) => {
    if (Math.abs(ref.current - target) > 0.0005) {
      ref.current += (target - ref.current) * Math.min(1, dt * speed);
      if (Math.abs(ref.current - target) < 0.0008) ref.current = target;
      setValue(ref.current);
    }
  });
  return value;
}

function Steam({ active, position, spread = 0.35, height = 0.9 }) {
  const refs = useRef([]);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    refs.current.forEach((m, i) => {
      if (!m) return;
      const p = (t * 0.22 + i / 7) % 1;
      m.position.set(
        Math.sin(t * 0.7 + i * 2.1) * spread * 0.5 + ((i % 3) - 1) * spread * 0.3,
        p * height,
        Math.cos(t * 0.55 + i) * spread * 0.3
      );
      m.scale.setScalar(0.1 + p * 0.32);
      m.material.opacity = Math.sin(p * Math.PI) * 0.14;
    });
  });
  if (!active) return null;
  return (
    <group position={position}>
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)} renderOrder={5}>
          <sphereGeometry args={[1, 12, 12]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Pouring jug + stream                                                */
/* ------------------------------------------------------------------ */
const JUG_PROFILE = [
  [0.001, -0.3], [0.17, -0.3], [0.2, -0.28], [0.235, 0.27], [0.25, 0.3], [0.22, 0.3], [0.2, 0.26], [0.17, -0.25], [0.001, -0.25],
].map(([x, y]) => new THREE.Vector2(x, y));

function Jug({ color = '#FAF6EE' }) {
  return (
    <group>
      <mesh castShadow>
        <latheGeometry args={[JUG_PROFILE, 40]} />
        <meshPhysicalMaterial color="#FAF6EE" roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.17, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.195, 32]} />
        <meshStandardMaterial color={color} roughness={0.2} />
      </mesh>
      {/* Handle */}
      <mesh position={[0.24, 0.02, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
        <torusGeometry args={[0.15, 0.028, 12, 28, Math.PI]} />
        <meshPhysicalMaterial color="#FAF6EE" roughness={0.18} clearcoat={1} />
      </mesh>
    </group>
  );
}

function PouringStream({ active, color, spout, surfaceY }) {
  const streamRef = useRef();
  const ringRefs = useRef([]);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (streamRef.current) {
      streamRef.current.scale.x = 1 + Math.sin(t * 22) * 0.1;
      streamRef.current.scale.z = 1 + Math.cos(t * 19) * 0.1;
    }
    ringRefs.current.forEach((m, i) => {
      if (!m) return;
      const p = (t * 1.6 + i * 0.5) % 1;
      m.scale.setScalar(0.35 + p * 1.5);
      m.material.opacity = (1 - p) * 0.55;
    });
  });
  if (!active) return null;
  const height = Math.max(0.05, spout[1] - surfaceY);
  return (
    <group>
      {/* Tilted jug whose lip sits exactly at the spout point */}
      <group position={[spout[0] + 0.387, spout[1] - 0.027, spout[2]]} rotation={[0, 0, 0.9]}>
        <Jug color={color} />
      </group>
      <mesh ref={streamRef} position={[spout[0], surfaceY + height / 2, spout[2]]}>
        <cylinderGeometry args={[0.03, 0.022, height, 16, 1, true]} />
        <meshPhysicalMaterial
          color={color || '#8B5E3C'}
          transparent
          opacity={0.9}
          roughness={0.05}
          clearcoat={1}
          side={THREE.DoubleSide}
        />
      </mesh>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          ref={(el) => (ringRefs.current[i] = el)}
          position={[spout[0], surfaceY + 0.004, spout[2]]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.1, 0.12, 40]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.4} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Stirring tool inside the vessel                                     */
/* ------------------------------------------------------------------ */
function StirringTool({ active, floorY, isSkillet }) {
  const ref = useRef();
  useFrame((state) => {
    if (ref.current) ref.current.rotation.y = state.clock.elapsedTime * 5.5;
  });
  if (!active) return null;
  const orbit = isSkillet ? 0.3 : 0.1;
  const tilt = isSkillet ? -0.5 : -0.1;
  const length = isSkillet ? 1.5 : 1.95;
  return (
    <group ref={ref} position={[0, floorY + 0.03, 0]}>
      <group position={[orbit, 0, 0]} rotation={[0, 0, tilt]}>
        <mesh position={[0, length / 2, 0]} castShadow>
          <cylinderGeometry args={[isSkillet ? 0.032 : 0.014, isSkillet ? 0.032 : 0.014, length, 14]} />
          {isSkillet ? (
            <meshStandardMaterial color="#a8703d" roughness={0.6} />
          ) : (
            <meshStandardMaterial color="#d8d8de" metalness={1} roughness={0.2} />
          )}
        </mesh>
        {isSkillet ? (
          <mesh position={[0, 0.17, 0]} castShadow>
            <boxGeometry args={[0.24, 0.32, 0.025]} />
            <meshStandardMaterial color="#a8703d" roughness={0.6} />
          </mesh>
        ) : (
          <mesh position={[0, 0.06, 0]} scale={[1, 1.4, 0.6]} castShadow>
            <sphereGeometry args={[0.05, 16, 12]} />
            <meshStandardMaterial color="#d8d8de" metalness={1} roughness={0.2} />
          </mesh>
        )}
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Held / resting utensil                                              */
/* ------------------------------------------------------------------ */
function UtensilModel({ kind, cooking }) {
  if (kind === 'whisk') {
    return (
      <group>
        <mesh position={[0, 0.62, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.026, 0.62, 16]} />
          <meshStandardMaterial color="#c89f65" roughness={0.6} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} position={[0, 0.17, 0]} rotation={[0, (i * Math.PI) / 6, 0]} scale={[0.95, 1.9, 0.95]} castShadow>
            <torusGeometry args={[0.085, 0.0042, 8, 32]} />
            <meshStandardMaterial color="#e6e6ea" metalness={1} roughness={0.22} />
          </mesh>
        ))}
      </group>
    );
  }
  if (kind === 'scoop') {
    return (
      <group>
        <mesh position={[0, 0.5, 0]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 0.95, 14]} />
          <meshStandardMaterial color="#d8d8de" metalness={1} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.07, 0]} rotation={[Math.PI, 0, 0]} castShadow>
          <sphereGeometry args={[0.15, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#e8e8ec" metalness={1} roughness={0.18} side={THREE.DoubleSide} />
        </mesh>
      </group>
    );
  }
  // spoon / spatula
  return (
    <group>
      <mesh position={[0, 0.7, 0]} castShadow>
        <cylinderGeometry args={[cooking ? 0.03 : 0.014, cooking ? 0.03 : 0.014, 1.3, 14]} />
        <meshStandardMaterial
          color={cooking ? '#a8703d' : '#d8d8de'}
          metalness={cooking ? 0 : 1}
          roughness={cooking ? 0.6 : 0.22}
        />
      </mesh>
      <mesh position={[0, 0.06, 0]} castShadow scale={cooking ? [1, 1, 1] : [1, 1.4, 0.6]}>
        {cooking ? <boxGeometry args={[0.22, 0.28, 0.025]} /> : <sphereGeometry args={[0.05, 16, 12]} />}
        <meshStandardMaterial
          color={cooking ? '#a8703d' : '#d8d8de'}
          metalness={cooking ? 0 : 1}
          roughness={cooking ? 0.6 : 0.22}
        />
      </mesh>
    </group>
  );
}

function HeldUtensil({ utensilId, active, vessel, cooking }) {
  const ref = useRef();
  const kind = utensilId === 'whisk' ? 'whisk' : utensilId === 'ice-scoop' || utensilId === 'ladle' ? 'scoop' : 'spoon';
  const rest = vessel.rest;
  useFrame((state, dt) => {
    const g = ref.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const k = Math.min(1, dt * 6);
    let tx = rest[0];
    let ty = rest[1] + (kind === 'whisk' ? 0.09 : 0.04);
    let tz = rest[2];
    let rz = -1.5;
    if (active) {
      const a = t * 6;
      tx = vessel.x + Math.cos(a) * vessel.circle;
      tz = vessel.z + Math.sin(a) * vessel.circle;
      ty = vessel.headY + (kind === 'scoop' ? Math.sin(t * 5) * 0.1 : 0);
      rz = Math.sin(a) * 0.08;
    }
    g.position.x += (tx - g.position.x) * k;
    g.position.y += (ty - g.position.y) * k;
    g.position.z += (tz - g.position.z) * k;
    g.rotation.z += (rz - g.rotation.z) * k;
  });
  return (
    <group ref={ref} position={[rest[0], rest[1] + 0.05, rest[2]]} rotation={[0, 0, -1.5]}>
      <UtensilModel kind={kind} cooking={cooking} />
    </group>
  );
}

function RestingJug() {
  return (
    <group position={[1.75, COUNTER_Y + 0.25, 0.9]} rotation={[0, -0.6, 0]}>
      <Jug color="#8B5E3C" />
    </group>
  );
}

function SelectedUtensil({ utensilId, simState, vessel, cooking }) {
  if (!utensilId || utensilId === 'pan-heat') return null;
  const acting = simState.isPouring || simState.isStirring || simState.isActing;
  if (utensilId === 'pour-spout') return acting && simState.isPouring ? null : <RestingJug />;
  // Stirring/pouring visuals already render their own tool
  const stirOnly = utensilId !== 'whisk' && utensilId !== 'ice-scoop' && utensilId !== 'ladle';
  const active = acting && !(stirOnly && simState.isStirring);
  if (stirOnly && simState.isStirring) return null;
  return <HeldUtensil utensilId={utensilId} active={active} vessel={vessel} cooking={cooking} />;
}

/* ------------------------------------------------------------------ */
/* Beverage station                                                    */
/* ------------------------------------------------------------------ */
const GLASS_H = 1.85;
const R_BOT = 0.44;
const R_TOP = 0.56;
const WALL = 0.035;
const BASE = 0.09;
const GLASS_CENTER_Y = COUNTER_Y + 0.07 + GLASS_H / 2;
const outerR = (y) => R_BOT + (R_TOP - R_BOT) * ((y + GLASS_H / 2) / GLASS_H);
const innerR = (y) => outerR(y) - WALL - 0.004;
const Y_IN = -GLASS_H / 2 + BASE;

const GLASS_PROFILE = [
  [0.0001, -GLASS_H / 2],
  [R_BOT - 0.04, -GLASS_H / 2],
  [R_BOT - 0.012, -GLASS_H / 2 + 0.008],
  [R_BOT, -GLASS_H / 2 + 0.04],
  [R_TOP, GLASS_H / 2],
  [R_TOP - WALL * 0.45, GLASS_H / 2 + 0.008],
  [R_TOP - WALL, GLASS_H / 2],
  [R_BOT - WALL, Y_IN + 0.02],
  [R_BOT - WALL - 0.03, Y_IN - 0.006],
  [0.0001, Y_IN - 0.012],
].map(([x, y]) => new THREE.Vector2(x, y));

function Liquid({ height, color }) {
  const geometry = useMemo(() => {
    const g = new THREE.CylinderGeometry(innerR(Y_IN + height), innerR(Y_IN), height, 56, 1);
    g.translate(0, Y_IN + height / 2, 0);
    return g;
  }, [height]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} renderOrder={1} castShadow>
      <meshPhysicalMaterial color={color} roughness={0.12} clearcoat={0.7} clearcoatRoughness={0.1} transparent opacity={0.95} />
    </mesh>
  );
}

const BOBA = (() => {
  const out = [];
  const layers = [
    { n: 9, r: 0.27, y: 0 },
    { n: 6, r: 0.15, y: 0.1 },
    { n: 3, r: 0.07, y: 0.19 },
  ];
  layers.forEach((l, li) => {
    for (let i = 0; i < l.n; i++) {
      const a = (i / l.n) * Math.PI * 2 + li * 0.5;
      out.push([Math.cos(a) * l.r, l.y, Math.sin(a) * l.r]);
    }
  });
  return out;
})();

function BeverageStation({ simState, selectedUtensil, onContainerClick }) {
  const target = simState.liquidLevel > 0 ? Math.max(0.12, simState.liquidLevel * 1.65) : 0;
  const h = useSmoothed(target);
  const hasLiquid = h > 0.012;
  const topY = Y_IN + h;
  const surfaceWorld = GLASS_CENTER_Y + (hasLiquid ? topY : Y_IN);
  const glassTopWorld = GLASS_CENTER_Y + GLASS_H / 2;

  const iceRefs = useRef([]);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    iceRefs.current.forEach((m, i) => {
      if (!m || !hasLiquid) return;
      m.position.y = m.userData.baseY + Math.sin(t * 1.3 + i) * 0.012;
      m.rotation.y += 0.0015;
    });
  });

  const icePlacement = [0, 1, 2, 3, 4].map((i) => {
    const a = i * 2.4 + 0.5;
    const rad = 0.1 + (i % 3) * 0.07;
    const y = hasLiquid ? topY - 0.13 + (i % 2) * 0.07 : Y_IN + 0.11 + (i > 2 ? 0.19 : 0);
    return [Math.cos(a) * rad, y, Math.sin(a) * rad];
  });

  const extras = (simState.addedItems || []).filter((it) => it.type !== 'ice' && it.type !== 'liquid' && it.id !== 'boba-pearls');

  return (
    <group>
      {/* Cork coaster */}
      <group position={[0, COUNTER_Y + 0.035, 0]} onClick={onContainerClick}>
        <mesh receiveShadow castShadow>
          <cylinderGeometry args={[0.74, 0.74, 0.07, 64]} />
          <meshStandardMaterial color="#b98a57" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.036, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.62, 0.65, 64]} />
          <meshStandardMaterial color="#8a6238" roughness={0.9} />
        </mesh>
      </group>

      <group position={[0, GLASS_CENTER_Y, 0]} onClick={onContainerClick}>
        {hasLiquid && <Liquid height={h} color={simState.liquidColor || '#C58B55'} />}

        {hasLiquid && simState.foamTop && (
          <mesh position={[0, topY + 0.035, 0]} renderOrder={1} castShadow>
            <cylinderGeometry args={[innerR(topY + 0.07), innerR(topY), 0.075, 48]} />
            <meshStandardMaterial color="#FAF3E6" roughness={0.95} />
          </mesh>
        )}

        {simState.hasBoba &&
          BOBA.map((p, i) => (
            <mesh key={i} position={[p[0], Y_IN + 0.075 + p[1], p[2]]} castShadow renderOrder={1}>
              <sphereGeometry args={[0.072, 24, 24]} />
              <meshPhysicalMaterial color="#1c100c" roughness={0.22} clearcoat={0.9} clearcoatRoughness={0.1} />
            </mesh>
          ))}

        {simState.hasIce &&
          icePlacement.map((p, i) => (
            <RoundedBox
              key={i}
              ref={(el) => {
                iceRefs.current[i] = el;
                if (el) el.userData.baseY = p[1];
              }}
              args={[0.22, 0.22, 0.22]}
              radius={0.04}
              smoothness={4}
              position={p}
              rotation={[i * 0.4, i * 0.7, 0.2]}
              renderOrder={1}
              castShadow
            >
              <meshPhysicalMaterial
                color="#dff3ff"
                transparent
                opacity={0.58}
                roughness={0.06}
                clearcoat={1}
                ior={1.31}
                envMapIntensity={1.4}
                depthWrite={false}
              />
            </RoundedBox>
          ))}

        {extras.map((item, idx) => {
          const a = idx * 1.4;
          const y = Math.min(Y_IN + 0.1 + (idx % 4) * 0.1, hasLiquid ? topY - 0.06 : Y_IN + 0.5);
          return (
            <mesh key={`${item.id}-${idx}`} position={[Math.cos(a) * 0.17, y, Math.sin(a) * 0.17]} renderOrder={1} castShadow>
              <icosahedronGeometry args={[0.065, 2]} />
              <meshStandardMaterial color={item.color || '#C58B55'} roughness={0.45} />
            </mesh>
          );
        })}

        {simState.garnish === 'mint' && (
          <group position={[0.1, (hasLiquid ? topY : Y_IN) + 0.06, 0]}>
            {[0, 1, 2, 3].map((i) => (
              <mesh
                key={i}
                position={[Math.cos(i * 1.6) * 0.1, i * 0.03, Math.sin(i * 1.6) * 0.1]}
                rotation={[0.3 * i, i * 1.6, 0.4]}
                scale={[1, 0.12, 0.62]}
                castShadow
              >
                <sphereGeometry args={[0.14, 20, 14]} />
                <meshStandardMaterial color={i % 2 ? '#3f8f48' : '#4fa35a'} roughness={0.5} />
              </mesh>
            ))}
          </group>
        )}
        {simState.garnish === 'caramel' && hasLiquid && (
          <group position={[0, topY + (simState.foamTop ? 0.08 : 0.01), 0]} rotation={[-Math.PI / 2, 0, 0]}>
            {[0.28, 0.16].map((r, i) => (
              <mesh key={i}>
                <torusGeometry args={[r, 0.018, 12, 48]} />
                <meshPhysicalMaterial color="#b9702f" roughness={0.15} clearcoat={1} />
              </mesh>
            ))}
          </group>
        )}
        {simState.garnish === 'lemon' && (
          <group position={[R_TOP - 0.02, GLASS_H / 2 - 0.02, 0]} rotation={[0.2, 0, -0.45]} castShadow>
            <mesh>
              <cylinderGeometry args={[0.21, 0.21, 0.045, 28]} />
              <meshStandardMaterial color="#FACC15" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.001, 0]}>
              <cylinderGeometry args={[0.175, 0.175, 0.048, 28]} />
              <meshStandardMaterial color="#FEF08A" roughness={0.35} />
            </mesh>
          </group>
        )}

        {/* Glass tumbler */}
        <mesh renderOrder={2}>
          <latheGeometry args={[GLASS_PROFILE, 72]} />
          <meshPhysicalMaterial
            color="#ffffff"
            transparent
            opacity={0.2}
            roughness={0.02}
            metalness={0}
            clearcoat={1}
            clearcoatRoughness={0.02}
            ior={1.5}
            envMapIntensity={2.6}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Soft window reflection streaks */}
        {[
          [-2.2, 0.28, 0.2],
          [-1.7, 0.1, 0.12],
        ].map(([rot, len, op], i) => (
          <mesh key={i} rotation={[0, rot, 0]} renderOrder={3}>
            <cylinderGeometry args={[R_TOP + 0.003, R_BOT + 0.003, GLASS_H * 0.9, 24, 1, true, 0, len]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={op} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
          </mesh>
        ))}
        {/* Rim highlight */}
        <mesh position={[0, GLASS_H / 2 + 0.006, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={3}>
          <torusGeometry args={[R_TOP - WALL * 0.45, 0.006, 8, 72]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.55} depthWrite={false} />
        </mesh>
      </group>

      <PouringStream
        active={simState.isPouring}
        color={simState.pourColor}
        spout={[0, glassTopWorld + 0.4, 0]}
        surfaceY={surfaceWorld}
      />
      <StirringTool active={simState.isStirring} floorY={GLASS_CENTER_Y + Y_IN} isSkillet={false} />
      <SelectedUtensil
        utensilId={selectedUtensil}
        simState={simState}
        cooking={false}
        vessel={{ x: 0, z: 0, headY: surfaceWorld - 0.3, circle: 0.1, rest: [1.55, COUNTER_Y, 0.8] }}
      />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Food                                                                */
/* ------------------------------------------------------------------ */
function Rice({ color }) {
  const ref = useRef();
  const count = 520;
  const data = useMemo(() => {
    const r = rng(7);
    return Array.from({ length: count }, () => {
      const a = r() * Math.PI * 2;
      const rad = Math.sqrt(r()) * 0.5;
      const maxH = 0.2 * (1 - (rad / 0.5) ** 2);
      return { x: Math.cos(a) * rad, y: 0.015 + r() * maxH, z: Math.sin(a) * rad * 0.9, rx: r() * 3, ry: r() * 3, rz: r() * 3 };
    });
  }, []);
  useLayoutEffect(() => {
    const m = new THREE.Object3D();
    data.forEach((d, i) => {
      m.position.set(d.x, d.y, d.z);
      m.rotation.set(d.rx, d.ry, d.rz);
      m.updateMatrix();
      ref.current.setMatrixAt(i, m.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [data]);
  return (
    <group position={[-0.1, 0, -0.04]}>
      <mesh scale={[0.46, 0.17, 0.42]}>
        <sphereGeometry args={[1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      <instancedMesh ref={ref} args={[null, null, count]} castShadow>
        <capsuleGeometry args={[0.013, 0.036, 3, 6]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </instancedMesh>
    </group>
  );
}

function Pasta({ color }) {
  const strands = useMemo(() => {
    const r = rng(11);
    return Array.from({ length: 7 }, (_, s) => {
      const pts = [];
      const phase = r() * 6.28;
      for (let i = 0; i <= 44; i++) {
        const t = i / 44;
        const rad = 0.5 * (1 - t * 0.78) + (r() - 0.5) * 0.03;
        const a = phase + t * 2.5 * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * rad, 0.03 + s * 0.013 + t * 0.07 + Math.sin(t * 20 + s) * 0.01, Math.sin(a) * rad));
      }
      return new THREE.CatmullRomCurve3(pts);
    });
  }, []);
  return (
    <group>
      {strands.map((curve, i) => (
        <mesh key={i} castShadow>
          <tubeGeometry args={[curve, 140, 0.019, 8, false]} />
          <meshPhysicalMaterial color={color} roughness={0.4} clearcoat={0.3} />
        </mesh>
      ))}
    </group>
  );
}

function Egg() {
  const shape = useMemo(() => {
    const r = rng(3);
    const pts = [];
    const N = 12;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const rad = 0.3 * (1 + (r() - 0.5) * 0.3) * (1 + 0.12 * Math.cos(a));
      pts.push(new THREE.Vector2(Math.cos(a) * rad, Math.sin(a) * rad * 0.85));
    }
    const curve = new THREE.SplineCurve([...pts, pts[0]]);
    return new THREE.Shape(curve.getPoints(64));
  }, []);
  return (
    <group position={[0.3, 0.016, 0.2]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} castShadow>
        <extrudeGeometry args={[shape, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.018, bevelSegments: 5, curveSegments: 32 }]} />
        <meshPhysicalMaterial color="#FFFDF7" roughness={0.18} clearcoat={0.8} clearcoatRoughness={0.15} />
      </mesh>
      <mesh position={[0.02, 0.045, 0]} scale={[1, 0.62, 1]} castShadow>
        <sphereGeometry args={[0.115, 32, 20]} />
        <meshPhysicalMaterial color="#F2A413" roughness={0.12} clearcoat={1} clearcoatRoughness={0.05} />
      </mesh>
    </group>
  );
}

function FoodContents({ simState, onPlate }) {
  const items = simState.panItems;
  const hasGarlic = items.includes('garlic');
  const hasRice = items.includes('rice');
  const hasEgg = items.includes('egg');
  const hasPasta = items.includes('pasta');
  const hasButter = items.includes('butter');
  const hasScallions = items.includes('scallions') || simState.garnish === 'parsley';
  const genericItems = (simState.addedItems || []).filter(
    (item) =>
      item.type !== 'liquid' &&
      item.type !== 'garnish' &&
      !['garlic', 'rice', 'egg', 'pasta', 'scallions', 'oil', 'butter', 'cream'].includes(item.id) &&
      !['garlic', 'rice', 'egg', 'pasta', 'scallions', 'butter'].includes(item.foodType)
  );
  const cooked = ['sauteed', 'toasted', 'plated'].includes(simState.cookedState);

  const garlic = useMemo(() => {
    const r = rng(19);
    return Array.from({ length: 9 }, () => ({
      p: [-0.25 + (r() - 0.5) * 0.5, 0.012 + r() * 0.02, 0.15 + (r() - 0.5) * 0.5],
      rot: [r() * 0.5, r() * 6, r() * 0.5],
    }));
  }, []);
  const scallions = useMemo(() => {
    const r = rng(23);
    return Array.from({ length: 22 }, () => {
      const a = r() * 6.28;
      const rad = Math.sqrt(r()) * 0.45;
      return { p: [Math.cos(a) * rad, r() * 0.03, Math.sin(a) * rad], rot: [r() * 3, r() * 3, r() * 3] };
    });
  }, []);

  return (
    <group scale={onPlate ? 0.82 : 1}>
      {!onPlate && simState.liquidLevel > 0 && (
        <mesh position={[0, 0.006, 0]} receiveShadow>
          <cylinderGeometry args={[0.8, 0.8, 0.012, 48]} />
          <meshPhysicalMaterial color={simState.liquidColor || '#E8C458'} roughness={0.08} clearcoat={1} transparent opacity={0.85} />
        </mesh>
      )}

      {hasButter && (
        <mesh position={[0.45, 0.04, -0.3]} castShadow>
          <boxGeometry args={[0.16, 0.07, 0.11]} />
          <meshStandardMaterial color="#F7E08A" roughness={0.35} />
        </mesh>
      )}

      {hasGarlic &&
        garlic.map((g, i) => (
          <mesh key={i} position={g.p} rotation={g.rot} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 0.012, 14]} />
            <meshStandardMaterial color={cooked ? '#D9A760' : '#F5E6C4'} roughness={0.6} />
          </mesh>
        ))}

      {hasRice && <Rice color={simState.cookedState === 'toasted' || simState.cookedState === 'plated' ? '#F1E0BC' : '#FBF9F2'} />}
      {hasPasta && <Pasta color={simState.cookedState === 'raw' ? '#EFD79A' : '#F0CC7A'} />}
      {hasEgg && <Egg />}

      {genericItems.map((item, idx) => {
        const angle = idx * 1.35;
        const radius = 0.14 + (idx % 3) * 0.15;
        return (
          <mesh
            key={`${item.id}-${idx}`}
            position={[Math.cos(angle) * radius, 0.09, Math.sin(angle) * radius]}
            rotation={[idx, idx * 2, 0]}
            scale={[1.1, 0.8, 1]}
            castShadow
          >
            <icosahedronGeometry args={[0.1, 1]} />
            <meshStandardMaterial color={item.color || '#C58B55'} roughness={0.55} flatShading />
          </mesh>
        );
      })}

      {hasScallions && (
        <group position={[0, hasRice ? 0.19 : hasPasta ? 0.13 : 0.06, 0]}>
          {scallions.map((s, i) => (
            <mesh key={i} position={s.p} rotation={s.rot} castShadow>
              <cylinderGeometry args={[0.016, 0.016, 0.055, 8]} />
              <meshStandardMaterial color="#5a9a3f" roughness={0.5} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Cooking station                                                     */
/* ------------------------------------------------------------------ */
const BURNER_TOP = COUNTER_Y + 0.14;
const PAN_Y = BURNER_TOP + 0.004;
const PAN_FLOOR_Y = PAN_Y + 0.045;

const PAN_PROFILE = [
  [0.0001, 0], [0.78, 0], [0.85, 0.02], [0.9, 0.07], [1.06, 0.3], [1.075, 0.308], [1.05, 0.314],
  [0.89, 0.075], [0.82, 0.05], [0.0001, 0.045],
].map(([x, y]) => new THREE.Vector2(x, y));

const PLATE_PROFILE = [
  [0.0001, 0], [0.5, 0], [0.58, 0.012], [0.95, 0.07], [1.06, 0.088], [1.075, 0.078], [1.05, 0.066],
  [0.92, 0.048], [0.6, 0.026], [0.0001, 0.022],
].map(([x, y]) => new THREE.Vector2(x, y));

function Plate({ position, children }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[PLATE_PROFILE, 64]} />
        <meshPhysicalMaterial color="#FBF9F5" roughness={0.12} clearcoat={1} clearcoatRoughness={0.06} side={THREE.DoubleSide} />
      </mesh>
      <group position={[0, 0.024, 0]}>{children}</group>
    </group>
  );
}

function CookingSkilletStation({ simState, container, selectedUtensil, onContainerClick }) {
  const isPlateOnly = container === 'plate';
  const showPlatedDish = isPlateOnly || simState.cookedState === 'plated';
  const heated = simState.heatLevel > 0;
  const plateY = COUNTER_Y;
  const centerFloorY = isPlateOnly ? plateY + 0.024 : PAN_FLOOR_Y;

  return (
    <group onClick={onContainerClick}>
      {!isPlateOnly && (
        <>
          {/* Induction cooktop */}
          <RoundedBox args={[2.4, 0.14, 2.4]} radius={0.05} smoothness={4} position={[0, COUNTER_Y + 0.07, 0]} receiveShadow castShadow>
            <meshPhysicalMaterial color="#17161a" roughness={0.12} metalness={0.2} clearcoat={1} clearcoatRoughness={0.05} />
          </RoundedBox>
          <mesh position={[0, BURNER_TOP + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.7, 1.02, 64]} />
            <meshStandardMaterial
              color={heated ? '#ff6a2a' : '#2c2a2e'}
              emissive={heated ? '#ff5a1f' : '#000000'}
              emissiveIntensity={heated ? simState.heatLevel * 0.9 : 0}
              roughness={0.4}
            />
          </mesh>
          {heated && <pointLight position={[0, BURNER_TOP + 0.25, 0]} color="#ff7a3a" intensity={0.9 * simState.heatLevel} distance={3.5} />}

          {/* Skillet */}
          <group position={[0, PAN_Y, 0]}>
            <mesh castShadow receiveShadow>
              <latheGeometry args={[PAN_PROFILE, 72]} />
              <meshStandardMaterial color="#2d2c2f" metalness={0.85} roughness={0.36} side={THREE.DoubleSide} />
            </mesh>
            <group position={[1.03, 0.28, 0]} rotation={[0, 0, 0.1]}>
              <mesh position={[0.25, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.03, 0.04, 0.5, 16]} />
                <meshStandardMaterial color="#9a9aa0" metalness={1} roughness={0.3} />
              </mesh>
              <mesh position={[0.95, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                <capsuleGeometry args={[0.05, 0.85, 6, 20]} />
                <meshStandardMaterial color="#1c1514" roughness={0.5} />
              </mesh>
              <mesh position={[0.55, 0.045, 0]}>
                <sphereGeometry args={[0.018, 12, 12]} />
                <meshStandardMaterial color="#aaa" metalness={1} roughness={0.25} />
              </mesh>
            </group>
          </group>

          {!showPlatedDish && (
            <group position={[0, PAN_FLOOR_Y, 0]}>
              <FoodContents simState={simState} onPlate={false} />
            </group>
          )}

          <PouringStream
            active={simState.isPouring}
            color={simState.pourColor}
            spout={[0, 1.55, 0]}
            surfaceY={PAN_FLOOR_Y + (simState.liquidLevel > 0 ? 0.014 : 0.0)}
          />
          <StirringTool active={simState.isStirring} floorY={PAN_FLOOR_Y} isSkillet />
          <Steam active={heated} position={[0, PAN_FLOOR_Y + 0.25, 0]} spread={0.6} height={1.1} />
        </>
      )}

      {showPlatedDish && (
        <Plate position={[isPlateOnly ? 0 : -2.35, plateY, 0]}>
          <FoodContents simState={simState} onPlate />
        </Plate>
      )}

      {isPlateOnly && (
        <PouringStream
          active={simState.isPouring}
          color={simState.pourColor}
          spout={[0, 1.4, 0]}
          surfaceY={centerFloorY + 0.03}
        />
      )}

      <SelectedUtensil
        utensilId={selectedUtensil}
        simState={simState}
        cooking
        vessel={{ x: 0, z: 0, headY: centerFloorY + 0.14, circle: 0.28, rest: [1.5, COUNTER_Y, 1.5] }}
      />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */
function Scene({ station, container, simState, selectedUtensil, onContainerClick }) {
  const woodTex = useMemo(() => makeTexture(1024, 512, drawWood, [1, 1]), []);
  const tileTex = useMemo(() => makeTexture(1024, 512, drawTiles, [3, 2]), []);
  useEffect(
    () => () => {
      woodTex.dispose();
      tileTex.dispose();
    },
    [woodTex, tileTex]
  );

  return (
    <>
      <color attach="background" args={['#e7ddcd']} />
      <fog attach="fog" args={['#e7ddcd', 11, 22]} />

      {/* Procedural studio lighting (no network needed) */}
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={4} color="#fff4e0" position={[-4, 4, 3]} scale={[5, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2} color="#dfe9ff" position={[5, 3, 2]} scale={[3, 4, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.5} color="#ffffff" position={[0, 6, -2]} scale={[6, 2, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={1.5} color="#ffe2bd" position={[0, 2, 6]} scale={4} target={[0, 1, 0]} />
      </Environment>
      <hemisphereLight args={['#fff8ec', '#bfa98a', 0.35]} />
      <directionalLight
        position={[4, 7, 4.5]}
        intensity={2.1}
        color="#fff1dc"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-camera-near={0.5}
        shadow-camera-far={20}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
      />

      {/* Wooden countertop */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[11, 0.25, 5.6]} />
        <meshPhysicalMaterial map={woodTex} roughness={0.55} clearcoat={0.35} clearcoatRoughness={0.4} />
      </mesh>

      {/* Tiled backsplash */}
      <mesh position={[0, 2.2, -2.7]} receiveShadow>
        <boxGeometry args={[11, 4.6, 0.15]} />
        <meshPhysicalMaterial map={tileTex} roughness={0.28} clearcoat={0.6} clearcoatRoughness={0.2} />
      </mesh>

      {station === 'cooking' ? (
        <CookingSkilletStation
          simState={simState}
          container={container}
          selectedUtensil={selectedUtensil}
          onContainerClick={onContainerClick}
        />
      ) : (
        <BeverageStation simState={simState} selectedUtensil={selectedUtensil} onContainerClick={onContainerClick} />
      )}

      <ContactShadows position={[0, COUNTER_Y + 0.002, 0]} opacity={0.4} scale={10} blur={2.4} far={2.5} resolution={1024} />
      <OrbitControls
        target={[0, 0.95, 0]}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={3}
        maxDistance={7.5}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.15}
        minAzimuthAngle={-1.15}
        maxAzimuthAngle={1.15}
      />
    </>
  );
}

export default function Kitchen3DCanvas(props) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 2.6, 5.6], fov: 38, near: 0.1, far: 60 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }}
      className="h-full w-full"
    >
      <Scene {...props} />
    </Canvas>
  );
}
