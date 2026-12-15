import { gsap } from 'gsap';

// Os efeitos que um agente aplica num bloco. Cada um devolve uma promessa e deixa em b.corta()
// o jeito de terminar na hora (quando a pessoa rola e o bloco sai da tela).

export const $camada = () => document.getElementById('enxame');

export function caixaDoc(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
}

export function anima(b, alvo, vars) {
  return new Promise((ok) => {
    const t = gsap.to(alvo, { ...vars, onComplete: ok, onInterrupt: ok });
    b.tweens.push(t);
  });
}
export function animaDe(b, alvo, de, para) {
  return new Promise((ok) => {
    const t = gsap.fromTo(alvo, de, { ...para, onComplete: ok, onInterrupt: ok });
    b.tweens.push(t);
  });
}

/* ---------- caixa de seleção azul com a medida ao vivo ---------- */
export function novaCaixa(x, y) {
  const c = document.createElement('div');
  c.className = 'caixa';
  c.innerHTML = '<i></i><i></i><i></i><i></i><b>0 × 0</b>';
  c.style.transform = `translate(${x}px,${y}px)`;
  c.style.width = '0px';
  c.style.height = '0px';
  $camada().append(c);
  return c;
}

/* ---------- esboço cinza que fica no lugar ---------- */
export function novoEsboco(b, r) {
  const e = document.createElement('div');
  e.className = 'esb';
  e.style.transform = `translate(${r.x}px,${r.y}px)`;
  e.style.width = r.w + 'px';
  e.style.height = r.h + 'px';
  if (b.tipo === 't' && r.h > 0) {
    const cs = getComputedStyle(b.el);
    const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.4;
    if (r.h > lh * 1.6) {
      e.classList.add('linhas');
      e.style.setProperty('--lh', lh + 'px');
      e.style.setProperty('--lh-in', Math.round(lh * 0.62) + 'px');
    }
  }
  if (b.el.matches('.btn, .anel, .comp__alca, .replay__play') || getComputedStyle(b.el).borderRadius.startsWith('999')) e.style.borderRadius = '999px';
  $camada().append(e);
  return e;
}

/* ---------- digitar: o texto que falta fica invisível, então nada muda de lugar ---------- */
function nosDeTexto(el) {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement.closest('svg') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const out = [];
  while (w.nextNode()) out.push(w.currentNode);
  return out;
}

export function digita(b, ag) {
  const el = b.el;
  const nos = nosDeTexto(el).filter((n) => n.data.length);
  const total = nos.reduce((s, n) => s + n.data.length, 0);
  el.classList.add('ok');
  if (!total) return Promise.resolve();
  const partes = nos.map((n) => {
    const resto = document.createElement('span');
    resto.style.visibility = 'hidden';
    resto.textContent = n.data;
    const visivel = document.createTextNode('');
    n.replaceWith(visivel, resto);
    return { orig: n, visivel, resto, txt: n.data };
  });
  const caret = document.createElement('span');
  caret.className = 'caret';
  const desfaz = () => {
    caret.remove();
    partes.forEach((p) => {
      if (p.visivel.parentNode) {
        p.visivel.replaceWith(p.orig);
        p.resto.remove();
      }
    });
  };
  b.corta = desfaz;
  const prog = { i: 0 };
  const dur = Math.min(1.25, Math.max(0.35, total * 0.028));
  let ultimoAg = 0;
  const pinta = () => {
    let falta = Math.round(prog.i);
    for (const p of partes) {
      const n = Math.max(0, Math.min(p.txt.length, falta));
      falta -= p.txt.length;
      p.visivel.data = p.txt.slice(0, n);
      p.resto.textContent = p.txt.slice(n);
      if (n < p.txt.length && !caret.isConnected) p.resto.before(caret);
      else if (n < p.txt.length && caret.nextSibling !== p.resto) p.resto.before(caret);
    }
    // o agente acompanha o cursor de texto
    const agora = performance.now();
    if (ag && caret.isConnected && agora - ultimoAg > 70) {
      ultimoAg = agora;
      const r = caret.getBoundingClientRect();
      if (r.height) ag.poe(r.left + scrollX + 2, r.top + scrollY + r.height * 0.6);
    }
  };
  return anima(b, prog, { i: total, duration: dur, ease: 'none', onUpdate: pinta }).then(desfaz);
}

