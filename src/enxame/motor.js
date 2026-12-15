import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { Agente, agentes, espera, pontoNaBorda } from './agente.js';
import { caixaDoc, novaCaixa, novoEsboco, digita, neon, revela, surge, traca, partirLetras, anima, animaDe, $camada } from './efeitos.js';
import { tocado, projetos, comp, sanf } from '../ui/interface.js';
import { barra } from './barra.js';
import { fila } from './fila.js';

gsap.registerPlugin(ScrollToPlugin);

// O enxame: agentes que montam a página na frente de quem visita.
// Cada seção é um "palco" com blocos ([data-b]) e listas repetidas ([data-g]).
// O palco começa quando o topo dele passa de 62% da tela.

const html = document.documentElement;
const celular = matchMedia('(max-width: 760px)').matches;
const INICIAIS = celular ? 8 : 18;
const POR_PALCO = celular ? 1 : 2;
const ORDEM = ['hero', 'projetos', 'bastidor', 'sobre', 'trajetoria', 'contato'];

export const estado = {
  palcos: [],
  blocos: [],
  feitos: 0,
  vel: 1,
  boost: 1,
  inicio: 0,
  fim: false,
  tour: false,
};
const aplicaVel = () => gsap.globalTimeline.timeScale(estado.vel * estado.boost);
export function velocidade(v) {
  estado.vel = v;
  aplicaVel();
}

/* ---------------------------------------------------------------- montagem dos dados */

function coletar() {
  const raizes = [...document.querySelectorAll('[data-palco]')];
  const palcos = new Map();
  const chave = (nome, el) => {
    if (nome === 'hero' && celular) {
      const parte = el.closest('[data-parte]')?.dataset.parte || '1';
      return 'hero-' + parte;
    }
    return nome;
  };
  const novoPalco = (k, nome) => {
    if (!palcos.has(k)) palcos.set(k, { k, nome, blocos: [], estado: 'parado', testado: false, teste: null, ancora: null });
    return palcos.get(k);
  };

  // listas repetidas: o primeiro item nasce do zero, os outros vêm de cópias
  const grupos = new Map();
  document.querySelectorAll('[data-g]').forEach((el) => {
    const g = el.dataset.g;
    if (!grupos.has(g)) grupos.set(g, []);
    grupos.get(g).push(el);
  });
  const copias = new Set();
  const dentroDeCopia = new Set();
  const fontes = new Set();
  grupos.forEach((itens) => {
    fontes.add(itens[0]);
    itens.slice(1).forEach((it) => {
      copias.add(it);
      it.querySelectorAll('[data-b]').forEach((d) => dentroDeCopia.add(d));
    });
  });

  for (const raiz of raizes) {
    const nome = raiz.dataset.palco;
    const els = [...(raiz.matches('[data-b]') ? [raiz] : []), ...raiz.querySelectorAll('[data-b], [data-g]')];
    for (const el of els) {
      if (dentroDeCopia.has(el)) continue;
      const ehCopia = copias.has(el);
      if (el.matches('[data-g]') && !ehCopia) continue; // o primeiro item é só um recipiente
      const p = novoPalco(chave(nome, el), nome);
      const b = {
        el,
        palco: p,
        tipo: ehCopia ? 'copia' : el.dataset.b,
        aj: el.dataset.aj ? el.dataset.aj.split(',').map(Number) : null,
        fonte: ehCopia ? grupos.get(el.dataset.g)[0] : null,
        estado: 'espera', // espera → esbocando → esboco → aplicando → ok → (ajustado)
        pego: false,
        esb: null,
        caixa: null,
        tweens: [],
        corta: null,
        pais: [],
        ajustado: !el.dataset.aj,
        // o primeiro item de uma lista (com os fios dele) aparece quando o agente começa a desenhá-lo
        item: [...fontes].find((f) => f.contains(el)) || null,
      };
      p.blocos.push(b);
    }
  }
  // ordem do documento + quem está dentro de quem
  const todos = [];
  palcos.forEach((p) => {
    p.blocos.sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    todos.push(...p.blocos);
  });
  for (const b of todos) b.pais = todos.filter((o) => o !== b && o.el.contains(b.el));
  for (const b of todos) if (b.tipo === 'n') partirLetras(b.el);
  for (const b of todos) if (b.aj) gsap.set(b.el, { x: b.aj[0] * (celular ? 0.4 : 1), y: b.aj[1] * (celular ? 0.5 : 1) });

  const lista = [...palcos.values()].sort((a, b) => {
    const ia = ORDEM.indexOf(a.nome), ib = ORDEM.indexOf(b.nome);
    return ia - ib || a.k.localeCompare(b.k);
  });
  for (const p of lista) p.ancora = p.blocos[0]?.el;
  // testes de cada seção, quando ela estiver pronta e ninguém tiver mexido
  const testes = { projetos: testaFiltro, bastidor: testaComparador, trajetoria: testaSanfona };
  for (const p of lista) p.teste = testes[p.nome] || null;
  estado.palcos = lista;
  estado.blocos = todos;
}

