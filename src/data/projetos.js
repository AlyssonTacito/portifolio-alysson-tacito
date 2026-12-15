// Projetos e ferramentas do portfólio. O vite.config.js lê este arquivo e gera o HTML dos cards e dos logos
// (no dev e no build). Para mudar um projeto, mude aqui: nome, frase, categoria, ferramentas, link e imagem.
// cat: 'lancamento' | 'negocio' | 'experimento' (as abas do filtro). img: arquivo em public/img/projetos/.

export const categorias = {
  lancamento: 'Lançamento',
  negocio: 'Negócio',
  experimento: '3D & scroll',
};

export const projetos = [
  {
    nome: 'Ciao Energy',
    cat: 'lancamento',
    img: 'ciao',
    frase: 'Site da bebida energética, com as latas girando em 3D e os sabores trocando na rolagem.',
    stack: ['Webflow', 'GSAP', 'Three.js', 'Lenis'],
    url: 'https://www.ciaoenergy.com/',
  },
  {
    nome: 'POP Mobilidade',
    cat: 'negocio',
    img: 'pop',
    frase: 'Loja de mobilidade elétrica em Curitiba: catálogo de 37 modelos, financiamento e WhatsApp.',
    stack: ['Next.js', 'React'],
    url: 'https://pop-azure.vercel.app/',
  },
  {
    nome: 'BYD Seal',
    cat: 'lancamento',
    img: 'byd',
    frase: 'Lançamento do sedã elétrico, com rolagem suave e o carro entrando em cena.',
    stack: ['React', 'Vite', 'Framer Motion', 'Lenis'],
    url: 'https://byd-zeta-amber.vercel.app/',
  },
  {
    nome: 'wepink Scarlette',
    cat: 'lancamento',
    img: 'wepink',
    frase: 'Lançamento de perfume com fumaça colorida e uma rolagem de cinema.',
    stack: ['React', 'Vite', 'Framer Motion', 'Lenis'],
    url: 'https://darksalmon-worm-857550.hostingersite.com/',
  },
  {
    nome: 'Stark Industries',
    cat: 'experimento',
    img: 'stark',
    frase: 'Fan art interativa: o diagnóstico do traje em HUD, quadro a quadro na rolagem.',
    stack: ['Next.js', 'React'],
    url: 'https://logitech-nanobanana-kling-claude-rq.vercel.app/',
  },
  {
    nome: 'Cordada',
    cat: 'negocio',
    img: 'cordada',
    frase: 'Expedições de altitude, com busca por destino, data, nível e duração.',
    stack: ['React', 'Vite', 'Canvas'],
    url: 'https://the-norti.vercel.app/',
  },
  {
    nome: 'Azul',
    cat: 'negocio',
    img: 'azul',
    frase: 'Conceito de companhia aérea: busca de voos, pacotes e ofertas, com seções que embarcam na rolagem.',
    stack: ['HTML', 'CSS', 'JavaScript', 'GSAP'],
    url: 'https://aviao-abacus.vercel.app/',
  },
  {
    nome: 'MX Keys S',
    cat: 'experimento',
    img: 'mxkeys',
    frase: 'Hero com scroll-scrub: o teclado se monta peça por peça. Render feito com Nano Banana e Kling.',
    stack: ['JavaScript', 'Canvas', 'Nano Banana', 'Kling'],
    url: 'https://logitech-nanobanana-kling-claude.vercel.app/',
  },
  {
    nome: 'Carmed',
    cat: 'lancamento',
    img: 'carmed',
    frase: 'Cada sabor da linha troca a cor da tela inteira, com time e números animados.',
    stack: ['HTML', 'CSS', 'JavaScript', 'GSAP'],
    url: 'https://carmed-bay.vercel.app/',
  },
  {
    nome: 'Fruity',
    cat: 'lancamento',
    img: 'fruity',
    frase: 'Cidra de frutas: cada sabor troca a fruta, a cor e a lata.',
    stack: ['React', 'Vite', 'Framer Motion'],
    url: 'https://fruity-theta.vercel.app/',
  },
  {
    nome: 'Bora Society',
    cat: 'experimento',
    img: 'bora',
    frase: 'Reserva de quadra society em São Paulo, com um campo iluminado em 3D no topo.',
    stack: ['React', 'Three.js', 'JavaScript'],
    url: 'https://bora-society.vercel.app',
  },
  {
    nome: 'Okashi-ya',
    cat: 'negocio',
    img: 'okashi',
    frase: 'Confeitaria artesanal de inspiração japonesa: cardápio, galeria e encomenda pelo WhatsApp.',
    stack: ['Next.js', 'TypeScript', 'Framer Motion'],
    url: 'https://okashi-ya-confeitaria-website.vercel.app',
  },
  {
    nome: 'Delicato',
    cat: 'negocio',
    img: 'delicato',
    frase: 'Doceria de presentes, com animações na rolagem e imagens otimizadas.',
    stack: ['Next.js', 'TypeScript', 'GSAP'],
    url: 'https://delicato-doces-afetivos-presentes.vercel.app',
  },
];

// Quantos cards aparecem antes de "Ver todos os projetos" (a busca e as abas sempre procuram em todos).
export const visiveis = 6;

// Logos da faixa "Feito com" (ícones do pacote simple-icons; chave = nome do export).
export const ferramentas = [
  ['HTML', 'siHtml5'],
  ['CSS', 'siCss'],
  ['JavaScript', 'siJavascript'],
  ['TypeScript', 'siTypescript'],
  ['React', 'siReact'],
  ['Next.js', 'siNextdotjs'],
  ['Vite', 'siVite'],
  ['GSAP', 'siGsap'],
  ['Framer Motion', 'siFramer'],
  ['Three.js', 'siThreedotjs'],
  ['Webflow', 'siWebflow'],
  ['Vercel', 'siVercel'],
  ['Claude', 'siClaude'],
  ['Nano Banana', 'siGooglegemini'],
];
