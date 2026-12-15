# portifolio-alysson-tacito


Um site em Vite com HTML, CSS e JS puros (GSAP 3.15.0, fontes Anton, Caveat e Manrope pelo Fontsource). Agentes montam a página na frente de quem visita.

## Rodar

```
npm ci
npm run dev        # http://localhost:5300
npm run build      # gera dist/ para Vercel, Netlify ou Hostinger
```

No celular, na mesma rede Wi-Fi: `npm run dev -- --host`.

## Onde mexer

| O quê | Arquivo |
|---|---|
| Projetos (nome, frase, categoria, ferramentas, link, imagem) e logos da faixa | `src/data/projetos.js` (depois de mudar, reinicie o `npm run dev`) |
| Telas dos projetos (1200 × 750, `.webp`) | `public/img/projetos/` |
| Textos de cada seção | `src/sections/*.html` |
| Cores e fontes | `src/styles/tokens.css` |
| Ligar/desligar os agentes | `var SEM_AGENTES = false` no `<head>` do `index.html` (`true` = abre já montado) |

O `index.html` só tem as marcas `<!-- @secao nome -->`. O `vite.config.js` troca cada uma por `src/sections/<nome>.html` e gera os cards a partir de `src/data/projetos.js`.

Marcas no HTML que os agentes usam:
- `data-b="t|n|p|f|d"`: bloco montado (digitado, neon, foto, aparece, fio).
- `data-g="nome"`: lista repetida (o 1º nasce do zero, os outros vêm de cópia).
- `data-aj="x,y"`: nasce deslocado e é arrastado de volta.

## Endereços úteis

- `?pronto`: abre já montado (também com "reduzir movimento" ligado no sistema).
- `?reel` ou `?reel=0.75`: baixa o branco das letras e esconde a barra de rolagem, para gravar a tela com o celular.
