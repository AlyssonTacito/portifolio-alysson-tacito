import '@fontsource/anton';
import '@fontsource-variable/caveat';
import '@fontsource-variable/manrope';
import './styles/tokens.css';
import './styles/base.css';
import './sections/hero.css';
import './sections/projetos.css';
import './sections/secoes.css';
import './styles/enxame.css';
import './styles/celular.css';
import { ajustaTitulo, nav, grade, faixa, comparador, sanfona, formulario } from './ui/interface.js';

ajustaTitulo();
nav();
grade();
faixa();
comparador();
sanfona();
formulario();

// "montar de novo" (barra e card Replay): volta ao topo e recarrega sem ?pronto
document.querySelectorAll('[data-remontar]').forEach((b) =>
  b.addEventListener('click', () => {
    const q = new URLSearchParams(location.search);
    q.delete('pronto');
    const s = q.toString().replace(/=(&|$)/g, '$1');
    scrollTo(0, 0);
    location.href = location.pathname + (s ? '?' + s : '');
  }),
);

const html = document.documentElement;
if (html.classList.contains('montando')) {
  import('./enxame/motor.js').then((m) => m.ligar()).catch((e) => {
    console.error(e);
    html.classList.remove('montando');
    html.classList.add('pronto');
  });
} else {
  clearTimeout(window.__socorro);
}
