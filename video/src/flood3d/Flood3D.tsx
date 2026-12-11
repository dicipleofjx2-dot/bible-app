import React, { useLayoutEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { DAYS, RAINBOW_FROM, frameOfDay } from '../flood/data';
import { Hud } from '../flood/Flood';
import {
  ARK, WAVE_AMPS, WAVE_UNIFORM, arkPose, cameraAt, fbm, level3d, seaState, terrainH, weather,
} from './world';

const mixC = (a: THREE.ColorRepresentation, b: THREE.ColorRepresentation, t: number) => new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, t)));

// ── 땅: 정점 높이와 색을 CPU 에서 한 번 계산 ──
const useTerrain = () =>
  useMemo(() => {
    const size = 1100;
    const seg = 360;
    const g = new THREE.PlaneGeometry(size, size, seg, seg);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const grass = new THREE.Color('#4B5E35');
    const rock = new THREE.Color('#6E5E4E');
    const high = new THREE.Color('#9A948C');
    const snow = new THREE.Color('#E8ECEF');
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h = terrainH(x, z);
      pos.setY(i, h);
      const n = fbm(x * 0.08, z * 0.08, 3);
      const t1 = Math.min(1, Math.max(0, (h - 8 + n * 10) / 30));
      const t2 = Math.min(1, Math.max(0, (h - 55 + n * 15) / 30));
      const t3 = Math.min(1, Math.max(0, (h - 92 + n * 6) / 10));
      c.copy(grass).lerp(rock, t1).lerp(high, t2).lerp(snow, t3 * 0.85);
      c.multiplyScalar(0.85 + n * 0.3);
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);

// ── 바다 셰이더: 큰 물결은 정점에서, 잔물결·반사·거품은 화소에서 ──
const oceanVert = /* glsl */ `
uniform float uTime; uniform float uState; uniform vec4 uW[4]; uniform float uA[4];
varying vec3 vWorld; varying float vH;
void main(){
  vec4 wp = modelMatrix * vec4(position,1.0);
  float h = 0.0;
  for(int i=0;i<4;i++){ h += uA[i]*uState*sin(uW[i].z*dot(uW[i].xy, wp.xz) - uW[i].w*uTime); }
  wp.y += h; vH = h; vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const oceanFrag = /* glsl */ `
uniform float uTime; uniform float uState; uniform vec4 uW[4]; uniform float uA[4];
uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uSky; uniform vec3 uSunDir; uniform vec3 uSunCol;
uniform vec3 uFog; uniform float uFogNear; uniform float uFogFar; uniform float uFlash;
varying vec3 vWorld; varying float vH;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
void main(){
  vec2 p = vWorld.xz; vec2 grad = vec2(0.0);
  for(int i=0;i<4;i++){ grad += uA[i]*uState*uW[i].z*uW[i].xy*cos(uW[i].z*dot(uW[i].xy,p) - uW[i].w*uTime); }
  // 잔물결(화소 단위)
  vec2 q = p*0.9 + vec2(uTime*0.6, uTime*0.4);
  float e = 0.05;
  float n0 = noise(q) + 0.5*noise(q*2.3+7.0);
  float nx = noise(q+vec2(e,0)) + 0.5*noise((q+vec2(e,0))*2.3+7.0);
  float nz = noise(q+vec2(0,e)) + 0.5*noise((q+vec2(0,e))*2.3+7.0);
  grad += vec2(nx-n0, nz-n0)/e * (0.06 + 0.12*uState);
  vec3 N = normalize(vec3(-grad.x, 1.0, -grad.y));
  vec3 V = normalize(cameraPosition - vWorld);
  float fres = 0.02 + 0.98*pow(1.0 - max(dot(N,V),0.0), 5.0);
  vec3 R = reflect(-V, N);
  vec3 sky = mix(uSky*0.75, uSky, clamp(R.y*2.0,0.0,1.0));
  vec3 water = mix(uDeep, uShallow, clamp(vH*0.4+0.35, 0.0, 1.0));
  vec3 col = mix(water, sky, fres);
  vec3 H = normalize(uSunDir + V);
  col += uSunCol * pow(max(dot(N,H),0.0), 180.0) * 1.6;
  float foam = smoothstep(0.75, 1.25, vH/(0.4+uState)) * (0.4+0.6*noise(p*1.7+uTime));
  col = mix(col, vec3(0.92,0.95,0.97), foam*0.65);
  col += uFlash*vec3(0.35,0.38,0.45)*fres;
  float d = length(cameraPosition - vWorld);
  col = mix(col, uFog, smoothstep(uFogNear, uFogFar, d));
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// ── 구름 덮개 ──
const cloudFrag = /* glsl */ `
uniform float uTime; uniform float uCover; uniform float uFlash; uniform vec3 uCol;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
float fbm(vec2 p){ float s=0.0,a=0.5; for(int i=0;i<6;i++){ s+=a*noise(p); p*=2.02; a*=0.5;} return s; }
void main(){
  vec2 p = vUv*14.0 + vec2(uTime*0.02, uTime*0.012);
  float n = fbm(p + fbm(p*0.7)*1.5);
  float a = smoothstep(0.62-uCover*0.55, 0.9-uCover*0.4, n) * min(1.0, uCover*1.4);
  float edge = smoothstep(0.5, 0.0, length(vUv-0.5));
  vec3 c = uCol*(0.55+0.6*n) + uFlash*vec3(0.6,0.62,0.7);
  gl_FragColor = vec4(c, a*edge);
  #include <colorspace_fragment>
}`;
const passVert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;

// ── 방주: 나무 판자 무늬를 코드로 만든다 ──
const usePlankTexture = () =>
  useMemo(() => {
    const w = 256;
    const h = 64;
    const data = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const plank = Math.floor(y / 8);
      const seam = y % 8 === 0 ? 0.55 : 1;
      const grain = 0.85 + 0.15 * Math.sin(x * 0.35 + plank * 13 + Math.sin(x * 0.05 + plank) * 3);
      const v = seam * grain * (0.9 + 0.1 * Math.sin(plank * 7.1));
      const i = (y * w + x) * 4;
      data[i] = 118 * v;
      data[i + 1] = 78 * v;
      data[i + 2] = 44 * v;
      data[i + 3] = 255;
    }
    const t = new THREE.DataTexture(data, w, h);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(4, 1);
    t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  }, []);

const Ark: React.FC<{ frame: number }> = ({ frame }) => {
  const tex = usePlankTexture();
  const a = arkPose(frame);
  return (
    <group position={[a.x, a.y, a.z]} rotation={[a.roll, -a.yaw, a.pitch]} rotation-order="YXZ">
      <mesh position={[0, ARK.hgt / 2, 0]}>
        <boxGeometry args={[ARK.len, ARK.hgt, ARK.wid]} />
        <meshStandardMaterial map={tex} roughness={0.85} />
      </mesh>
      {/* 1규빗 창(6:16) 띠 */}
      <mesh position={[0, ARK.hgt - 0.2, 0]}>
        <boxGeometry args={[ARK.len - 2, 0.22, ARK.wid + 0.05]} />
        <meshStandardMaterial color="#1a120a" roughness={1} />
      </mesh>
      {/* 지붕 */}
      <mesh position={[0, ARK.hgt + 0.35, 0]}>
        <boxGeometry args={[ARK.len - 1, 0.5, ARK.wid - 0.6]} />
        <meshStandardMaterial color="#5a3a1e" roughness={0.9} />
      </mesh>
      {/* 옆문(6:16) */}
      <mesh position={[4, 1.4, ARK.wid / 2 + 0.03]}>
        <planeGeometry args={[2.2, 1.8]} />
        <meshStandardMaterial color="#2a1a0c" />
      </mesh>
    </group>
  );
};

const Rain: React.FC<{ frame: number; rain: number; cam: [number, number, number] }> = ({ frame, rain, cam }) => {
  const N = 1800;
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.03, 1.6, 0.03),
      new THREE.MeshBasicMaterial({ color: '#cfd8e6', transparent: true, opacity: 0.45, depthWrite: false }),
      N,
    );
    m.frustumCulled = false;
    return m;
  }, []);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const count = Math.floor(N * rain);
    for (let i = 0; i < count; i++) {
      const hx = Math.sin(i * 12.9898) * 43758.5453;
      const hz = Math.sin(i * 78.233) * 12345.6789;
      const hy = Math.sin(i * 39.425) * 24634.6345;
      const rx = (hx - Math.floor(hx)) * 80 - 40;
      const rz = (hz - Math.floor(hz)) * 80 - 40;
      const ry = 40 - ((frame * 2.2 + (hy - Math.floor(hy)) * 50) % 50);
      o.position.set(cam[0] + rx, cam[1] + ry - 10, cam[2] + rz);
      o.rotation.set(0.12, 0, 0.1);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
  }, [frame, rain, cam, mesh]);
  return <primitive object={mesh} />;
};

