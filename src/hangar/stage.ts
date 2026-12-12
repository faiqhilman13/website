import * as T from 'three';
import { fan, scan } from './models';
import { orbitView } from './orbit';
import { airliner } from './airliner';

import type { StageState } from './useStage';

type Model = { body: T.Group; update(time: number): void };

export function buildStage(root: HTMLElement, state: StageState) {
  const events = new AbortController();
  const { signal } = events;
  const on = (event: string, handler: EventListener) => window.addEventListener(event, handler, { signal });
  const hosts = [null, ...root.querySelectorAll<HTMLElement>('.model')];
  const glass = document.createElement('canvas');
  const viewer = orbitView(root, glass, signal, resize, invalidate);
  const sprite = root.querySelector<HTMLImageElement>('.source')!;
  const dust = root.querySelector<HTMLCanvasElement>('.motes')!;
  const pencil = dust.getContext('2d');
  const models: Model[] = [];
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(38, 1, 0.05, 50);
  const light = (c: number, p: number, x: number, y: number, z: number) => {
    const source = new T.DirectionalLight(c, p);
    source.position.set(x, y, z);
    scene.add(source);
  };
  scene.add(new T.HemisphereLight(0xfff7f1, 0x8d8da3, 1.68));
  light(0xffdfba, 2.5, 4, 5, 2);
  light(0xc5e3ff, 1.22, -4, 1, 3);
  light(0xff6729, 2.8, -4, 2, -5);
  camera.position.z = 5;
  let renderer: T.WebGLRenderer | undefined,
    model: Model | null = null,
    frame = 0,
    last = 0,
    time = 0,
    aspect = 1;
  let yaw = 0,
    pitch = 0,
    targetX = 0,
    targetY = 0,
    split = 0.18,
    phase = 0,
    flight = 0;
  let vertices: T.BufferAttribute, neutral: ArrayLike<number>;
  const ambient = Array.from({ length: 74 }, (_, i) => ({
    x: (i * 0.618034) % 1,
    y: (i * 0.1233) % 1,
    r: Math.random() * 1.6 + 0.3,
  }));
  function particles() {
    if (!pencil) return;
    const { width, height } = dust;
    pencil.clearRect(0, 0, width, height);
    pencil.fillStyle = '#ffc267';
    for (const p of ambient) {
      const y = (p.y + 1 - ((time * (0.006 + p.r * 0.003)) % 1)) % 1;
      const x = p.x + 0.013 * Math.sin(y * 9 + p.r * 16 + time * 0.51);
      pencil.globalAlpha = (0.38 + 0.31 * Math.cos(time * 1.6 + p.y * 50)) * Math.sin(y * Math.PI);
      pencil.beginPath();
      pencil.arc(x * width, y * height, p.r, 0, Math.PI * 2);
      pencil.fill();
    }
  }
  function create(which: number) {
    if (which === 1) return airliner();
    if (which === 2) return fan();
    const result = scan(sprite);
    vertices = result.points.geometry.getAttribute('position') as T.BufferAttribute;
    neutral = vertices.array.slice();
    vertices.setUsage(T.DynamicDrawUsage);
    result.points.frustumCulled = false;
    return result;
  }
  // Transition the same samples between a source, a search volume, ranks and a resolved image.
  function reshape() {
    const volume = Math.max(0, 1 - Math.abs(phase - 1));
    const ranks = Math.max(0, 1 - Math.abs(phase - 2));
    for (let i = 0; i < vertices.count; i++) {
      const n = i * 3;
      const x = neutral[n],
        y = neutral[n + 1],
        z = neutral[n + 2];
      const delta = ((i * 3011) % 717) / 717 - 0.5;
      vertices.setXYZ(
        i,
        x * (1 - 0.5 * ranks) + volume * delta * 1.2 + ranks * (Math.floor((x + 1) * 2) - 1.5) * 0.27,
        y * (1 - 0.35 * ranks) + volume * Math.sin(i * 13.2) * 0.26 + ranks * delta * 0.07,
        z * (1 - ranks) + volume * Math.cos(i * 0.53) * 0.84 + ranks * delta * 0.55,
      );
    }
    vertices.needsUpdate = true;
  }
  function resize() {
    if (state.room === 0) {
      const width = Math.min(1800, dust.parentElement!.offsetWidth);
      dust.width = width;
      dust.height = width * 0.563;
    }
    if (model && renderer) {
      const host = viewer.modal.open ? viewer.stage : hosts[state.room]!;
      const w = host.clientWidth,
        h = host.clientHeight;
      if (w && h) {
        aspect = camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
        renderer.setSize(w, h, false);
      }
    }
    invalidate();
  }
  function draw(stamp: number) {
    frame = 0;
    if (document.hidden) return;
    const dt = Math.min(0.07, (stamp - last) / 1000);
    if (!state.paused && dt < 1 / 40) {
      invalidate();
      return;
    }
    last = stamp;
    if (!state.paused) time += dt;
    const rate = state.paused ? 1 : 1 - Math.exp(-dt * 6);
    yaw += ((state.paused ? 0 : targetX) - yaw) * rate;
    pitch += ((state.paused ? 0 : targetY) - pitch) * rate;
    split += (state.separation - split) * rate;
    flight += (state.flight - flight) * rate;
    if (state.room === 0) particles();
    if (renderer && model) {
      const body = model.body;
      if (state.room === 1) {
        if (viewer.modal.open) {
          viewer.pose(body, aspect);
        } else {
          const size = Math.min(0.088, aspect * 0.079);
          body.scale.setScalar(size);
          body.rotation.set(
            -0.19 + pitch * 0.15,
            0.76 + Math.sin(time * 0.24) * 0.07 + yaw * 0.28 + flight * 0.43,
            0.43 + Math.sin(time * 0.62) * 0.04 - flight * 0.17 + pitch * 0.24,
            'YXZ',
          );
          body.position.y = 0.067 * Math.sin(time * 0.53) - 0.025;
        }
        model.update(time);
      } else if (state.room === 2) {
        body.rotation.set(0.18 + pitch * 0.42, -0.36 - split * 0.72 + yaw * 0.47, 0.14);
        body.scale.setScalar(1.27 - 0.5 * split);
        body.position.x = -0.16 * split;
        model.update(time * 0.18);
        const [rotor, cowling, casing] = body.children;
        rotor.position.z = split * 1.12;
        cowling.position.z = -split * 0.18;
        casing.position.z = -split * 1.12;
      } else {
        const diff = state.step - phase;
        if (Math.abs(diff) > 0.0001) {
          phase += diff * rate;
          if (Math.abs(diff) < 0.002) phase = state.step;
          reshape();
        }
        body.scale.setScalar(1.18);
        body.rotation.x = pitch * 0.31;
        model.update(time * 0.15);
        body.children[0].rotation.y =
          yaw * 0.58 + Math.sin(time * 0.55) * 0.28 + Math.sin((phase * Math.PI) / 3) * 0.62;
      }
      renderer.render(scene, camera);
    }
    if (!state.paused && (state.room === 0 || model)) invalidate();
  }
  function invalidate() {
    if (!signal.aborted && !frame && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function changeRoom() {
    if (model) scene.remove(model.body);
    model = null;
    const room = state.room;
    if (room !== 1 && viewer.modal.open) viewer.modal.close();
    const host = hosts[room];
    if (host) {
      try {
        if (!renderer) {
          const context = glass.getContext('webgl2', { alpha: true, antialias: true });
          if (!context) throw Error('WebGL unavailable');
          renderer = new T.WebGLRenderer({ canvas: glass, context, alpha: true, antialias: true });
        }
        if (room === 3 && !sprite.naturalWidth) {
          sprite
            .decode()
            .then(() => {
              if (!signal.aborted && state.room === 3) changeRoom();
            })
            .catch(() => host.classList.add('flat'));
          return;
        }
        model = models[room] ??= create(room);
        scene.add(model.body);
        host.append(glass);
        yaw = pitch = targetX = targetY = 0;
      } catch {
        model = null;
        host.classList.add('flat');
        if (room === 2) host.parentElement!.classList.add('flat');
      }
    }
    resize();
  }
  glass.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault();
      glass.hidden = true;
      root.querySelector('main')!.classList.add('flat');
    },
    { signal },
  );
  glass.addEventListener(
    'webglcontextrestored',
    () => {
      root.querySelector('main')!.classList.remove('flat');
      glass.hidden = false;
      changeRoom();
    },
    { signal },
  );
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      targetX = e.clientX / innerWidth - 0.5;
      targetY = e.clientY / innerHeight - 0.5;
    },
    { signal },
  );
  on('resize', resize);
  document.addEventListener('visibilitychange', invalidate, { signal });
  changeRoom();
  return {
    update(next: StageState) {
      const changed = state.room !== next.room;
      state = next;
      if (changed) changeRoom();
      else invalidate();
    },
    dispose() {
      events.abort();
      cancelAnimationFrame(frame);
      const geometry = new Set<T.BufferGeometry>();
      const materials = new Set<T.Material>();
      models.forEach(({ body }) =>
        body.traverse((node) => {
          if (node instanceof T.Mesh || node instanceof T.Points) {
            geometry.add(node.geometry);
            for (const material of [node.material].flat()) materials.add(material);
          }
        }),
      );
      geometry.forEach((g) => g.dispose());
      const textures = new Set<T.Texture>();
      materials.forEach((m) => {
        if (m instanceof T.MeshStandardMaterial) {
          if (m.envMap) textures.add(m.envMap);
          if (m.map) textures.add(m.map);
        }
        m.dispose();
      });
      textures.forEach((texture) => texture.dispose());
      renderer?.dispose();
      glass.remove();
    },
  };
}