/* ---------- neon: o título acende letra por letra ---------- */
export function partirLetras(el) {
  if (el.dataset.partido) return;
  el.dataset.partido = '1';
  for (const n of nosDeTexto(el)) {
    const frag = document.createDocumentFragment();
    for (const ch of n.data) {
      if (/\s/.test(ch)) frag.append(ch);
      else {
        const s = document.createElement('span');
        s.className = 'nl';
        s.textContent = ch;
        frag.append(s);
      }
    }
    n.replaceWith(frag);
  }
  if (el.classList.contains('portfolio')) el.classList.add('partido');
}
export function letrasDe(el) {
  return [...el.querySelectorAll('.nl, .ponto-q')];
}
export function neon(b) {
  const el = b.el;
  const letras = letrasDe(el);
  gsap.set(letras, { opacity: 0 });
  el.classList.add('ok');
  const n = letras.length;
  const passo = Math.min(0.07, 0.9 / Math.max(1, n));
  b.corta = () => gsap.set(letras, { opacity: 1, clearProps: 'opacity' });
  const tl = gsap.timeline({ onComplete: () => gsap.set(letras, { clearProps: 'opacity' }) });
  letras.forEach((l, i) => {
    tl.to(l, { keyframes: [{ opacity: 0.85, duration: 0.05 }, { opacity: 0.15, duration: 0.06 }, { opacity: 1, duration: 0.08 }] }, i * passo);
  });
  tl.fromTo(el, { filter: 'brightness(1.9) drop-shadow(0 0 14px rgba(255,74,61,.65))' }, { filter: 'brightness(1) drop-shadow(0 0 0px rgba(255,74,61,0))', duration: 0.9, clearProps: 'filter' }, Math.max(0, n * passo - 0.2));
  b.tweens.push(tl);
  return new Promise((ok) => tl.eventCallback('onComplete', () => { gsap.set(letras, { clearProps: 'opacity' }); ok(); }).eventCallback('onInterrupt', ok));
}

/* ---------- foto/tela: entra em preto e branco e ganha cor ---------- */
export async function revela(b, ag) {
  const el = b.el;
  el.classList.add('ok');
  b.corta = () => gsap.set(el, { clearProps: 'clipPath,filter' });
  const r = caixaDoc(el);
  const p = { v: 0 };
  await animaDe(b, el, { clipPath: 'inset(0% 0% 100% 0%)', filter: 'grayscale(1) brightness(0.65)' }, {
    clipPath: 'inset(0% 0% 0% 0%)', duration: 0.75, ease: 'power2.inOut',
    onUpdate() {
      if (!ag) return;
      p.v = this.progress();
      ag.poe(r.x + r.w * (0.25 + 0.5 * p.v), r.y + r.h * p.v);
    },
  });
  if (b.estado === 'ok') return;
  await anima(b, el, { filter: 'grayscale(0) brightness(1)', duration: 0.7, ease: 'power1.out', clearProps: 'filter,clipPath' });
}

export function surge(b) {
  const el = b.el;
  el.classList.add('ok');
  b.corta = () => gsap.set(el, { clearProps: 'opacity,scale' });
  return animaDe(b, el, { opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'power2.out', clearProps: 'opacity,scale' });
}

export function traca(b) {
  const el = b.el;
  el.classList.add('ok');
  b.corta = () => gsap.set(el, { clearProps: 'scaleX' });
  return animaDe(b, el, { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'power3.inOut', clearProps: 'scaleX' });
}
