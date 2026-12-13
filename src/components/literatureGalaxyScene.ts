import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import type { GalaxyLayout, GalaxyParticles, Position } from './literatureGalaxyLayout';

const vertexShader = /* glsl */ `
  attribute vec3 aTint;
  attribute float aStrength;
  attribute float aSize;
  uniform float uPixelRatio;
  uniform float uDisperse;
  varying vec3 vTint;
  varying float vStrength;

  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * view;
    float depth = clamp(1.0 + (view.z + 5.0) * 0.21, 0.70, 1.30);
    gl_PointSize = aSize * uPixelRatio * depth;
    vTint = aTint;
    vStrength = aStrength * depth * (1.0 - uDisperse * .95);
  }
`;

const fragmentShader = /* glsl */ `
  uniform bool uPaper;
  uniform bool uLight;
  varying vec3 vTint;
  varying float vStrength;

  void main() {
    vec2 p = (gl_PointCoord - 0.5) * 2.0;
    float r2 = dot(p, p);
    float edge = 1.0 - smoothstep(0.68, 1.0, r2);
    if (edge <= 0.0 || vStrength <= 0.0) discard;

    if (uLight) {
      float core = 1.0 - smoothstep(0.095, 0.23, r2);
      float halo = exp(-r2 * 4.5) * 0.20;
      gl_FragColor = vec4(vTint * 0.72, min(1.0, core + halo) * min(1.0, vStrength) * edge);
      return;
    }

    if (uPaper) {
      float core = exp(-r2 * 38.0);
      float halo = exp(-r2 * 5.2);
      float flare = (exp(-abs(p.x) * 42.0 - abs(p.y) * 5.5)
                  + exp(-abs(p.y) * 42.0 - abs(p.x) * 5.5)) * 0.48;
      vec3 light = vec3(2.8, 2.55, 2.35) * core + vTint * (halo * 0.57 + flare);
      gl_FragColor = vec4(light, vStrength * edge);
    } else {
      gl_FragColor = vec4(vTint, vStrength * exp(-r2 * 3.6) * edge);
    }
  }
`;

