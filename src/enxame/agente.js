import { gsap } from 'gsap';

// Um cursor colorido com o nome, como um colega num editor multiplayer.
// Mora na camada #enxame, em coordenadas do documento (rola junto com a página).
const NOMES = ['Grid', 'Tipo', 'Cor', 'Imagem', 'Copy', 'Motion', 'QA', 'Layout', 'Ícones', 'Ritmo', 'Contraste', 'Mobile', 'Perf', 'SEO', 'A11y', 'Fontes', 'Espaço', 'Deploy', 'Filtro', 'Busca', 'Sanfona', 'Alça', 'Pixel', 'Sombra', 'Margem', 'Cache', 'Build', 'Links', 'Form'];
const CORES = ['#3ea2ff', '#a259ff', '#14c38e', '#ff8a00', '#ff3e9a', '#e6c200', '#00b8c9', '#7b61ff', '#f24822', '#0acf83', '#ff7262', '#1abcfe', '#c77dff', '#ff5d8f', '#4cc9f0', '#90be6d', '#f9844a', '#577cff', '#e85d75', '#2ec4b6', '#b5179e', '#f8961e', '#43aa8b', '#9b5de5', '#00bbf9', '#f15bb5', '#fb8500', '#06d6a0', '#8338ec'];

export const agentes = [];
const camada = () => document.getElementById('enxame');

export class Agente {
  constructor(x, y) {
    const i = agentes.length;
    this.i = i;
    this.nome = NOMES[i % NOMES.length];
    this.cor = CORES[i % CORES.length];
    this.p = { x, y };
    this.ocupado = false;
    this.naFila = false;
    const el = document.createElement('div');
    el.className = 'ag';
    el.style.setProperty('--c', this.cor);
    el.innerHTML = `<svg class="ag__seta" viewBox="0 0 19 21" aria-hidden="true"><path d="M1.6 1.4v15.8l4.3-4.1 3 6.6 2.9-1.3-3-6.5h6z" fill="${this.cor}" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg><span class="ag__extra"></span><span class="ag__nome">${this.nome}</span>`;
    camada().append(el);
    this.el = el;
    this.desenha = this.desenha.bind(this);
    this.desenha();
    agentes.push(this);
  }
  desenha() {
    this.el.style.transform = `translate3d(${this.p.x}px,${this.p.y}px,0)`;
  }
  para() {
    gsap.killTweensOf(this.p);
  }
  // Anda até (x, y): x e y com curvas diferentes, para o caminho sair em arco.
  vai(x, y, dur) {
    this.para();
    const d = Math.hypot(x - this.p.x, y - this.p.y);
    if (d < 1) return Promise.resolve();
    const t = dur ?? Math.min(1.15, Math.max(0.28, 0.22 + d / 1700));
    return new Promise((ok) => {
      gsap.to(this.p, { x, duration: t, ease: 'power2.inOut', onUpdate: this.desenha });
      gsap.to(this.p, { y, duration: t, ease: 'sine.inOut', onUpdate: this.desenha, onComplete: ok, onInterrupt: ok });
    });
  }
  // Posição instantânea (sem tween).
  poe(x, y) {
    this.para();
    this.p.x = x;
    this.p.y = y;
    this.desenha();
  }
  // Se estiver longe da tela, reaparece logo fora da borda mais próxima: assim chega "pelas bordas".
  traz() {
    const top = scrollY, base = scrollY + innerHeight;
    if (this.p.y < top - 120) this.poe(Math.min(innerWidth - 40, Math.max(20, this.p.x)), top - 40);
    else if (this.p.y > base + 120) this.poe(Math.min(innerWidth - 40, Math.max(20, this.p.x)), base + 20);
  }
  modo(m) {
    this.el.classList.toggle('copia', m === 'copia');
    this.el.classList.toggle('move', m === 'move');
  }
  aperta(sim = true) {
    this.el.classList.toggle('aperta', sim);
  }
  async clica() {
    this.aperta(true);
    await espera(0.12);
    this.aperta(false);
  }
}

// Esperas que obedecem à velocidade global (1×, 2×, 4×, e o 5× do hero quando a pessoa rola).
export const espera = (s) => new Promise((ok) => gsap.delayedCall(s, ok));

// Nasce fora da tela, numa borda aleatória.
export function pontoNaBorda() {
  const w = innerWidth, h = innerHeight, lado = Math.floor(Math.random() * 4);
  const r = Math.random();
  if (lado === 0) return { x: r * w, y: scrollY - 40 };
  if (lado === 1) return { x: w + 30, y: scrollY + r * h };
  if (lado === 2) return { x: r * w, y: scrollY + h + 30 };
  return { x: -40, y: scrollY + r * h };
}
