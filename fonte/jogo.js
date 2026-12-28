import * as THREE from 'three';
import { FAB, DIM, CEN, pessoa, anima, cachorro, granula, matChao, fundo, Filtro16, uCurva, Mold } from './arte.js';
const $ = (s) => document.querySelector(s),
  P = window.PERSONAGENS,
  H = window.HISTORIA;
const LONGE = 120,
  GRAV = 30,
  PULO = 10.4,
  LATERAL = 9.5,
  BORDA = 5.1;
const sorteio = (a) => a[(Math.random() * a.length) | 0],
  lim = (v, a, b) => Math.min(b, Math.max(a, v));
const ler = (k, d) => {
    try {
      return JSON.parse(localStorage.getItem(k)) ?? d;
    } catch {
      return d;
    }
  },
  gravar = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {}
  };
const relogioTxt = (t) => `${(t / 60) | 0}:${String((t % 60) | 0).padStart(2, '0')}.${((t * 10) % 10) | 0}`;
await document.fonts.load('20px "Jersey 10"').catch(() => {});

/* ===== FASES ===== tam = comprimento, vel = [início, fim], padroes = o que aparece */
const FASES = [
  {
    nome: 'Pega o Caramelo!',
    tam: 900,
    vel: [13, 16],
    cen: 'bairro',
    chao: ['#6d6a85', '#5f5c78', '#7a7792', '#66637f'],
    lado: ['#5cae4f', '#4d9c45', '#6cc05a', '#86cf63'],
    calcada: '#d9cdbb',
    faixa: '#fff3d6',
    nevoa: '#c9ecf2',
    ceu: ['#2f7fd6', '#4a98e4', '#6db4ee', '#93cff4', '#b6e2f5'],
    nuvem: '#ffffff',
    nuvemS: '#a9cdec',
    morro: ['#7fb5c4', '#5fa584'],
    predios: ['#a9cbdc', '#93bcd2', '#bcd6e0'],
    hemi: ['#ffffff', '#8fa3b8', 1.9],
    sol: ['#fff0d0', 2],
    padroes: ['cavaletes', 'carros', 'cerca', 'cruza', 'placas', 'diagonal', 'buracos', 'vindo'],
    cruzador: 'carro',
    vindo: 'carro',
    bloco: 'carro',
    musica: 0,
  },
  {
    nome: 'Corre na Feira',
    tam: 1000,
    vel: [14, 17],
    cen: 'feira',
    chao: ['#d9a56a', '#cc955a', '#e3b57b', '#c18a50'],
    lado: ['#5cae4f', '#4d9c45', '#6cc05a', '#86cf63'],
    calcada: '#7cc24f',
    nevoa: '#ffe6b0',
    ceu: ['#3a9ad9', '#5cb3e0', '#8accde', '#bfe0cc', '#f5e3b0'],
    nuvem: '#fffdf0',
    nuvemS: '#e6cfa0',
    morro: ['#8fc08a', '#5fa35a'],
    hemi: ['#fff8e6', '#a8936e', 2],
    sol: ['#ffe6b0', 2.1],
    padroes: ['varal', 'caixotes', 'cerca', 'galinhas', 'diagonal', 'cavaletes', 'slalom', 'varal'],
    cruzador: 'galinha',
    bloco: 'caixote',
    musica: 1,
  },
  {
    nome: 'BR do Carvão',
    tam: 1150,
    vel: [15, 18.5],
    cen: 'br',
    chao: ['#5d5568', '#524a5e', '#6b6276', '#574f63'],
    lado: ['#d08045', '#c0703a', '#dd9455', '#b5652f'],
    calcada: '#c98a4e',
    faixa: '#ffd23f',
    nevoa: '#ffb877',
    ceu: ['#5a3f94', '#94508f', '#d0647c', '#f28a62', '#ffb060'],
    nuvem: '#ffc48f',
    nuvemS: '#c8607c',
    morro: ['#a8557a', '#8a4a52'],
    hemi: ['#ffe0c0', '#8a5a78', 1.9],
    sol: ['#ffc080', 2.3],
    padroes: ['vindo', 'vacas', 'pneus', 'slalom', 'placas', 'buracos', 'vindo', 'diagonal', 'cerca'],
    cruzador: 'pneu',
    vindo: 'caminhao',
    bloco: 'carro',
    musica: 2,
  },
  {
    nome: 'A Grande Pamonha',
    tam: 1150,
    vel: [15, 18],
    cen: 'noite',
    noite: true,
    fuga: 560,
    chao: ['#3a3560', '#322e55', '#454070', '#37325c'],
    lado: ['#4d4778', '#443f6d', '#575084', '#3d3863'],
    calcada: '#6c649c',
    faixa: '#ffd23f',
    nevoa: '#3b2a6b',
    ceu: ['#120d33', '#1d1449', '#2c1d5e', '#3f2872', '#563580'],
    morro: ['#2c2160', '#241b52'],
    predios: ['#33276e', '#3f2f80', '#2a2060'],
    hemi: ['#b9b4ff', '#5a3f7a', 1.9],
    sol: ['#ffc9a0', 1.7],
    padroes: ['carros', 'cruza', 'placas', 'cavaletes', 'vindo', 'buracos', 'slalom'],
    cruzador: 'carro',
    vindo: 'onibus',
    bloco: 'carro',
    musica: 3,
  },
];
let prog = ler('tropa2.progresso', { fase: 0, notas: {} }),
  sel = Math.max(
    0,
    P.findIndex((p) => p.id === ler('tropa.ultimo', '')),
  ),
  faseSel = Math.min(prog.fase, FASES.length - 1);

/* ===== CENA ===== */
const cv = $('#c'),
  renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
renderer.info.autoReset = false;
const filtro = new Filtro16(renderer),
  cena = new THREE.Scene(),
  cam = new THREE.PerspectiveCamera(58, 1, 0.2, 300);
cena.add(cam);
cena.fog = new THREE.Fog('#fff', 50, LONGE);
const hemi = new THREE.HemisphereLight(),
  sol = new THREE.DirectionalLight();
sol.position.set(-6, 11, 7);
cena.add(hemi, sol);
const ceu = new THREE.Mesh(
  new THREE.PlaneGeometry(1, 1),
  new THREE.MeshBasicMaterial({ fog: false, depthWrite: false, depthTest: false }),
);
ceu.renderOrder = -9;
ceu.frustumCulled = false;
ceu.position.z = -200;
ceu.scale.set(560, 175, 1);
cam.add(ceu);
let mundo = new THREE.Group(),
  rolantes = [],
  chaos = [];
