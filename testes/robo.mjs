// Um robô joga as 4 fases ao mesmo tempo, pelo teclado, e falha se alguma não terminar ou der erro.
// Leva cerca de 80 segundos. Usa o Edge; para usar o Chrome: NAVEGADOR=chrome npm run testar
import { chromium } from 'playwright';
const url = new URL('../jogo.html', import.meta.url).href;
const navegador = await chromium.launch({
  channel: process.env.NAVEGADOR || 'msedge',
  args: ['--enable-gpu', '--ignore-gpu-blocklist'],
});
const erros = [];
const robo = () => {
  const G = __jogo,
    D = G.DIM,
    st = {};
  const key = (c, v) => {
    if (st[c] !== v) {
      st[c] = v;
      dispatchEvent(new KeyboardEvent(v ? 'keydown' : 'keyup', { code: c }));
    }
  };
  const tap = (c) => {
    dispatchEvent(new KeyboardEvent('keydown', { code: c }));
    dispatchEvent(new KeyboardEvent('keyup', { code: c }));
  };
  window.__log = [];
  let q = 3;
  const f = () => {
    requestAnimationFrame(f);
    const J = G.J;
    if (J.fase !== 'correndo') {
      key('ArrowLeft', 0);
      key('ArrowRight', 0);
      return;
    }
    const os = G.objs
      .filter((o) => !o.voa && !o.fora && !o.foi)
      .map((o) => ({
        o,
        d: D[o.tipo] && (o.giro && o.tipo === 'carro' ? [D.carro[1], D.carro[0], 0, 1.4] : D[o.tipo]),
        a: o.d - J.dist,
        T: -(o.z ?? -200) / (J.vel * o.k),
      }));
    const v = J.vel;
    if (J.vidas < q)
      __log.push([
        J.dist | 0,
        os
          .filter((k) => k.d && Math.abs(k.o.z) < 6)
          .map((k) => k.o.tipo + '@' + k.o.x.toFixed(1))
          .join(),
        J.x.toFixed(1),
      ]);
    q = J.vidas;
    let best = 0,
      bc = 1e9;
    for (let x = -4.9; x <= 4.9; x += 0.35) {
      let c = Math.abs(x - J.x) * 0.08;
      for (const k of os) {
        const t = k.a / v;
        if (t < -0.25 || t > 1.7) continue;
        const X = k.o.x0 + (k.o.vx || 0) * 0;
        if (k.d) {
          const hz = k.d[1] / v;
          if (Math.abs(x - X) < k.d[0] + 0.45 + (k.o.vx ? Math.abs(k.o.vx) * k.d[1] : 0)) {
            const alto = !(k.d[3] < 1.3 || k.d[2] > 0);
            c += (alto ? 60 : 2) / (1 + Math.max(0, t));
          }
          if (k.d[3] >= 1.3 && !k.d[2] && t - hz < 0.35 && t + hz > 0 && (X - J.x) * (X - x) < 0) c += 80;
          const need = Math.abs(x - J.x) / 9;
          if (need > t - hz && Math.abs(J.x - X) < k.d[0] + 0.4 && t > 0) c += 1;
        } else if (Math.abs(x - X) < 0.8) c -= k.o.tipo === 'pamonha' ? 0.5 / (1 + t) : 1;
      }
      if (c < bc) {
        bc = c;
        best = x;
      }
    }
    const dx = best - J.x;
    key('ArrowRight', dx > 0.2 ? 1 : 0);
    key('ArrowLeft', dx < -0.2 ? 1 : 0);
    if (J.rev && !0) {
      key('ArrowRight', dx < -0.2 ? 1 : 0);
      key('ArrowLeft', dx > 0.2 ? 1 : 0);
    }
    if (J.chao && J.caido <= 0)
      for (const k of os) {
        if (!k.d || Math.abs(k.o.x - J.x) > k.d[0] + 0.4) continue;
        const t = (k.a - k.d[1]) / v;
        if (k.d[3] < 1.3 && t > 0 && t < 0.2) tap('Space');
        if (k.d[2] > 0 && t > -0.05 && t < 0.17 && J.desl < 0.1) tap('KeyX');
      }
  };
  f();
};
const fim = Date.now() + 110000;
await Promise.all(
  [0, 1, 2, 3].map(async (n) => {
    const p = await navegador.newPage({ viewport: { width: 640, height: 400 } });
    p.on('pageerror', (e) => erros.push(`fase ${n + 1}: ${e.message}`));
    await p.goto(url);
    await p.waitForTimeout(800);
    await p.evaluate((n) => __jogo.iniciar(n), n);
    await p.evaluate(robo);
    let fase = '';
    while (Date.now() < fim && fase !== 'clear') {
      fase = await p.evaluate(() => __jogo.J.fase);
      if (fase === 'fim') {
        await p.waitForTimeout(1700);
        await p.keyboard.press('Enter');
      }
      await p.waitForTimeout(200);
    }
    if (fase !== 'clear') erros.push(`fase ${n + 1}: não terminou`);
    console.log(
      await p.evaluate(
        (n) =>
          `Fase ${n + 1}: ${__jogo.J.pam}/${__jogo.nivel.total} pamonhas, ${__jogo.J.t | 0} s, ${__jogo.J.quedas + __jogo.J.perdeu} quedas`,
        n,
      ),
    );
  }),
);
await navegador.close();
if (erros.length) {
  console.error(erros.join('\n'));
  process.exit(1);
}
console.log('Tudo certo');
