import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as icones from 'simple-icons';
import { projetos, categorias, ferramentas, visiveis } from './src/data/projetos.js';

// Monta a página: troca cada <!-- @secao nome --> pelo src/sections/nome.html e, dentro delas,
// <!-- @projetos --> pelos cards, <!-- @ferramentas --> pelos logos e <!-- @icone siNome --> pelo SVG.
const raiz = resolve(import.meta.dirname);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const pad = (n) => String(n).padStart(2, '0');

const extras = {
  linkedin:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/></svg>',
};
function icone(nome) {
  if (extras[nome]) return extras[nome];
  const i = icones[nome];
  if (!i) throw new Error('Ícone não encontrado: ' + nome);
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${i.path}"/></svg>`;
}

function cards() {
  return projetos
    .map((p, i) => {
      const busca = [p.nome, categorias[p.cat], ...p.stack].join(' ').toLowerCase();
      return `<li class="card${i >= visiveis ? ' card--extra' : ''}" data-g="cards" data-cat="${p.cat}" data-busca="${esc(busca)}">
  <a class="card__link sel" href="${esc(p.url)}" target="_blank" rel="noopener" aria-label="${esc(p.nome)}: abrir o site em nova aba">
    <div class="card__tela" data-b="p"><img src="/img/projetos/${p.img}.webp" alt="Tela inicial do site ${esc(p.nome)}" width="1200" height="750" loading="${i < 3 ? 'eager' : 'lazy'}" decoding="async"><span class="card__tag">${categorias[p.cat]}</span></div>
    <div class="card__info">
      <span class="card__num" data-b="n">${pad(i + 1)}</span>
      <div class="card__txt"><h3 class="card__nome" data-b="t">${esc(p.nome)}</h3><p class="card__meta" data-b="t">${p.stack.map(esc).join(' · ')}</p></div>
      <span class="card__seta" data-b="f" aria-hidden="true">↗</span>
    </div>
    <p class="card__frase" data-b="t">${esc(p.frase)}</p>
  </a>
</li>`;
    })
    .join('\n');
}

function logos(copia) {
  return ferramentas
    .map(
      ([nome, ic]) =>
        `<li class="tool"${copia ? ' aria-hidden="true"' : ''}><span class="tool__ico">${icone(ic)}</span><span class="tool__nome">${esc(nome)}</span></li>`,
    )
    .join('');
}

function monta(html) {
  return html
    .replace(/<!--\s*@secao\s+([\w-]+)\s*-->/g, (_, n) => readFileSync(resolve(raiz, 'src/sections', n + '.html'), 'utf8'))
    .replace(/<!--\s*@projetos\s*-->/g, cards)
    .replace(/<!--\s*@total\s*-->/g, String(projetos.length))
    .replace(/<!--\s*@ferramentas-total\s*-->/g, String(ferramentas.length))
    .replace(/<!--\s*@ferramentas\s*-->/g, () => logos(false))
    .replace(/<!--\s*@ferramentas-copia\s*-->/g, () => logos(true))
    .replace(/<!--\s*@icone\s+([\w]+)\s*-->/g, (_, n) => icone(n));
}

export default defineConfig({
  server: { port: 5300 },
  plugins: [
    {
      name: 'secoes',
      transformIndexHtml: { order: 'pre', handler: monta },
      configureServer(server) {
        server.watcher.add([resolve(raiz, 'src/sections'), resolve(raiz, 'src/data')]);
        server.watcher.on('change', (f) => {
          if (/[\\/]src[\\/](sections[\\/].+\.html|data[\\/])/.test(f)) server.ws.send({ type: 'full-reload' });
        });
      },
    },
  ],
});