/* ---------------------------------------------------------------- terminar na hora */

function limpaOverlays(b) {
  b.caixa?.remove();
  b.caixa = null;
  if (b.esb) {
    const e = b.esb;
    b.esb = null;
    gsap.to(e, { opacity: 0, duration: 0.25, onComplete: () => e.remove() });
  }
}

function marcaOk(b) {
  if (b.estado === 'ok') return;
  b.estado = 'ok';
  estado.feitos++;
  barra.camadas(estado.feitos, estado.blocos.length);
}

export function fecha(b) {
  b.tweens.forEach((t) => t.kill());
  b.tweens = [];
  b.corta?.();
  b.corta = null;
  limpaOverlays(b);
  b.el.classList.add('ok');
  b.item?.classList.add('ok');
  if (b.tipo === 'copia') b.el.querySelectorAll('[data-b]').forEach((d) => d.classList.add('ok'));
  if (b.aj && !b.ajustado) {
    gsap.killTweensOf(b.el);
    gsap.set(b.el, { x: 0, y: 0 });
    b.ajustado = true;
  }
  if (b.tipo === 'n') b.el.querySelectorAll('.nl, .ponto-q').forEach((l) => gsap.set(l, { clearProps: 'opacity' }));
  gsap.set(b.el, { clearProps: 'filter,clipPath,opacity,scale,scaleX' });
  marcaOk(b);
}

function fechaPalco(p) {
  p.blocos.forEach(fecha);
  p.estado = 'pronto';
  p.testado = true;
}

/* ---------------------------------------------------------------- tarefas */

const pronto = (b) => b.estado === 'ok' && b.ajustado;
const paisOk = (b) => b.pais.every((p) => p.estado === 'ok');

function proximaTarefa() {
  for (const p of estado.palcos) {
    if (p.estado !== 'rodando') continue;
    // 1) esboço, caixa por caixa
    for (const b of p.blocos) if (b.tipo !== 'copia' && b.estado === 'espera' && !b.pego) return { b, faz: esbocar };
    // 2) conteúdo
    for (const b of p.blocos) if (b.tipo !== 'copia' && b.estado === 'esboco' && !b.pego && paisOk(b)) return { b, faz: aplicar };
    // 3) cópias arrastadas (a fonte precisa estar pronta)
    for (const b of p.blocos)
      if (b.tipo === 'copia' && b.estado === 'espera' && !b.pego && fontePronta(b) && paisOk(b)) return { b, faz: duplicar };
    // 4) ajustes: o que nasceu fora do lugar é arrastado de volta
    for (const b of p.blocos) if (b.aj && b.estado === 'ok' && !b.ajustado && !b.pego) return { b, faz: ajustar };
  }
  // 5) testes
  for (const p of estado.palcos) if (p.estado === 'pronto' && !p.testado && p.teste) {
    p.testado = true;
    return { b: null, faz: (ag) => p.teste(ag, p) };
  }
  return null;
}

