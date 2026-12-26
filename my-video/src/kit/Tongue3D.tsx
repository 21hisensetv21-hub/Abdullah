import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { random } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { C } from "../theme";

/** Lesion sites, each 0 to 1. The tongue tip points at the viewer. */
export type Sites = {
  mrg?: number;
  hairy?: number;
  ohl?: number;
  geo?: number;
  /** Lateral borders and floor of the mouth in red. */
  risk?: number;
};

const ALONG = 190;
const AROUND = 150;
const smooth = THREE.MathUtils.smoothstep;

const round = (u: number, reach: number) => Math.pow(1 - Math.pow(1 - Math.min(u / reach, 1), 2.5), 1 / 2.5);

/** Point on the tongue: u runs tip to root, a runs around the cross-section (0 = right border, PI/2 = dorsum). */
const surface = (u: number, a: number) => {
  const nose = round(u, 0.42);
  const width = (1.12 + 0.3 * smooth(u, 0.2, 0.75)) * nose;
  const thick = 0.62 * round(u, 0.3) + 0.12 * u;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const x = width * Math.sign(cos) * Math.pow(Math.abs(cos), 0.82);
  const top = Math.max(0, sin);
  const groove = 0.085 * Math.exp(-((x / 0.09) ** 2)) * top * smooth(u, 0.12, 0.35) * (1 - smooth(u, 0.72, 0.9));
  const arch = 0.1 + 0.62 * Math.sin(Math.min(1, u * 0.92 + 0.06) * Math.PI * 0.72) - 0.5 * smooth(u, 0.78, 1);
  return new THREE.Vector3(x, arch + thick * sin * (sin > 0 ? 0.72 : 0.8) - groove, 2.35 - 4.7 * u);
};

