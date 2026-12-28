// Modelos arredondados, texturas de pixel e filtro 16 bits
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const uCurva = { value: new THREE.Vector2() };
const tons = new THREE.DataTexture(new Uint8Array([120, 195, 255]), 3, 1, THREE.RedFormat);
tons.minFilter = tons.magFilter = THREE.NearestFilter;
tons.needsUpdate = true;
export function dobra(m) {
  // entorta o mundo ao longe: curvas e ladeiras
  m.onBeforeCompile = (s) => {
    s.uniforms.uCurva = uCurva;
    s.vertexShader =
      'uniform vec2 uCurva;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nfloat zz=max(0.,-mvPosition.z-9.);mvPosition.xy+=uCurva*zz*zz;gl_Position=projectionMatrix*mvPosition;',
      );
  };
  return m;
}
const mToon = dobra(new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: tons })),
  mLuz = dobra(new THREE.MeshBasicMaterial({ vertexColors: true }));
const ESF = new THREE.SphereGeometry(1, 14, 10),
  CIL = new THREE.CylinderGeometry(1, 1, 1, 14),
  CON = new THREE.ConeGeometry(1, 1, 14),
  TEL = new THREE.ConeGeometry(0.72, 1, 4).rotateY(Math.PI / 4),
  TOR = new THREE.TorusGeometry(1, 0.28, 7, 16);
const caixas = {},
  caixa = (w, h, d, r) => (caixas[[w, h, d, r]] ??= new RoundedBoxGeometry(w, h, d, 2, r));
const M4 = new THREE.Matrix4(),
  Q = new THREE.Quaternion(),
  EU = new THREE.Euler(),
  COR = new THREE.Color();
export class Mold {
  g = [];
  l = [];
  f = [];
  _(geo, c, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0, luz) {
    const n = geo.index ? geo.toNonIndexed() : geo.clone();
    n.deleteAttribute('uv');
    n.applyMatrix4(
      M4.compose(new THREE.Vector3(x, y, z), Q.setFromEuler(EU.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)),
    );
    COR.set(c);
    const k = n.attributes.position.count,
      a = new Float32Array(k * 3);
    for (let i = 0; i < k; i++) COR.toArray(a, i * 3);
    n.setAttribute('color', new THREE.BufferAttribute(a, 3));
    (luz ? this.l : this.g).push(n);
    return this;
  }
  e(c, x, y, z, ...r) {
    return this._(ESF, c, x, y, z, ...r);
  }
  c(c, x, y, z, r, h, r2 = r, ...o) {
    return this._(CIL, c, x, y, z, r, h, r2, ...o);
  }
  k(c, x, y, z, r, h, ...o) {
    return this._(CON, c, x, y, z, r, h, r, ...o);
  }
  telha(c, x, y, z, w, h, d) {
    return this._(TEL, c, x, y, z, w, h, d);
  }
  t(c, x, y, z, r, ...o) {
    return this._(TOR, c, x, y, z, r, r, r, ...o);
  }
  b(c, x, y, z, w, h, d, r = 0.12, rx = 0, ry = 0, rz = 0, luz) {
    return this._(caixa(w, h, d, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), c, x, y, z, 1, 1, 1, rx, ry, rz, luz);
  }
  cap(c, x, y, z, r, h, rx = 0, ry = 0, rz = 0) {
    return this._(new THREE.CapsuleGeometry(r, h, 4, 10), c, x, y, z, 1, 1, 1, rx, ry, rz);
  }
  luz(c, x, y, z, w, h, d) {
    return this.b(c, x, y, z, w, h, d, 0.05, 0, 0, 0, true);
  }
  placa(txt, f, c, x, y, z, w, h, ry = 0) {
    this.f.push([matTexto(txt, f, c, Math.round((w / h) * 24), 24), x, y, z, w, h, ry]);
    return this;
  }
  fim() {
    const g = this.g.length ? mergeGeometries(this.g) : null,
      l = this.l.length ? mergeGeometries(this.l) : null;
    return () => {
      const o = new THREE.Group();
      if (g) o.add(new THREE.Mesh(g, mToon));
      if (l) o.add(new THREE.Mesh(l, mLuz));
      for (const [m, x, y, z, w, h, ry] of this.f) {
        const s = new THREE.Mesh(PLANO, m);
        s.scale.set(w, h, 1);
        s.position.set(x, y, z);
        s.rotation.y = ry;
        o.add(s);
      }
      o.traverse((q) => (q.frustumCulled = false));
      return o;
    };
  }
}
const PLANO = new THREE.PlaneGeometry(1, 1);
export function tex(w, h, pinta, rep) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  pinta(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = rep ? THREE.NearestMipmapLinearFilter : THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const textos = {},
  comFonte = (w, h, p) => {
    const t = tex(w, h, p);
    document.fonts
      .load('20px "Jersey 10"')
      .then(() => {
        p(t.image.getContext('2d'), w, h);
        t.needsUpdate = true;
      })
      .catch(() => {});
    return t;
  };
function matTexto(txt, f, c, w, h) {
  return (textos[txt + f + c + w] ??= dobra(
    new THREE.MeshBasicMaterial({
      transparent: !f,
      map: comFonte(w * 2, h * 2, (g, W, H) => {
        g.clearRect(0, 0, W, H);
        if (f) {
          g.fillStyle = f;
          g.fillRect(0, 0, W, H);
        }
        let t = H * 1.05;
        do {
          g.font = `${t}px "Jersey 10"`;
          t -= 1;
        } while (g.measureText(txt).width > W * 0.92);
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = c;
        g.fillText(txt, W / 2, H / 2 + 1);
      }),
    }),
  ));
}
export const granula = (cores, s = 64, extra) =>
  tex(
    s,
    s,
    (g, w, h) => {
      let a = 7;
      const r = () => (a = (a * 16807) % 2147483647) / 2147483647;
      g.fillStyle = cores[0];
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < w * h * 0.35; i++) {
        g.fillStyle = cores[1 + ((r() * (cores.length - 1)) | 0)];
        g.fillRect((r() * w) | 0, (r() * h) | 0, 1 + ((r() * 2) | 0), 1);
      }
      extra?.(g, w, h, r);
    },
    true,
  );