cena.add(mundo);
function cenario(n) {
  if (mundo.userData.n === n) return;
  const f = FASES[n];
  cena.remove(mundo);
  mundo = new THREE.Group();
  mundo.userData.n = n;
  cena.add(mundo);
  rolantes = [];
  chaos = [];
  cena.fog.color.set(f.nevoa);
  renderer.setClearColor(f.nevoa);
  hemi.color.set(f.hemi[0]);
  hemi.groundColor.set(f.hemi[1]);
  hemi.intensity = f.hemi[2];
  sol.color.set(f.sol[0]);
  sol.intensity = f.sol[1];
  ceu.material.map?.dispose();
  ceu.material.map = fundo(f);
  ceu.material.needsUpdate = true;
  const plano = (w, x, y, cores, esc) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, 240, Math.ceil(w / 8), 90),
      matChao(granula(cores), w / esc, 240 / esc),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, 0);
    m.frustumCulled = false;
    mundo.add(m);
    chaos.push([m.material.map, esc]);
  };
  plano(9.6, 0, 0, f.chao, 5);
  plano(110, 0, -0.06, f.lado, 7);
  const roda = (fab, cada, x, desl = 0, giro = 0, y = 0) => {
    const n = Math.ceil(132 / cada);
    for (let i = 0; i < n; i++) {
      const o = (Array.isArray(fab) ? fab[(i + desl) % fab.length] : fab)();
      o.position.set(x, y, 14 - i * cada - desl);
      o.rotation.y = giro;
      mundo.add(o);
      rolantes.push([o, n * cada]);
    }
  };
  for (const l of [-1, 1]) {
    roda(new Mold().b(f.calcada, 0, 0.06, 0, 2, 0.2, 6.1, 0.07).fim(), 6, l * 5.85);
    const c = CEN[f.cen];
    roda(c.lados, c.cada, l * c.x, l > 0 ? 3 : 0, l > 0 ? Math.PI : 0);
    roda(c.borda, c.cada * 1.7, l * 6.6, l > 0 ? 5 : 1, l > 0 ? Math.PI : 0);
  }
  if (f.faixa) roda(new Mold().b(f.faixa, 0, 0.012, 0, 0.2, 0.03, 2.6, 0.01).fim(), 6, 0);
  if (CEN[f.cen].cima) roda(CEN[f.cen].cima, 17, 0);
}
let heroi,
  sombraG = new THREE.MeshBasicMaterial({ color: '#17121f', transparent: true, opacity: 0.4, depthWrite: false });
const sombraGeo = new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2);
const sombra = new THREE.Mesh(sombraGeo, sombraG);
cena.add(sombra);
const dog = cachorro();
cena.add(dog.r);
const gig = FAB.gigante();
cena.add(gig);
gig.visible = false;
const torcida = P.map((p) => {
  const t = pessoa(p);
  t.r.visible = false;
  cena.add(t.r);
  return t;
});
// poeira e brilhos
const po = Array.from({ length: 40 }, () => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 7, 5), new THREE.MeshBasicMaterial());
  m.visible = false;
  cena.add(m);
  return { m, t: 0 };
});
let poI = 0;
function solta(n, x, y, z, cor, f = 3, r = 0.16) {
  while (n--) {
    const p = po[poI++ % 40];
    Object.assign(p, { t: 0.45, r, vx: (Math.random() - 0.5) * f, vy: Math.random() * f, vz: Math.random() * f });
    p.m.position.set(x, y, z);
    p.m.material.color.set(cor);
    p.m.visible = true;
  }
}

/* ===== GERADOR DE FASE ===== sempre igual para dar para decorar */
function montar(n) {
  const f = FASES[n],
    l = [];
  let s = 77 + n * 131;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647,
    q = (a) => a[(r() * a.length) | 0];
  const add = (tipo, d, x, o = {}) => l.push({ tipo, d, x, y: 0, k: 1, ...o });
  const pam = (d, x0, x1, n = 5, arco = 0) => {
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? i / (n - 1) : 0;
      add('pamonha', d + (u - 0.5) * (n - 1) * 1.7, x0 + (x1 - x0) * u, {
        y: arco ? 0.75 + arco * (1 - (2 * u - 1) ** 2) : 0.75,
      });
    }
  };
  let gx = 0;
  const abre = () => (gx = lim(gx + (r() - 0.5) * 9, -3.6, 3.6));
  const pad = {
    cavaletes(d) {
      const x = abre();
      for (let i = -2; i < 3; i++)
        if (Math.abs(i * 2.2 - x) < 1.2 || r() < 0.6)
          add(i * 2.2 === 0 || r() < 0.75 ? 'cavalete' : f.bloco === 'caixote' ? 'caixote' : 'tambor', d, i * 2.2);
      for (const o of l) if (o.d === d && o.tipo !== 'cavalete' && Math.abs(o.x - x) < 1.6) o.tipo = 'cavalete';
      pam(d, x, x, 5, 1.35);
    },
    carros(d) {
      const x = abre();
      for (let i = -4.4; i <= 4.4; i += 2.2) if (Math.abs(i - x) > 2.1) add(f.bloco, d + (r() - 0.5) * 3, i);
      pam(d, x, x, 6);
      return 4;
    },
    caixotes(d) {
      pad.carros(d);
    },
    slalom(d) {
      let l0 = r() < 0.5 ? -1 : 1;
      for (let i = 0; i < 3; i++) {
        for (const x of [0, 2.2, 4.4])
          add(f.bloco === 'carro' ? 'tambor' : 'caixote', d + i * 13, l0 * x + (x ? 0 : l0 * 0.3));
        pam(d + i * 13, -l0 * 3, -l0 * 3, 3);
        if (i < 2) pam(d + i * 13 + 6.5, -l0 * 2, l0 * 2, 4);
        l0 *= -1;
      }
      gx = l0 * 3;
      return 28;
    },
    cerca(d) {
      add('cerca', d, -2.6);
      add('cerca', d, 2.2 - 0.4);
      if (f.cen === 'feira' || f.cen === 'bairro') add('cavalete', d, 5.1);
      else add('cavalete', d, 4.9);
      const x = abre();
      pam(d, x, x, 5, 1.35);
    },
    varal(d) {
      add('varal', d, -2.5);
      add('varal', d, 2.5);
      const x = abre();
      pam(d, x, x, 4);
    },
    placas(d) {
      for (let i = -2; i < 3; i++) add('placa', d, i * 2.3);
      const x = abre();
      pam(d, x, x, 4);
    },
    cruza(d) {
      const x = q([-1.2, 1.2]),
        dir = q([-1, 1]);
      add(f.cruzador, d, x, { vx: dir * 0.32, giro: (Math.PI / 2) * dir });
      gx = x > 0 ? -2.8 : 2.8;
      pam(d, gx, gx, 5);
      return 4;
    },
    galinhas(d) {
      for (let i = 0; i < 4; i++)
        add('galinha', d + i * 5, (r() - 0.5) * 7, {
          vx: (i % 2 ? -1 : 1) * (0.22 + r() * 0.12),
          giro: i % 2 ? 0 : Math.PI,
        });
      pam(d + 7, -2.5, 2.5, 8);
      gx = 0;
      return 16;
    },
    pneus(d) {
      for (let i = 0; i < 4; i++)
        add('pneu', d + i * 5.5, (r() - 0.5) * 7, { vx: (i % 2 ? -1 : 1) * 0.3, rola: 1, giro: Math.PI / 2 });
      pam(d + 8, 2.8, -2.8, 8);
      gx = 0;
      return 17;
    },
    vacas(d) {
      const x = abre();
      for (const c of [-3.8, -1.2, 1.4, 4])
        if (Math.abs(c - x) > 2)
          add('vaca', d + (r() - 0.5) * 2, c, { vx: (r() - 0.5) * 0.06, giro: r() < 0.5 ? 0 : Math.PI });
      pam(d, x, x, 5);
      return 2;
    },
    vindo(d) {
      const lado = q([-1, 1]);
      add(f.vindo, d + 6, lado * 2.4, { k: 1.7 });
      add(f.vindo, d + 24, -lado * 2.4, { k: 1.7 });
      pam(d + 5, -lado * 2.6, -lado * 2.6, 5);
      pam(d + 23, lado * 2.6, lado * 2.6, 5);
      gx = lado * 2.6;
      return 28;
    },
    buracos(d) {
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) add('buraco', d + i * 7, -3.6 + j * 4.4 + (i % 2) * 2.4);
      const x = (gx = q([-3.6, 0.8]));
      pam(d, x, x, 5, 1.35);
      return 14;
    },
    diagonal(d) {
      const a = q([-1, 1]);
      pam(d + 4, -4 * a, 4 * a, 8);
      pam(d + 20, 4 * a, -4 * a, 8);
      add('tambor', d + 3, 3 * a);
      add('tambor', d + 20, 3 * a * -1 * -1 * 0 + 0.2);
      gx = -4 * a;
      return 26;
    },
  };
  const ini = [
    ['carros', 46],
    ['cavaletes', 72],
    ['placas', 98],
  ];
  let d = 48,
    i = 0,
    ult = '';
  if (!n) {
    for (const [p, x] of ini) pad[p](x);
    d = 124;
  }
  const cp = f.fuga ? f.fuga : f.tam * 0.5;
  let passou = false;
  while (d < f.tam - 34) {
    if (!passou && d > cp - 26) {
      add('check', cp, 0);
      d = cp + (f.fuga ? 52 : 24);
      passou = true;
      if (f.fuga) add('guarana', cp + 30, 0, { y: 1 });
      continue;
    }
    if (f.fuga && d > cp) {
      const m = i++ % 4,
        x = q([-3, 0, 3]);
      if (m === 0) {
        add('cavalete', d, x);
        add('cavalete', d, x > 0 ? x - 2.3 : x + 2.3);
        pam(d, x, x, 5, 1.35);
      } else if (m === 1) {
        add('buraco', d, x);
        pam(d, x ? -x : 3, x ? -x : 3, 4);
      } else if (m === 2) pam(d, -x || -3, x || 3, 7);
      else {
        add('tambor', d, x);
        add('buraco', d + 2, x > 0 ? -3 : 3);
        pam(d, x ? 0 : -3, x ? 0 : -3, 4);
      }
      d += 22 - ((d - cp) / f.tam) * 6;
      continue;
    }
    let p = f.padroes[i < f.padroes.length ? i : (r() * f.padroes.length) | 0];
    if (p === ult) p = q(f.padroes);
    ult = p;
    i++;
    if (i % 6 === 4) add('guarana', d - 9, gx, { y: 1 });
    if (i % 7 === 6) add('coracao', d - 9, -gx || 2, { y: 1 });
    d += (pad[p](d) || 0) + 23 - (4 * d) / f.tam;
  }
  add('chegada', f.tam, 0);
  l.sort((a, b) => a.d / 1 - b.d);
  return { lista: l, cp, total: l.filter((o) => o.tipo === 'pamonha').length };
}