const buildTongue = () => {
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= ALONG; i++) {
    for (let j = 0; j <= AROUND; j++) {
      const u = 0.0004 + (i / ALONG) * 0.9996;
      const p = surface(u, (j / AROUND) * Math.PI * 2);
      position.push(p.x, p.y, p.z);
      uv.push((j / AROUND) * 5, u * 5);
      if (i < ALONG && j < AROUND) {
        const k = i * (AROUND + 1) + j;
        index.push(k, k + AROUND + 1, k + 1, k + 1, k + AROUND + 1, k + AROUND + 2);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(position.length), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
};

const PATCHES = [
  { x: -0.55, u: 0.34, r: 0.36 },
  { x: 0.5, u: 0.42, r: 0.42 },
  { x: -0.35, u: 0.62, r: 0.45 },
  { x: 0.62, u: 0.68, r: 0.33 },
  { x: 0.02, u: 0.2, r: 0.26 },
];

const paint = (geometry: THREE.BufferGeometry, sites: Required<Sites>, drift: number) => {
  const color = geometry.getAttribute("color") as THREE.BufferAttribute;
  const position = geometry.getAttribute("position");
  const c = new THREE.Color();
  const dorsum = new THREE.Color("#E28A8C");
  const under = new THREE.Color("#C25A64");
  const red = new THREE.Color("#B3122E");
  const white = new THREE.Color("#FFFAF3");
  const brown = new THREE.Color("#6A4332");
  let n = 0;
  for (let i = 0; i <= ALONG; i++) {
    const u = i / ALONG;
    const side = smooth(u, 0.24, 0.36) * (1 - smooth(u, 0.74, 0.86));
    for (let j = 0; j <= AROUND; j++, n++) {
      const a = (j / AROUND) * Math.PI * 2;
      const sin = Math.sin(a);
      const x = position.getX(n);
      c.copy(under).lerp(dorsum, smooth(sin, -0.35, 0.35));
      const lateral = side * smooth(sin, -0.62, -0.3) * (1 - smooth(sin, 0.32, 0.6));
      if (sites.risk) c.lerp(red, lateral * sites.risk);
      if (sites.ohl) c.lerp(white, lateral * sites.ohl * (0.35 + 0.65 * smooth(Math.sin(u * 150 + sin * 1.4), -0.35, 0.5)));
      if (sin > 0) {
        if (sites.mrg) {
          const d = Math.hypot(x / 0.4, (u - 0.64) / 0.115);
          c.lerp(red, (1 - smooth(d, 0.86, 1.04)) * sites.mrg);
        }
        if (sites.hairy) c.lerp(brown, smooth(u, 0.56, 0.68) * smooth(sin, 0.45, 0.8) * sites.hairy * 0.9);
        if (sites.geo) {
          let d = 9;
          PATCHES.forEach((p, k) => {
            const px = p.x + Math.sin(drift * 0.9 + k * 1.7) * 0.1;
            const pu = p.u + Math.cos(drift * 0.8 + k * 2.1) * 0.02;
            const angle = Math.atan2((u - pu) * 4.7, x - px);
            const wobble = 1 + 0.16 * Math.sin(angle * 3 + k) + 0.08 * Math.sin(angle * 5 + k * 2);
            d = Math.min(d, Math.hypot(x - px, (u - pu) * 4.7) / (p.r * wobble));
          });
          c.lerp(red, (1 - smooth(d, 0.8, 0.9)) * 0.72 * sites.geo * smooth(sin, 0.1, 0.35));
          c.lerp(white, smooth(d, 0.8, 0.92) * (1 - smooth(d, 1.02, 1.16)) * sites.geo * smooth(sin, 0.1, 0.35));
        }
      }
      color.setXYZ(n, c.r, c.g, c.b);
    }
  }
  color.needsUpdate = true;
};

const papillae = () => {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#555";
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < 2600; i++) {
    const x = random(`px${i}`) * size;
    const y = random(`py${i}`) * size;
    const r = 3 + random(`pr${i}`) * 5;
    const shade = g.createRadialGradient(x, y, 0, x, y, r);
    shade.addColorStop(0, "rgba(255,255,255,.85)");
    shade.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = shade;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
};

const HAIRS = 900;
const Hairs: React.FC<{ grow: number }> = ({ grow }) => {
  const mesh = useMemo(() => {
    const strand = new THREE.ConeGeometry(0.02, 1, 5);
    strand.translate(0, 0.5, 0);
    return new THREE.InstancedMesh(strand, new THREE.MeshStandardMaterial({ color: "#3E241B", roughness: 0.75 }), HAIRS);
  }, []);
  useMemo(() => {
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < HAIRS; i++) {
      const u = 0.63 + random(`hu${i}`) * 0.27;
      const a = Math.PI * (0.27 + random(`ha${i}`) * 0.46);
      const p = surface(u, a);
      const lean = new THREE.Vector3(p.x * 0.35 + (random(`hl${i}`) - 0.5) * 0.5, 1, 0.55 + (random(`hm${i}`) - 0.5) * 0.5).normalize();
      const length = Math.max(0.0001, grow * (0.16 + random(`hh${i}`) * 0.24));
      mesh.setMatrixAt(i, new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(up, lean), new THREE.Vector3(1, length, 1)));
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [mesh, grow]);
  return <primitive object={mesh} visible={grow > 0.001} />;
};

const archPoint = (t: number, rx: number, rz: number) => new THREE.Vector3(Math.cos(t) * rx, 0, -1.2 + Math.sin(t) * rz);

const Jaw: React.FC<{ risk: number }> = ({ risk }) => {
  const parts = useMemo(() => {
    const line = new THREE.CatmullRomCurve3(
      Array.from({ length: 40 }, (_, i) => {
        const t = (i / 39) * Math.PI;
        const p = archPoint(t, 2.2, 4.25);
        if (i === 0 || i === 39) p.z -= 1;
        return p;
      }),
    );
    const gum = new THREE.TubeGeometry(line, 160, 0.36, 18, false);
    gum.scale(1, 0.95, 1);
    const inside = new THREE.Shape();
    inside.moveTo(2.2, -2.2);
    for (let i = 0; i <= 40; i++) {
      const p = archPoint((i / 40) * Math.PI, 2.2, 4.25);
      inside.lineTo(p.x, p.z);
    }
    inside.lineTo(-2.2, -2.2);
    const floor = new THREE.ShapeGeometry(inside, 24);
    floor.rotateX(Math.PI / 2);
    const teeth = Array.from({ length: 14 }, (_, i) => {
      const t = Math.PI * (0.035 + (i / 13) * 0.93);
      const p = archPoint(t, 2.2, 4.25);
      const next = archPoint(t + 0.01, 2.2, 4.25);
      const back = Math.abs(i - 6.5) / 6.5;
      const wide = back > 0.6 ? 0.62 : back > 0.35 ? 0.46 : 0.4;
      const deep = back > 0.6 ? 0.6 : back > 0.35 ? 0.46 : 0.26;
      return { p, turn: -Math.atan2(next.z - p.z, next.x - p.x), g: new RoundedBoxGeometry(wide, 0.62, deep, 4, 0.12) };
    });
    return { gum, floor, teeth };
  }, []);
  const floorColor = new THREE.Color("#CF6F75").lerp(new THREE.Color("#B3122E"), risk);
  return (
    <group position={[0, -0.62, -0.62]}>
      <mesh geometry={parts.gum}>
        <meshPhysicalMaterial color="#E9A09E" roughness={0.45} clearcoat={0.35} />
      </mesh>
      <mesh geometry={parts.floor} position={[0, -0.02, 0]}>
        <meshPhysicalMaterial color={floorColor} roughness={0.4} clearcoat={0.5} side={THREE.DoubleSide} />
      </mesh>
      {parts.teeth.map((tooth, i) => (
        <mesh key={i} geometry={tooth.g} position={[tooth.p.x, 0.5, tooth.p.z]} rotation={[0, tooth.turn, 0]}>
          <meshPhysicalMaterial color="#FBF6E9" roughness={0.28} clearcoat={0.6} />
        </mesh>
      ))}
    </group>
  );
};

/** turn and tilt in radians: tilt 0 looks along the tongue, PI/2 looks straight down on it. */
export const Tongue3D: React.FC<{ width: number; height: number; sites: Sites; turn: number; tilt: number; zoom?: number; drift?: number; style?: React.CSSProperties }> = ({
  width,
  height,
  sites,
  turn,
  tilt,
  zoom = 1,
  drift = 0,
  style,
}) => {
  const geometry = useMemo(buildTongue, []);
  const bump = useMemo(papillae, []);
  const all = { mrg: 0, hairy: 0, ohl: 0, geo: 0, risk: 0, ...sites };
  paint(geometry, all, drift);
  const distance = 11.5 / zoom;
  return (
    <div style={{ width, height, borderRadius: 18, overflow: "hidden", background: C.blush, ...style }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true }} camera={{ fov: 30, position: [0, 0, 11.5] }}>
        <ambientLight intensity={1.15} />
        <directionalLight position={[3.5, 7, 6]} intensity={2.1} />
        <directionalLight position={[-5, 3, 2]} intensity={0.7} color="#FFE3DC" />
        <group position={[0, 0, 11.5 - distance]} rotation={[tilt, 0, 0]}>
          <group rotation={[0, turn, 0]} position={[0, 0, 0.15]}>
            <mesh geometry={geometry}>
              <meshPhysicalMaterial vertexColors roughness={0.5} clearcoat={0.45} clearcoatRoughness={0.35} bumpMap={bump} bumpScale={1.6} />
            </mesh>
            <Hairs grow={all.hairy} />
            <Jaw risk={all.risk} />
          </group>
        </group>
      </ThreeCanvas>
    </div>
  );
};