function fontePronta(b) {
  return estado.blocos.filter((o) => o.el !== b.el && b.fonte.contains(o.el)).every(pronto);
}

/* ---------- 1) esboço: arrasta a caixa azul e deixa o cinza ---------- */
async function esbocar(ag, b) {
  const r = caixaDoc(b.el);
  if (r.w < 2 || r.h < 2 || foraDaTela(r)) return fechaRapido(b);
  ag.traz();
  await ag.vai(r.x, r.y);
  if (b.estado === 'ok') return;
  b.estado = 'esbocando';
  b.item?.classList.add('ok');
  ag.aperta(true);
  const c = novaCaixa(r.x, r.y);
  b.caixa = c;
  const etq = c.querySelector('b');
  const m = { w: 0, h: 0 };
  const dur = Math.min(0.75, Math.max(0.35, (r.w + r.h) / 1800));
  const mov = ag.vai(r.x + r.w, r.y + r.h, dur);
  await anima(b, m, {
    w: r.w, h: r.h, duration: dur, ease: 'power2.inOut',
    onUpdate: () => {
      c.style.width = m.w + 'px';
      c.style.height = m.h + 'px';
      etq.textContent = `${Math.round(m.w)} × ${Math.round(m.h)}`;
    },
  });
  await mov;
  ag.aperta(false);
  if (b.estado === 'ok') return;
  b.esb = novoEsboco(b, r);
  gsap.from(b.esb, { opacity: 0, duration: 0.2 });
  gsap.to(c, { opacity: 0, duration: 0.25, delay: 0.1, onComplete: () => c.remove() });
  b.caixa = null;
  b.estado = 'esboco';
}

/* ---------- 2) conteúdo: digita, acende, revela ---------- */
async function aplicar(ag, b) {
  const r = caixaDoc(b.el);
  if (foraDaTela(r)) return fechaRapido(b);
  ag.traz();
  await ag.vai(r.x + Math.min(24, r.w * 0.2), r.y + r.h * 0.5);
  if (b.estado === 'ok') return;
  b.estado = 'aplicando';
  b.item?.classList.add('ok');
  await ag.clica();
  if (b.estado === 'ok') return;
  limpaOverlays(b);
  const efeito = { t: digita, n: neon, p: revela, f: surge, d: traca }[b.tipo] || surge;
  if (b.tipo === 'n' || b.tipo === 'f' || b.tipo === 'd') ag.vai(r.x + r.w * 0.9, r.y + r.h * 0.6, b.tipo === 'n' ? 0.9 : 0.45);
  await efeito(b, ag);
  if (b.estado === 'ok') return;
  b.corta = null;
  b.tweens = [];
  marcaOk(b);
}

/* ---------- 3) cópia: pega o item pronto, arrasta a cópia até a vaga, troca o conteúdo ---------- */
async function duplicar(ag, b) {
  const alvo = caixaDoc(b.el);
  const fonte = caixaDoc(b.fonte);
  if (alvo.w < 2 || foraDaTela(alvo) || alvo.x > scrollX + innerWidth || alvo.x + alvo.w < 0) return fechaRapido(b);
  ag.traz();
  await ag.vai(fonte.x + fonte.w * 0.5, fonte.y + Math.min(fonte.h * 0.5, 40));
  if (b.estado === 'ok') return;
  ag.modo('copia');
  ag.aperta(true);
  const f = b.fonte.cloneNode(true);
  f.removeAttribute('id');
  f.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
  f.classList.add('fantasma');
  f.style.width = fonte.w + 'px';
  f.style.height = fonte.h + 'px';
  f.style.listStyle = 'none';
  f.style.transform = `translate(${fonte.x}px,${fonte.y}px)`;
  $camada().append(f);
  b.corta = () => f.remove();
  const p = { x: fonte.x, y: fonte.y };
  const dx = alvo.x - fonte.x, dy = alvo.y - fonte.y;
  const dur = Math.min(0.95, Math.max(0.4, Math.hypot(dx, dy) / 1300));
  const gx = ag.p.x - fonte.x, gy = ag.p.y - fonte.y;
  await anima(b, p, {
    x: alvo.x, y: alvo.y, duration: dur, ease: 'power2.inOut',
    onUpdate: () => {
      f.style.transform = `translate(${p.x}px,${p.y}px)`;
      ag.poe(p.x + gx, p.y + gy);
    },
  });
  ag.aperta(false);
  ag.modo(null);
  if (b.estado === 'ok') return;
  // troca o conteúdo: a cópia some, o item de verdade aparece
  b.el.classList.add('ok');
  b.el.querySelectorAll('[data-b]').forEach((d) => d.classList.add('ok'));
  gsap.to(f, { opacity: 0, duration: 0.3, onComplete: () => f.remove() });
  b.corta = null;
  await animaDe(b, b.el, { opacity: 0 }, { opacity: 1, duration: 0.35, clearProps: 'opacity' });
  b.el.classList.add('ok-flash');
  setTimeout(() => b.el.classList.remove('ok-flash'), 700);
  marcaOk(b);
}