/* ===== ESTADO ===== */
const J = {
  fase: 'menu',
  n: 0,
  dist: 0,
  x: 0,
  vx: 0,
  y: 0,
  vy: 0,
  chao: true,
  desl: 0,
  av: 0,
  turbo: 0,
  graca: 0,
  caido: 0,
  vidas: 3,
  pam: 0,
  t: 0,
  quedas: 0,
  tremor: 0,
  clarao: 0,
  rev: 0,
  buf: '',
  bufT: 0,
  f: 0,
  frente: 0,
  gig: 24,
};
let nivel,
  idx = 0,
  objs = [],
  salvo = null,
  avisoT = 0;
const avisar = (t, d = 1.7) => {
    $('#aviso').textContent = t;
    avisoT = d;
  },
  falar = (tipo, d = 1.5) => {
    $('#balao').textContent = sorteio(P[sel][tipo]);
    $('#balao').hidden = false;
    J.fala = d;
  };
const limpar = () => {
  objs.forEach((o) => {
    cena.remove(o.m);
  });
  objs = [];
};
function trocaHeroi() {
  if (heroi) cena.remove(heroi.r);
  heroi = pessoa(P[sel]);
  cena.add(heroi.r);
}
const tela = (...m) => {
  for (const i of ['menu', 'hud', 'dialogo', 'pausa', 'fim']) $('#' + i).hidden = !m.includes(i);
};

function iniciar(n, ck) {
  J.n = n;
  cenario(n);
  nivel = montar(n);
  limpar();
  const c = ck ? salvo : null;
  Object.assign(J, {
    fase: 'correndo',
    dist: c ? c.d : 0,
    x: 0,
    vx: 0,
    y: 0,
    vy: 0,
    chao: true,
    desl: 0,
    av: 0,
    turbo: 0,
    graca: c ? 1.5 : 0,
    caido: 0,
    vidas: 3,
    pam: c ? c.pam : 0,
    t: c ? c.t : 0,
    quedas: c ? c.quedas + J.perdeu : 0,
    perdeu: 0,
    tremor: 0,
    rev: 0,
    bufT: 0,
    largada: 1.3,
    gig: 24,
    fimT: 0,
    fuga: 0,
    dica: 0,
    combo: 0,
  });
  if (!c) salvo = null;
  idx = nivel.lista.findIndex((o) => o.d > J.dist + 12);
  torcida.forEach((t) => (t.r.visible = false));
  gig.visible = false;
  dog.ling.visible = n === 0;
  dog.x = 0;
  heroi.r.rotation.set(0, 0, 0);
  heroi.corpo.rotation.set(0, 0, 0);
  heroi.corpo.position.set(0, 0, 0);
  if (FASES[n].fuga && J.dist >= FASES[n].fuga) virar(1, true);
  else ajustaCiclo(14);
  tela('hud');
  document.body.classList.add('jogando');
  document.activeElement?.blur();
  $('#pista u').style.left = (nivel.cp / FASES[n].tam) * 100 + '%';
  J.clarao = 1;
  avisar(c ? 'Checkpoint' : `Fase ${n + 1}\n${FASES[n].nome}`, 2);
  J.fala = 0;
  $('#balao').hidden = true;
  falar('inicio', 2);
  tocarMusica(FASES[n].musica);
  cam.userData.corta = 1;
}
const ajustaCiclo = (max) => {
  J.max = max;
  for (const [o, c] of rolantes) {
    while (o.position.z > max) o.position.z -= c;
    while (o.position.z <= max - c) o.position.z += c;
  }
};
function virar(v) {
  J.rev = v;
  J.clarao = 1;
  cam.userData.corta = 1;
  ajustaCiclo(v ? 74 : 14);
  gig.visible = !!v;
  J.gig = 24;
  if (v) {
    avisar('A pamonha soltou! Corre!', 2.4);
    J.tremor = 1;
    bum(60, 0.8);
  }
}

/* ===== HISTÓRIA ===== */
const palco = new THREE.Scene(),
  camP = new THREE.PerspectiveCamera(36, 1, 0.2, 300);
palco.background = new THREE.Color('#141033');
palco.add(new THREE.HemisphereLight('#dcd8ff', '#3a2a5a', 1.8));
const spot = new THREE.DirectionalLight('#ffe9c4', 2.4);
spot.position.set(-3, 6, 6);
palco.add(spot);
const disco = new THREE.Mesh(
  new THREE.CircleGeometry(4.6, 40).rotateX(-Math.PI / 2),
  new THREE.MeshLambertMaterial({ color: '#3a3478' }),
);
palco.add(disco);
const elenco = P.map((p) => {
    const t = pessoa(p);
    palco.add(t.r);
    return t;
  }),
  dogP = cachorro();
palco.add(dogP.r);
const churras = new Mold()
  .c('#3a3550', 0, 0.85, 0, 0.75, 0.5)
  .c('#17121f', 0, 1.12, 0, 0.8, 0.08)
  .c('#6b7285', -0.4, 0.35, 0.3, 0.05, 0.8)
  .c('#6b7285', 0.4, 0.35, 0.3, 0.05, 0.8)
  .c('#6b7285', 0, 0.35, -0.45, 0.05, 0.8)
  .cap('#c0392b', -0.3, 1.22, 0, 0.09, 0.5, Math.PI / 2)
  .cap('#c0392b', 0, 1.22, 0, 0.09, 0.5, Math.PI / 2)
  .cap('#ffd23f', 0.32, 1.22, 0, 0.12, 0.4, Math.PI / 2)
  .fim()();
