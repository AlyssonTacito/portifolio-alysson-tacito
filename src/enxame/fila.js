import { gsap } from 'gsap';

// Fim: os agentes parados formam uma fila que dá voltas soltas pela tela (S, oitos e arcos largos),
// por cima do texto. A ponta segue uma curva; cada um persegue o rastro de quem vai na frente.
const membros = [];
const rastro = [];
const ESPACO = 15; // quadros de rastro entre um agente e o próximo
let t = 0, ligada = false;

function ponta(t) {
  const w = innerWidth, h = innerHeight;
  const x = w / 2 + w * 0.36 * Math.sin(t * 0.43) + w * 0.07 * Math.sin(t * 1.31 + 1);
  const y = h / 2 + h * 0.3 * Math.sin(t * 0.86 + 0.6) + h * 0.06 * Math.cos(t * 1.9);
  return { x, y };
}

function passo(_, dt) {
  if (!membros.length) return;
  t += (dt / 1000) * gsap.globalTimeline.timeScale() * 1.25;
  rastro.unshift(ponta(t));
  const max = membros.length * ESPACO + 2;
  if (rastro.length > max) rastro.length = max;
  membros.forEach((ag, i) => {
    const alvo = rastro[Math.min(rastro.length - 1, i * ESPACO)];
    const ax = alvo.x, ay = alvo.y + scrollY;
    const k = ag.chegou ? 0.35 : 0.06;
    ag.p.x += (ax - ag.p.x) * k;
    ag.p.y += (ay - ag.p.y) * k;
    if (!ag.chegou && Math.hypot(ax - ag.p.x, ay - ag.p.y) < 8) ag.chegou = true;
    ag.desenha();
  });
}

export const fila = {
  liga() {
    if (ligada) return;
    ligada = true;
    rastro.length = 0;
    gsap.ticker.add(passo);
  },
  entra(ag) {
    if (ag.naFila) return;
    ag.para();
    ag.naFila = true;
    ag.chegou = false;
    ag.modo(null);
    ag.aperta(false);
    ag.el.classList.add('fila');
    // quem está longe da tela reaparece na borda mais próxima
    ag.traz();
    membros.push(ag);
  },
};