/* ---------- 4) ajuste: arrasta de volta e encaixa na linha-guia rosa ---------- */
async function ajustar(ag, b) {
  const r = caixaDoc(b.el);
  if (foraDaTela(r)) {
    gsap.set(b.el, { x: 0, y: 0 });
    b.ajustado = true;
    return;
  }
  b.pego = true;
  ag.traz();
  const px = r.x + Math.min(r.w * 0.5, 120), py = r.y + Math.min(r.h * 0.5, 60);
  await ag.vai(px, py);
  if (b.ajustado) return;
  ag.modo('move');
  ag.aperta(true);
  const x0 = gsap.getProperty(b.el, 'x'), y0 = gsap.getProperty(b.el, 'y');
  const p = { t: 0 };
  let guia = null;
  const destino = { x: r.x - x0, y: r.y - y0, w: r.w, h: r.h };
  const mostraGuia = () => {
    guia = document.createElement('div');
    if (Math.abs(x0) >= Math.abs(y0)) {
      guia.className = 'guia guia--v';
      guia.style.left = destino.x + 'px';
      guia.style.top = destino.y - 70 + 'px';
      guia.style.height = destino.h + 140 + 'px';
    } else {
      guia.className = 'guia guia--h';
      guia.style.top = destino.y + 'px';
      guia.style.left = Math.max(0, destino.x - 80) + 'px';
      guia.style.width = Math.min(innerWidth, destino.w + 160) + 'px';
    }
    $camada().append(guia);
    gsap.from(guia, { opacity: 0, duration: 0.12 });
  };
  const dur = Math.min(0.9, Math.max(0.45, Math.hypot(x0, y0) / 260));
  await anima(b, p, {
    t: 1, duration: dur, ease: 'power3.inOut',
    onUpdate: () => {
      const k = 1 - p.t;
      gsap.set(b.el, { x: x0 * k, y: y0 * k });
      ag.poe(px - x0 * p.t, py - y0 * p.t);
      if (!guia && p.t > 0.78) mostraGuia();
    },
  });
  gsap.set(b.el, { x: 0, y: 0 });
  b.ajustado = true;
  ag.aperta(false);
  ag.modo(null);
  if (!guia) mostraGuia();
  const g = guia;
  gsap.to(g, { opacity: 0, duration: 0.3, delay: 0.45, onComplete: () => g.remove() });
}

function fechaRapido(b) {
  fecha(b);
}
function foraDaTela(r) {
  return r.y + r.h < scrollY - 10; // já passou por cima: ninguém volta para cima
}

/* ---------- 5) testes ---------- */
function visivel(el) {
  const r = el.getBoundingClientRect();
  return r.bottom > 60 && r.top < innerHeight - 60;
}
const centro = (el) => {
  const r = caixaDoc(el);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
};