palco.add(churras);
let H1 = null;
function historia(falas, depois, final) {
  limpar();
  H1 = { falas, i: -1, depois, final };
  J.fase = 'historia';
  tela('dialogo');
  document.body.classList.add('jogando');
  $('#aviso').textContent = '';
  $('#turbo').hidden = $('#balao').hidden = true;
  gig.visible = false;
  tocarMusica(final ? 1 : 4);
  proxFala();
}
function proxFala() {
  if (!H1) return;
  if (H1.i >= 0 && H1.c < H1.txt.length) {
    H1.c = H1.txt.length;
    return;
  }
  if (++H1.i >= H1.falas.length) return fimCena();
  const [q, t] = H1.falas[H1.i],
    eu = P[sel].id;
  let id = q === 'heroi' ? eu : q.split('/').find((x) => x !== eu) || q;
  H1.quem = P.findIndex((p) => p.id === id);
  H1.txt = t.replaceAll('{H}', P[sel].nome);
  H1.c = 0;
  H1.giro = 0;
  const b = $('#fala b');
  b.textContent = H1.quem < 0 ? '' : P[H1.quem].nome;
  b.style.color =
    H1.quem < 0
      ? ''
      : { moreira: '#c3a6ff', endrew: '#ffffff', nathan: '#6fe08f', abel: '#8fbcff' }[id] || P[H1.quem].cor;
  $('#fala small').textContent =
    H1.i +
    1 +
    '/' +
    H1.falas.length +
    (document.body.classList.contains('toque') ? '  toque para seguir' : '  Espaço para seguir');
}
function fimCena() {
  const d = H1.depois;
  H1 = null;
  d();
}
$('#fala').onclick = proxFala;
$('#pularCena').onclick = fimCena;
function abrirFase(n) {
  ligarSom();
  gravar('tropa.ultimo', P[sel].id);
  historia(H.antes[n], () => iniciar(n));
}

/* ===== COMANDOS ===== */
const tec = {},
  joy = { x: 0, y: 0 },
  MAPA = {
    ArrowLeft: 'e',
    KeyA: 'e',
    ArrowRight: 'd',
    KeyD: 'd',
    ArrowUp: 'c',
    KeyW: 'c',
    ArrowDown: 'b',
    KeyS: 'b',
    Space: 'pulo',
    KeyZ: 'pulo',
    KeyK: 'pulo',
    KeyX: 'baixo',
    KeyJ: 'baixo',
    KeyC: 'baixo',
    ShiftLeft: 'baixo',
    ShiftRight: 'baixo',
  };
function acao(a) {
  if (J.fase !== 'correndo') return;
  J.buf = a;
  J.bufT = 0.16;
  if (a === 'baixo' && !J.chao) {
    J.vy = -22;
    J.bufT = 0.4;
  }
}
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  document.body.classList.remove('toque');
  const a = MAPA[e.code],
    ok = e.code === 'Enter' || e.code === 'Space';
  if (a && e.code !== 'ShiftLeft' && e.code !== 'ShiftRight') e.preventDefault();
  if (e.repeat) return;
  if (a) tec[a] = 1;
  if (e.code === 'KeyM') return som();
  const foco = document.activeElement?.tagName === 'BUTTON' && document.activeElement.id !== 'som';
  if (J.fase === 'correndo') {
    if (e.code === 'KeyP' || e.code === 'Escape') pausar();
    else if (a === 'pulo' || a === 'baixo') acao(a);
  } else if (J.fase === 'pausa') {
    if (e.code === 'KeyP' || e.code === 'Escape' || (ok && !foco)) {
      e.preventDefault();
      voltar();
    }
  } else if (J.fase === 'historia') {
    if (e.code === 'Escape') fimCena();
    else if (ok) {
      e.preventDefault();
      proxFala();
    }
  } else if (J.fase === 'menu') {
    if (a === 'e' || a === 'd') escolher((sel + (a === 'e' ? P.length - 1 : 1)) % P.length);
    else if (a === 'c' || a === 'b') {
      faseSel = lim(faseSel + (a === 'c' ? -1 : 1), 0, Math.min(prog.fase, 3));
      escolher(sel);
    } else if (ok && !foco) {
      e.preventDefault();
      abrirFase(faseSel);
    }
  } else if ((J.fase === 'fim' || J.fase === 'clear') && !$('#fim').hidden) {
    if (e.code === 'Escape') menu();
    else if (ok && !foco) {
      e.preventDefault();
      $('#seguir').click();
    }
  }
});
addEventListener('keyup', (e) => {
  const a = MAPA[e.code];
  if (a) tec[a] = 0;
  if (e.code === 'Space' && a) e.preventDefault();
});
let dedo = null;
const alav = $('#alav');
addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') document.body.classList.add('toque');
});
cv.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'touch' || J.fase !== 'correndo' || dedo) return;
  dedo = { id: e.pointerId, x: e.clientX, y: e.clientY };
  alav.hidden = false;
  alav.style.left = e.clientX + 'px';
  alav.style.top = e.clientY + 'px';
  alav.firstChild.style.transform = '';
});
addEventListener('pointermove', (e) => {
  if (dedo?.id !== e.pointerId) return;
  let x = (e.clientX - dedo.x) / 46,
    y = (e.clientY - dedo.y) / 46;
  const m = Math.hypot(x, y);
  if (m > 1) {
    x /= m;
    y /= m;
  }
  joy.x = Math.abs(x) < 0.15 ? 0 : x;
  joy.y = Math.abs(y) < 0.25 ? 0 : y;
  alav.firstChild.style.transform = `translate(${x * 40}px,${y * 40}px)`;
});
const solto = (e) => {
  if (e && dedo?.id !== e.pointerId) return;
  dedo = null;
  joy.x = joy.y = 0;
  alav.hidden = true;
};
addEventListener('pointerup', solto);
addEventListener('pointercancel', solto);
addEventListener('contextmenu', (e) => e.preventDefault());
$('#bPula').addEventListener('pointerdown', () => acao('pulo'));
$('#bDesl').addEventListener('pointerdown', () => acao('baixo'));
$('#bPausa').onclick = pausar;
function pausar() {
  if (J.fase !== 'correndo') return;
  J.fase = 'pausa';
  tela('hud', 'pausa');
  document.body.classList.remove('jogando');
  solto();
  for (const k in tec) tec[k] = 0;
}
function voltar() {
  J.fase = 'correndo';
  tela('hud');
  document.body.classList.add('jogando');
  document.activeElement?.blur();
  ligarSom();
}
document.addEventListener('visibilitychange', () => document.hidden && pausar());
addEventListener('blur', () => {
  for (const k in tec) tec[k] = 0;
  pausar();
});
$('#voltar').onclick = voltar;
$('#sair').onclick = $('#trocar').onclick = menu;
$('#jogar').onclick = () => abrirFase(faseSel);
$('#seguir').onclick = () => J.seguir();
$('#sub').textContent = H.titulo;

/* ===== SOM ===== */
let ac,
  mudo = ler('tropa.mudo', false),
  prox = 0,
  pm = 0,
  faixaM = null,
  ruido;
