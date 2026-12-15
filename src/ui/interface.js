// Interações da página (funcionam com ou sem os agentes).
// `tocado` guarda o que a pessoa já mexeu: os agentes não testam de novo o que ela tocou.
export const tocado = new Set();
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- PORTFÓLIO na largura toda entre as margens ---------- */
export function ajustaTitulo() {
  const hero = $('.hero'), t = $('.portfolio');
  if (!hero || !t) return;
  const medir = () => {
    t.style.setProperty('font-size', '100px');
    t.style.display = 'inline-block';
    t.style.width = 'auto';
    const w = t.getBoundingClientRect().width;
    t.style.display = '';
    t.style.width = '';
    t.style.removeProperty('font-size');
    const livre = t.parentElement.clientWidth;
    if (w > 0) hero.style.setProperty('--fit', ((100 * livre) / w).toFixed(2) + 'px');
  };
  medir();
  document.fonts?.ready.then(medir);
  let raf;
  addEventListener('resize', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(medir); });
}

/* ---------- nav: ponto vermelho na seção da tela; hover desligado ao rolar ---------- */
export function nav() {
  const links = $$('[data-spy]');
  const alvo = links.map((a) => $(a.getAttribute('href')));
  const io = new IntersectionObserver(
    (es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('ativo', a.getAttribute('href') === '#' + e.target.id));
    }),
    { rootMargin: '-45% 0px -50% 0px' },
  );
  alvo.forEach((s) => s && io.observe(s));
  let t;
  addEventListener('scroll', () => {
    document.documentElement.classList.add('rolando');
    clearTimeout(t);
    t = setTimeout(() => document.documentElement.classList.remove('rolando'), 140);
  }, { passive: true });
  $$('[data-ano]').forEach((e) => (e.textContent = new Date().getFullYear()));
}

/* ---------- projetos: abas, busca e "ver todos" ---------- */
export const projetos = {};
export function grade() {
  const g = $('#grade');
  if (!g) return;
  const cards = $$('.card', g);
  const abas = $$('.aba');
  const busca = $('.busca input');
  const vazio = $('.grade__vazio');
  const mais = $('[data-mais]');
  let filtro = 'todos';

  const aplica = () => {
    const q = busca.value.trim().toLowerCase();
    let vistos = 0;
    cards.forEach((c) => {
      const casa = !q || c.dataset.busca.includes(q);
      c.classList.toggle('fora', !casa);
      c.classList.toggle('apagado', casa && filtro !== 'todos' && c.dataset.cat !== filtro);
      if (casa) vistos++;
    });
    g.classList.toggle('filtrando', filtro !== 'todos' || !!q);
    vazio.hidden = vistos > 0;
    $('span', vazio).textContent = busca.value.trim();
  };
  const escolhe = (f, porGente = true) => {
    if (porGente) tocado.add('filtro');
    filtro = f;
    abas.forEach((a) => {
      const sim = a.dataset.filtro === f;
      a.classList.toggle('ativa', sim);
      a.setAttribute('aria-selected', sim);
    });
    aplica();
  };
  abas.forEach((a) => a.addEventListener('click', () => escolhe(a.dataset.filtro)));
  busca.addEventListener('input', () => { tocado.add('filtro'); aplica(); });
  $('[data-limpar]').addEventListener('click', () => { busca.value = ''; aplica(); busca.focus(); });
  mais.addEventListener('click', () => {
    const aberta = g.classList.toggle('aberta');
    mais.setAttribute('aria-expanded', aberta);
    mais.firstChild.textContent = aberta ? 'Mostrar menos ' : `Ver todos os projetos (${cards.length}) `;
    mais.lastElementChild.textContent = aberta ? '−' : '+';
    if (!aberta) g.scrollIntoView({ block: 'start' });
  });
  projetos.escolhe = (f) => escolhe(f, false);
  projetos.aba = (f) => abas.find((a) => a.dataset.filtro === f);
}

