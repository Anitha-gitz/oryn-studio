import { useMemo } from "react";
import * as THREE from "three";
import type { RoofStyle } from "../types/design.types";

interface RoofMesh3DProps {
  style: RoofStyle;
  color: string;
  rise: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  baseY: number;
}

/**
 * Generates accurate 3D architectural roof geometry covering the building footprint:
 * - flat: parapet slab with gold fascia trim
 * - gable: extruded triangular ridge roof with overhangs
 * - hip: 4-sloped pyramid/hip roof
 * - shed: modern single-slope roof
 */
export function RoofMesh3D({
  style,
  color,
  rise,
  minX,
  maxX,
  minZ,
  maxZ,
  baseY,
}: RoofMesh3DProps) {
  const overhang = 0.85;
  const w = Math.max(2, maxX - minX + overhang * 2);
  const d = Math.max(2, maxZ - minZ + overhang * 2);
  const cx = (minX + maxX) / 2;
  const cz = (minZ + maxZ) / 2;
  const h = Math.max(1.5, rise);

  const gableGeom = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-d / 2, 0);
    shape.lineTo(0, h);
    shape.lineTo(d / 2, 0);
    shape.closePath();
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: w,
      bevelEnabled: false,
    });
    geom.rotateY(Math.PI / 2);
    geom.translate(-w / 2, 0, 0);
    geom.computeVertexNormals();
    return geom;
  }, [w, d, h]);

  const shedGeom = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-d / 2, 0);
    shape.lineTo(-d / 2, h);
    shape.lineTo(d / 2, 0.2);
    shape.lineTo(d / 2, 0);
    shape.closePath();
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: w,
      bevelEnabled: false,
    });
    geom.rotateY(Math.PI / 2);
    geom.translate(-w / 2, 0, 0);
    geom.computeVertexNormals();
    return geom;
  }, [w, d, h]);

  const hipGeom = useMemo(() => {
    const hw = w / 2;
    const hd = d / 2;
    const ridgeHalf = Math.max(0, (w - d) / 2);
    const positions = new Float32Array([
      // Front slope
      -hw, 0, hd,   hw, 0, hd,   ridgeHalf, h, 0,
      -hw, 0, hd,   ridgeHalf, h, 0,   -ridgeHalf, h, 0,
      // Back slope
      hw, 0, -hd,   -hw, 0, -hd,   -ridgeHalf, h, 0,
      hw, 0, -hd,   -ridgeHalf, h, 0,   ridgeHalf, h, 0,
      // Left hip
      -hw, 0, -hd,  -hw, 0, hd,   -ridgeHalf, h, 0,
      // Right hip
      hw, 0, hd,    hw, 0, -hd,   ridgeHalf, h, 0,
    ]);
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geom.computeVertexNormals();
    return geom;
  }, [w, d, h]);

  if (style === "none") return null;

  return (
    <group position={[cx, baseY, cz]}>
      {style === "flat" && (
        <>
          <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, 0.5, d]} />
            <meshStandardMaterial color={color} roughness={0.78} />
          </mesh>
          {/* Gold fascia band */}
          <mesh position={[0, 0.52, d / 2 - 0.06]}>
            <boxGeometry args={[w, 0.14, 0.14]} />
            <meshStandardMaterial color="#f8be38" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.52, -d / 2 + 0.06]}>
            <boxGeometry args={[w, 0.14, 0.14]} />
            <meshStandardMaterial color="#f8be38" metalness={0.85} roughness={0.25} />
          </mesh>
        </>
      )}

      {style === "gable" && (
        <mesh geometry={gableGeom} castShadow receiveShadow>
          <meshStandardMaterial color={color} roughness={0.72} side={THREE.DoubleSide} />
        </mesh>
      )}

      {style === "shed" && (
        <mesh geometry={shedGeom} castShadow receiveShadow>
          <meshStandardMaterial color={color} roughness={0.72} side={THREE.DoubleSide} />
        </mesh>
      )}

      {style === "hip" && (
        <mesh geometry={hipGeom} castShadow receiveShadow>
          <meshStandardMaterial color={color} roughness={0.72} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}