async function testaFiltro(ag) {
  const a = projetos.aba?.('negocio'), t = projetos.aba?.('todos');
  if (!a || tocado.has('filtro') || !visivel(a)) return;
  ag.traz();
  let c = centro(a);
  await ag.vai(c.x, c.y);
  if (tocado.has('filtro')) return;
  await ag.clica();
  projetos.escolhe('negocio');
  await espera(1.6);
  if (tocado.has('filtro')) return;
  c = centro(t);
  await ag.vai(c.x, c.y);
  if (tocado.has('filtro')) return;
  await ag.clica();
  projetos.escolhe('todos');
}

async function testaComparador(ag) {
  if (!comp.el || tocado.has('comp') || !visivel(comp.el)) return;
  ag.traz();
  const c = centro(comp.alca);
  await ag.vai(c.x, c.y);
  if (tocado.has('comp')) return;
  ag.aperta(true);
  const r = caixaDoc(comp.el);
  const p = { v: comp.pos() };
  for (const alvo of [18, 82, 50]) {
    await new Promise((ok) =>
      gsap.to(p, {
        v: alvo, duration: 0.9, ease: 'power2.inOut', onComplete: ok, onInterrupt: ok,
        onUpdate: () => {
          if (tocado.has('comp')) return;
          comp.set(p.v);
          ag.poe(r.x + (r.w * p.v) / 100, c.y);
        },
      }),
    );
    if (tocado.has('comp')) break;
    await espera(0.25);
  }
  ag.aperta(false);
}

async function testaSanfona(ag) {
  const b2 = sanf.bt?.(1), b1 = sanf.bt?.(0);
  if (!b2 || tocado.has('sanf') || !visivel(b2)) return;
  ag.traz();
  let c = centro(b2);
  await ag.vai(c.x - 120, c.y);
  if (tocado.has('sanf')) return;
  await ag.clica();
  sanf.abre(1);
  await espera(1.8);
  if (tocado.has('sanf')) return;
  c = centro(b1);
  await ag.vai(c.x - 120, c.y);
  if (tocado.has('sanf')) return;
  await ag.clica();
  sanf.abre(0);
}

/* ---------------------------------------------------------------- vida de cada agente */

async function vida(ag, atraso = 0) {
  await espera(atraso);
  for (;;) {
    if (estado.fim && !ag.naFila) {
      const t = proximaTarefa();
      if (!t) {
        fila.entra(ag);
        return;
      }
      await executa(ag, t);
      continue;
    }
    const t = proximaTarefa();
    if (!t) {
      await vagueia(ag);
      continue;
    }
    await executa(ag, t);
  }
}
async function executa(ag, t) {
  if (t.b) t.b.pego = true;
  ag.ocupado = true;
  try {
    await t.faz(ag, t.b);
  } catch (e) {
    if (t.b) fecha(t.b);
    console.warn('[enxame]', e);
  }
  if (t.b) t.b.pego = false;
  ag.ocupado = false;
  confere();
}
// Sem tarefa: dá uma volta curta perto de onde está, sem sair da tela.
async function vagueia(ag) {
  const top = scrollY + 40, base = scrollY + innerHeight - 90;
  let { x, y } = ag.p;
  if (y < top - 200 || y > base + 200) {
    await espera(0.4);
    return;
  }
  x = Math.min(innerWidth - 60, Math.max(20, x + (Math.random() - 0.5) * 160));
  y = Math.min(base, Math.max(top, y + (Math.random() - 0.5) * 110));
  await ag.vai(x, y, 0.9 + Math.random() * 0.6);
  await espera(0.2 + Math.random() * 0.5);
}

/* ---------------------------------------------------------------- palcos */

function confere() {
  let tudo = true;
  for (const p of estado.palcos) {
    if (p.estado === 'rodando' && p.blocos.every(pronto)) {
      p.estado = 'pronto';
    }
    if (p.estado !== 'pronto') tudo = false;
  }
  const contato = estado.palcos.find((p) => p.nome === 'contato');
  const contatoNaTela = contato && contato.estado === 'pronto' && contato.ancora && contato.ancora.getBoundingClientRect().top < innerHeight;
  if (!estado.fim && (tudo || contatoNaTela) && !estado.palcos.some((p) => p.estado === 'rodando')) termina();
  const hero = estado.palcos.filter((p) => p.nome === 'hero');
  if (estado.boost !== 1 && hero.every((p) => p.estado === 'pronto')) {
    estado.boost = 1;
    aplicaVel();
  }
}