/* ---------- faixa de ferramentas ---------- */
export function faixa() {
  const f = $('.faixa'), tr = $('.faixa__trilho');
  if (!f) return;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let x = 0, vel = 0.35, pausa = reduz, empurra = 0, ultimo = performance.now();
  const pausaBt = $('[data-ferr="pausa"]');
  const metade = () => tr.scrollWidth / 2;
  const passo = (t) => {
    const dt = Math.min(48, t - ultimo); ultimo = t;
    if (!f.classList.contains('grade-aberta')) {
      const alvo = pausa ? 0 : vel;
      x -= alvo * dt * 0.06 + empurra * 0.14;
      empurra *= 0.86;
      const m = metade();
      if (m > 0) { if (x <= -m) x += m; if (x > 0) x -= m; }
      tr.style.transform = `translate3d(${x}px,0,0)`;
    }
    requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
  const setPausa = (p) => {
    pausa = p;
    pausaBt.setAttribute('aria-pressed', p);
    pausaBt.setAttribute('aria-label', p ? 'Continuar a faixa' : 'Pausar a faixa');
    $('path', pausaBt).setAttribute('d', p ? 'M8 5v14l11-7z' : 'M7 5h3.5v14H7zm6.5 0H17v14h-3.5z');
  };
  setPausa(pausa);
  pausaBt.addEventListener('click', () => setPausa(!pausa));
  $('[data-ferr="ant"]').addEventListener('click', () => (empurra = -26));
  $('[data-ferr="prox"]').addEventListener('click', () => (empurra = 26));
  const todas = $('[data-ferr="todas"]');
  todas.addEventListener('click', () => {
    const ab = f.classList.toggle('grade-aberta');
    todas.setAttribute('aria-expanded', ab);
    todas.firstChild.textContent = ab ? 'Ver em faixa ' : `Ver todas (${tr.children.length / 2}) `;
    todas.lastElementChild.textContent = ab ? '−' : '+';
  });
}

/* ---------- comparador "Do rascunho. Ao ar." ---------- */
export const comp = {};
export function comparador() {
  const c = $('.comp');
  if (!c) return;
  const alca = $('.comp__alca', c);
  let pos = 50;
  const set = (p) => {
    pos = Math.max(0, Math.min(100, p));
    c.style.setProperty('--pos', pos + '%');
    alca.setAttribute('aria-valuenow', Math.round(pos));
    alca.setAttribute('aria-valuetext', `${Math.round(pos)}% rascunho`);
  };
  const deX = (x) => { const r = c.getBoundingClientRect(); return ((x - r.left) / r.width) * 100; };
  let arrasta = false;
  c.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' && e.target !== alca) return; // no toque, a página continua rolando
    arrasta = true; tocado.add('comp'); c.setPointerCapture(e.pointerId); set(deX(e.clientX));
  });
  c.addEventListener('pointermove', (e) => arrasta && set(deX(e.clientX)));
  const solta = () => (arrasta = false);
  c.addEventListener('pointerup', solta);
  c.addEventListener('pointercancel', solta);
  alca.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: -4, ArrowDown: -4, ArrowRight: 4, ArrowUp: 4, PageDown: -20, PageUp: 20 }[e.key];
    if (e.key === 'Home') set(0); else if (e.key === 'End') set(100); else if (d) set(pos + d); else return;
    tocado.add('comp'); e.preventDefault();
  });
  comp.set = set;
  comp.pos = () => pos;
  comp.el = c;
  comp.alca = alca;
}

/* ---------- trajetória em sanfona (uma aberta por vez) ---------- */
export const sanf = {};
export function sanfona() {
  const itens = $$('.sanf');
  const abre = (i, porGente = true) => {
    if (porGente) tocado.add('sanf');
    itens.forEach((s, j) => {
      const sim = j === i && !(porGente && s.hasAttribute('data-aberta'));
      s.toggleAttribute('data-aberta', sim);
      $('.sanf__bt', s).setAttribute('aria-expanded', sim);
    });
  };
  itens.forEach((s, i) => $('.sanf__bt', s).addEventListener('click', () => abre(i)));
  sanf.abre = (i) => abre(i, false);
  sanf.bt = (i) => $('.sanf__bt', itens[i]);
}

/* ---------- formulário que monta o e-mail ---------- */
export function formulario() {
  const f = $('#form-projeto'), bt = $('[data-form-abrir]');
  if (!f) return;
  bt.addEventListener('click', () => {
    f.hidden = !f.hidden;
    bt.setAttribute('aria-expanded', !f.hidden);
    if (!f.hidden) f.elements.nome.focus();
  });
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const { nome, email, msg } = f.elements;
    const erro = $('.form__erro', f);
    const falta = [!nome.value.trim() && 'seu nome', !/^\S+@\S+\.\S+$/.test(email.value) && 'um e-mail válido', !msg.value.trim() && 'o que você precisa'].filter(Boolean);
    if (falta.length) { erro.hidden = false; erro.textContent = 'Falta ' + falta.join(', ') + '.'; return; }
    erro.hidden = true;
    const corpo = `${msg.value.trim()}\n\n${nome.value.trim()}\n${email.value.trim()}`;
    location.href = `mailto:alyssontacito5@gmail.com?subject=${encodeURIComponent('Projeto: ' + nome.value.trim())}&body=${encodeURIComponent(corpo)}`;
  });
}