function makePointLayer(source: GalaxyParticles, paper: boolean) {
  const geometry = new THREE.BufferGeometry();
  const attributes = {
    position: new THREE.BufferAttribute(source.positions.slice(), 3),
    aTint: new THREE.BufferAttribute(source.colors.slice(), 3),
    aStrength: new THREE.BufferAttribute(source.strength.slice(), 1),
    aSize: new THREE.BufferAttribute(source.sizes.slice(), 1),
  };
  for (const [name, attribute] of Object.entries(attributes)) {
    geometry.setAttribute(name, attribute.setUsage(THREE.DynamicDrawUsage));
  }
  const material = new THREE.ShaderMaterial({
    uniforms: { uPixelRatio: { value: 1 }, uPaper: { value: paper }, uLight: { value: false }, uDisperse: { value: 0 } },
    vertexShader, fragmentShader, transparent: true, depthTest: false, depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const mesh = new THREE.Points(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = paper ? 3 : 1;

  function snapshot(): GalaxyParticles {
    return {
      positions: new Float32Array(attributes.position.array), colors: new Float32Array(attributes.aTint.array),
      strength: new Float32Array(attributes.aStrength.array), sizes: new Float32Array(attributes.aSize.array),
    };
  }

  function interpolate(from: GalaxyParticles, to: GalaxyParticles, progress: number) {
    const values = [
      [attributes.position, from.positions, to.positions], [attributes.aTint, from.colors, to.colors],
      [attributes.aStrength, from.strength, to.strength], [attributes.aSize, from.sizes, to.sizes],
    ] as const;
    for (const [attribute, start, end] of values) {
      const output = attribute.array;
      for (let i = 0; i < output.length; i++) output[i] = start[i] + (end[i] - start[i]) * progress;
      attribute.needsUpdate = true;
    }
  }

  return { mesh, geometry, material, attributes, snapshot, interpolate };
}

export function createGalaxyScene(host: HTMLDivElement, initial: GalaxyLayout, onContextLost: () => void) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, depth: false, antialias: false });
  if (!context?.getExtension('EXT_color_buffer_float')) {
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return null;
  }
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: false });
  renderer.setClearColor(0x000000);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.13;

  const scene = new THREE.Scene();
  const rotation = new THREE.Group();
  const content = new THREE.Group();
  scene.add(rotation);
  rotation.add(content);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 25);
  camera.position.z = 5;
  camera.updateMatrixWorld();

  const dust = makePointLayer(initial.dust, false);
  const stars = makePointLayer(initial.stars, true);
  const linesGeometry = new THREE.BufferGeometry();
  const linePosition = new THREE.BufferAttribute(new Float32Array(initial.papers.length * 6), 3);
  const lineColor = new THREE.BufferAttribute(new Float32Array(initial.papers.length * 6), 3);
  linesGeometry.setAttribute('position', linePosition.setUsage(THREE.DynamicDrawUsage));
  linesGeometry.setAttribute('color', lineColor.setUsage(THREE.DynamicDrawUsage));
  const linesMaterial = new THREE.LineBasicMaterial({
    vertexColors: true, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending,
    depthWrite: false, depthTest: false, toneMapped: false,
  });
  const lines = new THREE.LineSegments(linesGeometry, linesMaterial);
  lines.frustumCulled = false;
  lines.renderOrder = 2;
  content.add(dust.mesh, lines, stars.mesh);

  const composer = new EffectComposer(renderer);
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.82, 0.63, 0.11);
  const output = new OutputPass();
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(bloom);
  composer.addPass(output);

  const interrupt = (event: Event) => {
    event.preventDefault();
    onContextLost();
  };
  canvas.addEventListener('webglcontextlost', interrupt);
  canvas.setAttribute('aria-hidden', 'true');
  host.append(canvas);

  let width = 1;
  let height = 1;
  let fromDust = initial.dust;
  let fromStars = initial.stars;
  let layout = initial;
  let started = Number.NEGATIVE_INFINITY;
  let progress = 1;
  const projected = new THREE.Vector3();
  const duration = 720;

  function resize(nextWidth: number, nextHeight: number) {
    width = nextWidth;
    height = nextHeight;
    const aspect = width / height;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, width < 480 ? 1.35 : 1.60);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    composer.setPixelRatio(pixelRatio);
    composer.setSize(width, height);
    bloom.strength = width < 480 ? 0.64 : 0.82;
    camera.left = -aspect;
    camera.right = aspect;
    camera.updateProjectionMatrix();
    content.scale.x = aspect;
    dust.material.uniforms.uPixelRatio.value = pixelRatio;
    stars.material.uniforms.uPixelRatio.value = pixelRatio;
  }

  function setLayout(next: GalaxyLayout) {
    if (layout === next) return;
    fromDust = dust.snapshot();
    fromStars = stars.snapshot();
    layout = next;
    started = performance.now();
    progress = 0;
  }

  function updateLines(opacity: number) {
    let offset = 0;
    const { position, aTint } = stars.attributes;
    for (const edge of layout.edges) {
      for (const index of edge) {
        const source = index * 3;
        for (let axis = 0; axis < 3; axis++) {
          linePosition.array[offset] = position.array[source + axis];
          lineColor.array[offset++] = aTint.array[source + axis];
        }
      }
    }
    linesGeometry.setDrawRange(0, offset / 3);
    linePosition.needsUpdate = true;
    lineColor.needsUpdate = true;
    linesMaterial.opacity = opacity * 0.25;
  }

  function draw(time: number, pitch: number, yaw: number, roll: number, disperse: number, light: boolean) {
    const next = Math.min(1, Math.max(0, (time - started) / duration));
    const eased = next * next * (3 - 2 * next);
    if (next !== progress) {
      dust.interpolate(fromDust, layout.dust, eased);
      stars.interpolate(fromStars, layout.stars, eased);
      progress = next;
    }
    const turn = Math.sin(Math.PI * next);
    rotation.rotation.set(pitch + turn * 0.19, yaw - turn * 0.24, roll + turn * 0.095);
    // Use the same world transform for particles, lines, and projected hit targets.
    content.scale.set((width / height) * (1 + .42 * disperse), 1 + .34 * disperse, 1 + .24 * disperse);
    content.position.y = -.18 * disperse;
    rotation.updateMatrixWorld(true);
    dust.material.uniforms.uDisperse.value = disperse;
    stars.material.uniforms.uDisperse.value = disperse;
    updateLines(eased ** 2 * (1 - disperse));
    dust.mesh.visible = !light;
    stars.material.uniforms.uLight.value = light;
    stars.material.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    linesMaterial.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    renderer.setClearAlpha(light ? 0 : 1);
    if (light) renderer.render(scene, camera);
    else composer.render();
    return next;
  }

  function project([x, y, z]: Position) {
    projected.set(x, y, z).applyMatrix4(content.matrixWorld).project(camera);
    return { x: (0.5 + projected.x * 0.5) * width, y: (0.5 - projected.y * 0.5) * height };
  }

  function projectStar(index: number) {
    const positions = stars.attributes.position;
    return project([positions.getX(index), positions.getY(index), positions.getZ(index)]);
  }

  function dispose() {
    canvas.removeEventListener('webglcontextlost', interrupt);
    for (const layer of [dust, stars, lines]) {
      layer.geometry.dispose();
      layer.material.dispose();
    }
    bloom.dispose();
    output.dispose();
    composer.dispose();
    renderer.dispose();
    if (!context?.isContextLost()) renderer.forceContextLoss();
    canvas.remove();
  }

  return { draw, resize, setLayout, project, projectStar, dispose };
}
