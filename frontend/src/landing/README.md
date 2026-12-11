# Landing Page Pública — Porto FC (v2.0)

Documentação técnica da landing page institucional de futebol e futsal feminino do **Porto FC**, preparada para build isolado e publicação gratuita na **Cloudflare Pages**.

---

## 1. Arquitetura Final

A landing page é uma aplicação React + TypeScript autocontida dentro de `frontend/src/landing/`, totalmente desacoplada do painel administrativo:

- **Em desenvolvimento no app completo (`/site`):** `src/App.tsx` carrega `LandingPage` e `AdminApp` separadamente via `React.lazy` + `Suspense`, evitando que módulos administrativos sejam baixados na rota pública.
- **No build público de produção (`npm run build:landing`):** `vite.landing.config.ts` compila exclusivamente `landing.html` → `src/landing-main.tsx` → `LandingPage` para `dist-landing/`, gerando `dist-landing/index.html` na raiz `/` e copiando `src/landing/deploy/_headers` para `dist-landing/_headers`.
- **Zero vazamento de dependências administrativas:** o bundle público contém apenas `react`, `react-dom`, ícones específicos do `lucide-react` e `lenis`. Estão comprovadamente ausentes de `dist-landing/`: `zod`, `axios`, `follow-redirects`, `@supabase/supabase-js`, `recharts`, `AdminApp`, módulos administrativos, mocks, credenciais e sourcemaps.

---

## 2. Estrutura de Diretórios

```text
frontend/
├── landing.html                      # HTML de produção da landing (SEO, Open Graph, Preload)
├── vite.landing.config.ts            # Build isolado -> dist-landing/ + preview na porta 4173
├── public/
│   ├── logo.png                      # Favicon / ícone do clube
│   ├── robots.txt                    # Diretiva de indexação
│   └── landing/                      # 4 fontes WOFF2 ativas, 2 licenças OFL e og-portofc.jpg
└── src/
    ├── landing-main.tsx              # Entrypoint standalone (monta apenas LandingPage)
    ├── assets/landing/               # 39 assets otimizados de produção (5,2 MB no total)
    │   ├── brand/                    # 5 SVGs do escudo outline + escudo-oficial.webp (9,8 KB)
    │   ├── hero/                     # hero-court.webp, hero-player.webp, hero-whatsapp.svg
    │   ├── project/                  # athletes-cutout.webp, editorial-crosses.svg
    │   ├── categories/               # sub-15-17.webp, adulto-goleira.webp, silhuetas SVG e watermark-porto.svg
    │   ├── community/                # scene.webp, group-cutout.webp (1920×1077 1:1)
    │   ├── gallery/                  # 01.webp .. 17.webp (3,56 MB)
    │   ├── closing/                  # three-athletes.webp (243 KB)
    │   └── shared/                   # footer-instagram.svg, footer-whatsapp.svg, footer-linkedin.svg
    └── landing/
        ├── LandingPage.tsx           # Composição das 9 seções + modal de interesse + Lenis
        ├── LandingRouter.tsx         # Roteamento client-side leve (landing + 3 páginas legais)
        ├── deploy/
        │   ├── _headers              # Cabeçalhos HTTP de segurança, cache e X-Robots-Tag (Cloudflare Pages)
        │   └── _redirects            # Fallback SPA (/* /index.html 200) para rotas legais na Cloudflare Pages
        ├── pages/
        │   ├── LandingLegalPage.tsx  # Template reutilizável para Privacidade, Termos e Cookies (noindex)
        │   └── landing-legal.css     # Estilos do template legal (área de leitura max-width 900 px)
        ├── data/
        │   ├── landing-assets.ts     # Registro centralizado de imagens e metadados
        │   └── landing-content.ts    # Textos institucionais e configuração de contatos
        ├── hooks/
        │   ├── useLandingReveal.ts       # Intersection Observer compartilhado (Scroll Reveal)
        │   └── useLandingSmoothScroll.ts # Configuração centralizada do Lenis
        ├── styles/
        │   ├── landing-fonts.css     # @font-face locais (Barlow Condensed + Inter Variable)
        │   ├── landing-tokens.css    # Cores, espaçamentos, --wide-extra e parâmetros de animação
        │   └── landing.css           # Base .porto-landing, CTA reutilizável e keyframes compartilhados
        ├── ui/
        │   ├── LandingCrestOutline.tsx
        │   ├── LandingCta.tsx
        │   └── LandingMedia.tsx
        └── sections/
            ├── LandingHeader.tsx     + landing-header.css
            ├── LandingHero.tsx       + landing-hero.css
            ├── LandingProject.tsx    + landing-project.css
            ├── LandingBenefits.tsx   + landing-benefits.css
            ├── LandingCategories.tsx + landing-categories.css
            ├── LandingTeam.tsx       + landing-team.css
            ├── LandingMoments.tsx    + landing-moments.css
            ├── LandingSteps.tsx      + landing-steps.css
            ├── LandingClosing.tsx    + landing-closing.css
            └── LandingFooter.tsx     + landing-footer.css
```

> Os arquivos-fonte originais de design (`70 MB`) ficam arquivados fora de `frontend/src/` em `design-sources/landing/`.

---

## 3. Tecnologias Utilizadas e Decisões Técnicas

