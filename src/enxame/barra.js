// A barra fixa no pé: avatares, número de agentes, camadas com progresso, Tour, velocidade e "montar de novo".
const $ = (s) => document.querySelector(s);
let el;

export const barra = {
  liga({ tour, velocidade }) {
    el = $('#barra');
    el.hidden = false;
    el.querySelector('[data-tour]').addEventListener('click', (e) => tour(e.currentTarget.getAttribute('aria-pressed') !== 'true'));
    el.querySelectorAll('[data-vel]').forEach((b) =>
      b.addEventListener('click', () => {
        velocidade(+b.dataset.vel);
        el.querySelectorAll('[data-vel]').forEach((o) => {
          o.classList.toggle('ativo', o === b);
          o.setAttribute('aria-pressed', o === b);
        });
      }),
    );
  },
  agentes(lista) {
    if (!el) el = $('#barra');
    const n = lista.length;
    el.querySelector('[data-agentes]').textContent = n;
    const av = el.querySelector('.barra__avatares');
    const v = matchMedia('(max-width: 760px)').matches ? 2 : 5;
    av.innerHTML =
      lista.slice(0, v).map((a) => `<i style="--c:${a.cor}">${a.nome.slice(0, 1)}</i>`).join('') + (n > v ? `<i class="mais">+${n - v}</i>` : '');
  },
  status(txt) {
    if (!el) el = $('#barra');
    const s = el.querySelector('[data-status]');
    s.textContent = txt === 'montando' ? 'agentes montando' : txt;
  },
  camadas(f, t) {
    if (!el) el = $('#barra');
    el.querySelector('[data-camadas]').textContent = `${f}/${t}`;
    el.querySelector('[data-prog]').style.width = (t ? (100 * f) / t : 0) + '%';
  },
  fim(n, s) {
    el.querySelector('[data-agentes]').textContent = '';
    el.querySelector('[data-status]').textContent = `Montada por ${n} agentes em ${s} s`;
    el.querySelector('[data-status]').style.display = 'inline';
    el.querySelector('[data-status]').style.color = 'var(--txt)';
  },
  tour(sim) {
    const b = el.querySelector('[data-tour]');
    b.setAttribute('aria-pressed', sim);
    b.textContent = sim ? 'Parar' : 'Tour';
  },
};
