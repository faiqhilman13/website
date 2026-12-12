import * as T from 'three';

const tau = Math.PI * 2;
const material = (color: number, metalness = 0.12, roughness = 0.37) =>
  new T.MeshStandardMaterial({ color, metalness, roughness, side: T.DoubleSide });

function mount(parent: T.Group, geometry: T.BufferGeometry, finish: T.Material, x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(geometry, finish);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

// Rotational profiles are specified as [radius, distance along the engine axis].
function turn(parent: T.Group, profile: [number, number][], finish: T.Material, segments = 80) {
  const geometry = new T.LatheGeometry(
    profile.map((p) => new T.Vector2(...p)),
    segments,
  );
  geometry.rotateX(Math.PI / 2);
  return mount(parent, geometry, finish);
}

function arrayAround(parent: T.Group, n: number, part: (group: T.Group, index: number) => void) {
  for (let i = 0; i < n; i++) {
    const group = new T.Group();
    part(group, i);
    group.rotation.z = (tau * i) / n;
    parent.add(group);
  }
}

// Lay a repeating eight-pointed star and diamond border into the intake rim.
// A single mesh keeps the ornament attached to the cowling during separation.
function inlay(parent: T.Group, gold: T.Material) {
  const vertices: number[] = [];
  const count = 28;
  const radius = 0.971;
  const width = 0.0042;
  for (let index = 0; index < count; index++) {
    const angle = (index * tau) / count;
    const c = Math.cos(angle),
      s = Math.sin(angle);
    function point(x: number, y: number) {
      return [(radius + y) * c - x * s, (radius + y) * s + x * c, 0.164];
    }
    function stroke(x: number, y: number, u: number, v: number) {
      const k = width / Math.hypot(v - y, u - x);
      const dx = (v - y) * k,
        dy = (x - u) * k;
      const a = point(x + dx, y + dy),
        b = point(u + dx, v + dy),
        d = point(x - dx, y - dy);
      vertices.push(...a, ...b, ...d, ...d, ...b, ...point(u - dx, v - dy));
    }
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8,
        b = a + tau / 4;
      stroke(0.047 * Math.cos(a), 0.047 * Math.sin(a), 0.047 * Math.cos(b), 0.047 * Math.sin(b));
    }
    for (const sign of [-1, 1]) {
      stroke(sign * 0.047, 0, sign * 0.081, 0.034);
      stroke(sign * 0.047, 0, sign * 0.081, -0.034);
      stroke(sign * 0.081, 0.034, sign * 0.111, -0.006);
      stroke(sign * 0.081, -0.034, sign * 0.111, -0.006);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geometry.computeVertexNormals();
  mount(parent, geometry, gold);
}
export function fan() {
  const body = new T.Group();
  const rotor = new T.Group(),
    cowling = new T.Group(),
    casing = new T.Group();
  body.add(rotor, cowling, casing);
  const graphite = material(0x292a2f, 0.48),
    alloy = material(0xbfc1c4, 0.7, 0.24);
  const gold = material(0xffbb51, 0.36, 0.29);
  const enamel = material(0x111c35, 0.23);
  const white = material(0xeeeae4),
    black = material(0x101218),
    red = material(0xf52b12);
  turn(
    casing,
    [
      [0, -0.5],
      [0.9, -0.5],
      [0.91, 0.04],
      [0.99, 0.04],
      [0.99, -0.62],
      [0, -0.62],
    ],
    black,
  );
  turn(
    casing,
    [
      [0.9, -0.35],
      [0.904, 0.05],
      [0.92, 0.1],
      [0.92, -0.35],
    ],
    graphite,
  );
  turn(
    cowling,
    [
      [0.91, 0.04],
      [0.916, 0.13],
      [0.917, 0.16],
      [1.026, 0.16],
      [1.034, 0.145],
      [1.034, 0.1],
      [1.02, 0.02],
    ],
    enamel,
  );
  turn(
    cowling,
    [
      [1.02, 0.02],
      [1.023, -0.03],
      [1.05, -0.12],
      [1.07, -0.22],
      [1.05, -0.64],
      [0.97, -0.72],
      [0.95, -0.05],
    ],
    white,
  );
  turn(
    cowling,
    [
      [1.048, -0.1],
      [1.074, -0.22],
      [1.07, -0.31],
    ],
    red,
  );
  turn(
    cowling,
    [
      [1.068, -0.32],
      [1.064, -0.4],
    ],
    graphite,
  );
  for (let i = 0; i < 4; i++)
    turn(
      casing,
      [
        [0.94, -0.6 - i * 0.04],
        [0.99, -0.62 - i * 0.04],
        [0.94, -0.64 - i * 0.04],
      ],
      alloy,
    );
  for (const r of [0.916, 1.026]) mount(cowling, new T.TorusGeometry(r, 0.009, 8, 128), gold, 0, 0, 0.16);
  mount(cowling, new T.TorusGeometry(1.032, 0.009, 8, 128), gold, 0, 0, 0.08);
  turn(
    cowling,
    [
      [1.067, -0.32],
      [1.071, -0.34],
      [1.063, -0.36],
    ],
    gold,
  );
  inlay(cowling, gold);
  // Swept blades. The root has more pitch than the tip and a raised leading edge.
  const positions = [],
    indices = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20,
      r = 0.168 + 0.722 * t;
    for (let j = 0; j <= 8; j++) {
      const v = j / 8;
      const angle = 0.56 * t - 0.44 * t * t * t + v * (0.34 - 0.068 * t);
      positions.push(
        r * Math.cos(angle),
        r * Math.sin(angle),
        -0.115 + (0.5 - v) * (0.2 - 0.09 * t) + 0.045 * Math.sin(v * Math.PI),
      );
      if (i * j) {
        const a = i * 9 + j;
        indices.push(a - 10, a - 1, a, a - 10, a, a - 9);
      }
    }
  }
  const blade = new T.BufferGeometry();
  blade.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  blade.setIndex(indices);
  blade.computeVertexNormals();
  const titanium = material(0x8d9199, 0.65, 0.22);
  arrayAround(rotor, 26, (group) => mount(group, blade, titanium));
  turn(
    rotor,
    [
      [0, 0.225],
      [0.045, 0.22],
      [0.106, 0.17],
      [0.186, 0.04],
      [0.21, -0.06],
      [0.21, -0.28],
      [0, -0.28],
    ],
    graphite,
  );
  turn(
    rotor,
    [
      [0.207, -0.035],
      [0.216, -0.056],
      [0.216, -0.09],
    ],
    alloy,
  );
  turn(
    rotor,
    [
      [0, 0.231],
      [0.05, 0.226],
      [0.085, 0.197],
    ],
    red,
  );
  const spiral = Array.from({ length: 85 }, (_, i) => {
    const t = i / 84,
      r = 0.025 + 0.154 * t;
    return new T.Vector3(Math.cos(7 * t) * r, Math.sin(7 * t) * r, 0.24 - 0.177 * t ** 1.6);
  });
  mount(rotor, new T.TubeGeometry(new T.CatmullRomCurve3(spiral), 64, 0.009, 7), gold);
  return {
    body,
    update(t: number) {
      rotor.rotation.z = -t * 8.6;
      casing.rotation.z = t;
    },
  };
}

function panel(parent: T.Group, points: [number, number][], thickness: number, finish: T.Material) {
  const shape = new T.Shape(points.map(([x, z]) => new T.Vector2(x, -z)));
  const geometry = new T.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelSegments: 2,
    bevelSize: 0.008,
    bevelThickness: 0.008,
  });
  geometry.rotateX(-Math.PI / 2);
  return mount(parent, geometry, finish);
}