const Bird: React.FC<{ pos: [number, number, number]; color: string; frame: number; leaf?: boolean }> = ({ pos, color, frame, leaf }) => {
  const flap = Math.sin(frame * 0.7) * 0.6;
  return (
    <group position={pos}>
      <mesh rotation={[0, 0, flap]} position={[-0.6, 0, 0]}>
        <boxGeometry args={[1.2, 0.05, 0.45]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh rotation={[0, 0, -flap]} position={[0.6, 0, 0]}>
        <boxGeometry args={[1.2, 0.05, 0.45]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.22, 8, 6]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {leaf && (
        <mesh position={[0, -0.1, 0.35]}>
          <sphereGeometry args={[0.14, 6, 4]} />
          <meshBasicMaterial color="#6FA83F" />
        </mesh>
      )}
    </group>
  );
};

const Birds: React.FC<{ frame: number }> = ({ frame }) => {
  const a = arkPose(frame);
  const base: [number, number, number] = [a.x + 3, a.y + ARK.hgt + 1, a.z];
  const out: React.ReactNode[] = [];
  const f0 = frameOfDay(DAYS.raven);
  const f1 = frameOfDay(314);
  if (frame >= f0 && frame < f1) {
    const t = (frame - f0) / 30;
    out.push(<Bird key="raven" frame={frame} color="#111" pos={[base[0] + 14 * Math.sin(t * 0.8), base[1] + 6 + 2 * Math.sin(t * 1.3), base[2] + 10 * Math.cos(t * 0.8)]} />);
  }
  const dove = (d0: number, d1: number, kind: 'back' | 'leaf' | 'away') => {
    const s = frameOfDay(d0);
    const e = frameOfDay(d1);
    if (frame < s || frame >= e) return;
    const p = (frame - s) / (e - s);
    const r = kind === 'away' ? p * 120 : Math.sin(p * Math.PI) * 45;
    out.push(<Bird key={d0} frame={frame} color="#f4f4f4" leaf={kind === 'leaf' && p > 0.5} pos={[base[0] + r, base[1] + r * 0.35, base[2] - r * 0.4]} />);
  };
  dove(DAYS.dove1, DAYS.dove2, 'back');
  dove(DAYS.dove2, DAYS.dove3, 'leaf');
  dove(DAYS.dove3, 314, 'away');
  return <>{out}</>;
};

const Rainbow: React.FC<{ frame: number }> = ({ frame }) => {
  const p = Math.min(1, Math.max(0, (frame - RAINBOW_FROM) / 75));
  if (p <= 0) return null;
  const colors = ['#E8504A', '#F0954A', '#F2D45C', '#7CC46A', '#4E9CD8', '#7A6AD0'];
  return (
    <group position={[40, 0, -260]}>
      {colors.map((c, k) => (
        <mesh key={c}>
          <torusGeometry args={[300 - k * 7, 3.2, 8, 96, Math.PI * p]} />
          <meshBasicMaterial color={c} transparent opacity={0.32} depthWrite={false} fog={false} />
        </mesh>
      ))}
    </group>
  );
};

const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera, scene } = useThree();
  const terrain = useTerrain();
  const w = weather(frame);
  const cam = cameraAt(frame);
  const level = level3d(w.day);
  const storm = Math.max(w.cloud, w.rain);
  const t = frame / 30;

  const sky = useMemo(() => {
    const s = new Sky();
    s.scale.setScalar(6000);
    return s;
  }, []);
  const ocean = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: oceanVert,
        fragmentShader: oceanFrag,
        uniforms: {
          uTime: { value: 0 }, uState: { value: 0 }, uW: { value: WAVE_UNIFORM.map((v) => new THREE.Vector4(...v)) }, uA: { value: WAVE_AMPS },
          uDeep: { value: new THREE.Color() }, uShallow: { value: new THREE.Color() }, uSky: { value: new THREE.Color() },
          uSunDir: { value: new THREE.Vector3() }, uSunCol: { value: new THREE.Color() }, uFog: { value: new THREE.Color() },
          uFogNear: { value: 100 }, uFogFar: { value: 1000 }, uFlash: { value: 0 },
        },
      }),
    [],
  );
  const clouds = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: passVert, fragmentShader: cloudFrag, transparent: true, depthWrite: false, side: THREE.DoubleSide,
        uniforms: { uTime: { value: 0 }, uCover: { value: 0 }, uFlash: { value: 0 }, uCol: { value: new THREE.Color() } },
      }),
    [],
  );
  const oceanGeo = useMemo(() => new THREE.PlaneGeometry(700, 700, 280, 280).rotateX(-Math.PI / 2), []);

  // 해: 폭풍에는 낮고 흐리게, 끝에는 황금빛
  const elev = 0.06 + 0.25 * w.clear;
  // 해는 카메라 뒤 왼쪽 — 역광이면 산이 검은 덩어리로만 보인다
  const sunDir = new THREE.Vector3(-0.55 * Math.cos(elev), Math.sin(elev), 0.83 * Math.cos(elev)).normalize();
  const fogCol = mixC(mixC('#9DB0C4', '#3A4250', storm), '#C9D6E2', w.clear);
  const skyCol = mixC(mixC('#8FB1D6', '#4A5462', storm), '#9CC3E8', w.clear);
  const fogFar = 1400 - storm * 950 + w.clear * 600;

  useLayoutEffect(() => {
    camera.position.set(...cam.pos);
    camera.lookAt(...cam.look);
    (camera as THREE.PerspectiveCamera).fov = 50;
    (camera as THREE.PerspectiveCamera).far = 8000;
    camera.updateProjectionMatrix();
    scene.fog = new THREE.Fog(fogCol, 40, fogFar);
    scene.background = fogCol;

    const u = sky.material.uniforms;
    u.turbidity.value = 2 + storm * 18;
    u.rayleigh.value = 1.2 + storm * 2;
    u.mieCoefficient.value = 0.005 + storm * 0.02;
    u.mieDirectionalG.value = 0.85;
    u.sunPosition.value.copy(sunDir).multiplyScalar(1000);

    const o = ocean.uniforms;
    o.uTime.value = t;
    o.uState.value = seaState(w.day);
    o.uDeep.value.copy(mixC('#0E2A3A', '#0A1820', storm));
    o.uShallow.value.copy(mixC('#2C6E7E', '#2A4650', storm));
    o.uSky.value.copy(skyCol);
    o.uSunDir.value.copy(sunDir);
    o.uSunCol.value.copy(mixC('#FFE9C4', '#2A2E36', storm));
    o.uFog.value.copy(fogCol);
    o.uFogNear.value = 40;
    o.uFogFar.value = fogFar;
    o.uFlash.value = w.flash;

    const c = clouds.uniforms;
    c.uTime.value = t;
    c.uCover.value = w.cloud;
    c.uFlash.value = w.flash;
    c.uCol.value.copy(mixC('#4A505C', '#20242C', storm));
  });

  return (
    <>
      <primitive object={sky} />
      <hemisphereLight args={[skyCol, '#4a4034', 1.5 - storm * 0.5 + w.flash * 1.5]} />
      <directionalLight position={sunDir.clone().multiplyScalar(500)} intensity={3.2 - storm * 2.0 + w.clear * 0.8} color={mixC('#FFF1D8', '#9AA6B8', storm)} />
      <ambientLight intensity={0.35 + w.flash * 2} />
      <mesh geometry={terrain}>
        <meshStandardMaterial vertexColors roughness={0.95} color={mixC('#FFFFFF', '#7A7066', Math.min(1, w.day > 0 && w.day < 360 ? 1 : 0) * (1 - w.clear * 0.8))} />
      </mesh>
      {level > -10 && (
        <>
          <mesh geometry={oceanGeo} material={ocean} position={[Math.round(cam.pos[0] / 2.5) * 2.5, level, Math.round(cam.pos[2] / 2.5) * 2.5]} />
          <mesh rotation-x={-Math.PI / 2} position={[0, level - 0.6, 0]} material={ocean}>
            <planeGeometry args={[9000, 9000, 1, 1]} />
          </mesh>
        </>
      )}
      <mesh position={[0, 260, -200]} rotation-x={Math.PI / 2} material={clouds}>
        <planeGeometry args={[5000, 5000, 1, 1]} />
      </mesh>
      <Ark frame={frame} />
      <Rain frame={frame} rain={w.rain} cam={cam.pos} />
      <Birds frame={frame} />
      <Rainbow frame={frame} />
    </>
  );
};

export const Flood3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const w = weather(frame);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <Audio src={staticFile('flood.wav')} />
      <ThreeCanvas width={width} height={height} camera={{ fov: 50, near: 0.5, far: 8000, position: [0, 50, 100] }} gl={{ antialias: true }}>
        <Scene />
      </ThreeCanvas>
      {w.flash > 0 && <AbsoluteFill style={{ background: '#E6ECFF', opacity: w.flash * 0.35 }} />}
      <Hud day={w.day} frame={frame} />
    </AbsoluteFill>
  );
};