export function matChao(t, rx, ry) {
  t.repeat.set(rx, ry);
  return dobra(new THREE.MeshLambertMaterial({ map: t }));
}

/* ---------- gente ---------- */
export function pessoa(p) {
  const PELE = p.pele || '#c98a5e',
    CAB = p.cabelo || '#2b1b17',
    CAL = '#27305c',
    cor = p.cor,
    claro = '#fff7e6';
  const escuro = '#' + new THREE.Color(cor).multiplyScalar(0.62).getHexString();
  const r = new THREE.Group(),
    corpo = new THREE.Group();
  r.add(corpo);
  const t = new Mold(); // tronco e cabeça
  t.e(cor, 0, 1.26, 0, 0.36, 0.33, 0.23)
    .e(cor, 0, 1.03, 0, 0.29, 0.28, 0.2)
    .e(CAL, 0, 0.82, 0, 0.28, 0.17, 0.21)
    .c(PELE, 0, 1.52, 0, 0.1, 0.2);
  t.e(PELE, 0, 1.8, 0, 0.27, 0.29, 0.27)
    .e(PELE, -0.27, 1.79, 0, 0.05, 0.08, 0.05)
    .e(PELE, 0.27, 1.79, 0, 0.05, 0.08, 0.05)
    .e(PELE, 0, 1.76, -0.27, 0.045, 0.05, 0.06);
  for (const s of [-1, 1])
    t.e('#ffffff', s * 0.1, 1.84, -0.235, 0.062, 0.075, 0.04)
      .e('#1a1020', s * 0.1, 1.835, -0.268, 0.032, 0.045, 0.02)
      .b(CAB, s * 0.1, 1.94, -0.235, 0.11, 0.03, 0.04, 0.01, 0, 0, s * -0.1);
  t.b('#7a2f2a', 0, 1.67, -0.243, 0.13, 0.03, 0.03, 0.012);
  t.e(CAB, 0, 1.88, 0.05, 0.285, 0.245, 0.265);
  const ac = {
    bone: () => t.e(cor, 0, 1.94, 0.01, 0.3, 0.2, 0.29).b(escuro, 0, 1.96, -0.33, 0.4, 0.05, 0.3, 0.02),
    boina: () => t.e(escuro, 0.05, 2.05, 0.02, 0.36, 0.1, 0.34).e(cor, 0.05, 2.13, 0.02, 0.05, 0.05, 0.05),
    faixa: () => t.c(claro, 0, 1.95, 0.0, 0.288, 0.09),
    faixaPreta: () => {
      t.c('#17121f', 0, 0.93, 0, 0.3, 0.09, 0.22).b('#17121f', 0.08, 0.8, -0.21, 0.07, 0.24, 0.04, 0.02, 0, 0, 0.2);
      t.c('#e11d2e', 0, 1.95, 0, 0.288, 0.08).b('#e11d2e', 0.06, 1.88, 0.32, 0.07, 0.3, 0.04, 0.02, 0.4, 0, 0.3);
    },
    oculos: () => {
      for (const s of [-1, 1]) t.b('#120d1c', s * 0.11, 1.84, -0.27, 0.19, 0.13, 0.06, 0.05);
      t.b('#120d1c', 0, 1.86, -0.28, 0.1, 0.03, 0.03, 0.01).e(CAB, 0, 2.05, -0.08, 0.2, 0.12, 0.16);
    },
    diagonal: () => {
      for (const z of [-0.235, 0.235]) t.b('#17121f', 0, 1.17, z, 0.15, 0.74, 0.04, 0.02, 0, 0, z < 0 ? 0.7 : -0.7);
    },
  };
  ac[p.acessorio]?.();
  t.placa(
    p.nome.toUpperCase(),
    '',
    p.acessorio === 'diagonal' ? '#e11d2e' : ['moreira', 'nathan', 'abel'].includes(p.id) ? '#ffffff' : '#17121f',
    0,
    1.24,
    0.262,
    0.62,
    0.24,
  );
  corpo.add(t.fim()());
  const junta = (pai, x, y, m) => {
    const g = new THREE.Group();
    g.position.set(x, y, 0);
    g.add(m.fim()());
    pai.add(g);
    return g;
  };
  const J = { r, corpo, b: [], ab: [], c: [], p: [] };
  for (const s of [-1, 1]) {
    const b = junta(
      corpo,
      s * 0.38,
      1.42,
      new Mold().e(cor, 0, -0.03, 0, 0.13).cap(cor, 0, -0.13, 0, 0.105, 0.12).cap(PELE, 0, -0.25, 0, 0.075, 0.14),
    );
    const a = junta(b, 0, -0.34, new Mold().cap(PELE, 0, -0.13, 0, 0.07, 0.18).e(PELE, 0, -0.3, 0, 0.095, 0.1, 0.095));
    if (p.acessorio === 'faixa') a.add(new Mold().c(claro, 0, -0.19, 0, 0.085, 0.08).fim()());
    const c = junta(corpo, s * 0.15, 0.8, new Mold().cap(CAL, 0, -0.17, 0, 0.135, 0.2));
    const q = junta(
      c,
      0,
      -0.37,
      new Mold()
        .cap(PELE, 0, -0.12, 0, 0.085, 0.18)
        .c(claro, 0, -0.24, 0, 0.095, 0.12)
        .cap('#f4f4f4', 0, -0.36, -0.06, 0.1, 0.16, Math.PI / 2)
        .b(cor, 0, -0.44, -0.06, 0.2, 0.05, 0.36, 0.02),
    );
    J.b.push(b);
    J.ab.push(a);
    J.c.push(c);
    J.p.push(q);
  }
  return J;
}
const ap = (o, e, v, k) => {
  o[e] += (v - o[e]) * k;
};
export function anima(P, est, f, dt, forca = 1) {
  const k = Math.min(1, dt * 18),
    { corpo: c, b, ab, c: q, p } = P;
  const s = Math.sin(f);
  const pose = (cx, cy, cz, l) => {
    ap(c.rotation, 'x', cx, k);
    ap(c.position, 'y', cy, k);
    ap(c.position, 'z', cz, k);
    [b[0], b[1], ab[0], ab[1], q[0], q[1], p[0], p[1]].forEach((o, i) =>
      ap(o.rotation, 'x', l[i], est === 'correr' ? 1 : k),
    );
    ap(b[0].rotation, 'z', l[8] ?? -0.15, k);
    ap(b[1].rotation, 'z', l[9] ?? 0.15, k);
  };
  if (est === 'correr')
    pose(-0.22, Math.abs(Math.cos(f)) * 0.09, 0, [
      -s * 1.05 * forca,
      s * 1.05 * forca,
      1.5,
      1.5,
      s * 1.1 * forca,
      -s * 1.1 * forca,
      -Math.max(0, Math.cos(f)) * 1.7 - 0.15,
      -Math.max(0, -Math.cos(f)) * 1.7 - 0.15,
    ]);
  else if (est === 'pular') pose(-0.1, 0, 0, [2.3, -0.8, 0.7, 0.9, 1.3, -0.5, -1.5, -0.7, -0.5, 0.5]);
  else if (est === 'deslizar') pose(1.12, 0.02, 0.55, [-0.6, -1, 0.3, 0.3, 0.5, 0.25, -0.1, -0.6, -0.8, 0.8]);
  else if (est === 'caido') pose(-1.45, 0.2, 0.7, [2.7, 2.7, 0.3, 0.3, -0.1, 0.1, -0.4, -0.2, -0.5, 0.5]);
  else if (est === 'festa')
    pose(0, Math.abs(s) * 0.16, 0, [2.9, 2.9, 0.3, 0.3, 0, 0, -0.1, -0.1, -0.25 - s * 0.2, 0.25 + s * 0.2]);
  else if (est === 'falar')
    pose(0, Math.abs(s) * 0.02, 0, [0.35 + s * 0.15, 0.7 + s * 0.4, 0.7, 1.1, 0, 0, 0, 0, -0.2, 0.2]);
  else pose(0, Math.sin(f * 0.4) * 0.012, 0, [0.05, 0.05, 0.25, 0.25, 0, 0, 0, 0, -0.18, 0.18]);
}
export function cachorro() {
  const P = '#d08a45',
    E = '#8f5526',
    r = new THREE.Group();
  r.add(
    new Mold()
      .e(P, 0, 0.55, 0, 0.2, 0.21, 0.46)
      .e('#e6b27a', 0, 0.47, -0.1, 0.15, 0.16, 0.3)
      .e(P, 0, 0.84, -0.5, 0.19, 0.18, 0.2)
      .e(P, 0, 0.72, -0.36, 0.13, 0.2, 0.16)
      .e('#e6b27a', 0, 0.79, -0.7, 0.09, 0.08, 0.14)
      .e('#17121f', 0, 0.83, -0.83, 0.045)
      .e('#17121f', -0.08, 0.9, -0.66, 0.03)
      .e('#17121f', 0.08, 0.9, -0.66, 0.03)
      .e(E, -0.17, 0.93, -0.45, 0.06, 0.14, 0.09, 0, 0, 0.5)
      .e(E, 0.17, 0.93, -0.45, 0.06, 0.14, 0.09, 0, 0, -0.5)
      .fim()(),
  );
  const rabo = new THREE.Group();
  rabo.position.set(0, 0.68, 0.42);
  rabo.add(new Mold().cap(P, 0, 0.16, 0.06, 0.05, 0.28, 0.35).fim()());
  r.add(rabo);
  const pt = [
    [-0.11, -0.28],
    [0.11, -0.28],
    [-0.11, 0.28],
    [0.11, 0.28],
  ].map(([x, z]) => {
    const g = new THREE.Group();
    g.position.set(x, 0.45, z);
    g.add(new Mold().cap(P, 0, -0.18, 0, 0.055, 0.26).e('#e6b27a', 0, -0.38, -0.03, 0.07, 0.05, 0.09).fim()());
    r.add(g);
    return g;
  });
  const ling = new THREE.Group();
  const m = new Mold();
  for (let i = 0; i < 5; i++)
    m.cap('#c0392b', (i - 2) * 0.2, -Math.abs(i - 2) * -0.05 - 0.1, 0, 0.06, 0.1, 0, 0, Math.PI / 2 + (i - 2) * 0.2);
  ling.add(m.fim()());
  ling.position.set(0, 0.8, -0.8);
  r.add(ling);
  return {
    r,
    ling,
    anda(t, ok) {
      rabo.rotation.z = Math.sin(t * 16) * 0.6;
      pt.forEach((g, i) => (g.rotation.x = ok ? Math.sin(t * 19 + (i % 3 ? 2.6 : 0)) * 0.9 : 0));
    },
  };
}