function ligarSom() {
  ac ??= new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === 'suspended') ac.resume();
  if (!ruido) {
    ruido = ac.createBuffer(1, 8000, ac.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < 8000; i++) d[i] = Math.random() * 2 - 1;
  }
}
function nota(f, d = 0.1, tipo = 'square', v = 0.05, f2 = f, q = 0) {
  if (mudo || !ac) return;
  const o = ac.createOscillator(),
    g = ac.createGain(),
    t = ac.currentTime + q;
  o.type = tipo;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0008, t + d);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + d);
}
function chiado(d, v, q = 0, freq = 6000) {
  if (mudo || !ac) return;
  const s = ac.createBufferSource(),
    g = ac.createGain(),
    b = ac.createBiquadFilter(),
    t = ac.currentTime + q;
  s.buffer = ruido;
  b.type = 'bandpass';
  b.frequency.value = freq;
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0008, t + d);
  s.connect(b).connect(g).connect(ac.destination);
  s.start(t);
  s.stop(t + d);
}
const bum = (f, d) => {
  nota(f * 2, d, 'sine', 0.25, 25);
  chiado(Math.min(0.4, d), 0.2, 0, 500);
};
const MUS = [
  // andamento, acordes (semitons), melodia em colcheias (graus, . = pausa)
  [
    0.115,
    [
      [0, 4, 7],
      [5, 9, 12],
      [7, 11, 14],
      [0, 4, 7],
    ],
    '7.79c.9.7.4.2.4.9.9c e.c.9.7.9...b.bd g.d.b.9.b.c.9.7.4.7.......',
    220,
  ],
  [
    0.105,
    [
      [0, 4, 7],
      [7, 11, 14],
      [9, 12, 16],
      [5, 9, 12],
    ],
    'c..c9.7.4.7.9.c.b..b9.7.2.7.b.d.c..ce.c.9.c.e.g.9..9c.9.5.9.c.a.',
    247,
  ],
  [
    0.1,
    [
      [0, 3, 7],
      [8, 12, 15],
      [3, 7, 10],
      [10, 14, 17],
    ],
    '7..7a.7.3...0.3.8..8c.8.7...3.7.a..af.a.7...a.f.a..ad.a.5.7.a...',
    196,
  ],
  [
    0.092,
    [
      [0, 3, 7],
      [0, 3, 7],
      [8, 12, 15],
      [7, 11, 14],
    ],
    '0.3.7.3.8.7.3.0.0.3.7.a.c.a.7.3.8.c.f.c.8.7.8.c.7.b.d.b.g.d.b.7.',
    185,
  ],
  [
    0.19,
    [
      [0, 4, 7],
      [9, 12, 16],
      [5, 9, 12],
      [7, 11, 14],
    ],
    '4...7...9...7...4...c...9.......5...9...c...9...b...d...7.......',
    196,
  ],
];
const tocarMusica = (n) => {
    faixaM = MUS[n];
    pm = 0;
    prox = 0;
  },
  st = (b, s) => b * 2 ** (s / 12);
function musica() {
  if (!ac || mudo || !faixaM || J.fase === 'pausa') return;
  if (prox < ac.currentTime) prox = ac.currentTime + 0.04;
  const [tp, ac4, mel, b] = faixaM;
  while (prox < ac.currentTime + 0.14) {
    const q = prox - ac.currentTime,
      c = ac4[(pm >> 4) & 3],
      i = pm & 15;
    const h = parseInt(mel[pm & 63] ?? '.', 36);
    if (h >= 0) nota(st(b * 2, h), tp * 1.7, 'square', 0.028, undefined, q);
    nota(st(b, c[i % 3] + (i % 6 > 2 ? 12 : 0)), tp * 0.8, 'triangle', 0.035, undefined, q);
    if (i % 4 === 0 || i % 8 === 6) nota(st(b / 2, c[0]), tp * 1.8, 'triangle', 0.11, undefined, q);
    if (tp < 0.15) {
      if (i % 8 === 0) nota(140, 0.12, 'sine', 0.16, 42, q);
      if (i % 8 === 4) chiado(0.09, 0.07, q, 2200);
      if (i % 2) chiado(0.03, 0.025, q, 8500);
    }
    pm++;
    prox += J.turbo > 0 ? tp * 0.85 : tp;
  }
}
const som = () => {
    mudo = !mudo;
    gravar('tropa.mudo', mudo);
    rotSom();
  },
  rotSom = () => ($('#som').textContent = 'Som: ' + (mudo ? 'desligado' : 'ligado'));
$('#som').onclick = (e) => {
  ligarSom();
  som();
  e.currentTarget.blur();
};

/* ===== MENU ===== */
function menu() {
  limpar();
  J.fase = 'menu';
  Object.assign(J, { x: 0, vx: 0, y: 0, desl: 0, tremor: 0, turbo: 0, graca: 0, caido: 0, rev: 0, dist: 0 });
  cenario(faseSel);
  ajustaCiclo(14);
  gig.visible = false;
  torcida.forEach((t) => (t.r.visible = false));
  $('#balao').hidden = $('#turbo').hidden = true;
  avisar('', 0);
  tela('menu');
  $('#menu').scrollTop = 0;
  document.body.classList.remove('jogando');
  cam.userData.corta = 1;
  faixaM = null;
  escolher(sel);
}
function escolher(i) {
  const novo = i !== sel || !heroi;
  sel = i;
  const p = P[i];
  if (novo) trocaHeroi();
  J.giro = 1;
  cenario(faseSel);
  $('#quem b').textContent = p.nome;
  $('#quem span').textContent = p.titulo;
  const faz = (cls, ok, f) => {
    const b = document.createElement('button');
    b.className = cls;
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', ok);
    b.tabIndex = -1;
    b.onclick = () => {
      ligarSom();
      nota(520, 0.08, 'square', 0.04, 780);
      f();
    };
    return b;
  };
  $('#cartas').replaceChildren(
    ...P.map((q, k) => {
      const b = faz('carta', k === i, () => escolher(k));
      b.style.setProperty('--c', q.cor);
      b.append(document.createElement('i'), q.nome);
      return b;
    }),
  );
  $('#fases').replaceChildren(
    ...FASES.map((f, k) => {
      const b = faz('fase', k === faseSel, () => {
          faseSel = k;
          escolher(sel);
        }),
        s = document.createElement('small'),
        n = prog.notas[k];
      b.disabled = k > prog.fase;
      s.textContent = b.disabled ? 'Trancada' : n ? `Nota ${n.nota}, ${relogioTxt(n.t)}` : 'Nova';
      b.append(`${k + 1}. ${f.nome}`, s);
      return b;
    }),
  );
}