export function airliner() {
  const body = new T.Group();
  const porcelain = material(0xfff9ef),
    steel = material(0xbcc3d3, 0.38);
  const vermilion = material(0xce1913),
    glass = material(0x12203d, 0.35),
    dark = material(0x172239);
  turn(
    body,
    [
      [0, -1.97],
      [0.06, -1.93],
      [0.132, -1.55],
      [0.192, -1.28],
      [0.208, -1.05],
      [0.208, 1.33],
      [0.2, 1.45],
      [0.17, 1.56],
      [0.121, 1.68],
      [0.055, 1.744],
      [0, 1.757],
    ],
    porcelain,
  );
  turn(
    body,
    [
      [0.211, -0.9],
      [0.211, -0.98],
      [0.207, -1.09],
      [0.193, -1.29],
      [0.134, -1.55],
      [0.061, -1.935],
      [0, -1.98],
    ],
    vermilion,
  );
  turn(
    body,
    [
      [0.211, -0.75],
      [0.211, -0.81],
    ],
    vermilion,
  );
  const fin = panel(
    body,
    [
      [0.1, -1.06],
      [0.635, -1.7],
      [0.635, -1.9],
      [0.15, -1.75],
    ],
    0.023,
    vermilion,
  );
  fin.rotation.z = Math.PI / 2;
  const stripe = panel(
    body,
    [
      [0.19, -1.47],
      [0.49, -1.81],
      [0.49, -1.86],
      [0.19, -1.61],
    ],
    0.032,
    porcelain,
  );
  stripe.rotation.z = Math.PI / 2;
  const window = new T.SphereGeometry(0.019, 10, 8);
  for (const side of [-1, 1]) {
    const half = new T.Group();
    body.add(half);
    half.scale.x = side;
    for (let i = 0; i < 31; i++) {
      if ([2, 13, 14, 28].includes(i)) continue;
      mount(half, window, glass, 0.201, 0.056, 1.29 - 0.076 * i).scale.set(0.47, 1.23, 0.83);
    }
    for (let i = 0; i < 3; i++) {
      const pane = mount(
        half,
        new T.BoxGeometry(0.069, 0.05, 0.046),
        glass,
        0.034 + i * 0.06,
        0.079,
        1.622 - i * i * 0.024,
      );
      pane.rotation.set(-0.48, i * 0.35, 0);
    }
    const wing = new T.Group();
    half.add(wing);
    wing.position.y = -0.095;
    wing.rotation.z = 0.085;
    panel(
      wing,
      [
        [0.12, 0.44],
        [1.79, -0.48],
        [1.82, -0.606],
        [0.75, -0.395],
        [0.14, -0.39],
      ],
      0.034,
      porcelain,
    );
    panel(
      wing,
      [
        [0.24, -0.27],
        [1.8, -0.56],
        [1.8, -0.6],
        [0.74, -0.394],
        [0.24, -0.39],
      ],
      0.038,
      steel,
    );
    const tip = panel(
      wing,
      [
        [0, -0.46],
        [0.19, -0.57],
        [0.22, -0.66],
        [0, -0.61],
      ],
      0.015,
      vermilion,
    );
    tip.rotation.z = 1.03;
    tip.position.x = 1.78;
    panel(
      half,
      [
        [0.05, -1.25],
        [0.693, -1.66],
        [0.72, -1.79],
        [0.08, -1.71],
      ],
      0.022,
      porcelain,
    ).rotation.z = 0.16;
    const nacelle = new T.Group();
    wing.add(nacelle);
    nacelle.position.set(0.69, -0.167, 0.128);
    mount(nacelle, new T.BoxGeometry(0.047, 0.19, 0.29), steel, 0, 0.13, -0.05);
    turn(
      nacelle,
      [
        [0.085, -0.25],
        [0.13, -0.14],
        [0.141, -0.08],
        [0.144, 0.18],
        [0.135, 0.212],
        [0.119, 0.219],
        [0.119, -0.18],
      ],
      vermilion,
      40,
    );
    turn(
      nacelle,
      [
        [0.142, 0.182],
        [0.139, 0.215],
        [0.123, 0.224],
        [0.118, 0.211],
        [0.115, 0.177],
      ],
      steel,
      40,
    );
    turn(
      nacelle,
      [
        [0, 0.21],
        [0.025, 0.17],
        [0.12, 0.16],
        [0.12, 0.19],
      ],
      dark,
      40,
    );
    turn(
      nacelle,
      [
        [0, -0.315],
        [0.048, -0.26],
        [0.081, -0.246],
        [0.1, -0.21],
      ],
      dark,
      40,
    );
  }
  return { body, update() {} };
}

