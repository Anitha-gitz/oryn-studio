import { memo, Suspense, useMemo, useRef } from "react";
import { TransformControls, useGLTF } from "@react-three/drei";
import type * as THREE from "three";
import type { FurnitureItem } from "../types/design.types";
import { getMaterialById } from "../data/materialLibrary";
import { getProceduralTexture } from "../utils/textures";

interface FurnitureModel3DProps {
  item: FurnitureItem;
  roomOriginX: number;
  roomOriginZ: number;
  isSelected: boolean;
  isEditing?: boolean;
  transformMode?: "translate" | "rotate" | "scale";
  onSelect: (id: string, additive?: boolean) => void;
  onDoubleClick?: (id: string) => void;
  onStartDirectDrag?: (id: string, offsetX: number, offsetZ: number) => void;
  onCommitTransform?: (
    id: string,
    updates: Partial<Omit<FurnitureItem, "id">>
  ) => void;
  onDraggingChange?: (dragging: boolean) => void;
  textureScale: number;
  textureRotation: number;
}

function GLBAsset({ url, width, height, depth }: { url: string; width: number; height: number; depth: number }) {
  const gltf = useGLTF(url);
  const cloned = useMemo(() => gltf.scene.clone(true), [gltf.scene]);
  return (
    <primitive
      object={cloned}
      scale={[width / 2, height / 2, depth / 2]}
      castShadow
      receiveShadow
    />
  );
}