/* ---------- objetos da pista ---------- */
const roda = (m, x, y, z, r) =>
  m
    .c('#17121f', x, y, z, r, 0.24, r, 0, 0, Math.PI / 2)
    .c('#c9ced9', x, y, z, r * 0.5, 0.26, r * 0.5, 0, 0, Math.PI / 2);
const carro = (c) => {
  const m = new Mold()
    .b(c, 0, 0.62, 0, 1.85, 0.62, 4, 0.28)
    .b(c, 0, 1.08, 0.2, 1.55, 0.62, 2.1, 0.28)
    .b('#22304f', 0, 1.12, 0.2, 1.6, 0.4, 1.7, 0.14)
    .b('#22304f', 0, 1.12, 0.2, 1.3, 0.4, 2.16, 0.14);
  for (const z of [-1.25, 1.25]) for (const x of [-0.82, 0.82]) roda(m, x, 0.36, z, 0.36);
  for (const x of [-0.6, 0.6]) {
    m.e('#ffffff', x, 0.68, 1.98, 0.15, 0.13, 0.06);
    m.e('#e11d2e', x, 0.68, -1.98, 0.15, 0.11, 0.06);
  }
  return m.b('#c9ced9', 0, 0.42, 2, 1.7, 0.14, 0.12, 0.05).fim();
};
const onibus = (c, dest) => {
  const m = new Mold()
    .b(c, 0, 1.65, 0, 2.2, 2.5, 8.6, 0.32)
    .b('#22304f', 0, 2.05, 0, 2.26, 0.75, 7.6, 0.16)
    .b('#9fdcec', 0, 1.95, 4.24, 1.8, 0.95, 0.16, 0.14)
    .b('#fff7e6', 0, 1.2, 0, 2.24, 0.16, 8.4, 0.06);
  for (const z of [-2.8, 2.8]) for (const x of [-0.95, 0.95]) roda(m, x, 0.48, z, 0.48);
  for (const x of [-0.75, 0.75]) m.e('#fff3b0', x, 0.9, 4.3, 0.18, 0.14, 0.07);
  return m.placa(dest, '#17121f', '#ffb020', 0, 2.66, 4.36, 1.7, 0.36).fim();
};
const caminhao = (c) => {
  const m = new Mold()
    .b(c, 0, 1.35, 3.1, 2.2, 2.1, 1.9, 0.4)
    .b('#9fdcec', 0, 1.75, 4, 1.8, 0.8, 0.16, 0.14)
    .b('#fff7e6', 0, 2, -1.1, 2.4, 2.8, 6, 0.16)
    .b(c, 0, 1.2, -1.1, 2.44, 0.3, 6.04, 0.08)
    .b('#c9ced9', 0, 0.75, 4.06, 2, 0.4, 0.2, 0.08);
  for (const z of [-3, -1.8, 2.9]) for (const x of [-0.98, 0.98]) roda(m, x, 0.5, z, 0.5);
  for (const x of [-0.8, 0.8]) m.e('#fff3b0', x, 0.95, 4.08, 0.18, 0.16, 0.08);
  return m.fim();
};
const sorte = (fs) => {
  let i = 0;
  return () => fs[i++ % fs.length]();
};
const vaca = () => {
  const m = new Mold()
    .e('#f7f1e6', 0, 1.05, 0, 1, 0.5, 0.46)
    .e('#3a2a2a', -0.3, 1.25, 0.3, 0.36, 0.26, 0.2)
    .e('#3a2a2a', 0.45, 1.1, 0.32, 0.25, 0.26, 0.18)
    .e('#3a2a2a', 0.1, 1.35, -0.2, 0.4, 0.2, 0.3)
    .e('#f7f1e6', -1.15, 1.45, 0, 0.32, 0.27, 0.24)
    .e('#e6a29a', -1.42, 1.36, 0, 0.15, 0.17, 0.2)
    .e('#e6a29a', 0.35, 0.62, 0, 0.2, 0.14, 0.2)
    .e('#17121f', -1.24, 1.56, 0.2, 0.05)
    .e('#3a2a2a', -1.02, 1.55, 0.3, 0.08, 0.06, 0.16);
  for (const s of [-1, 1]) m.k('#e8d9b0', -1.05, 1.78, s * 0.15, 0.06, 0.25, 0, 0, s * 0.2);
  for (const x of [-0.6, 0.6])
    for (const z of [-0.25, 0.25]) m.cap('#f7f1e6', x, 0.38, z, 0.11, 0.5).c('#3a2a2a', x, 0.08, z, 0.13, 0.16);
  return m.fim();
};
const pamonha = new Mold()
  .cap('#ffd23f', 0, 0.05, 0, 0.17, 0.24)
  .e('#7fb93f', 0, -0.17, 0, 0.22, 0.22, 0.22)
  .e('#5d9632', -0.13, -0.02, 0.02, 0.08, 0.26, 0.16, 0, 0, 0.3)
  .e('#5d9632', 0.13, -0.02, 0.02, 0.08, 0.26, 0.16, 0, 0, -0.3)
  .c('#e8604c', 0, -0.02, 0, 0.195, 0.05);