// A relief scanner projects luminance samples into a curved depth field.
// The rings and scan points occupy world space and share a perspective camera.
export function scan(image: HTMLImageElement) {
  const body = new T.Group(),
    cloud = new T.Group();
  body.add(cloud);
  const map = document.createElement('canvas');
  const edge = 208;
  map.width = map.height = edge;
  const ctx = map.getContext('2d')!;
  ctx.drawImage(image, 0, 0, edge, edge);
  const pixels = ctx.getImageData(0, 0, edge, edge).data;
  const xyz = [],
    rgb = [];
  for (let y = 0; y < edge; y++) {
    for (let x = 0; x < edge; x++) {
      const v = pixels[(x + y * edge) * 4] / 255;
      if (v < 0.027) continue;
      const u = (x * 2) / edge - 1,
        w = 1 - (y * 2) / edge;
      const depth = 0.65 * Math.sqrt(Math.max(0, 1 - u * u - w * w)) + 0.072 * v;
      xyz.push(u, w, depth - 0.32);
      rgb.push(v * 1.3, v * 0.37, v * 0.055);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  const points = new T.Points(
    geo,
    new T.PointsMaterial({
      size: 0.019,
      vertexColors: true,
      transparent: true,
      blending: T.NormalBlending,
      depthWrite: true,
    }),
  );
  cloud.add(points);
  const bands: T.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const band = mount(
      body,
      new T.TorusGeometry(1.1 + i * 0.046, 0.0025, 5, 140, Math.PI * (1.3 + 0.1 * i)),
      new T.MeshBasicMaterial({ color: i % 2 ? 0xf59a37 : 0x755235 }),
    );
    bands.push(band);
  }
  return {
    body,
    points,
    update(t: number) {
      bands.forEach((band, i) =>
        band.rotation.set(0.3 * Math.cos(i + t * 6), 0.52 * Math.sin(i + t * 5), i + t * (i % 2 ? -3 : 4)),
      );
    },
  };
}