/* ===== SIMULAÇÃO ===== */
function cair(o) {
  J.vidas--;
  J.perdeu++;
  J.caido = 1;
  J.av = 0;
  J.desl = 0;
  J.turbo = 0;
  J.combo = 0;
  J.tremor = 0.45;
  bum(80, 0.4);
  nota(420, 0.5, 'square', 0.06, 90);
  solta(12, J.x, 1, -0.4, '#fff3d6', 7, 0.2);
  lancar(o);
  falar('morte', 1.3);
  if (J.vidas <= 0) {
    J.fase = 'fim';
    J.fimT = 1.5;
  }
}
function lancar(o) {
  if (o.tipo === 'buraco') {
    o.foi = 1;
    return;
  }
  o.voa = 0.001;
  o.voaX = (o.x >= J.x ? 1 : -1) * (4 + Math.random() * 5);
}
function passo(dt) {
  const f = FASES[J.n];
  if (J.largada > 0) J.largada -= dt;
  J.t += dt;
  for (const k of ['turbo', 'graca', 'bufT']) J[k] = Math.max(0, J[k] - dt);
  let ix = (tec.d || 0) - (tec.e || 0) + joy.x,
    iy = (tec.c || 0) - (tec.b || 0) - joy.y;
  if (J.rev) {
    ix = -ix;
    iy = Math.max(0, -iy);
  }
  ix = lim(ix, -1, 1);
  iy = lim(iy, -1, 1);
  if (J.caido > 0) {
    ix = iy = 0;
    J.caido -= dt;
    if (J.caido <= 0) J.graca = 1.8;
  }
  J.av += (iy - J.av) * Math.min(1, dt * 5);
  const alvo = ix * LATERAL,
    dv = 62 * dt;
  J.vx += lim(alvo - J.vx, -dv, dv);
  J.x += J.vx * dt;
  if (Math.abs(J.x) > BORDA) {
    J.x = Math.sign(J.x) * BORDA;
    J.vx = 0;
  }
  const base = (f.vel[0] + ((f.vel[1] - f.vel[0]) * J.dist) / f.tam) * (J.rev ? 0.86 : 1),
    v = J.caido > 0 ? base * 0.22 : (J.v = base * (1 + J.av * (J.av > 0 ? 0.28 : 0.3)) * (J.turbo > 0 ? 1.4 : 1));
  J.vel = v;
  J.dist += v * dt;
  J.f += dt * (6 + v * 0.52);
  if (!J.chao) {
    J.vy -= GRAV * dt;
    J.y += J.vy * dt;
    if (J.y <= 0) {
      J.y = J.vy = 0;
      J.chao = true;
      solta(4, J.x, 0.1, 0, '#fff3d6', 2.5, 0.13);
    }
  }
  J.desl = Math.max(0, J.desl - dt);
  if (J.desl > 0 && Math.random() < 0.25) solta(1, J.x, 0.1, 0.3, '#fff3d6', 2, 0.14);
  if (J.turbo > 0 && Math.random() < 0.3) solta(1, J.x + Math.random() - 0.5, 1, 0.3, '#7dff9a', 3, 0.13);
  if (J.bufT > 0 && J.chao && J.caido <= 0) {
    if (J.buf === 'pulo') {
      J.vy = PULO;
      J.chao = false;
      J.desl = 0;
      nota(280, 0.18, 'square', 0.045, 680);
    } else {
      J.desl = 0.62;
      chiado(0.25, 0.1, 0, 1500);
    }
    J.bufT = 0;
  }
  while (idx < nivel.lista.length && nivel.lista[idx].d - J.dist < LONGE) {
    const q = nivel.lista[idx++],
      m = FAB[q.tipo](),
      o = { ...q, m, x0: q.x };
    if (q.giro) m.rotation.y = q.giro;
    cena.add(m);
    objs.push(o);
    if (DIM[q.tipo] && q.tipo !== 'buraco' && q.tipo !== 'cerca') {
      const s = new THREE.Mesh(sombraGeo, sombraG),
        [w, h] = DIM[q.tipo];
      s.scale.set(w * 1.25, 1, h * 1.25 + 0.15);
      s.position.y = 0.03;
      m.add(s);
    }
  }
  const topo = J.y + (J.desl > 0 ? 0.85 : 2);
  for (const o of objs) {
    const a = o.d - J.dist;
    o.z = -a * o.k;
    if (o.vx) o.x = o.x0 + o.vx * a;
    if (o.voa) {
      o.voa += dt;
      if (o.voa > 1.1) o.fora = 1;
      continue;
    }
    if (o.z > (J.rev ? 30 : 12)) {
      o.fora = 1;
      continue;
    }
    if (o.tipo === 'check') {
      if (!o.foi && a <= 0) {
        o.foi = 1;
        salvo = { d: J.dist, pam: J.pam, t: J.t, quedas: J.quedas + J.perdeu };
        J.vidas = Math.min(3, J.vidas + 1);
        [523, 659, 784].forEach((x, i) => nota(x, 0.12, 'square', 0.05, x, i * 0.08));
        if (f.fuga) virar(1);
        else {
          avisar('Checkpoint!');
          falar('marco', 1.8);
        }
      }
      continue;
    }
    if (o.tipo === 'chegada') {
      if (a <= 0) return chegou();
      continue;
    }
    const dim = DIM[o.tipo],
      lx = Math.abs(o.x - J.x);
    if (!dim) {
      if (Math.abs(o.z) < 0.9 && lx < 1 && o.y + 0.45 > J.y - 0.2 && o.y - 0.4 < topo + 0.2) {
        o.fora = 1;
        if (o.tipo === 'pamonha') {
          J.pam++;
          J.combo = J.t - (J.tp || 0) < 0.5 ? Math.min(10, J.combo + 1) : 0;
          J.tp = J.t;
          nota(st(660, J.combo * 1.2), 0.08, 'square', 0.035, st(990, J.combo));
          solta(2, o.x, 1, 0, '#ffe98a', 4, 0.08);
        } else if (o.tipo === 'coracao') {
          J.vidas = Math.min(3, J.vidas + 1);
          avisar('Vida!');
          nota(500, 0.3, 'square', 0.05, 1000);
        } else {
          J.turbo = 4.5;
          J.graca = 5.3;
          avisar('Turbo de guaraná!');
          falar('turbo');
          [440, 554, 659, 880].forEach((x, i) => nota(x, 0.14, 'square', 0.05, x, i * 0.07));
        }
      }
      continue;
    }
    let [hw, hz, b, t] = dim;
    if (o.giro && o.tipo === 'carro') [hw, hz] = [hz, hw];
    if (o.foi) continue;
    if (Math.abs(o.z) < hz + 0.22 && lx < hw + 0.24 && topo > b && J.y < t) {
      if (J.turbo > 0) {
        lancar(o);
        J.tremor = Math.max(J.tremor, 0.16);
        bum(110, 0.15);
      } else if (J.graca > 0 || J.caido > 0) continue;
      else if (hz > 0.7 && !o.giro && o.z + hz > 0.9 && lx > hw - 0.35) {
        const s = Math.sign(J.x - o.x) || 1;
        J.x = o.x + s * (hw + 0.26);
        J.vx = s * 5;
        if (!(o.rasp > J.t)) {
          o.rasp = J.t + 0.5;
          J.tremor = 0.15;
          J.av = -0.6;
          nota(190, 0.12, 'sawtooth', 0.07, 90);
          solta(4, J.x - s * 0.3, 1, 0, '#ffd23f', 4, 0.09);
          falar('raspao', 1);
        }
      } else return cair(o);
    }
  }
  objs = objs.filter((o) => !o.fora || (cena.remove(o.m) && false));
  for (const [o, c] of rolantes) {
    o.position.z += v * dt;
    if (o.position.z > J.max) o.position.z -= c;
  }
  if (J.rev) {
    const alvoG = J.caido > 0 ? 6 : 17 - J.av * -2;
    J.gig += (alvoG - J.gig) * Math.min(1, dt * (J.caido > 0 ? 1.6 : 0.8));
    if (J.t % 0.5 < dt) {
      J.tremor = Math.max(J.tremor, 0.09);
      nota(70, 0.12, 'sine', 0.14, 35);
    }
  }
  if (!J.n && J.dica < 4 && !salvo) {
    const tq = document.body.classList.contains('toque'),
      D = [
        [14, tq ? 'Arraste o dedo para andar' : 'Setas ou WASD: andar'],
        [50, tq ? 'Botão Pula' : 'Espaço: pular'],
        [77, tq ? 'Botão Desliza' : 'X: deslizar'],
        [112, 'Para frente acelera, para trás freia'],
      ][J.dica];
    if (J.dist > D[0]) {
      avisar(D[1], 1.8);
      J.dica++;
    }
  }
}
function chegou() {
  J.fase = 'chegando';
  J.fimT = 2.6;
  J.turbo = 0;
  J.desl = 0;
  J.caido = 0;
  J.graca = 0;
  gig.userData.para = J.gig;
  faixaM = null;
  [523, 523, 523, 698, 880, 784, 1047].forEach((x, i) => nota(x, 0.2, 'square', 0.06, x, i * 0.11));
  falar('turbo', 2.4);
  J.clarao = J.rev ? 1 : 0;
  if (J.rev) {
    J.rev = 0;
    ajustaCiclo(14);
    cam.userData.corta = 1;
    gig.visible = false;
  }
  let k = 0;
  torcida.forEach((t, i) => {
    t.r.visible = i !== sel;
    if (i !== sel) {
      t.r.position.set([-3.4, 3.4, -4.6, 4.6, 2.2][k], 0, -9 - (k % 3));
      t.r.rotation.y = Math.PI;
      k++;
    }
  });
}
function resumo() {
  J.fase = 'clear';
  const q = J.quedas + J.perdeu,
    pc = J.pam / nivel.total,
    nt = pc >= 0.75 && !q ? 'S' : pc >= 0.55 && q <= 1 ? 'A' : pc >= 0.35 && q <= 4 ? 'B' : 'C',
    n = J.n,
    ant = prog.notas[n],
    ord = 'SABC';
  prog.fase = Math.max(prog.fase, Math.min(n + 1, 3));
  if (!ant || ord.indexOf(nt) < ord.indexOf(ant.nota) || (nt === ant.nota && J.t < ant.t))
    prog.notas[n] = { nota: nt, t: J.t };
  gravar('tropa2.progresso', prog);
  painel(
    'Fase concluída!',
    nt,
    { S: 'Goated!', A: 'Massa!', B: 'Bom demais.', C: 'Paia, mas passou.' }[nt],
    [
      ['Pamonhas', `${J.pam}/${nivel.total}`],
      ['Tempo', relogioTxt(J.t)],
      ['Quedas', q],
    ],
    n < 3 ? 'Próxima fase' : 'Ver o final',
    () => (n < 3 ? ((faseSel = n + 1), abrirFase(n + 1)) : historia(H.final, menu, true)),
  );
  $('#nota').style.color = { S: '#ffd23f', A: '#6fe08f', B: '#8fbcff', C: '#ff9a7a' }[nt];
}
function painel(t, nt, txt, d, b, seguir) {
  $('#fimT').textContent = t;
  $('#nota').textContent = nt;
  $('#nota').hidden = !nt;
  $('#fimTxt').textContent = txt;
  $('#dados').replaceChildren(
    ...d.flatMap(([a, v]) => {
      const x = document.createElement('dt'),
        y = document.createElement('dd');
      x.textContent = a;
      y.textContent = v;
      return [x, y];
    }),
  );
  $('#seguir').textContent = b;
  J.seguir = seguir;
  tela('hud', 'fim');
  document.body.classList.remove('jogando');
  $('#balao').hidden = true;
  solto();
}

