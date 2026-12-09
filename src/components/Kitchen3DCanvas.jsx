import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

function PouringStream({ active, color }) {
  const ref = useRef();
  useFrame((state) => {
    if (ref.current && active) {
      ref.current.scale.x = 1 + Math.sin(state.clock.elapsedTime * 18) * 0.12;
      ref.current.scale.z = 1 + Math.cos(state.clock.elapsedTime * 18) * 0.12;
    }
  });
  if (!active) return null;
  return (
    <group position={[0.15, 1.8, 0]}>
      <group position={[0.35, 0.75, 0]} rotation={[0, 0, 0.75]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.24, 0.28, 0.65, 24]} />
          <meshStandardMaterial color="#FAF6EE" roughness={0.25} metalness={0.05} />
        </mesh>
      </group>
      <mesh ref={ref} position={[-0.12, -0.15, 0]}>
        <cylinderGeometry args={[0.045, 0.035, 1.65, 16]} />
        <meshStandardMaterial color={color || '#8B5E3C'} transparent opacity={0.92} roughness={0.15} />
      </mesh>
    </group>
  );
}

function StirringTool({ active, isSkillet }) {
  const ref = useRef();
  useFrame((state) => {
    if (ref.current && active) {
      const t = state.clock.elapsedTime * 6;
      ref.current.position.x = Math.cos(t) * 0.22;
      ref.current.position.z = Math.sin(t) * 0.22;
      ref.current.rotation.z = Math.sin(t) * 0.14;
    }
  });
  if (!active) return null;
  return (
    <group ref={ref} position={[0, isSkillet ? 0.75 : 1.05, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.025, 0.025, 1.45, 12]} />
        <meshStandardMaterial color={isSkillet ? '#A8703D' : '#D4D4D8'} roughness={0.35} />
      </mesh>
      {isSkillet && (
        <mesh position={[0, -0.7, 0]} castShadow>
          <boxGeometry args={[0.22, 0.04, 0.36]} />
          <meshStandardMaterial color="#8B5E3C" roughness={0.6} />
        </mesh>
      )}
    </group>
  );
}