| Tecnologia / Técnica | Decisão e Justificativa |
|---|---|
| **React 19 + TypeScript** | Componentização das 9 seções com tipagem estática (`tsc -b`) e separação entre dados e UI. |
| **CSS tradicional por seção + Tokens** | Variáveis centralizadas sob `.porto-landing` em `landing-tokens.css` (zero conflito com o painel admin e calibração rápida de tempos/delays). |
| **Responsividade fluida (`--wide-extra` + `cqw`)** | Adaptação contínua de `320 px` a `2560 px` sem `transform: scale()` global; `container-type: inline-size` garante alinhamento exato entre foto e tipografia nas seções 04, 05 e 08. |
| **Header inteligente** | Listener `scroll` passivo em `requestAnimationFrame` combinando distância acumulada e duração sustentada (`240 px / 300 ms` ocultar; `160 px / 200 ms` reaparecer) + `:focus-within`. |
| **Scroll Reveal (`useLandingReveal`)** | Único `IntersectionObserver` reutilizável (`threshold: 0.15`), disparo único (`disconnect()`), revelação imediata em `focusin` (teclado), fallback visível sem JS e respeito a `prefers-reduced-motion`. |
| **Smooth Scroll (`Lenis`)** | Suavização apenas no desktop (`syncTouch: false` preserva toque mobile nativo), `autoRaf: true`, `anchors: true`, pausa em `<dialog open>` e respeito dinâmico a `prefers-reduced-motion`. |
| **Carrossel + Lightbox nativos** | CSS Scroll Snap + `<dialog>` nativo sem bibliotecas extras, com suporte a gestos, teclado (`ArrowLeft`/`ArrowRight`/`Escape`) e retorno de foco. |
| **Segurança Cloudflare (`_headers` + `_redirects`)** | `CSP`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `X-Robots-Tag: noindex, nofollow` nas páginas legais provisórias, fallback SPA (`/* /index.html 200`) e cache imutável **apenas** em `/assets/*` (com hash). |
| **Páginas legais reutilizáveis** | Template único (`LandingLegalPage.tsx`) para `/politica-de-privacidade`, `/termos-de-uso` e `/politica-de-cookies` via `LandingRouter.tsx` (sem biblioteca de roteamento externa), com `<meta name="robots" content="noindex, nofollow">` dinâmico e rodapé institucional compartilhado. |

---

## 4. Comparativo Quantitativo (Antes × Depois da Preparação)

| Indicador | Antes | Depois | Variação |
|---|---:|---:|---:|
| **JS público (bruto / gzip)** | 1.077,81 KB / 289,37 KB | **298,95 KB / 92,48 KB** | **-72,3% / -68,0%** |
| **CSS público (bruto / gzip)** | 177,94 KB / 26,69 KB | **96,21 KB / 13,95 KB** | **-45,9% / -47,7%** |
| **Escudo oficial do rodapé** | 153,23 KB (PNG) | **9,80 KB (WebP)** | **-93,6%** |
| **Assets em `src/assets/landing/`** | 168,93 MB (193 arquivos) | **5,2 MB (39 arquivos)** | **-96,9%** |
| **Arquivos em `public/landing/`** | 332 KB (17 arquivos) | **220 KB (7 arquivos)** | **-33,7%** |
| **Tamanho total `dist-landing/`** | 7,0 MB (`dist/` misto) | **5,9 MB (somente landing)** | Isolado |
| **Dependências admin no bundle público** | Zod, Axios, Supabase, Recharts | **0 ocorrências** | 100% removido |

---

## 5. Comandos de Desenvolvimento, Build e Preview

Execute dentro do diretório `frontend/`:

```bash
# Desenvolvimento local (rota /site)
npm run dev

# Build isolado de produção da landing page (gera dist-landing/)
npm run build:landing

# Preview local do build de produção na raiz / (http://localhost:4173/)
npm run preview:landing

# Build completo da aplicação (admin + landing com code-splitting)
npm run build
```

---

## 6. Instruções Previstas de Publicação na Cloudflare Pages

1. Conectar o repositório GitHub no painel da **Cloudflare Pages**.
2. Configurar as opções de build:
   - **Root directory:** `frontend`
   - **Build command:** `npm run build:landing`
   - **Build output directory:** `dist-landing`
   - **Variáveis de ambiente:** nenhuma necessária para a landing page estática.
3. A Cloudflare Pages lerá automaticamente `dist-landing/_headers` para aplicar os cabeçalhos HTTP de segurança e cache, servindo `dist-landing/index.html` diretamente na raiz `/`.

---

## 7. Pendências e Limitações Conhecidas

- **Medições de Lighthouse e Core Web Vitals ainda não realizadas:** o ambiente local de desenvolvimento não dispõe de Chrome/Lighthouse via CLI. Após o preview local ou deploy de homologação na Cloudflare Pages, recomenda-se rodar **Lighthouse (Desktop e Mobile)** no Chrome DevTools sobre o build compilado (`http://localhost:4173/`).
- **Fluxo real de Lista de Interesse:** os CTAs atualmente abrem um `<dialog>` informativo aguardando a definição do formulário oficial ou link externo de inscrição (incluindo adequação à LGPD — art. 14 para atletas menores de idade).
- **Contatos oficiais do rodapé:** `contacts` em `src/landing/data/landing-content.ts` está vazio aguardando as URLs oficiais de Instagram, WhatsApp e LinkedIn.
- **Páginas legais provisórias:** as rotas `/politica-de-privacidade`, `/termos-de-uso` e `/politica-de-cookies` contêm exclusivamente estrutura visual e texto-modelo a validar (marcadas com `noindex, nofollow` no HTML e em `_headers`). A necessidade de uma Política de Cookies independente será confirmada após a definição final das tecnologias em produção.
