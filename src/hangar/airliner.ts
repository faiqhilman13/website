import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Dimensions in metres. The nose points along +Z, with +Y up.
const tau = 2 * Math.PI;
const paint = (color: number, metalness = 0.12, roughness = 0.38) =>
  new T.MeshStandardMaterial({ color, metalness, roughness, side: T.DoubleSide });
const mesh = (parent: T.Group, geo: T.BufferGeometry, finish: T.Material, x = 0, y = 0, z = 0) => {
  const part = new T.Mesh(geo, finish);
  part.position.set(x, y, z);
  parent.add(part);
  return part;
};

function wrap(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const surface = document.createElement('canvas');
  surface.width = width;
  surface.height = height;
  draw(surface.getContext('2d')!);
  const texture = new T.CanvasTexture(surface);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function wordmark(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, size: number) {
  ctx.save();
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'italic 900 ' + size + 'px Mona,Arial,sans-serif';
  ctx.letterSpacing = -size * 0.062 + 'px';
  ctx.translate(x, y);
  ctx.scale(width / ctx.measureText('airasia').width, 1);
  ctx.fillText('airasia', 0, 0);
  ctx.restore();
}

// Paint each side of the cabin in unwrapped coordinates so exits, windows and
// the windshield sit flush on the curved skin from every viewing angle.
function livery() {
  return wrap(4096, 1536, (c) => {
    c.fillStyle = '#d50e1b';
    c.fillRect(0, 0, 4096, 1536);
    for (const side of [1, -1]) {
      c.save();
      if (side < 0) {
        c.translate(4096, 1536);
        c.rotate(Math.PI);
      }
      const reverse = side < 0;
      const x = (p: number) => (reverse ? 4096 - p : p);
      c.save();
      if (reverse) {
        c.translate(4096, 0);
        c.scale(-1, 1);
      }
      const red = c.createLinearGradient(0, 0, 0, 768);
      red.addColorStop(0, '#ec2931');
      red.addColorStop(0.46, '#d90b16');
      red.addColorStop(0.8, '#990716');
      red.addColorStop(1, '#6d1225');
      c.fillStyle = red;
      c.fillRect(0, 0, 4096, 768);
      c.beginPath();
      c.moveTo(0, 250);
      c.bezierCurveTo(800, 300, 600, 695, 2080, 661);
      c.bezierCurveTo(3100, 636, 3790, 662, 4096, 545);
      c.lineTo(4096, 768);
      c.lineTo(0, 768);
      c.closePath();
      c.fillStyle = '#e4dfda';
      c.fill();
      c.strokeStyle = '#e7b46d';
      c.lineWidth = 8;
      c.stroke();
      c.restore();

      wordmark(c, reverse ? 870 : 1150, 504, 2030, 478);
      c.fillStyle = '#ffeacc';
      c.font = '700 23px Jet,monospace';
      c.fillText('9M  •  FH', reverse ? 3020 : 850, 427);

      c.save();
      if (reverse) {
        c.translate(4096, 0);
        c.scale(-1, 1);
      }
      c.lineWidth = 1.25;
      c.strokeStyle = '#34031250';
      for (let z = 76; z < 4096; z += 112) {
        c.beginPath();
        c.moveTo(z, 0);
        c.lineTo(z, 768);
        c.stroke();
      }
      for (const level of [166, 240, 480, 564, 714]) {
        c.beginPath();
        c.moveTo(0, level);
        c.lineTo(4096, level);
        c.stroke();
      }
      function box(
        u: number,
        v: number,
        w: number,
        h: number,
        r: number,
        color: string,
        border: string,
        line = 2,
      ) {
        c.beginPath();
        c.roundRect(u, v, w, h, r);
        c.fillStyle = color;
        c.fill();
        c.lineWidth = line;
        c.strokeStyle = border;
        c.stroke();
      }
      // Passenger windows and overwing exits.
      for (let i = 0; i < 36; i++) {
        const z = 810 + i * 77;
        if (i === 15 || i === 16) continue;
        box(z, 315, 29, 44, 13, '#141925', '#edd4b9', 3);
        box(z + 3, 319, 23, 14, 7, '#677b93', 'transparent');
      }
      for (const z of [650, 1980, 2060, 3620]) {
        const exit = z > 1000 && z < 3000;
        const w = exit ? 66 : 99;
        box(z - w / 2, exit ? 260 : 216, w, exit ? 150 : 234, 13, '#dd1620', '#720917', 7);
        box(z - w / 2, exit ? 260 : 216, w, exit ? 150 : 234, 13, 'transparent', '#fff2d9', 3.4);
        box(z - 12, 308, 24, 37, 11, '#152036', '#f6cabc', 2);
        box(z - 21, 370, 42, 6, 3, '#ebd6b2', '#80111a', 1);
      }
      // Flag and aft utility doors.
      c.fillStyle = '#fff';
      c.fillRect(3440, 222, 84, 46);
      c.fillStyle = '#af0d20';
      for (let k = 0; k < 7; k++) c.fillRect(3440, 222 + k * 6.58, 84, 3.29);
      c.fillStyle = '#122656';
      c.fillRect(3440, 222, 45, 27);
      c.fillStyle = '#ffce53';
      c.beginPath();
      c.arc(3456, 236, 10, 0, tau);
      c.fill();
      c.fillStyle = '#122656';
      c.beginPath();
      c.arc(3460, 235, 8, 0, tau);
      c.fill();
      c.fillStyle = '#ffce53';
      c.fillRect(3470, 232, 6, 6);
      if (reverse) {
        for (const z of [938, 2790]) box(z, 482, 179, 151, 14, '#00000008', '#4e2539', 3);
      }
      // Windshield panes wrap up toward the centreline on either side of the nose.
      const glass = c.createLinearGradient(0, 90, 0, 375);
      glass.addColorStop(0, '#090e16');
      glass.addColorStop(0.62, '#142039');
      glass.addColorStop(0.75, '#58708b');
      glass.addColorStop(1, '#11172c');
      c.lineJoin = 'round';
      for (const pane of [
        [
          [3932, 4],
          [3911, 162],
          [3839, 171],
          [3850, 5],
        ],
        [
          [3906, 172],
          [3822, 282],
          [3750, 260],
          [3831, 182],
        ],
        [
          [3812, 287],
          [3738, 308],
          [3690, 274],
          [3747, 268],
        ],
      ]) {
        c.beginPath();
        for (const [u, v] of pane) c.lineTo(u, v);
        c.closePath();
        c.fillStyle = glass;
        c.fill();
        c.strokeStyle = '#350915';
        c.lineWidth = 6;
        c.stroke();
        c.strokeStyle = '#ecc6b8';
        c.lineWidth = 2;
        c.stroke();
      }
      c.restore();
      // Small pressure markings next to the forward entrance.
      c.fillStyle = '#ffdbbf';
      c.fillRect(x(3550), 310, 3, 42);
      c.restore();
    }
  });
}

// A longitudinal loft allows the nose, cockpit and tail to have different
// centre heights. A surface of revolution alone makes a symmetrical nose.
function fuselage() {
  const sections = [
    [-18.8, 0.93, 0.04],
    [-18.15, 0.9, 0.24],
    [-16.9, 0.78, 0.57],
    [-15, 0.55, 1.01],
    [-13, 0.27, 1.48],
    [-11, 0.08, 1.82],
    [-9.4, 0, 1.97],
    [-7, 0, 1.99],
    [12.6, 0, 1.99],
    [14.2, -0.025, 1.96],
    [15.3, -0.1, 1.84],
    [16.1, -0.19, 1.64],
    [16.75, -0.35, 1.37],
    [17.45, -0.48, 1.07],
    [18.15, -0.54, 0.79],
    [18.64, -0.56, 0.45],
    [18.8, -0.56, 0.035],
  ];
  const curve = new T.CatmullRomCurve3(sections.map(([z, y, r]) => new T.Vector3(z, y, r)));
  const positions: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  const count = 96;
  for (let k = 0; k <= 128; k++) {
    const { x: z, y, z: r } = curve.getPoint(k / 128);
    for (let i = 0; i <= count; i++) {
      const t = i / count,
        angle = t * tau;
      positions.push(-r * Math.sin(angle), y + r * Math.cos(angle), z);
      uv.push((z + 18.8) / 37.6, 1 - t);
      const a = k * (count + 1) + i;
      if (i < count && k < 128) indices.push(a, a + 1, a + count + 1, a + 1, a + count + 2, a + count + 1);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

// Wing stations are span, height, leading edge, trailing edge, thickness.
// Closed sections curve over the spar, flatten toward the tip, then turn upward.
type Station = [number, number, number, number, number];
function surface(stations: Station[], start = 0, end = 1) {
  const pos: number[] = [],
    idx: number[] = [],
    uv: number[] = [];
  const steps = 24;
  for (const [i, [x, y, lead, trail, thick]] of stations.entries()) {
    const prev = stations[Math.max(0, i - 1)],
      next = stations[Math.min(i + 1, stations.length - 1)];
    const roll = Math.atan2(next[1] - prev[1], next[0] - prev[0]);
    for (let j = 0; j <= steps; j++) {
      const a = (tau * j) / steps;
      const span = start + (end - start) * (0.5 - 0.5 * Math.cos(a));
      const h = thick * (0.5 * Math.sin(a) * (1 - 0.56 * span) + 0.11 * Math.sin(Math.PI * span));
      pos.push(x - h * Math.sin(roll), y + h * Math.cos(roll), lead + (trail - lead) * span);
      uv.push(span, i / (stations.length - 1));
      const b = i * (steps + 1) + j;
      if (i < stations.length - 1 && j < steps)
        idx.push(b, b + steps + 1, b + 1, b + 1, b + steps + 1, b + steps + 2);
    }
  }
  const shape = new T.BufferGeometry();
  shape.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  shape.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  shape.setIndex(idx);
  shape.computeVertexNormals();
  return shape;
}

function wingPaint() {
  return wrap(1024, 1536, (c) => {
    c.fillStyle = '#d9dce1';
    c.fillRect(0, 0, 1024, 1536);
    c.fillStyle = '#8d96a1';
    c.fillRect(0, 0, 74, 1536);
    c.fillStyle = '#b0b9c5';
    c.fillRect(213, 0, 441, 1536);
    c.fillStyle = '#ebede8';
    c.fillRect(753, 0, 260, 1536);
    c.strokeStyle = '#474457';
    c.lineWidth = 2.6;
    for (const x of [74, 210, 656, 752, 805, 940]) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, 1536);
      c.stroke();
    }
    for (let i = 0; i <= 14; i++) {
      c.lineWidth = i % 2 ? 1.3 : 3;
      c.strokeRect(0, i * 104, 1024, 104);
      c.fillStyle = '#404c5a';
      c.fillRect(215, i * 104 + 9, 24, 5);
    }
    c.fillStyle = '#c70d15';
    c.fillRect(108, 1250, 9, 276);
    c.fillRect(109, 1250, 510, 9);
  });
}

function tailFin(body: T.Group) {
  function finPaint(side: number) {
    return wrap(768, 768, (c) => {
      c.fillStyle = '#d30b19';
      c.fillRect(0, 0, 768, 768);
      c.strokeStyle = '#8c1420';
      c.lineWidth = 2;
      for (let y = 0; y < 768; y += 74) c.strokeRect(0, y, 768, 74);
      c.save();
      c.translate(side === 1 ? 100 : 373, side === 1 ? 476 : 387);
      c.rotate(side === 1 ? -0.32 : 0.32);
      wordmark(c, 0, 52, 267, 126);
      c.restore();
      c.fillStyle = '#ffdda3';
      c.fillRect(0, 69, 768, 7);
    });
  }
  // Map fin markings in side elevation instead of stretching them over a tapered quad.
  for (const side of [1, -1]) {
    const g = surface([
      [0, 1, -9.3, -17.5, 0.59],
      [0, 2, -10.9, -17.64, 0.48],
      [0, 2.55, -12.3, -17.72, 0.4],
      [0, 6.88, -16.25, -18.52, 0.095],
      [0, 7.1, -16.51, -18.56, 0.04],
    ]);
    const pos = g.getAttribute('position');
    for (let k = 0; k < pos.count; k++) {
      const u = (pos.getZ(k) + 18.65) / 9.5;
      g.getAttribute('uv').setXY(k, side === 1 ? u : 1 - u, (pos.getY(k) - 0.9) / 6.45);
      pos.setX(k, Math.min(0, pos.getX(k)) * side);
    }
    // Keep only the outward surface on each side.
    const index = g.index!.array;
    const outer: number[] = [];
    for (let k = 0; k < index.length; k += 3) {
      if (
        pos.getX(index[k]) * side < -0.00001 ||
        pos.getX(index[k + 1]) * side < -0.00001 ||
        pos.getX(index[k + 2]) * side < -0.00001
      )
        outer.push(index[k], index[k + 1], index[k + 2]);
    }
    g.setIndex(outer);
    g.computeVertexNormals();
    const coat = paint(0xffffff);
    coat.map = finPaint(side);
    mesh(body, g, coat);
  }
}

function lathe(points: [number, number][]) {
  const g = new T.LatheGeometry(
    points.map(([r, z]) => new T.Vector2(r, z)),
    64,
  );
  return g.rotateX(Math.PI / 2);
}

function engine() {
  const casing = new T.Group();
  const red = paint(0xd71219),
    rim = paint(0xe1dcd6, 0.64, 0.26);
  const interior = paint(0x181922, 0.32),
    dark = paint(0x282832, 0.57);
  mesh(
    casing,
    lathe([
      [1.04, -1.7],
      [1.16, -1.42],
      [1.32, -0.75],
      [1.39, 0.58],
      [1.36, 1.46],
    ]),
    red,
  );
  mesh(
    casing,
    lathe([
      [1.36, 1.46],
      [1.33, 1.66],
      [1.28, 1.75],
      [1.18, 1.77],
      [1.12, 1.67],
      [1.11, 1.52],
    ]),
    rim,
  );
  mesh(
    casing,
    lathe([
      [1.11, 1.54],
      [1.13, 0.97],
      [0, 0.93],
    ]),
    interior,
  );
  mesh(
    casing,
    lathe([
      [1.38, 0.94],
      [1.4, 0.54],
      [1.4, 0.44],
    ]),
    paint(0xfff3db),
  );
  mesh(
    casing,
    lathe([
      [1.04, -1.7],
      [0.92, -1.86],
      [0.81, -1.86],
      [0.68, -1.38],
      [0, -1.38],
    ]),
    rim,
  );
  mesh(
    casing,
    lathe([
      [0.73, -1.42],
      [0.63, -2.32],
      [0.52, -2.48],
      [0, -2.48],
    ]),
    dark,
  );
  mesh(
    casing,
    lathe([
      [0.41, -2.48],
      [0.13, -2.79],
      [0, -2.83],
    ]),
    rim,
  );

  const fan = new T.Group();
  casing.add(fan);
  const blades: T.BufferGeometry[] = [];
  for (let i = 0; i < 22; i++) {
    const g = surface([
      [0.22, 0, 0.09, -0.043, 0.062],
      [0.58, 0.04, 0.15, -0.03, 0.095],
      [1.095, 0.29, 0.08, -0.16, 0.15],
    ]);
    g.rotateZ((tau * i) / 22);
    blades.push(g);
  }
  mesh(fan, mergeGeometries(blades), paint(0x59616d, 0.68, 0.32), 0, 0, 1.16);
  mesh(
    fan,
    lathe([
      [0, 1.53],
      [0.1, 1.5],
      [0.21, 1.4],
      [0.31, 1.12],
    ]),
    dark,
  );
  const spiral = new T.CatmullRomCurve3(
    Array.from({ length: 41 }, (_, i) => {
      const r = 0.005 + i * 0.005;
      return new T.Vector3(Math.cos(i * 0.22) * r, Math.sin(i * 0.22) * r, 1.542 - 3 * r * r);
    }),
  );
  mesh(fan, new T.TubeGeometry(spiral, 45, 0.024, 5), paint(0xf9f6e9));
  return { casing, fan };
}

export function airliner() {
  const body = new T.Group();
  const enamel = paint(0xffffff, 0.09, 0.32);
  enamel.map = livery();
  mesh(body, fuselage(), enamel);
  const white = paint(0xeeeae4),
    red = paint(0xe1111c);
  const wing = paint(0xffffff, 0.22, 0.38);
  wing.map = wingPaint();
  tailFin(body);
  const fans: T.Group[] = [];
  const wingStations: Station[] = [
    [0.96, -0.92, 4.12, -4.64, 0.9],
    [3, -0.77, 3.15, -4.15, 0.74],
    [6.2, -0.54, 1.68, -3.38, 0.56],
    [10, -0.04, -0.15, -3.91, 0.36],
    [14, 0.44, -2.03, -4.76, 0.21],
    [16.9, 0.93, -3.37, -5.02, 0.115],
    [17.22, 1.08, -3.56, -5.09, 0.098],
  ];
  const wingShape = surface(wingStations);
  const winglet = surface([
    [17.21, 1.07, -3.56, -5.09, 0.1],
    [17.48, 1.42, -3.82, -5.11, 0.087],
    [17.91, 2.99, -4.86, -5.52, 0.06],
    [17.94, 3.13, -5.02, -5.56, 0.024],
  ]);
  const stabilizer = surface([
    [0.38, 0.52, -11.77, -15.8, 0.33],
    [3.68, 1.05, -14.08, -16.52, 0.22],
    [6.31, 1.86, -16.07, -17.2, 0.068],
  ]);
  const strut = surface([
    [0, -0.21, 1.16, -1.03, 0.3],
    [0, 0.79, 0.78, -1.51, 0.42],
    [0, 1.91, -0.22, -2.6, 0.5],
  ]);
  const blip = (color: number) => new T.MeshBasicMaterial({ color });
  const beacon = blip(0xff501e);
  const bulb = new T.SphereGeometry(0.09, 12, 8);
  for (const side of [-1, 1]) {
    const half = new T.Group();
    body.add(half);
    half.scale.x = side;
    mesh(half, wingShape, wing);
    mesh(half, winglet, red);
    mesh(half, stabilizer, white);
    mesh(half, bulb, blip(side < 0 ? 0x5fffc3 : 0xff2121), 17.33, 1.15, -3.62);
    for (const [x, y, z] of [
      [4.4, -1, -4],
      [8.32, -0.58, -3.78],
      [12.32, -0.04, -4.5],
      [15.3, 0.44, -4.84],
    ]) {
      mesh(half, new T.SphereGeometry(1, 18, 10), white, x, y, z).scale.set(0.16, 0.24, 1.29);
    }
    const { casing, fan } = engine();
    half.add(casing);
    casing.position.set(5.7, -2.29, 2.55);
    casing.rotation.x = -0.025;
    mesh(casing, strut, white);
    fans.push(fan);
  }
  mesh(body, bulb, beacon, 0, 2.04, 3.22);
  mesh(body, bulb, beacon, 0, -2.035, 0.5);
  const antenna = new T.BoxGeometry(0.062, 0.37, 0.42);
  mesh(body, antenna, white, 0, 2.02, 9).rotation.x = -0.4;
  mesh(body, antenna, white, 0, 2, -6).rotation.x = -0.4;
  // A sky and ground reflection with an orange horizon at cabin height.
  const sky = wrap(512, 256, (c) => {
    const ramp = c.createLinearGradient(0, 0, 0, 256);
    for (const [k, v] of [
      [0, '#566bbc'],
      [0.37, '#ffad75'],
      [0.49, '#ffe7bf'],
      [0.53, '#f2825b'],
      [0.7, '#735176'],
      [1, '#302b51'],
    ] as const)
      ramp.addColorStop(k, v);
    c.fillStyle = ramp;
    c.fillRect(0, 0, 512, 256);
  });
  sky.mapping = T.EquirectangularReflectionMapping;
  body.traverse((item) => {
    if (item instanceof T.Mesh && item.material instanceof T.MeshStandardMaterial) {
      item.material.envMap = sky;
      item.material.envMapIntensity = 0.73;
    }
  });
  return {
    body,
    update(t: number) {
      fans.forEach((f) => (f.rotation.z = t * 6));
      beacon.color.setHex(t % 1.5 < 0.14 ? 0xffede0 : 0xb91217);
    },
  };
}