function ActiveUtensilPreview({ utensilId, isActionActive, isCooking }) {
  const ref = useRef();
  useFrame((state) => {
    if (!ref.current) return;
    if (isActionActive) {
      const t = state.clock.elapsedTime * 7;
      ref.current.position.x = Math.cos(t) * 0.22;
      ref.current.position.z = Math.sin(t) * 0.22;
      ref.current.rotation.z = Math.sin(t) * 0.18;
    } else {
      ref.current.position.x = 1.05;
      ref.current.position.z = 0.25;
      ref.current.rotation.z = Math.sin(state.clock.elapsedTime * 2) * 0.04;
    }
  });

  if (!utensilId) return null;

  if (utensilId === 'pan-heat') {
    return (
      <group position={[1.2, 0.08, 0.65]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.14, 0.16, 0.1, 20]} />
          <meshStandardMaterial
            color={isActionActive ? '#E85D2A' : '#4B3028'}
            emissive={isActionActive ? '#E85D2A' : '#000000'}
            emissiveIntensity={0.6}
          />
        </mesh>
      </group>
    );
  }

  const isScoop = utensilId === 'ice-scoop' || utensilId === 'ladle';
  const isPour = utensilId === 'pour-spout';
  const isWhisk = utensilId === 'whisk';

  if (isPour && isActionActive) return null;

  return (
    <group ref={ref} position={[1.05, isCooking ? 0.45 : 0.35, 0.25]}>
      {isPour ? (
        <group rotation={[0, 0, 0.2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.2, 0.24, 0.55, 24]} />
            <meshStandardMaterial color="#FAF6EE" roughness={0.25} />
          </mesh>
          <mesh position={[0.22, 0.05, 0]}>
            <torusGeometry args={[0.12, 0.03, 10, 20, Math.PI]} />
            <meshStandardMaterial color="#FAF6EE" roughness={0.25} />
          </mesh>
        </group>
      ) : isScoop ? (
        <group rotation={[0.25, 0, -0.3]}>
          <mesh position={[0, 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.03, 0.03, 0.7, 12]} />
            <meshStandardMaterial color="#C8C8D0" roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.1, 0]} castShadow>
            <sphereGeometry args={[0.16, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#E4E4E7" roughness={0.25} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ) : isWhisk ? (
        <group>
          {/* Bamboo Handle */}
          <mesh position={[0, 0.25, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.04, 0.55, 16]} />
            <meshStandardMaterial color="#C89F65" roughness={0.6} />
          </mesh>
          {/* Whisk Prongs */}
          <mesh position={[0, -0.15, 0]} castShadow>
            <sphereGeometry args={[0.14, 16, 12]} />
            <meshStandardMaterial color="#D8B37C" wireframe />
          </mesh>
        </group>
      ) : (
        <group>
          <mesh castShadow>
            <cylinderGeometry args={[0.03, 0.03, 1.15, 12]} />
            <meshStandardMaterial color={isCooking ? '#A8703D' : '#D4D4D8'} roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.56, 0]} castShadow>
            <boxGeometry args={[isCooking ? 0.24 : 0.12, 0.04, isCooking ? 0.36 : 0.16]} />
            <meshStandardMaterial color={isCooking ? '#8B5E3C' : '#D4D4D8'} roughness={0.5} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function BeverageStation({ simState, selectedUtensil, onContainerClick }) {
  const targetHeight = Math.max(0.12, simState.liquidLevel * 1.65);

  const icePositions = [
    [-0.18, 0.05, 0.1],
    [0.16, 0.18, -0.12],
    [-0.08, 0.3, -0.16],
    [0.14, -0.04, 0.16],
    [0.0, 0.4, 0.06],
  ];

  const bobaPositions = [
    [-0.22, -0.76, 0.12],
    [0.18, -0.77, -0.14],
    [0.02, -0.75, 0.2],
    [-0.12, -0.77, -0.18],
    [0.24, -0.76, 0.08],
    [0.0, -0.76, -0.02],
  ];

  return (
    <group position={[0, 1.05, 0]} onClick={onContainerClick}>
      {/* Coaster */}
      <mesh position={[0, -0.96, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.72, 0.74, 0.07, 36]} />
        <meshStandardMaterial color="#8B5E3C" roughness={0.75} />
      </mesh>

      {/* Dynamic Liquid Fill */}
      {simState.liquidLevel > 0 && (
        <mesh position={[0, -0.84 + targetHeight * 0.5, 0]} scale={[1, targetHeight, 1]} renderOrder={1}>
          <cylinderGeometry args={[0.47, 0.39, 1, 32]} />
          <meshStandardMaterial color={simState.liquidColor || '#C58B55'} roughness={0.2} />
        </mesh>
      )}

      {/* Foam Top */}
      {simState.foamTop && (
        <mesh position={[0, -0.84 + targetHeight + 0.04, 0]} renderOrder={1}>
          <cylinderGeometry args={[0.49, 0.48, 0.09, 32]} />
          <meshStandardMaterial color="#FAF3E6" roughness={0.6} />
        </mesh>
      )}

      {/* Boba Pearls */}
      {simState.hasBoba &&
        bobaPositions.map((pos, idx) => (
          <mesh key={idx} position={pos} castShadow renderOrder={1}>
            <sphereGeometry args={[0.075, 16, 16]} />
            <meshStandardMaterial color="#241512" roughness={0.2} />
          </mesh>
        ))}

      {/* Ice Cubes */}
      {simState.hasIce &&
        icePositions.map((pos, idx) => (
          <RoundedBox
            key={idx}
            args={[0.21, 0.21, 0.21]}
            radius={0.04}
            position={pos}
            rotation={[idx * 0.4, idx * 0.7, 0.2]}
            renderOrder={1}
          >
            <meshStandardMaterial color="#CFEFFF" transparent opacity={0.78} roughness={0.12} />
          </RoundedBox>
        ))}

      {/* Extra Added Solid/Garnish Items */}
      {(simState.addedItems || []).map((item, idx) => {
        if (item.type === 'ice' || item.type === 'liquid') return null;
        const angle = idx * 1.4;
        return (
          <mesh
            key={`${item.id}-${idx}`}
            position={[Math.cos(angle) * 0.16, -0.65 + (idx % 3) * 0.12, Math.sin(angle) * 0.16]}
            renderOrder={1}
          >
            <sphereGeometry args={[0.07, 12, 12]} />
            <meshStandardMaterial color={item.color || '#C58B55'} roughness={0.35} />
          </mesh>
        );
      })}

      {/* Garnish */}
      {simState.garnish === 'mint' && (
        <group position={[0.15, -0.84 + targetHeight + 0.14, 0]} rotation={[0.2, 0.3, -0.3]} renderOrder={1}>
          <mesh>
            <sphereGeometry args={[0.14, 14, 10]} />
            <meshStandardMaterial color="#4A8B46" roughness={0.5} />
          </mesh>
        </group>
      )}
      {simState.garnish === 'caramel' && (
        <mesh position={[0, -0.84 + targetHeight + 0.09, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={1}>
          <torusGeometry args={[0.22, 0.03, 12, 28]} />
          <meshStandardMaterial color="#C58B55" roughness={0.2} />
        </mesh>
      )}

      {/* Glass Bottom */}
      <mesh position={[0, -0.9, 0]} renderOrder={2}>
        <cylinderGeometry args={[0.44, 0.44, 0.06, 32]} />
        <meshStandardMaterial color="#DCEEF7" transparent opacity={0.45} depthWrite={false} roughness={0.1} />
      </mesh>

      {/* Glass Outer Shell */}
      <mesh renderOrder={2}>
        <cylinderGeometry args={[0.56, 0.44, 1.85, 36, 1, true]} />
        <meshStandardMaterial
          color="#FFFFFF"
          transparent
          opacity={0.24}
          roughness={0.1}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      <PouringStream active={simState.isPouring} color={simState.pourColor} />
      <StirringTool active={simState.isStirring} isSkillet={false} />
      <ActiveUtensilPreview
        utensilId={selectedUtensil}
        isActionActive={simState.isPouring || simState.isStirring || simState.isActing}
        isCooking={false}
      />
    </group>
  );
}

function FoodContents({ simState }) {
  const hasGarlic = simState.panItems.includes('garlic');
  const hasRice = simState.panItems.includes('rice');
  const hasEgg = simState.panItems.includes('egg');
  const hasPasta = simState.panItems.includes('pasta');
  const hasScallions = simState.panItems.includes('scallions') || simState.garnish === 'parsley';
  const genericItems = (simState.addedItems || []).filter(
    (item) => !['garlic', 'rice', 'egg', 'pasta', 'scallions', 'oil', 'butter', 'cream'].includes(item.id)
  );

  return (
    <group position={[0, 0.04, 0]}>
      {/* Oil / Butter / Cream Surface */}
      {simState.liquidLevel > 0 && (
        <mesh position={[0, 0.015, 0]}>
          <cylinderGeometry args={[0.78, 0.78, 0.03, 32]} />
          <meshStandardMaterial color={simState.liquidColor || '#E8C458'} roughness={0.2} />
        </mesh>
      )}

      {/* Garlic pieces */}
      {hasGarlic && (
        <group position={[-0.25, 0.06, 0.15]}>
          {[
            [0, 0, 0],
            [0.14, 0, 0.08],
            [-0.1, 0, -0.12],
            [0.08, 0, -0.1],
          ].map((p, i) => (
            <mesh key={i} position={p} castShadow>
              <dodecahedronGeometry args={[0.065]} />
              <meshStandardMaterial color={simState.cookedState === 'sauteed' ? '#D9A760' : '#F5E6C4'} />
            </mesh>
          ))}
        </group>
      )}

      {/* Rice Mound */}
      {hasRice && (
        <mesh position={[-0.12, 0.14, -0.05]} scale={[1.2, 0.55, 1.1]} castShadow>
          <sphereGeometry args={[0.45, 24, 16]} />
          <meshStandardMaterial
            color={simState.cookedState === 'toasted' || simState.cookedState === 'plated' ? '#F3E5C8' : '#FAF8F2'}
            roughness={0.85}
          />
        </mesh>
      )}

      {/* Pasta */}
      {hasPasta && (
        <group position={[0, 0.12, 0]}>
          {[0, 0.7, 1.4, 2.1].map((rot, i) => (
            <mesh key={i} rotation={[Math.PI / 2, 0, rot]} position={[0, i * 0.025, 0]} castShadow>
              <torusGeometry args={[0.35 - i * 0.05, 0.06, 10, 24]} />
              <meshStandardMaterial color="#F3D28B" roughness={0.45} />
            </mesh>
          ))}
        </group>
      )}

      {/* Sunny-side-up Egg */}
      {hasEgg && (
        <group position={[0.32, 0.06, 0.22]}>
          <mesh scale={[1, 0.22, 0.9]} castShadow>
            <sphereGeometry args={[0.3, 24, 16]} />
            <meshStandardMaterial color="#FFFDF7" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.06, 0]} scale={[1, 0.65, 1]} castShadow>
            <sphereGeometry args={[0.12, 20, 16]} />
            <meshStandardMaterial color="#F59E0B" roughness={0.2} />
          </mesh>
        </group>
      )}

      {/* Generic/Community Ingredients (always visible on pan/plate) */}
      {genericItems.map((item, idx) => {
        const angle = idx * 1.35;
        const radius = 0.14 + (idx % 3) * 0.15;
        return (
          <mesh
            key={`${item.id}-${idx}`}
            position={[Math.cos(angle) * radius, 0.12, Math.sin(angle) * radius]}
            castShadow
          >
            <dodecahedronGeometry args={[0.16, 1]} />
            <meshStandardMaterial color={item.color || '#C58B55'} roughness={0.5} />
          </mesh>
        );
      })}

      {/* Scallions / Parsley Garnish */}
      {hasScallions && (
        <group position={[0, 0.24, 0]}>
          {[
            [-0.15, 0.05, 0.05],
            [0.1, 0.03, -0.1],
            [0.02, 0.06, 0.14],
            [-0.08, 0.04, -0.14],
          ].map((p, i) => (
            <mesh key={i} position={p}>
              <boxGeometry args={[0.07, 0.025, 0.07]} />
              <meshStandardMaterial color="#4D8B3B" />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

function CookingSkilletStation({ simState, container, selectedUtensil, onContainerClick }) {
  const isPlateOnly = container === 'plate';
  const showPlatedDish = isPlateOnly || simState.cookedState === 'plated';

  return (
    <group position={[0, 0.18, 0]} onClick={onContainerClick}>
      {!isPlateOnly && (
        <>
          {/* Induction Burner Base */}
          <RoundedBox args={[2.2, 0.14, 2.2]} radius={0.06} position={[0, 0, 0]} receiveShadow castShadow>
            <meshStandardMaterial color="#272423" roughness={0.45} />
          </RoundedBox>
          {/* Heat Ring */}
          <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.55, 0.72, 36]} />
            <meshStandardMaterial
              color={simState.heatLevel > 0 ? '#E85D2A' : '#4A4442'}
              emissive={simState.heatLevel > 0 ? '#E85D2A' : '#000000'}
              emissiveIntensity={simState.heatLevel * 0.7}
            />
          </mesh>

          {/* Hollow Open-Top Skillet */}
          <group position={[0, 0.12, 0]}>
            {/* Skillet Floor */}
            <mesh position={[0, 0, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.92, 0.9, 0.05, 36]} />
              <meshStandardMaterial color="#3A3638" roughness={0.45} />
            </mesh>
            {/* Skillet Outer Rim Wall (Open Top) */}
            <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[1.05, 0.92, 0.24, 36, 1, true]} />
              <meshStandardMaterial color="#2F2D2E" roughness={0.4} side={THREE.DoubleSide} />
            </mesh>
            {/* Pan Handle */}
            <mesh position={[1.45, 0.16, 0]} rotation={[0, 0, -0.08]} castShadow>
              <boxGeometry args={[1.05, 0.09, 0.16]} />
              <meshStandardMaterial color="#4B3028" roughness={0.6} />
            </mesh>

            {!showPlatedDish && <FoodContents simState={simState} />}
            <PouringStream active={simState.isPouring} color={simState.pourColor} />
            <StirringTool active={simState.isStirring} isSkillet={true} />
            <ActiveUtensilPreview
              utensilId={selectedUtensil}
              isActionActive={simState.isPouring || simState.isStirring || simState.isActing}
              isCooking={true}
            />
          </group>
        </>
      )}

      {/* Ceramic Serving Plate */}
      {showPlatedDish && (
        <group position={[isPlateOnly ? 0 : -2.15, isPlateOnly ? 0.08 : 0.02, 0]}>
          <mesh receiveShadow castShadow>
            <cylinderGeometry args={[1.05, 0.78, 0.06, 40]} />
            <meshStandardMaterial color="#FAF8F4" roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.72, 0.75, 40]} />
            <meshStandardMaterial color="#E4D7C5" roughness={0.3} />
          </mesh>
          <group position={[0, 0.02, 0]}>
            <FoodContents simState={simState} />
          </group>
        </group>
      )}
    </group>
  );
}

export default function Kitchen3DCanvas({ station, container, simState, selectedUtensil, onContainerClick }) {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 2.7, 4.5], fov: 42 }}
      className="h-full w-full"
    >
      <color attach="background" args={['#F3ECE0']} />
      <hemisphereLight args={['#FFFDF8', '#C5B199', 0.95]} />
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[4, 6, 4]}
        intensity={1.15}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-3, 3.5, 2]} intensity={0.65} color="#FFE8CC" />

      {/* Café Wooden Countertop */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[10, 0.25, 5.5]} />
        <meshStandardMaterial color="#D8BC98" roughness={0.7} />
      </mesh>

      {/* Warm Café Backsplash Wall */}
      <mesh position={[0, 2.2, -2.7]} receiveShadow>
        <boxGeometry args={[10, 4.6, 0.15]} />
        <meshStandardMaterial color="#EAE0D0" roughness={0.9} />
      </mesh>

      {station === 'cooking' ? (
        <CookingSkilletStation
          simState={simState}
          container={container}
          selectedUtensil={selectedUtensil}
          onContainerClick={onContainerClick}
        />
      ) : (
        <BeverageStation
          simState={simState}
          selectedUtensil={selectedUtensil}
          onContainerClick={onContainerClick}
        />
      )}

      <ContactShadows position={[0, 0.08, 0]} opacity={0.3} scale={9} blur={2} far={3} />
      <OrbitControls
        enablePan={false}
        minDistance={2.8}
        maxDistance={6.8}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.15}
      />
    </Canvas>
  );
}
