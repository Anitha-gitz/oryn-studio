import { Suspense, useMemo, useRef } from "react";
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

export function FurnitureModel3D({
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
        onPointerDown={(event) => {
          if (isEditing || item.locked || event.button !== 0) return;
          event.stopPropagation();
          onSelect(item.id, event.shiftKey);
          if (onStartDirectDrag) {
            onStartDirectDrag(item.id, event.point.x - cx, event.point.z - cz);
          }
        }}
        onClick={(event) => {
          event.stopPropagation();
          onSelect(item.id, event.shiftKey);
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
}