export const FAB = {
  cavalete: (() => {
    const m = new Mold();
    for (const x of [-0.85, 0.85])
      m.cap('#f08a32', x, 0.42, 0.14, 0.07, 0.75, -0.3).cap('#f08a32', x, 0.42, -0.14, 0.07, 0.75, 0.3);
    for (let i = 0; i < 6; i++) m.b(i % 2 ? '#ffffff' : '#e11d2e', -0.9 + i * 0.36, 0.74, 0, 0.36, 0.32, 0.12, 0.04);
    return m.fim();
  })(),
  cerca: (() => {
    const m = new Mold();
    for (let i = 0; i < 10; i++) {
      const x = -1.98 + i * 0.44;
      m.b('#fff7e6', x, 0.4, 0, 0.26, 0.8, 0.1, 0.05).k('#fff7e6', x, 0.87, 0, 0.13, 0.16);
    }
    m.b('#e0d3bd', 0, 0.3, 0.07, 4.4, 0.1, 0.06, 0.02).b('#e0d3bd', 0, 0.62, 0.07, 4.4, 0.1, 0.06, 0.02);
    return m.fim();
  })(),
  varal: (() => {
    const m = new Mold();
    for (const x of [-2.15, 2.15]) m.c('#8a5a36', x, 1.4, 0, 0.08, 2.8);
    m.c('#fff7e6', 0, 2.5, 0, 0.02, 4.3, 0.02, 0, 0, Math.PI / 2);
    ['#e8604c', '#ffffff', '#4aa3e0', '#ffd23f'].forEach((c, i) => {
      const x = -1.55 + i * 1.03;
      m.b(c, x, 1.85, 0, 0.74, 1.2, 0.1, 0.08)
        .b(c, x - 0.42, 2.22, 0, 0.3, 0.34, 0.1, 0.07, 0, 0, 0.5)
        .b(c, x + 0.42, 2.22, 0, 0.3, 0.34, 0.1, 0.07, 0, 0, -0.5);
    });
    return m.fim();
  })(),
  placa: sorte(
    ['OBRAS', 'DESVIO', 'PAMONHA'].map((t) =>
      new Mold()
        .cap('#6b7285', -1.1, 1.4, 0, 0.07, 2.7)
        .cap('#6b7285', 1.1, 1.4, 0, 0.07, 2.7)
        .b('#ffb020', 0, 1.95, 0, 2.15, 1.35, 0.16, 0.1)
        .placa(t, '#ffd23f', '#17121f', 0, 2, 0.1, 1.9, 0.62)
        .fim(),
    ),
  ),
  carro: sorte(['#e04a3a', '#3b7dd8', '#f2c230', '#f2f0ea', '#3fa66b'].map(carro)),
  onibus: sorte([onibus('#d6402f', 'CENTRO'), onibus('#2f8f5c', 'TERMINAL'), onibus('#2f6fc4', 'SETOR BUENO')]),
  caminhao: sorte(['#e04a3a', '#3b7dd8', '#3fa66b'].map(caminhao)),
  buraco: new Mold()
    .c('#1a1424', 0, 0.03, 0, 0.95, 0.04, 0.85)
    .t('#ffb020', 0, 0.05, 0, 0.92, Math.PI / 2, 0, 0, false)
    .fim(),
  caixote: (() => {
    const m = new Mold();
    m.b('#b5793f', 0, 0.5, 0, 1.7, 1, 1.2, 0.08);
    for (let i = 0; i < 3; i++) m.b('#d99a55', 0, 0.2 + i * 0.3, 0.6, 1.74, 0.16, 0.06, 0.02);
    for (let i = 0; i < 9; i++)
      m.e(['#f08a32', '#e04a3a', '#8cc152'][i % 3], -0.6 + (i % 3) * 0.6, 1.05, -0.38 + ((i / 3) | 0) * 0.38, 0.26);
    return m.fim();
  })(),
  tambor: (() => {
    const m = new Mold().c('#d6402f', 0, 0.65, 0, 0.5, 1.3);
    for (const y of [0.12, 0.65, 1.18]) m.t('#8f2a22', 0, y, 0, 0.47, Math.PI / 2);
    return m.fim();
  })(),
  pneu: new Mold().t('#221c30', 0, 0.62, 0, 0.48).t('#6b7285', 0, 0.62, 0, 0.28).fim(),
  galinha: new Mold()
    .e('#ffffff', 0, 0.45, 0, 0.32, 0.27, 0.22)
    .e('#ffffff', -0.26, 0.74, 0, 0.14, 0.16, 0.13)
    .e('#e11d2e', -0.26, 0.92, 0, 0.1, 0.07, 0.04)
    .k('#ffb020', -0.43, 0.74, 0, 0.05, 0.14, 0, 0, Math.PI / 2)
    .e('#17121f', -0.33, 0.78, 0.11, 0.025)
    .e('#e6e0d2', 0.06, 0.47, 0.2, 0.2, 0.14, 0.06)
    .e('#ffffff', 0.32, 0.62, 0, 0.1, 0.2, 0.1)
    .c('#ffb020', 0.02, 0.13, 0.08, 0.03, 0.26)
    .c('#ffb020', 0.02, 0.13, -0.08, 0.03, 0.26)
    .fim(),
  vaca: vaca(),
  pamonha: pamonha.fim(),
  guarana: new Mold()
    .c('#1f9e4d', 0, 0, 0, 0.3, 0.82)
    .c('#c9ced9', 0, 0.43, 0, 0.26, 0.06)
    .c('#c9ced9', 0, -0.43, 0, 0.26, 0.06)
    .c('#e11d2e', 0, 0, 0, 0.31, 0.26)
    .e('#ffffff', 0, 0, 0.28, 0.1, 0.1, 0.05)
    .fim(),
  coracao: new Mold()
    .e('#ff4d6d', -0.16, 0.12, 0, 0.23, 0.23, 0.16)
    .e('#ff4d6d', 0.16, 0.12, 0, 0.23, 0.23, 0.16)
    .k('#ff4d6d', 0, -0.18, 0, 0.34, 0.5, Math.PI)
    .fim(),
  check: new Mold()
    .cap('#ffffff', -6, 2, 0, 0.14, 4)
    .cap('#ffffff', 6, 2, 0, 0.14, 4)
    .b('#2f6fc4', 0, 4, 0, 12.2, 1, 0.2, 0.1)
    .placa('CHECKPOINT', '#2f6fc4', '#ffffff', 0, 4, 0.12, 7, 0.9)
    .placa('CHECKPOINT', '#2f6fc4', '#ffffff', 0, 4, -0.12, 7, 0.9, Math.PI)
    .fim(),
  chegada: (() => {
    const m = new Mold()
      .cap('#e11d2e', -6, 2.3, 0, 0.22, 4.6)
      .cap('#e11d2e', 6, 2.3, 0, 0.22, 4.6)
      .b('#17121f', 0, 4.7, 0, 12.4, 1.4, 0.2, 0.1)
      .placa('CHEGADA', '#17121f', '#ffd23f', 0, 4.7, 0.12, 7, 1.1)
      .placa('CHEGADA', '#17121f', '#ffd23f', 0, 4.7, -0.12, 7, 1.1, Math.PI);
    for (let i = 0; i < 24; i++)
      for (let j = 0; j < 3; j++)
        m.b((i + j) % 2 ? '#ffffff' : '#17121f', -5.75 + i * 0.5, 0.02, j * 0.5 - 0.5, 0.5, 0.03, 0.5, 0.01);
    return m.fim();
  })(),
  gigante: (() => {
    const m = new Mold().cap('#ffd23f', 0, 0, 0, 2.2, 5, 0, 0, Math.PI / 2);
    for (const s of [-1, 1]) m.e('#6fae3a', s * 3.5, 0, 0, 1.6, 2.35, 2.35).e('#4f8a2b', s * 4.7, 0, 0, 0.9, 1, 1);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.283;
      m.e('#4f8a2b', 0, Math.cos(a) * 1.9, Math.sin(a) * 1.9, 2.7, 0.42, 0.42);
    }
    for (const x of [-1.2, 1.2]) m.t('#e04a3a', x, 0, 0, 2.15, 0, Math.PI / 2);
    return m.fim();
  })(),
};
export const DIM = {
  // meia largura, meia profundidade, base, topo
  cavalete: [1.05, 0.15, 0, 0.86],
  cerca: [2.2, 0.12, 0, 0.88],
  varal: [2.2, 0.15, 1.15, 2.6],
  placa: [1.1, 0.15, 1.2, 2.7],
  carro: [0.92, 1.95, 0, 1.4],
  onibus: [1.1, 4.25, 0, 2.9],
  caminhao: [1.2, 4, 0, 3.3],
  buraco: [0.75, 0.6, 0, 0.12],
  caixote: [0.85, 0.6, 0, 1.25],
  tambor: [0.48, 0.45, 0, 1.3],
  pneu: [0.3, 0.55, 0, 1.15],
  galinha: [0.32, 0.22, 0, 0.75],
  vaca: [1.2, 0.4, 0, 1.75],
};