function comeca(p) {
  if (p.estado !== 'parado') return;
  p.estado = 'rodando';
  const total = agentes.length;
  const novos = p.nome === 'hero' ? 0 : POR_PALCO; // chegam agentes novos pelas bordas (até uns 29)
  for (let i = 0; i < novos && total + i < 29; i++) {
    const o = pontoNaBorda();
    const ag = new Agente(o.x, o.y);
    barra.agentes(agentes);
    vida(ag, i * 0.15);
  }
  if (!p.blocos.length) p.estado = 'pronto';
}

function topoDoPalco(p) {
  let t = Infinity, b = -Infinity;
  for (const bl of p.blocos) {
    const r = bl.el.getBoundingClientRect();
    if (!r.height && !r.width) continue;
    t = Math.min(t, r.top);
    b = Math.max(b, r.bottom);
  }
  return { t, b };
}

let abriu = false;
function vigia() {
  if (!abriu) return;
  const lim = innerHeight * 0.62;
  for (const p of estado.palcos) {
    const { t, b } = topoDoPalco(p);
    if (p.estado === 'parado') {
      if (b < 0) {
        fechaPalco(p); // passou direto: fecha na hora
        continue;
      }
      // no celular o hero vem em três montagens: cada parte espera a anterior
      const antes = estado.palcos[estado.palcos.indexOf(p) - 1];
      const aguarda = p.nome === 'hero' && antes?.nome === 'hero' && antes.estado !== 'pronto';
      if (t < lim && !aguarda) comeca(p);
    }
    if (p.estado === 'rodando') {
      for (const bl of p.blocos) {
        if (bl.estado === 'ok' && bl.ajustado) continue;
        const r = bl.el.getBoundingClientRect();
        if ((r.height || r.width) && r.bottom < -10) fecha(bl);
      }
    }
  }
  // rolou no meio da montagem do hero: acelera 5×
  if (scrollY > 40 && estado.boost === 1 && estado.palcos.some((p) => p.nome === 'hero' && p.estado === 'rodando')) {
    estado.boost = 5;
    aplicaVel();
  }
  confere();
}

function termina() {
  estado.fim = true;
  const s = Math.round((performance.now() - estado.inicio) / 1000);
  barra.fim(agentes.length, s);
  fila.liga();
  agentes.forEach((ag) => {
    if (!ag.ocupado && !ag.naFila) fila.entra(ag);
  });
}

/* ---------------------------------------------------------------- abertura */

async function abertura() {
  html.classList.add('abrindo');
  const cx = innerWidth / 2, cy = scrollY + innerHeight / 2;
  barra.status('Escaneando a página…');
  for (let i = 0; i < INICIAIS; i++) {
    const o = pontoNaBorda();
    new Agente(o.x, o.y);
  }
  barra.agentes(agentes);
  // rodeiam o símbolo enquanto as fontes e as imagens carregam
  const orbita = { a: 0 };
  const raio = (i) => (celular ? 92 : 128) + (i % 3) * (celular ? 20 : 34);
  agentes.forEach((ag, i) => {
    const ang = (i / agentes.length) * Math.PI * 2;
    ag.vai(cx + Math.cos(ang) * raio(i), cy + Math.sin(ang) * raio(i) * 0.8, 0.95 + (i % 3) * 0.1);
  });
  await espera(1.3);
  const gira = gsap.to(orbita, {
    a: Math.PI * 2, duration: 9, ease: 'none', repeat: -1,
    onUpdate: () => agentes.forEach((ag, i) => {
      const ang = (i / agentes.length) * Math.PI * 2 + orbita.a * (i % 2 ? 1 : -0.7);
      ag.poe(cx + Math.cos(ang) * raio(i), cy + Math.sin(ang) * raio(i) * 0.8);
    }),
  });
  const imgs = [...document.querySelectorAll('.hero img')].map((im) => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()));
  const carregou = Promise.all([document.fonts?.ready, ...imgs]);
  await Promise.all([carregou, espera(celular ? 1.6 : 2.2)]);
  gira.kill();
  // o símbolo sai, os agentes se espalham
  const ab = document.querySelector('.abertura');
  ab.classList.add('saindo');
  html.classList.remove('abrindo');
  gsap.to('.abertura__simbolo', { scale: 0.4, opacity: 0, duration: 0.5, ease: 'power2.in', onComplete: () => ab.classList.remove('saindo') });
  barra.status('montando');
  window.dispatchEvent(new Event('resize')); // o título mede de novo com as fontes prontas
}