/* ===== DESENHO ===== */
const v3 = new THREE.Vector3(),
  pc = new THREE.Vector3(),
  pa = new THREE.Vector3(0, 1, 0),
  dp = new THREE.Vector3(),
  da = new THREE.Vector3();
let tempo = 0;
function desenhar(dt) {
  tempo += dt;
  const F = J.fase,
    corre = F === 'correndo',
    alto = innerHeight > innerWidth,
    emMenu = F === 'menu',
    f = FASES[emMenu ? faseSel : J.n];
  if (F === 'chegando' || F === 'clear') {
    const v = F === 'chegando' ? Math.max(0, J.fimT - 1.5) * 9 : 0;
    J.dist += v * dt;
    J.f += dt * 13;
    J.x += (0 - J.x) * Math.min(1, dt * 3);
    J.y = Math.max(0, J.y - dt * 7);
    for (const o of objs) o.z = -(o.d - J.dist) * o.k;
    for (const [o, c] of rolantes) {
      o.position.z += v * dt;
      if (o.position.z > J.max) o.position.z -= c;
    }
    torcida.forEach((t, i) => {
      if (t.r.visible) {
        t.r.position.z += v * dt;
        anima(t, 'festa', tempo * 9 + i, dt);
      }
    });
    if (F === 'chegando' && (J.fimT -= dt) <= 0) resumo();
  }
  if (F === 'fim' && J.fimT > 0 && (J.fimT -= dt) <= 0)
    painel(
      'Paia.',
      '',
      `Você fez ${Math.floor((J.dist / FASES[J.n].tam) * 100)}% da fase.`,
      [],
      salvo ? 'Voltar ao checkpoint' : 'Tentar de novo',
      () => iniciar(J.n, !!salvo),
    );
  // herói
  const r = heroi.r;
  r.position.set(J.x, J.y, 0);
  sombra.position.set(J.x, 0.04, 0);
  sombra.scale.setScalar(Math.max(0.22, 0.5 - J.y * 0.13));
  let gy = 0;
  if (emMenu) {
    J.giro = Math.max(0, J.giro - dt * 1.7);
    gy = Math.PI + Math.sin(tempo) * 0.3 + J.giro ** 2 * 6;
    r.rotation.y = gy;
    anima(heroi, 'festa', tempo * 4, dt);
  } else {
    const parou = F === 'clear' || (F === 'chegando' && J.fimT < 1.5);
    gy = parou ? Math.PI : lim(-J.vx / 13, -0.75, 0.75);
    r.rotation.y += (gy - r.rotation.y) * Math.min(1, dt * 13);
    r.rotation.z += ((corre ? -J.vx * 0.018 : 0) - r.rotation.z) * Math.min(1, dt * 10);
    anima(
      heroi,
      J.caido > 0 || F === 'fim'
        ? 'caido'
        : parou
          ? 'festa'
          : J.desl > 0
            ? 'deslizar'
            : !J.chao && corre
              ? 'pular'
              : 'correr',
      J.f,
      dt,
      0.85 + J.av * 0.2,
    );
  }
  r.visible = !(corre && J.graca > 0 && J.turbo <= 0 && (tempo * 8) % 1 < 0.35);
  for (const o of objs) {
    const m = o.m;
    if (o.voa) {
      m.position.x += o.voaX * dt;
      m.position.y += 9 * dt;
      m.position.z -= 5 * dt;
      m.rotation.x += 6 * dt;
      m.rotation.z += 5 * dt;
      continue;
    }
    const flut = !DIM[o.tipo] && o.tipo !== 'check' && o.tipo !== 'chegada';
    m.position.set(
      o.x,
      o.y +
        (flut ? Math.sin(tempo * 4 + o.d) * 0.08 : o.tipo === 'galinha' ? Math.abs(Math.sin(tempo * 16)) * 0.12 : 0),
      o.z ?? -200,
    );
    if (flut) m.rotation.y = tempo * 3 + o.d * 0.2;
    if (o.rola) m.children[0].rotation.z = -o.x * 1.6;
  }
  // caramelo
  const d = dog.r,
    ladrao = J.n === 0 && !emMenu;
  let dx, dz;
  if (emMenu) {
    dx = 1.5;
    dz = 0.1;
    d.rotation.y = Math.PI - 0.4;
  } else {
    d.rotation.y = 0;
    if (ladrao && (corre || F === 'pausa' || F === 'fim')) {
      dx = Math.sin(J.dist * 0.035) * 3.6;
      dz = -15 - Math.sin(J.dist * 0.02) * 3;
    } else {
      J.ladoD = J.x > 2.4 ? -1 : J.x < -2.4 ? 1 : J.ladoD || 1;
      dx = J.x + J.ladoD * 1.7;
      dz = J.rev ? 0.8 : -0.9;
    }
  }
  const kd = emMenu ? 1 : Math.min(1, dt * 5);
  d.position.x += (dx - d.position.x) * kd;
  d.position.z += (dz - d.position.z) * kd;
  dog.anda(tempo, corre || (F === 'chegando' && J.fimT > 1.5));
  d.position.y = corre ? Math.abs(Math.sin(tempo * 10)) * 0.15 : 0;
  dog.ling.visible = ladrao && !emMenu;
  if (gig.visible) {
    gig.position.set(Math.sin(tempo * 1.3) * 0.7, 2.45 + Math.abs(Math.sin(tempo * 6)) * 0.16, J.gig);
    if (corre) gig.rotation.x -= (dt * J.vel) / 2.45;
  }
  for (const p of po)
    if (p.t > 0) {
      p.t -= dt;
      p.m.position.x += p.vx * dt;
      p.m.position.y += p.vy * dt;
      p.m.position.z += (p.vz + (corre ? J.vel * 0.5 : 0)) * dt;
      p.m.scale.setScalar(p.r * Math.max(0.05, p.t * 2.2));
      if (p.t <= 0) p.m.visible = false;
    }
  // câmera
  if (emMenu) {
    dp.set(0.4, 1.5, alto ? 8.6 : 7.6);
    da.set(0.4, alto ? 0.3 : -0.35, 0);
  } else if (F === 'clear' || F === 'chegando') {
    dp.set(0, 2.9, alto ? 9 : 6.6);
    da.set(0, 1.1, -3);
  } else if (J.rev) {
    dp.set(J.x * 0.4, alto ? 7.4 : 5.6, alto ? -17.5 : -13.5);
    da.set(J.x * 0.35, 0.9, 4);
  } else {
    dp.set(J.x * 0.74, (alto ? 4.7 : 3.9) + J.y * 0.18, (alto ? 8.6 : 6.7) + J.av * 1.5);
    da.set(J.x * 0.66, 1.2, -7);
  }
  const k = cam.userData.corta ? 1 : Math.min(1, dt * 7);
  cam.userData.corta = 0;
  pc.lerp(dp, k);
  pa.lerp(da, k);
  cam.position.copy(pc);
  J.tremor = Math.max(0, J.tremor - dt);
  const s = J.tremor * 0.8;
  cam.position.x += (Math.random() - 0.5) * s;
  cam.position.y += (Math.random() - 0.5) * s;
  cam.lookAt(pa);
  if (!emMenu && !J.rev) cam.rotateZ(-J.vx * 0.0025);
  const fv = (alto ? 66 : 58) + (J.turbo > 0 ? 13 : 0);
  if (Math.abs(cam.fov - fv) > 0.05) {
    cam.fov += (fv - cam.fov) * k;
    cam.updateProjectionMatrix();
  }
  const c = emMenu ? 0 : 1;
  uCurva.value.set(
    Math.sin(J.dist * 0.0075 + J.n) * 0.0013 * c * (J.rev ? 0 : 1),
    Math.sin(J.dist * 0.0052 + 1) * 0.0005 * c * (J.rev ? 0 : 1),
  );
  cam.updateMatrixWorld();
  const dir = cam.getWorldDirection(v3);
  ceu.position.y = -Math.tan(Math.asin(dir.y)) * 200 + 50;
  ceu.material.map.offset.x = (J.dist * 0.00012 + J.x * 0.002 + Math.sin(J.dist * 0.0075 + J.n) * 0.05) % 1;
  for (const [t, e] of chaos) t.offset.y = (J.dist / e) % 1;
  // interface
  J.clarao = Math.max(0, J.clarao - dt * 2.4);
  filtro.u.clarao.value = J.clarao;
  if (avisoT > 0 && (avisoT -= dt) <= 0) $('#aviso').textContent = '';
  if (J.fala > 0 && !emMenu) {
    J.fala -= dt;
    const b = $('#balao'),
      w = b.offsetWidth;
    v3.set(J.x, J.y + 2.6, 0).project(cam);
    b.style.transform = `translate(${lim(((v3.x + 1) / 2) * innerWidth - w / 2, 10, innerWidth - w - 10) | 0}px,${(((1 - v3.y) / 2) * innerHeight - 40) | 0}px)`;
    if (J.fala <= 0) b.hidden = true;
  }
  if (!emMenu) {
    const u = Math.min(100, (J.dist / f.tam) * 100) + '%';
    $('#pn').textContent = `Pamonhas ${J.pam}`;
    $('#vidas').textContent = '♥'.repeat(Math.max(0, J.vidas));
    $('#tempo').textContent = relogioTxt(J.t);
    $('#pista i').style.width = u;
    $('#pista b').style.left = u;
    $('#turbo').hidden = J.turbo <= 0;
    $('#turbo i').style.width = (J.turbo / 4.5) * 100 + '%';
  }
}
function desenharCena(dt) {
  tempo += dt;
  const q = H1.quem,
    alto = innerHeight > innerWidth;
  if (H1.c < H1.txt.length) {
    const a = H1.c | 0;
    H1.c += dt * 42;
    if ((H1.c | 0) !== a && (H1.c | 0) % 3 === 0 && q >= 0) nota(230 + q * 45, 0.04, 'square', 0.025);
  }
  $('#fala p').textContent = H1.txt.slice(0, H1.c | 0);
  churras.visible = !!H1.final;
  dogP.ling.visible = false;
  dogP.r.position.set(H1.final ? 1.2 : 2.6, 0, 0.9);
  dogP.r.rotation.y = Math.PI + 0.5;
  dogP.anda(tempo);
  dogP.r.visible = !!H1.final || J.n > 0 || faseSel > 0;
  elenco.forEach((e, i) => {
    let x, z, ry;
    if (H1.final) {
      const a = i - 2.5;
      x = a * 1.02;
      z = -0.9 - Math.cos(a) * 0.3;
      ry = Math.PI + a * -0.14;
      e.r.visible = true;
    } else {
      const eu = i === sel;
      e.r.visible = eu || i === q;
      x = eu ? -0.95 : 0.95;
      z = 0;
      ry = Math.PI + (eu ? 0.5 : -0.5);
      if (q === sel && eu) {
        x = 0;
        ry = Math.PI;
      }
    }
    e.r.position.set(x, 0, z);
    e.r.rotation.y = ry;
    anima(
      e,
      H1.final && i !== q ? 'festa' : i === q && H1.c < H1.txt.length ? 'falar' : 'parado',
      tempo * (H1.final ? 8 : 10) + i,
      dt,
    );
  });
  if (H1.final && Math.random() < 0.1) churras.rotation.y += 0.01;
  uCurva.value.set(0, 0);
  camP.position.set(Math.sin(tempo * 0.3) * 0.4, 1.9, H1.final ? (alto ? 21 : 8.6) : alto ? 12.5 : 6.6);
  camP.lookAt(0, alto ? 0.1 : 0.55, 0);
  J.clarao = Math.max(0, J.clarao - dt * 2.4);
  filtro.u.clarao.value = J.clarao;
}
function tamanho() {
  renderer.setSize(innerWidth, innerHeight, false);
  filtro.tamanho(innerWidth, innerHeight);
  for (const c of [cam, camP]) {
    c.aspect = innerWidth / innerHeight;
    c.updateProjectionMatrix();
  }
}
renderer.setPixelRatio(1);
addEventListener('resize', tamanho);
tamanho();
rotSom();
menu();
const relogio = new THREE.Timer();
relogio.connect(document);
let acum = 0;
renderer.setAnimationLoop(() => {
  relogio.update();
  const dt = lim(relogio.getDelta(), 0, 0.1);
  renderer.info.reset();
  if (J.fase === 'correndo') {
    acum += dt;
    while (acum >= 1 / 120 && J.fase === 'correndo') {
      acum -= 1 / 120;
      passo(1 / 120);
    }
  }
  if (J.fase === 'historia') {
    desenharCena(dt);
    filtro.desenha(palco, camP);
  } else {
    if (J.fase !== 'pausa') desenhar(dt);
    filtro.desenha(cena, cam);
  }
  musica();
});
window.__jogo = {
  J,
  get objs() {
    return objs;
  },
  get nivel() {
    return nivel;
  },
  iniciar,
  renderer,
  FASES,
  DIM,
  montar,
};