/* ---------- cenário ---------- */
const arvore = (c1, c2) =>
  new Mold()
    .c('#7d5233', 0, 1.1, 0, 0.2, 2.2)
    .e(c1, 0, 3, 0, 1.35, 1.15, 1.35)
    .e(c2, -0.75, 2.6, 0.4, 0.8)
    .e(c2, 0.8, 2.8, -0.3, 0.85)
    .e(c2, 0.1, 3.8, 0.2, 0.8)
    .fim();
const casa = (c, t) =>
  new Mold()
    .b(c, 0, 1.6, 0, 6.4, 3.2, 7, 0.2)
    .telha(t, 0, 4.1, 0, 7.6, 1.9, 8.2)
    .b('#7d5233', 3.2, 1.05, 1.4, 0.14, 2.1, 1.1, 0.05)
    .b('#9fdcec', 3.2, 1.8, -1.4, 0.14, 1.2, 1.7, 0.08)
    .b('#fff7e6', 3.24, 1.8, -1.4, 0.1, 0.1, 1.7, 0.03)
    .b('#fff7e6', 3.26, 1.12, -1.4, 0.3, 0.12, 1.9, 0.04)
    .c('#3b7dd8', -0.8, 4.9, -1, 0.7, 0.9)
    .fim();
const loja = (c, txt, toldo) => {
  const m = new Mold().b(c, 0, 2.6, 0, 6.4, 5.2, 8, 0.3).b('#22304f', 3.2, 1.2, 0, 0.12, 2, 5.4, 0.1);
  for (let i = 0; i < 8; i++) m.cap(i % 2 ? '#fff7e6' : toldo, 3.65, 2.45, -2.8 + i * 0.8, 0.3, 0.7, 0, 0, 1.1);
  for (const z of [-2.2, 0, 2.2]) m.b('#9fdcec', 3.2, 4.3, z, 0.1, 0.9, 1.2, 0.1);
  return m.placa(txt, '#17121f', '#ffd23f', 3.27, 3.3, 0, 5.4, 0.8, Math.PI / 2).fim();
};
const predio = (c, h, ok) => {
  const m = new Mold().b(c, 0, h / 2, 0, 6.6, h, 8, 0.5).c('#4a5578', 0, h + 0.5, 0, 0.8, 1);
  let i = 0;
  for (let y = 1.6; y < h - 1; y += 1.7)
    for (const z of [-2.7, -0.9, 0.9, 2.7])
      (++i * 7) % 5 < 3
        ? m.luz(i % 3 ? '#ffd86b' : '#ffb36b', 3.3, y, z, 0.1, 0.95, 1)
        : m.b('#2a3358', 3.3, y, z, 0.1, 0.95, 1, 0.08);
  return (ok ? m.placa(ok, '#e11d6e', '#ffffff', 3.4, 3, 0, 5, 0.9, Math.PI / 2) : m).fim();
};
const poste = (luz) => {
  const m = new Mold().c('#6b7285', 0, 2.6, 0, 0.09, 5.2).cap('#6b7285', 0.6, 5.2, 0, 0.07, 1.1, 0, 0, Math.PI / 2);
  return (luz ? m.luz('#fff3b0', 1.1, 5.08, 0, 0.7, 0.16, 0.35) : m.b('#fff7e6', 1.1, 5.08, 0, 0.7, 0.16, 0.35)).fim();
};
const barraca = (a, f) => {
  const m = new Mold();
  for (const x of [-1.2, 1.2]) for (const z of [-1.9, 1.9]) m.c('#8a5a36', x, 1.3, z, 0.07, 2.6);
  for (let i = 0; i < 7; i++)
    m.cap(i % 2 ? '#fff7e6' : a, 0, 2.75, -1.95 + i * 0.65, 0.32, 2.6, 0, 0, Math.PI / 2 - 0.15);
  m.b('#b5793f', 0.2, 0.55, 0, 2, 1.1, 3.8, 0.1);
  for (let i = 0; i < 15; i++) m.e(f[i % f.length], -0.3 + (i % 3) * 0.5, 1.2, -1.6 + ((i / 3) | 0) * 0.8, 0.27);
  return m.fim();
};
const bandeirinhas = (() => {
  const m = new Mold();
  for (let i = 0; i < 18; i++) {
    const x = -6.4 + i * 0.75;
    m.k(['#e8604c', '#ffd23f', '#4aa3e0', '#6fbf4b'][i % 4], x, 4.7 + (x / 6.4) ** 2 * 1.1, 0, 0.26, 0.6, Math.PI);
  }
  return m.fim();
})();
export const CEN = {
  bairro: {
    cada: 9.4,
    x: 11.6,
    lados: [
      casa('#f2b98a', '#c2553d'),
      arvore('#3f9a4a', '#57b556'),
      loja('#e8785c', 'PADARIA', '#e11d2e'),
      casa('#a9d3c0', '#b34c38'),
      loja('#f4d06f', 'AÇAÍ', '#7a3fa0'),
      arvore('#3f9a4a', '#57b556'),
      casa('#e9e0cf', '#c2553d'),
      loja('#6fb5c9', 'BAR DO ZÉ', '#2f8f5c'),
    ],
    borda: [poste(), arvore('#3f9a4a', '#6cc261')],
  },
  feira: {
    cada: 6.4,
    x: 8.2,
    lados: [
      barraca('#e04a3a', ['#f08a32', '#ffd23f']),
      barraca('#3fa66b', ['#e04a3a', '#8cc152']),
      arvore('#3f9a4a', '#57b556'),
      barraca('#3b7dd8', ['#ffd23f', '#8cc152']),
      arvore('#4d9e3c', '#7cc24f'),
    ],
    borda: [arvore('#2f7f42', '#4aa653')],
    cima: bandeirinhas,
  },
  br: {
    cada: 11,
    x: 10.5,
    lados: [
      arvore('#f2c230', '#ffdd57'),
      new Mold().k('#b8693d', 0, 0.9, 0, 0.8, 1.9).e('#b8693d', 0.5, 0.4, 0.2, 0.5).fim(),
      arvore('#7a9a3a', '#93b04a'),
      new Mold().e('#c07a4a', 0, 0.7, 0, 1.6, 1.1, 1.3).e('#a8653a', 1.2, 0.4, 0.5, 0.9, 0.7, 0.8).fim(),
      new Mold()
        .cap('#6b7285', 0, 1.6, -1.7, 0.12, 3.2)
        .cap('#6b7285', 0, 1.6, 1.7, 0.12, 3.2)
        .b('#fff7e6', 0, 4, 0, 0.3, 2.4, 6, 0.12)
        .placa('POSTO DO CARVÃO', '#e11d2e', '#ffffff', 0.17, 4, 0, 5.6, 1.6, Math.PI / 2)
        .fim(),
    ],
    borda: [new Mold().c('#8a5a36', 0, 0.6, 0, 0.1, 1.2).fim()],
  },
  noite: {
    cada: 9.4,
    x: 11.6,
    lados: [
      predio('#5b4a8a', 11),
      predio('#8a4a6e', 8, 'KARAOKÊ'),
      predio('#3f5a94', 14),
      predio('#6e4a8a', 9, 'PIZZARIA'),
      predio('#4a6a8f', 12),
    ],
    borda: [poste(true)],
  },
};