export const FurnitureModel3D = memo(function FurnitureModel3D({
  item,
  roomOriginX,
  roomOriginZ,
  isSelected,
  isEditing = false,
  transformMode = "translate",
  onSelect,
  onDoubleClick,
  onStartDirectDrag,
  onCommitTransform,
  onDraggingChange,
  textureScale,
  textureRotation,
}: FurnitureModel3DProps) {
  const groupRef = useRef<THREE.Group | null>(null);
  const materialPreset = getMaterialById(item.materialId);
  const map = useMemo(
    () =>
      getProceduralTexture(
        materialPreset,
        item.color,
        textureScale,
        textureRotation
      ),
    [materialPreset, item.color, textureScale, textureRotation]
  );

  if (!item.visible) return null;

  const w = item.width;
  const d = item.height; // 2D footprint depth -> 3D Z
  const h = item.elevationHeight || 2.6;

  // Position center of furniture inside room world coordinates
  const cx = roomOriginX + item.x + w / 2;
  const cz = roomOriginZ + item.y + d / 2;
  const cy = item.z || 0;
  const rotY = -(item.rotation * Math.PI) / 180;

  const matProps = {
    color: map ? "#ffffff" : item.color,
    map: map ?? undefined,
    roughness: item.roughness ?? materialPreset?.roughness ?? 0.7,
    metalness: item.metalness ?? materialPreset?.metalness ?? 0.05,
    emissive: isSelected ? "#f8be38" : "#000000",
    emissiveIntensity: isSelected ? 0.16 : 0,
  };

  const renderShape = () => {
    if (item.modelUrl) {
      return (
        <Suspense
          fallback={
            <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
          }
        >
          <GLBAsset url={item.modelUrl} width={w} height={h} depth={d} />
        </Suspense>
      );
    }

    switch (item.shape) {
      case "rug":
        return (
          <mesh position={[0, 0.04, 0]} receiveShadow>
            <boxGeometry args={[w, 0.06, d]} />
            <meshStandardMaterial {...matProps} roughness={0.96} />
          </mesh>
        );

      case "sofa":
        return (
          <group>
            {/* Base frame & legs */}
            <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, 0.65, d]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {/* Seat cushions */}
            {[-1, 0, 1].map((idx) => (
              <mesh
                key={idx}
                position={[idx * (w * 0.28), 1.0, 0.18]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[w * 0.26, 0.36, d * 0.68]} />
                <meshStandardMaterial {...matProps} />
              </mesh>
            ))}
            {/* Backrest */}
            <mesh position={[0, 1.65, -d / 2 + 0.34]} castShadow receiveShadow>
              <boxGeometry args={[w, 1.65, 0.62]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {/* Armrests */}
            <mesh position={[-w / 2 + 0.28, 1.25, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.56, 1.1, d]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[w / 2 - 0.28, 1.25, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.56, 1.1, d]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {/* Brass accent legs */}
            {[
              [-w / 2 + 0.35, -d / 2 + 0.35],
              [w / 2 - 0.35, -d / 2 + 0.35],
              [-w / 2 + 0.35, d / 2 - 0.35],
              [w / 2 - 0.35, d / 2 - 0.35],
            ].map(([lx, lz], idx) => (
              <mesh key={idx} position={[lx, 0.15, lz]} castShadow>
                <cylinderGeometry args={[0.09, 0.06, 0.3, 10]} />
                <meshStandardMaterial color="#d4a238" metalness={0.85} roughness={0.28} />
              </mesh>
            ))}
          </group>
        );

      case "armchair":
        return (
          <group>
            <mesh position={[0, 0.72, 0.1]} castShadow receiveShadow>
              <boxGeometry args={[w * 0.85, 0.65, d * 0.78]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[0, 1.75, -d / 2 + 0.3]} castShadow receiveShadow>
              <boxGeometry args={[w * 0.9, 1.65, 0.5]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[-w / 2 + 0.22, 1.25, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.4, 1.0, d * 0.88]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[w / 2 - 0.22, 1.25, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.4, 1.0, d * 0.88]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {[
              [-w / 2 + 0.35, -d / 2 + 0.35],
              [w / 2 - 0.35, -d / 2 + 0.35],
              [-w / 2 + 0.35, d / 2 - 0.35],
              [w / 2 - 0.35, d / 2 - 0.35],
            ].map(([lx, lz], idx) => (
              <mesh key={idx} position={[lx, 0.22, lz]} castShadow>
                <cylinderGeometry args={[0.07, 0.05, 0.45, 8]} />
                <meshStandardMaterial color="#4a382c" roughness={0.6} />
              </mesh>
            ))}
          </group>
        );

      case "coffee-table":
        return (
          <group>
            <mesh position={[0, h - 0.14, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, 0.24, d]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {[
              [-w / 2 + 0.28, -d / 2 + 0.28],
              [w / 2 - 0.28, -d / 2 + 0.28],
              [-w / 2 + 0.28, d / 2 - 0.28],
              [w / 2 - 0.28, d / 2 - 0.28],
            ].map(([lx, lz], idx) => (
              <mesh key={idx} position={[lx, (h - 0.24) / 2, lz]} castShadow>
                <cylinderGeometry args={[0.07, 0.07, h - 0.24, 10]} />
                <meshStandardMaterial color="#d4a238" metalness={0.85} roughness={0.28} />
              </mesh>
            ))}
          </group>
        );

      case "table":
        return (
          <group>
            <mesh position={[0, h - 0.12, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, 0.22, d]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {[
              [-w / 2 + 0.3, -d / 2 + 0.3],
              [w / 2 - 0.3, -d / 2 + 0.3],
              [-w / 2 + 0.3, d / 2 - 0.3],
              [w / 2 - 0.3, d / 2 - 0.3],
            ].map(([lx, lz], idx) => (
              <mesh key={idx} position={[lx, (h - 0.15) / 2, lz]} castShadow>
                <boxGeometry args={[0.2, h - 0.15, 0.2]} />
                <meshStandardMaterial color="#59402e" roughness={0.6} />
              </mesh>
            ))}
          </group>
        );

      case "chair":
        return (
          <group>
            <mesh position={[0, h * 0.48, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, 0.18, d * 0.9]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[0, h * 0.78, -d * 0.4]} castShadow receiveShadow>
              <boxGeometry args={[w * 0.92, h * 0.45, 0.16]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {[
              [-w / 2 + 0.15, -d / 2 + 0.18],
              [w / 2 - 0.15, -d / 2 + 0.18],
              [-w / 2 + 0.15, d / 2 - 0.18],
              [w / 2 - 0.15, d / 2 - 0.18],
            ].map(([lx, lz], idx) => (
              <mesh key={idx} position={[lx, h * 0.24, lz]} castShadow>
                <cylinderGeometry args={[0.05, 0.04, h * 0.48, 8]} />
                <meshStandardMaterial color="#3c302d" roughness={0.5} />
              </mesh>
            ))}
          </group>
        );

      case "bed":
        return (
          <group>
            {/* Base frame */}
            <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, 0.85, d]} />
              <meshStandardMaterial color="#594235" roughness={0.65} />
            </mesh>
            {/* Mattress */}
            <mesh position={[0, 1.15, 0.15]} castShadow receiveShadow>
              <boxGeometry args={[w * 0.94, 0.72, d * 0.9]} />
              <meshStandardMaterial {...matProps} roughness={0.92} />
            </mesh>
            {/* Headboard */}
            <mesh position={[0, h * 0.55, -d / 2 + 0.18]} castShadow receiveShadow>
              <boxGeometry args={[w + 0.2, h, 0.32]} />
              <meshStandardMaterial color="#6d5660" roughness={0.85} />
            </mesh>
            {/* Pillows */}
            {[-w * 0.23, w * 0.23].map((px, idx) => (
              <mesh key={idx} position={[px, 1.66, -d / 2 + 1.05]} castShadow>
                <boxGeometry args={[w * 0.38, 0.35, 1.05]} />
                <meshStandardMaterial color="#f5f2ed" roughness={0.95} />
              </mesh>
            ))}
          </group>
        );

      case "tv-unit":
        return (
          <group>
            <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {/* TV Panel */}
            <mesh position={[0, h + 1.6, -d * 0.1]} castShadow>
              <boxGeometry args={[w * 0.78, 2.7, 0.14]} />
              <meshStandardMaterial color="#18181b" roughness={0.18} metalness={0.5} />
            </mesh>
          </group>
        );

      case "lamp-floor":
        return (
          <group>
            <mesh position={[0, 0.1, 0]} castShadow>
              <cylinderGeometry args={[w * 0.42, w * 0.46, 0.18, 20]} />
              <meshStandardMaterial color="#3c3430" metalness={0.7} roughness={0.35} />
            </mesh>
            <mesh position={[0, h * 0.48, 0]} castShadow>
              <cylinderGeometry args={[0.05, 0.05, h * 0.85, 12]} />
              <meshStandardMaterial color="#e2b13c" metalness={0.88} roughness={0.25} />
            </mesh>
            <mesh position={[0, h * 0.88, 0]} castShadow>
              <cylinderGeometry args={[w * 0.32, w * 0.45, 0.9, 20, 1, true]} />
              <meshStandardMaterial
                color="#fff1cf"
                emissive="#ffcf70"
                emissiveIntensity={0.65}
                roughness={0.6}
                side={2}
              />
            </mesh>
          </group>
        );

      case "lamp-table":
        return (
          <group>
            <mesh position={[0, h * 0.3, 0]} castShadow>
              <cylinderGeometry args={[0.18, 0.28, h * 0.6, 16]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[0, h * 0.75, 0]} castShadow>
              <cylinderGeometry args={[0.35, 0.45, h * 0.4, 16, 1, true]} />
              <meshStandardMaterial
                color="#fff2d4"
                emissive="#ffd27a"
                emissiveIntensity={0.5}
                side={2}
              />
            </mesh>
          </group>
        );

      case "chandelier":
        return (
          <group>
            <mesh position={[0, h * 0.5, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[w * 0.42, 0.08, 12, 32]} />
              <meshStandardMaterial
                color="#f8be38"
                emissive="#ffd166"
                emissiveIntensity={0.85}
                metalness={0.85}
                roughness={0.2}
              />
            </mesh>
            <pointLight position={[0, -0.4, 0]} intensity={16} distance={22} decay={2} color="#ffe7c2" />
          </group>
        );

      case "pendant-light":
        return (
          <group>
            <mesh position={[0, h * 0.72, 0]}>
              <cylinderGeometry args={[0.03, 0.03, h * 0.55, 8]} />
              <meshStandardMaterial color="#3c3430" metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh position={[0, h * 0.35, 0]} castShadow>
              <coneGeometry args={[w * 0.45, h * 0.45, 20, 1, true]} />
              <meshStandardMaterial
                color={item.color}
                emissive="#ffcf70"
                emissiveIntensity={0.55}
                metalness={0.75}
                roughness={0.25}
                side={2}
              />
            </mesh>
            <pointLight position={[0, h * 0.2, 0]} intensity={10} distance={14} decay={2} color="#ffe4b5" />
          </group>
        );

      case "ceiling-light":
      case "spotlight":
        return (
          <group>
            <mesh position={[0, h * 0.5, 0]}>
              <cylinderGeometry args={[w * 0.45, w * 0.48, h, 24]} />
              <meshStandardMaterial
                color="#fff6df"
                emissive="#ffe29c"
                emissiveIntensity={1.1}
                roughness={0.2}
              />
            </mesh>
            <pointLight
              position={[0, -0.4, 0]}
              intensity={item.shape === "spotlight" ? 12 : 18}
              distance={item.shape === "spotlight" ? 14 : 24}
              decay={2}
              color="#fff0cc"
            />
          </group>
        );

      case "wall-light":
        return (
          <group>
            <mesh position={[0, h * 0.5, -d * 0.25]}>
              <boxGeometry args={[w * 0.7, h * 0.85, 0.14]} />
              <meshStandardMaterial color="#f8be38" metalness={0.85} roughness={0.25} />
            </mesh>
            <mesh position={[0, h * 0.5, 0.06]}>
              <cylinderGeometry args={[w * 0.26, w * 0.26, h * 0.65, 16]} />
              <meshStandardMaterial color="#fff3d4" emissive="#ffd166" emissiveIntensity={0.95} />
            </mesh>
            <pointLight position={[0, h * 0.5, 0.5]} intensity={8} distance={12} decay={2} color="#ffdfa0" />
          </group>
        );

      case "led-strip":
        return (
          <group>
            <mesh position={[0, h * 0.5, 0]}>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial
                color="#fff6db"
                emissive="#ffd682"
                emissiveIntensity={1.4}
              />
            </mesh>
            <pointLight position={[0, 0.2, 0.2]} intensity={8} distance={12} decay={2} color="#ffe7b5" />
          </group>
        );

      case "kitchen-counter":
        return (
          <group>
            <mesh position={[0, h * 0.46, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, h * 0.92, d]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[0, h * 0.96, 0]} castShadow receiveShadow>
              <boxGeometry args={[w + 0.12, h * 0.08, d + 0.12]} />
              <meshStandardMaterial color="#F0EDE8" roughness={0.22} metalness={0.08} />
            </mesh>
          </group>
        );

      case "sink":
        return (
          <group>
            <mesh position={[0, h * 0.46, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, h * 0.92, d]} />
              <meshStandardMaterial color="#E6E2DC" roughness={0.45} />
            </mesh>
            <mesh position={[0, h * 0.94, 0]}>
              <boxGeometry args={[w * 0.72, 0.16, d * 0.65]} />
              <meshStandardMaterial color="#9BA3AB" metalness={0.85} roughness={0.22} />
            </mesh>
            {/* Faucet neck */}
            <mesh position={[0, h + 0.35, -d * 0.28]}>
              <cylinderGeometry args={[0.05, 0.06, 0.7, 10]} />
              <meshStandardMaterial color="#d4a238" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        );

      case "hob":
        return (
          <group>
            <mesh position={[0, h * 0.5, 0]} castShadow>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial color="#18181b" roughness={0.18} metalness={0.5} />
            </mesh>
            {[
              [-w * 0.24, -d * 0.22],
              [w * 0.24, -d * 0.22],
              [-w * 0.24, d * 0.22],
              [w * 0.24, d * 0.22],
            ].map(([bx, bz], i) => (
              <mesh key={i} position={[bx, h + 0.02, bz]}>
                <cylinderGeometry args={[0.24, 0.26, 0.05, 16]} />
                <meshStandardMaterial color="#3c3a3e" metalness={0.8} roughness={0.35} />
              </mesh>
            ))}
          </group>
        );

      case "chimney":
        return (
          <group>
            <mesh position={[0, h * 0.12, 0]} castShadow>
              <boxGeometry args={[w, h * 0.24, d]} />
              <meshStandardMaterial color="#3D3A3E" metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh position={[0, h * 0.62, 0]} castShadow>
              <boxGeometry args={[w * 0.38, h * 0.76, d * 0.42]} />
              <meshStandardMaterial color="#8A9096" metalness={0.82} roughness={0.28} />
            </mesh>
          </group>
        );

      case "oven":
        return (
          <group>
            <mesh position={[0, h * 0.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial color="#2b292d" metalness={0.7} roughness={0.32} />
            </mesh>
            <mesh position={[0, h * 0.46, d * 0.51]}>
              <boxGeometry args={[w * 0.82, h * 0.56, 0.06]} />
              <meshStandardMaterial color="#121215" roughness={0.12} metalness={0.5} />
            </mesh>
            <mesh position={[0, h * 0.8, d * 0.54]}>
              <boxGeometry args={[w * 0.65, 0.08, 0.08]} />
              <meshStandardMaterial color="#cfd4d9" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        );

      case "shower":
        return (
          <group>
            <mesh position={[0, 0.08, 0]} receiveShadow>
              <boxGeometry args={[w, 0.16, d]} />
              <meshStandardMaterial color="#E8E4DF" roughness={0.35} />
            </mesh>
            <mesh position={[-w / 2 + 0.04, h * 0.5, 0]}>
              <boxGeometry args={[0.08, h, d]} />
              <meshPhysicalMaterial color="#BFD8EF" transparent opacity={0.28} roughness={0.08} />
            </mesh>
            <mesh position={[0, h * 0.5, d / 2 - 0.04]}>
              <boxGeometry args={[w, h, 0.08]} />
              <meshPhysicalMaterial color="#BFD8EF" transparent opacity={0.28} roughness={0.08} />
            </mesh>
            <mesh position={[0, h - 0.4, -d * 0.35]}>
              <cylinderGeometry args={[0.25, 0.3, 0.08, 16]} />
              <meshStandardMaterial color="#bfc6cc" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        );

      case "mirror":
        return (
          <mesh position={[0, h * 0.5, 0]} castShadow>
            <boxGeometry args={[w, h, Math.max(0.08, d)]} />
            <meshStandardMaterial
              color="#DCEBFA"
              emissive="#bfd8ef"
              emissiveIntensity={0.22}
              metalness={0.88}
              roughness={0.08}
            />
          </mesh>
        );

      case "faucet":
        return (
          <group>
            <mesh position={[0, h * 0.45, 0]}>
              <cylinderGeometry args={[0.08, 0.12, h * 0.9, 12]} />
              <meshStandardMaterial {...matProps} metalness={0.92} roughness={0.2} />
            </mesh>
            <mesh position={[0, h * 0.85, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.36, 10]} />
              <meshStandardMaterial {...matProps} metalness={0.92} roughness={0.2} />
            </mesh>
          </group>
        );

      case "person-standing":
      case "person-walking":
        return (
          <group>
            {/* Head */}
            <mesh position={[0, h * 0.9, 0]} castShadow>
              <sphereGeometry args={[h * 0.075, 16, 16]} />
              <meshStandardMaterial color="#d8a888" roughness={0.75} />
            </mesh>
            {/* Torso */}
            <mesh position={[0, h * 0.65, 0]} castShadow>
              <capsuleGeometry args={[w * 0.2, h * 0.28, 6, 12]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {/* Arms */}
            <mesh
              position={[-w * 0.28, h * 0.62, item.shape === "person-walking" ? 0.15 : 0]}
              rotation={[item.shape === "person-walking" ? 0.35 : 0, 0, 0.12]}
              castShadow
            >
              <capsuleGeometry args={[0.1, h * 0.24, 4, 8]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh
              position={[w * 0.28, h * 0.62, item.shape === "person-walking" ? -0.15 : 0]}
              rotation={[item.shape === "person-walking" ? -0.35 : 0, 0, -0.12]}
              castShadow
            >
              <capsuleGeometry args={[0.1, h * 0.24, 4, 8]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {/* Legs */}
            <mesh
              position={[-w * 0.12, h * 0.24, item.shape === "person-walking" ? -0.2 : 0]}
              rotation={[item.shape === "person-walking" ? -0.28 : 0, 0, 0]}
              castShadow
            >
              <capsuleGeometry args={[0.12, h * 0.32, 4, 8]} />
              <meshStandardMaterial color="#2f3238" roughness={0.85} />
            </mesh>
            <mesh
              position={[w * 0.12, h * 0.24, item.shape === "person-walking" ? 0.2 : 0]}
              rotation={[item.shape === "person-walking" ? 0.28 : 0, 0, 0]}
              castShadow
            >
              <capsuleGeometry args={[0.12, h * 0.32, 4, 8]} />
              <meshStandardMaterial color="#2f3238" roughness={0.85} />
            </mesh>
          </group>
        );

      case "person-seated":
        return (
          <group>
            <mesh position={[0, h * 0.84, -0.2]} castShadow>
              <sphereGeometry args={[h * 0.1, 14, 14]} />
              <meshStandardMaterial color="#d8a888" roughness={0.75} />
            </mesh>
            <mesh position={[0, h * 0.56, -0.2]} castShadow>
              <capsuleGeometry args={[w * 0.2, h * 0.26, 6, 10]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[0, h * 0.35, 0.25]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <boxGeometry args={[w * 0.5, 0.75, 0.32]} />
              <meshStandardMaterial color="#2f3238" roughness={0.85} />
            </mesh>
            <mesh position={[-w * 0.15, h * 0.18, 0.58]} castShadow>
              <cylinderGeometry args={[0.12, 0.1, h * 0.36, 8]} />
              <meshStandardMaterial color="#2f3238" roughness={0.85} />
            </mesh>
            <mesh position={[w * 0.15, h * 0.18, 0.58]} castShadow>
              <cylinderGeometry args={[0.12, 0.1, h * 0.36, 8]} />
              <meshStandardMaterial color="#2f3238" roughness={0.85} />
            </mesh>
          </group>
        );

      case "person-lying":
        return (
          <group>
            {/* Head on pillow side */}
            <mesh position={[0, h * 0.48, -d * 0.38]} castShadow>
              <sphereGeometry args={[h * 0.34, 16, 16]} />
              <meshStandardMaterial color="#d8a888" roughness={0.75} />
            </mesh>
            {/* Torso horizontal */}
            <mesh position={[0, h * 0.38, -d * 0.08]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <capsuleGeometry args={[w * 0.22, d * 0.34, 6, 12]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {/* Legs stretched horizontally */}
            <mesh position={[-w * 0.14, h * 0.3, d * 0.26]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <capsuleGeometry args={[0.14, d * 0.36, 4, 8]} />
              <meshStandardMaterial color="#2f3238" roughness={0.85} />
            </mesh>
            <mesh position={[w * 0.14, h * 0.3, d * 0.26]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <capsuleGeometry args={[0.14, d * 0.36, 4, 8]} />
              <meshStandardMaterial color="#2f3238" roughness={0.85} />
            </mesh>
          </group>
        );

      case "car-sedan":
      case "car-suv": {
        const isSuv = item.shape === "car-suv";
        return (
          <group>
            {/* Lower Body */}
            <mesh position={[0, h * 0.32, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, h * 0.42, d]} />
              <meshStandardMaterial {...matProps} roughness={0.22} metalness={0.75} />
            </mesh>
            {/* Cabin */}
            <mesh position={[0, h * 0.68, isSuv ? -d * 0.04 : -d * 0.02]} castShadow>
              <boxGeometry args={[w * 0.88, isSuv ? h * 0.44 : h * 0.36, isSuv ? d * 0.66 : d * 0.5]} />
              <meshStandardMaterial {...matProps} roughness={0.22} metalness={0.75} />
            </mesh>
            {/* Glass Windshield / Cabin Band */}
            <mesh position={[0, h * 0.69, isSuv ? -d * 0.04 : -d * 0.02]}>
              <boxGeometry args={[w * 0.9, isSuv ? h * 0.28 : h * 0.24, isSuv ? d * 0.6 : d * 0.44]} />
              <meshPhysicalMaterial color="#1f2c38" roughness={0.08} metalness={0.4} transparent opacity={0.82} />
            </mesh>
            {/* Headlights */}
            {[-w * 0.32, w * 0.32].map((hx, i) => (
              <mesh key={i} position={[hx, h * 0.34, d / 2 + 0.03]}>
                <boxGeometry args={[w * 0.2, 0.24, 0.08]} />
                <meshStandardMaterial color="#fff8e0" emissive="#ffe9a6" emissiveIntensity={0.8} />
              </mesh>
            ))}
            {/* Wheels */}
            {[
              [-w * 0.48, -d * 0.32],
              [w * 0.48, -d * 0.32],
              [-w * 0.48, d * 0.32],
              [w * 0.48, d * 0.32],
            ].map(([wx, wz], i) => (
              <mesh key={i} position={[wx, h * 0.16, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[h * 0.16, h * 0.16, 0.5, 16]} />
                <meshStandardMaterial color="#1b1b1e" roughness={0.9} />
              </mesh>
            ))}
          </group>
        );
      }

      case "motorcycle":
        return (
          <group>
            <mesh position={[0, h * 0.5, 0]} castShadow>
              <boxGeometry args={[w * 0.34, h * 0.36, d * 0.62]} />
              <meshStandardMaterial {...matProps} roughness={0.25} metalness={0.82} />
            </mesh>
            <mesh position={[0, h * 0.72, d * 0.24]}>
              <boxGeometry args={[w * 0.78, 0.14, 0.14]} />
              <meshStandardMaterial color="#333338" metalness={0.85} roughness={0.25} />
            </mesh>
            {[-d * 0.34, d * 0.34].map((wz, i) => (
              <mesh key={i} position={[0, h * 0.24, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[h * 0.24, h * 0.24, 0.34, 16]} />
                <meshStandardMaterial color="#18181b" roughness={0.9} />
              </mesh>
            ))}
          </group>
        );

      case "parking-bay":
        return (
          <group>
            <mesh position={[0, 0.04, 0]} receiveShadow>
              <boxGeometry args={[w, 0.08, d]} />
              <meshStandardMaterial color={item.color} roughness={0.88} />
            </mesh>
            <mesh position={[-w / 2 + 0.18, 0.09, 0]}>
              <boxGeometry args={[0.22, 0.02, d * 0.92]} />
              <meshStandardMaterial color="#f8be38" roughness={0.6} />
            </mesh>
            <mesh position={[w / 2 - 0.18, 0.09, 0]}>
              <boxGeometry args={[0.22, 0.02, d * 0.92]} />
              <meshStandardMaterial color="#f8be38" roughness={0.6} />
            </mesh>
          </group>
        );

      case "stair-straight":
      case "stair-floating": {
        const steps = 12;
        const rise = h / steps;
        const tread = d / steps;
        return (
          <group>
            {Array.from({ length: steps }, (_, i) => (
              <mesh
                key={i}
                position={[0, rise * (i + 0.5), -d / 2 + tread * (i + 0.5)]}
                castShadow
                receiveShadow
              >
                <boxGeometry
                  args={[
                    w,
                    item.shape === "stair-floating" ? 0.22 : rise,
                    tread * (item.shape === "stair-floating" ? 1.08 : 1),
                  ]}
                />
                <meshStandardMaterial {...matProps} />
              </mesh>
            ))}
            {/* Handrail */}
            <mesh
              position={[w / 2 - 0.08, h / 2 + 2.8, 0]}
              rotation={[-Math.atan2(h, d), 0, 0]}
            >
              <boxGeometry args={[0.1, 0.12, Math.hypot(h, d)]} />
              <meshStandardMaterial color="#3d3236" metalness={0.7} roughness={0.35} />
            </mesh>
          </group>
        );
      }

      case "stair-l": {
        const steps = 6;
        const rise = h / (steps * 2);
        return (
          <group>
            {Array.from({ length: steps }, (_, i) => (
              <mesh
                key={`a-${i}`}
                position={[-w * 0.25, rise * (i + 0.5), -d / 2 + (d * 0.65 * (i + 0.5)) / steps]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[w * 0.48, rise, (d * 0.65) / steps]} />
                <meshStandardMaterial {...matProps} />
              </mesh>
            ))}
            {/* Landing */}
            <mesh position={[-w * 0.25, h * 0.5, d * 0.28]} castShadow receiveShadow>
              <boxGeometry args={[w * 0.5, rise, d * 0.36]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {Array.from({ length: steps }, (_, i) => (
              <mesh
                key={`b-${i}`}
                position={[
                  (w * 0.48 * (i + 0.5)) / steps,
                  h * 0.5 + rise * (i + 0.5),
                  d * 0.28,
                ]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[(w * 0.5) / steps, rise, d * 0.36]} />
                <meshStandardMaterial {...matProps} />
              </mesh>
            ))}
          </group>
        );
      }

      case "stair-u": {
        const steps = 6;
        const rise = h / (steps * 2);
        return (
          <group>
            {Array.from({ length: steps }, (_, i) => (
              <mesh
                key={`u1-${i}`}
                position={[-w * 0.26, rise * (i + 0.5), -d * 0.4 + (d * 0.55 * i) / steps]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[w * 0.44, rise, (d * 0.58) / steps]} />
                <meshStandardMaterial {...matProps} />
              </mesh>
            ))}
            <mesh position={[0, h * 0.5, d * 0.28]} castShadow receiveShadow>
              <boxGeometry args={[w * 0.96, rise, d * 0.32]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {Array.from({ length: steps }, (_, i) => (
              <mesh
                key={`u2-${i}`}
                position={[w * 0.26, h * 0.5 + rise * (i + 0.5), d * 0.08 - (d * 0.55 * i) / steps]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[w * 0.44, rise, (d * 0.58) / steps]} />
                <meshStandardMaterial {...matProps} />
              </mesh>
            ))}
          </group>
        );
      }

      case "ceiling-fan":
        return (
          <group>
            {/* Downrod & canopy */}
            <mesh position={[0, h * 0.78, 0]}>
              <cylinderGeometry args={[0.08, 0.08, h * 0.45, 10]} />
              <meshStandardMaterial {...matProps} metalness={0.8} roughness={0.28} />
            </mesh>
            {/* Hub */}
            <mesh position={[0, h * 0.48, 0]} castShadow>
              <cylinderGeometry args={[0.42, 0.36, 0.28, 20]} />
              <meshStandardMaterial {...matProps} metalness={0.78} roughness={0.25} />
            </mesh>
            {/* 3 Blades */}
            {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, i) => (
              <group key={i} position={[0, h * 0.48, 0]} rotation={[0, ang, 0]}>
                <mesh position={[w * 0.26, 0, 0]} castShadow>
                  <boxGeometry args={[w * 0.44, 0.06, 0.38]} />
                  <meshStandardMaterial {...matProps} />
                </mesh>
              </group>
            ))}
          </group>
        );

      case "ac-split":
        return (
          <group>
            <mesh position={[0, h * 0.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial color={item.color} roughness={0.26} metalness={0.12} />
            </mesh>
            <mesh position={[0, h * 0.16, d * 0.48]}>
              <boxGeometry args={[w * 0.9, 0.14, 0.08]} />
              <meshStandardMaterial color="#2b292d" roughness={0.5} />
            </mesh>
            <mesh position={[w * 0.36, h * 0.72, d * 0.51]}>
              <boxGeometry args={[0.36, 0.14, 0.04]} />
              <meshStandardMaterial color="#67b3ff" emissive="#67b3ff" emissiveIntensity={0.6} />
            </mesh>
          </group>
        );

      case "ac-outdoor":
        return (
          <group>
            <mesh position={[0, h * 0.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial color={item.color} roughness={0.5} metalness={0.55} />
            </mesh>
            <mesh position={[-w * 0.15, h * 0.5, d * 0.51]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[h * 0.34, h * 0.34, 0.08, 20]} />
              <meshStandardMaterial color="#2c2a2e" roughness={0.6} metalness={0.6} />
            </mesh>
          </group>
        );

      case "switchboard":
      case "socket":
        return (
          <group>
            <mesh position={[0, h * 0.5, 0]} castShadow>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial color={item.color} roughness={0.25} />
            </mesh>
            <mesh position={[0, h * 0.5, d * 0.52]}>
              <boxGeometry args={[w * 0.68, h * 0.55, 0.04]} />
              <meshStandardMaterial color="#9aa0a6" roughness={0.35} metalness={0.3} />
            </mesh>
          </group>
        );

      case "window-screen":
        return (
          <mesh position={[0, h * 0.5, 0]}>
            <boxGeometry args={[w, h, Math.max(0.08, d)]} />
            <meshStandardMaterial
              color={item.color}
              transparent
              opacity={0.38}
              roughness={0.75}
              metalness={0.35}
            />
          </mesh>
        );

      case "window-blinds":
        return (
          <group>
            {Array.from({ length: 12 }, (_, i) => (
              <mesh key={i} position={[0, (i + 0.5) * (h / 12), 0]} rotation={[0.25, 0, 0]}>
                <boxGeometry args={[w, 0.08, Math.max(0.18, d)]} />
                <meshStandardMaterial color={item.color} roughness={0.55} />
              </mesh>
            ))}
          </group>
        );

      case "curtains":
        return (
          <group>
            {/* Curtain rod */}
            <mesh position={[0, h - 0.12, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.06, 0.06, w + 0.4, 12]} />
              <meshStandardMaterial color="#f8be38" metalness={0.85} roughness={0.25} />
            </mesh>
            {/* Left & Right draped panels */}
            {[-w * 0.36, w * 0.36].map((cx, i) => (
              <mesh key={i} position={[cx, h * 0.49, 0]} castShadow receiveShadow>
                <boxGeometry args={[w * 0.28, h * 0.96, Math.max(0.32, d)]} />
                <meshStandardMaterial {...matProps} roughness={0.9} />
              </mesh>
            ))}
          </group>
        );

      case "stair-spiral": {
        const steps = 14;
        const rise = h / steps;
        const r = Math.min(w, d) * 0.46;
        return (
          <group>
            <mesh position={[0, h / 2, 0]} castShadow>
              <cylinderGeometry args={[0.32, 0.36, h, 16]} />
              <meshStandardMaterial color="#3d3236" metalness={0.8} roughness={0.3} />
            </mesh>
            {Array.from({ length: steps }, (_, i) => {
              const ang = (i / steps) * Math.PI * 2.2;
              return (
                <group
                  key={i}
                  position={[0, rise * (i + 0.5), 0]}
                  rotation={[0, ang, 0]}
                >
                  <mesh position={[r * 0.5, 0, 0]} castShadow receiveShadow>
                    <boxGeometry args={[r, 0.16, r * 0.42]} />
                    <meshStandardMaterial {...matProps} />
                  </mesh>
                </group>
              );
            })}
          </group>
        );
      }

      case "toilet-wall-hung":
        return (
          <group>
            {/* Concealed wall cistern plate */}
            <mesh position={[0, h * 0.85, -d / 2 + 0.06]} castShadow>
              <boxGeometry args={[w * 0.62, 0.55, 0.08]} />
              <meshStandardMaterial color="#d4d4d8" metalness={0.75} roughness={0.22} />
            </mesh>
            {/* Dual flush buttons */}
            <mesh position={[-0.1, h * 0.85, -d / 2 + 0.11]}>
              <boxGeometry args={[0.14, 0.22, 0.02]} />
              <meshStandardMaterial color="#f4f4f5" metalness={0.85} roughness={0.18} />
            </mesh>
            <mesh position={[0.1, h * 0.85, -d / 2 + 0.11]}>
              <boxGeometry args={[0.1, 0.22, 0.02]} />
              <meshStandardMaterial color="#f4f4f5" metalness={0.85} roughness={0.18} />
            </mesh>
            {/* Floating rimless bowl */}
            <mesh position={[0, h * 0.45, 0.08]} castShadow receiveShadow>
              <boxGeometry args={[w * 0.82, h * 0.55, d * 0.82]} />
              <meshStandardMaterial {...matProps} roughness={0.12} metalness={0.05} />
            </mesh>
            {/* Front curved rim */}
            <mesh position={[0, h * 0.48, d * 0.34]} castShadow>
              <cylinderGeometry args={[w * 0.4, w * 0.34, h * 0.48, 18]} />
              <meshStandardMaterial {...matProps} roughness={0.12} metalness={0.05} />
            </mesh>
            {/* Soft-close seat lid */}
            <mesh position={[0, h * 0.74, 0.12]} castShadow>
              <boxGeometry args={[w * 0.76, 0.07, d * 0.74]} />
              <meshStandardMaterial color="#ffffff" roughness={0.1} />
            </mesh>
          </group>
        );

      case "toilet-one-piece":
        return (
          <group>
            {/* Seamless skirted base */}
            <mesh position={[0, h * 0.32, 0.05]} castShadow receiveShadow>
              <boxGeometry args={[w * 0.86, h * 0.64, d * 0.88]} />
              <meshStandardMaterial {...matProps} roughness={0.14} />
            </mesh>
            {/* Rounded bowl front */}
            <mesh position={[0, h * 0.36, d * 0.3]} castShadow>
              <cylinderGeometry args={[w * 0.44, w * 0.4, h * 0.66, 20]} />
              <meshStandardMaterial {...matProps} roughness={0.14} />
            </mesh>
            {/* Integrated low-profile cistern */}
            <mesh position={[0, h * 0.74, -d * 0.28]} castShadow receiveShadow>
              <boxGeometry args={[w * 0.88, h * 0.52, d * 0.38]} />
              <meshStandardMaterial {...matProps} roughness={0.14} />
            </mesh>
            {/* Chrome top flush button */}
            <mesh position={[0, h + 0.02, -d * 0.28]}>
              <cylinderGeometry args={[0.14, 0.14, 0.05, 16]} />
              <meshStandardMaterial color="#d4d4d8" metalness={0.9} roughness={0.15} />
            </mesh>
            {/* Seat cover */}
            <mesh position={[0, h * 0.66, d * 0.14]} castShadow>
              <cylinderGeometry args={[w * 0.42, w * 0.42, 0.08, 20]} />
              <meshStandardMaterial color="#fcfcfa" roughness={0.12} />
            </mesh>
          </group>
        );

      case "toilet-traditional":
        return (
          <group>
            {/* Pedestal foot */}
            <mesh position={[0, h * 0.16, 0.1]} castShadow receiveShadow>
              <cylinderGeometry args={[w * 0.26, w * 0.36, h * 0.32, 16]} />
              <meshStandardMaterial {...matProps} roughness={0.2} />
            </mesh>
            {/* Classic bowl */}
            <mesh position={[0, h * 0.4, 0.16]} castShadow receiveShadow>
              <cylinderGeometry args={[w * 0.46, w * 0.3, h * 0.32, 18]} />
              <meshStandardMaterial {...matProps} roughness={0.2} />
            </mesh>
            {/* Seat ring + lid */}
            <mesh position={[0, h * 0.57, 0.16]} castShadow>
              <cylinderGeometry args={[w * 0.44, w * 0.44, 0.09, 18]} />
              <meshStandardMaterial color="#ebe6dd" roughness={0.25} />
            </mesh>
            {/* Elevated cistern tank */}
            <mesh position={[0, h * 0.72, -d * 0.32]} castShadow receiveShadow>
              <boxGeometry args={[w * 0.92, h * 0.54, d * 0.32]} />
              <meshStandardMaterial {...matProps} roughness={0.2} />
            </mesh>
            {/* Tank crown lid */}
            <mesh position={[0, h * 0.99, -d * 0.32]} castShadow>
              <boxGeometry args={[w * 0.98, 0.1, d * 0.38]} />
              <meshStandardMaterial {...matProps} roughness={0.18} />
            </mesh>
            {/* Side brass flush lever */}
            <mesh position={[w * 0.48, h * 0.86, -d * 0.22]} rotation={[0, 0, -0.35]}>
              <boxGeometry args={[0.18, 0.05, 0.05]} />
              <meshStandardMaterial color="#e2b13c" metalness={0.92} roughness={0.2} />
            </mesh>
          </group>
        );

      case "pillar-classical":
      case "pillar-column": {
        const isGrand = item.shape === "pillar-column";
        const rTop = Math.min(w, d) * (isGrand ? 0.32 : 0.34);
        const rBot = Math.min(w, d) * (isGrand ? 0.42 : 0.37);
        return (
          <group>
            {/* Square plinth base */}
            <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, 0.56, d]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {/* Base torus molding */}
            <mesh position={[0, 0.68, 0]} castShadow>
              <cylinderGeometry args={[rBot * 1.15, rBot * 1.25, 0.28, 24]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {/* Main shaft */}
            <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[rTop, rBot, h - 1.5, isGrand ? 24 : 14]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {/* Fluting ridges */}
            {Array.from({ length: 8 }, (_, i) => {
              const ang = (i / 8) * Math.PI * 2;
              return (
                <mesh
                  key={i}
                  position={[
                    Math.cos(ang) * ((rTop + rBot) * 0.48),
                    h / 2,
                    Math.sin(ang) * ((rTop + rBot) * 0.48),
                  ]}
                >
                  <boxGeometry args={[0.06, h - 1.8, 0.06]} />
                  <meshStandardMaterial color="#dfd8cc" roughness={0.4} />
                </mesh>
              );
            })}
            {/* Capital neck */}
            <mesh position={[0, h - 0.62, 0]} castShadow>
              <cylinderGeometry args={[rTop * 1.32, rTop * 1.05, 0.34, 24]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {/* Capital abacus */}
            <mesh position={[0, h - 0.24, 0]} castShadow receiveShadow>
              <boxGeometry args={[w * 1.06, 0.48, d * 1.06]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
          </group>
        );
      }

      case "pillar-modern":
      case "pillar-square":
        return (
          <group>
            {/* Optional base reveal */}
            <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
              <boxGeometry args={[w * 1.08, 0.36, d * 1.08]} />
              <meshStandardMaterial color="#4a4846" roughness={0.55} />
            </mesh>
            {/* Clean rectangular shaft */}
            <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[w * 0.88, h - 0.36, d * 0.88]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {/* Modern accent band */}
            {item.shape === "pillar-modern" && (
              <mesh position={[0, h * 0.52, 0]}>
                <boxGeometry args={[w * 0.92, 0.22, d * 0.92]} />
                <meshStandardMaterial color="#f8be38" metalness={0.85} roughness={0.25} />
              </mesh>
            )}
            {/* Top collar */}
            <mesh position={[0, h - 0.16, 0]} castShadow>
              <boxGeometry args={[w * 1.06, 0.32, d * 1.06]} />
              <meshStandardMaterial color="#4a4846" roughness={0.55} />
            </mesh>
          </group>
        );

      case "pillar-decorative":
        return (
          <group>
            <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, 0.7, d]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[0, 0.85, 0]} castShadow>
              <boxGeometry args={[w * 0.9, 0.35, d * 0.9]} />
              <meshStandardMaterial color="#d8c39e" roughness={0.35} />
            </mesh>
            <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[w * 0.76, h - 1.9, d * 0.76]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {/* Decorative recessed trim bands */}
            {[h * 0.28, h * 0.72].map((yPos, idx) => (
              <mesh key={idx} position={[0, yPos, 0]}>
                <boxGeometry args={[w * 0.84, 0.18, d * 0.84]} />
                <meshStandardMaterial color="#e2b13c" metalness={0.78} roughness={0.28} />
              </mesh>
            ))}
            <mesh position={[0, h - 0.8, 0]} castShadow>
              <boxGeometry args={[w * 0.92, 0.36, d * 0.92]} />
              <meshStandardMaterial color="#d8c39e" roughness={0.35} />
            </mesh>
            <mesh position={[0, h - 0.3, 0]} castShadow receiveShadow>
              <boxGeometry args={[w * 1.08, 0.6, d * 1.08]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
          </group>
        );

      case "pillar-round":
        return (
          <group>
            <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[Math.min(w, d) * 0.48, Math.min(w, d) * 0.52, 0.44, 28]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[Math.min(w, d) * 0.42, Math.min(w, d) * 0.42, h - 0.6, 28]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[0, h - 0.22, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[Math.min(w, d) * 0.52, Math.min(w, d) * 0.48, 0.44, 28]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
          </group>
        );

      case "plant":
        return (
          <group>
            <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[w * 0.36, w * 0.28, 1.3, 18]} />
              <meshStandardMaterial color="#d8cfc4" roughness={0.75} />
            </mesh>
            <mesh position={[0, 1.9, 0]} castShadow>
              <cylinderGeometry args={[0.07, 0.1, 1.4, 8]} />
              <meshStandardMaterial color="#5b4636" roughness={0.9} />
            </mesh>
            <mesh position={[0, 3.0, 0]} castShadow>
              <dodecahedronGeometry args={[w * 0.48, 0]} />
              <meshStandardMaterial color={item.color || "#4A6B4A"} roughness={0.82} />
            </mesh>
            <mesh position={[0.25, 2.55, 0.2]} castShadow>
              <dodecahedronGeometry args={[w * 0.32, 0]} />
              <meshStandardMaterial color="#5a7f56" roughness={0.82} />
            </mesh>
          </group>
        );

      case "bathtub":
        return (
          <group>
            <mesh position={[0, h * 0.48, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, h * 0.95, d]} />
              <meshStandardMaterial {...matProps} roughness={0.18} />
            </mesh>
            <mesh position={[0, h * 0.92, 0]}>
              <boxGeometry args={[w * 0.84, 0.14, d * 0.78]} />
              <meshStandardMaterial color="#bfd8ef" roughness={0.1} metalness={0.15} />
            </mesh>
          </group>
        );

      default:
        return (
          <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial {...matProps} />
          </mesh>
        );
    }
  };

  const commitTransformFromRef = () => {
    const grp = groupRef.current;
    if (!grp || !onCommitTransform) return;

    const newW = Math.max(0.4, Number((w * Math.abs(grp.scale.x)).toFixed(2)));
    const newH = Math.max(0.1, Number((h * Math.abs(grp.scale.y)).toFixed(2)));
    const newD = Math.max(0.4, Number((d * Math.abs(grp.scale.z)).toFixed(2)));
    const newX = Number((grp.position.x - roomOriginX - newW / 2).toFixed(2));
    const newY = Number((grp.position.z - roomOriginZ - newD / 2).toFixed(2));
    const newZ = Math.max(0, Number(grp.position.y.toFixed(2)));
    const deg = Number((((-grp.rotation.y * 180) / Math.PI) % 360 + 360) % 360);

    // Reset local scale back to 1 because dimensions are persisted on the item itself
    grp.scale.set(1, 1, 1);

    onCommitTransform(item.id, {
      x: newX,
      y: newY,
      z: newZ,
      width: newW,
      height: newD,
      elevationHeight: newH,
      rotation: Math.round(deg),
    });
  };

  return (
    <>
      <group
        ref={groupRef}
        position={[cx, cy, cz]}
        rotation={[0, rotY, 0]}
        scale={[item.flipX ? -1 : 1, 1, item.flipY ? -1 : 1]}
        onPointerDown={(event) => {
          if (isEditing || item.locked || event.button !== 0) return;
          event.stopPropagation();
          onSelect(item.id, event.shiftKey || event.ctrlKey || event.metaKey);
          if (onStartDirectDrag) {
            onStartDirectDrag(item.id, event.point.x - cx, event.point.z - cz);
          }
        }}
        onClick={(event) => {
          event.stopPropagation();
          onSelect(item.id, event.shiftKey || event.ctrlKey || event.metaKey);
        }}
        onDoubleClick={(event) => {
          event.stopPropagation();
          onDoubleClick?.(item.id);
        }}
      >
        {renderShape()}
        {isSelected && (
          <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[Math.max(w, d) * 0.56, Math.max(w, d) * 0.62, 32]} />
            <meshBasicMaterial color={isEditing ? "#67b3ff" : "#f8be38"} />
          </mesh>
        )}
      </group>

      {isEditing && !item.locked && groupRef.current && (
        <TransformControls
          object={groupRef.current}
          mode={transformMode}
          onMouseDown={() => onDraggingChange?.(true)}
          onMouseUp={() => {
            onDraggingChange?.(false);
            commitTransformFromRef();
          }}
        />
      )}
    </>
  );
});