/* ---------------------------------------------------------------- Tour */

let tourId = 0;
export async function tour(liga) {
  estado.tour = liga;
  barra.tour(liga);
  const meu = ++tourId;
  if (!liga) {
    gsap.killTweensOf(window);
    return;
  }
  const ativo = () => estado.tour && meu === tourId;
  const nomes = ORDEM;
  for (const nome of nomes) {
    const ps = estado.palcos.filter((p) => p.nome === nome);
    const sec = nome === 'hero' ? document.querySelector('.nav') : document.getElementById(nome);
    if (!sec || !ativo()) break;
    const r = sec.getBoundingClientRect();
    const alto = nome === 'hero' ? document.querySelector('.hero').getBoundingClientRect().bottom - r.top : r.height;
    const y = r.top + scrollY - (alto < innerHeight * 0.9 ? (innerHeight - alto) / 2 : 0);
    await new Promise((ok) => gsap.to(window, { scrollTo: { y: Math.max(0, y), autoKill: false }, duration: 1.6, ease: 'power2.inOut', onComplete: ok, onInterrupt: ok }));
    // espera a seção montar e os testes acabarem
    while (ativo() && (ps.some((p) => p.estado !== 'pronto') || agentes.some((a) => a.ocupado))) await espera(0.3);
    if (!ativo()) break;
    if (alto > innerHeight * 1.1) {
      await new Promise((ok) => gsap.to(window, { scrollTo: { y: r.top + scrollY + alto - innerHeight, autoKill: false }, duration: 2.2, ease: 'power1.inOut', onComplete: ok, onInterrupt: ok }));
      while (ativo() && agentes.some((a) => a.ocupado)) await espera(0.3);
    }
    await espera(1.1);
  }
  if (meu === tourId) {
    estado.tour = false;
    barra.tour(false);
  }
}

/* ---------------------------------------------------------------- liga tudo */

export async function ligar() {
  clearTimeout(window.__socorro);
  coletar();
  barra.liga({ total: estado.blocos.length, tour, velocidade });
  barra.camadas(0, estado.blocos.length);
  estado.inicio = performance.now();
  scrollTo(0, 0);
  await abertura();
  abriu = true;
  // o primeiro palco (hero) começa já; os agentes saem em sequência, caixa por caixa
  const hero = estado.palcos.filter((p) => p.nome === 'hero');
  if (celular) comeca(hero[0]);
  else hero.forEach(comeca);
  agentes.forEach((ag, i) => vida(ag, 0.1 + i * 0.11));
  const tick = () => vigia();
  addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', () => {
    // mudou o tamanho da tela no meio: o que está rodando fecha na hora (as medidas mudaram)
    estado.palcos.forEach((p) => p.estado === 'rodando' && fechaPalco(p));
    confere();
  });
  setInterval(vigia, 250);
  // a pessoa assumiu a rolagem: o Tour para
  const paraTour = () => estado.tour && tour(false);
  addEventListener('wheel', paraTour, { passive: true });
  addEventListener('touchstart', paraTour, { passive: true });
  addEventListener('keydown', (e) => ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(e.key) && paraTour());
}