/* ---------- fundo pintado e filtro ---------- */
export const fundo = (f) =>
  tex(
    512,
    160,
    (g, w, h) => {
      let a = 11;
      const r = () => (a = (a * 16807) % 2147483647) / 2147483647;
      const n = f.ceu.length;
      f.ceu.forEach((c, i) => {
        g.fillStyle = c;
        g.fillRect(0, ((i * 110) / n) | 0, w, 160);
      });
      if (f.noite) {
        for (let i = 0; i < 120; i++) {
          g.fillStyle = r() < 0.3 ? '#ffffff' : '#a9a6e0';
          g.fillRect((r() * w) | 0, (r() * 85) | 0, 1, 1);
        }
        g.fillStyle = '#fff3c4';
        g.beginPath();
        g.arc(180, 34, 13, 0, 7);
        g.fill();
        g.fillStyle = '#e8d79a';
        g.fillRect(175, 30, 4, 3);
        g.fillRect(183, 38, 5, 4);
      } else
        for (let i = 0; i < 9; i++) {
          const x = r() * w,
            y = 14 + r() * 48,
            s = 9 + r() * 12;
          for (const [c, o] of [
            [f.nuvemS, 2],
            [f.nuvem, 0],
          ]) {
            g.fillStyle = c;
            for (let j = -2; j < 3; j++) {
              g.beginPath();
              g.ellipse(
                x + j * s * 0.7,
                y + o + Math.abs(j) * 2,
                s * (0.75 - Math.abs(j) * 0.15),
                s * (0.42 - Math.abs(j) * 0.08),
                0,
                0,
                7,
              );
              g.fill();
            }
          }
        }
      const morro = (c, b, am, s) => {
        g.fillStyle = c;
        for (let x = 0; x < w; x++) {
          const u = (x / w) * 6.283;
          const y = b - am * (0.5 + 0.3 * Math.sin(u * s) + 0.2 * Math.sin(u * (s * 2 + 1) + 2));
          g.fillRect(x, y | 0, 1, h);
        }
      };
      morro(f.morro[0], 118, 34, 3);
      if (f.predios)
        for (let x = 0; x < w; x += 9 + r() * 10) {
          const H = 12 + r() * 30,
            W = 8 + r() * 7;
          g.fillStyle = f.predios[(r() * f.predios.length) | 0];
          g.fillRect(x | 0, (116 - H) | 0, W | 0, 60);
          g.fillStyle = f.noite ? '#ffd86b' : '#ffffff66';
          for (let i = 0; i < 6; i++) g.fillRect((x + 1 + r() * (W - 3)) | 0, (118 - H + r() * (H - 4)) | 0, 1, 2);
        }
      morro(f.morro[1], 126, 14, 5);
      g.fillStyle = f.nevoa;
      g.fillRect(0, 126, w, 40);
    },
    true,
  );
export class Filtro16 {
  constructor(r) {
    this.r = r;
    this.rt = new THREE.WebGLRenderTarget(4, 4, {
      type: THREE.HalfFloatType,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      depthTexture: new THREE.DepthTexture(4, 4),
    });
    this.u = {
      t: { value: this.rt.texture },
      z: { value: this.rt.depthTexture },
      px: { value: new THREE.Vector2() },
      clarao: { value: 0 },
    };
    this.cena = new THREE.Scene();
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.cena.add(
      new THREE.Mesh(
        new THREE.PlaneGeometry(2, 2),
        new THREE.ShaderMaterial({
          uniforms: this.u,
          depthTest: false,
          depthWrite: false,
          vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
          fragmentShader: `
      uniform sampler2D t,z;uniform vec2 px;uniform float clarao;varying vec2 v;
      float D(vec2 p){float d=texture2D(z,p).x;return .2*300./(300.-(299.8)*d);}
      float B(vec2 p){ivec2 i=ivec2(mod(p,4.));int k=i.x+i.y*4;float m[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);return m[k]/16.-.47;}
      void main(){vec2 c=(floor(v/px)+.5)*px;vec3 k=texture2D(t,c).rgb;float d=D(c);
        float n=min(min(D(c+vec2(px.x,0.)),D(c-vec2(px.x,0.))),min(D(c+vec2(0.,px.y)),D(c-vec2(0.,px.y))));
        float b=step(.22+d*d/260.,d-n)*(1.-smoothstep(22.,46.,n));
        k=mix(1.055*pow(max(k,0.),vec3(1./2.4))-.055,12.92*k,step(k,vec3(.0031308)));
        float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,1.18);k=mix(k,k*vec3(.22,.16,.32),b);k=mix(k,vec3(1.),clarao);
        k=floor(clamp(k,0.,1.)*15.+.5+B(floor(v/px))*.75)/15.;gl_FragColor=vec4(k,1.);}`,
        }),
      ),
    );
  }
  tamanho(w, h) {
    const e = Math.min(w, h) / 248,
      W = Math.round(w / e),
      H = Math.round(h / e);
    this.rt.setSize(W, H);
    this.u.px.value.set(1 / W, 1 / H);
  }
  desenha(cena, cam) {
    this.r.setRenderTarget(this.rt);
    this.r.render(cena, cam);
    this.r.setRenderTarget(null);
    this.r.render(this.cena, this.cam);
  }
}
