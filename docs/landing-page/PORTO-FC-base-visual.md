# Porto FC — Base visual

Referências aprovadas para a implementação · [Desktop 52:2](https://www.figma.com/design/uCeCpsJ0fzQp0sjhUel5gu?node-id=52-2) · [Mobile 239:4](https://www.figma.com/design/uCeCpsJ0fzQp0sjhUel5gu?node-id=239-4) · [Foundations 237:7](https://www.figma.com/design/uCeCpsJ0fzQp0sjhUel5gu?node-id=237-7)

Prévia antes da Fase 2 · [Desktop a 1440 × 900](evidencias-base-visual/antes-desktop.png) · [Mobile a 390 × 844](evidencias-base-visual/antes-mobile.png)

## CSS e fontes

`frontend/src/components/landing/landing.css` concentra a paleta e os tokens de largura máxima, margens fluidas e espaçamento de seção em `.porto-landing`. Os seis valores de cor conferem com as variáveis retornadas pelo Foundations. As larguras de 1055 e 390 px são amostras do Figma. As media queries e container queries existentes continuam definindo as transições entre elas.

`landing-fonts.css` carrega sob demanda os WOFF2 latinos de `frontend/public/landing/`, com `font-display: swap`. Os tokens abaixo ficam disponíveis para as próximas seções. O protótipo continua aplicando Montserrat, Barlow e Permanent Marker.

| Token | Família | Estilos do Figma |
|---|---|---|
| `--font-barlow-condensed` | Barlow Condensed | 700 normal para a marca mobile, 700 itálico para CTAs e 900 itálico para títulos |
| `--font-barlow-semi-condensed` | Barlow Semi Condensed | 900 itálico para o título do Hero |
| `--font-roboto-condensed` | Roboto Condensed | 900 itálico para Benefícios |
| `--font-inter` | Inter variável | 400, 500, 600 e 700 normais para navegação, texto e legendas |

Os WOFF2 vêm de Google Fonts e os arquivos OFL acompanham a distribuição local.

## Mapa de recursos

Os caminhos abreviados na tabela são relativos a `frontend/src/assets/landing/`, exceto o escudo. As fotos indicadas como candidatas requerem conferência de enquadramento e tratamento. Exporte os elementos individuais do Figma na etapa da seção correspondente.

| Seção aprovada | Desktop / mobile | Reuso ou candidato local | Recursos a exportar ou conferir no Figma |
|---|---|---|---|
| 00 Cabeçalho | `52:3` / `239:5` | `frontend/public/logo.png`; estrutura de `LandingHeader` e botão `LandingCta` | Conferir seta do CTA e ícone do menu com Lucide; exportar os vetores se a geometria aprovada for distinta. |
| 01 Hero | `52:4` / `239:14` | `01.jpeg` como foto-fonte; `01-hero-apenas-jogadora.png` e `porto-fc-atleta-hero-recorte.png` como candidatos ao recorte. `Gemini_Generated_Image_50msm950msm950ms.png` é candidato à figura de fundo desktop. Reuso de `LandingHero` e `LandingMedia`. | Contorno dourado, papel independente, granulação, pinceladas, diagonais e grafismos de fundo. Conferir o recorte por viewport. |
| 02 O Projeto | `52:5` / `239:159` | `LandingProject` e `LandingMedia`. `02.png` e `02-fundo-transparente.png` são as imagens locais da composição anterior. | Recorte aprovado das duas atletas (`112:297` no desktop), contorno azul, papel claro, pinceladas, retícula e transições orgânicas. |
| 03 Benefícios | `52:6` / `239:319` | Dados e semântica de `LandingBenefits`; quatro benefícios na prévia atual. | Selos e seis símbolos aprovados, texturas, borda rasgada, retículas e grafismo tático. A lista deve refletir os seis itens do frame. |
| 04 Categorias | `173:11` / `239:405` | `03.png` e `04.png`; recortes candidatos `03-fundo-transparente.png` e `04-fundo-transparente.png`. Reuso de `LandingCategories` e dos dados das duas categorias. | Sombras douradas, papel dos cards e grafismos diagonais. Conferir os recortes e o posicionamento das silhuetas. |
| 05 Comunidade | `205:11` / `239:423` | `grupo-fundo-transparente.png` é candidato à foto principal; `galeria/09.png` é a foto de grupo com fundo. `LandingTeam` e `LandingMedia` dão a base de composição. | Sombra deslocada do grupo, papel marinho e faixa editorial. Conferir enquadramento e tratamento por viewport. |
| 06 Porto em campo | `271:5` / `271:40` | `galeria/` contém 17 fotos e 17 tratadas. Candidatos reconhecíveis no render incluem `galeria/07.png`, `galeria/19.jpeg`, `galeria/05.png` e `galeria/18.jpeg`. Reuso de `LandingMedia`. | Fechar a seleção e a ordem por viewport. Conferir papel claro do desktop e fundo escuro mobile, controles e faixa de transição. A galeria ainda precisa de componente de seção. |
| 07 Como funciona | `184:11` / `239:434` | Estrutura informativa de `LandingSteps`. | Papel, faixa dourada, conexão pontilhada, diagrama e ícones de cada etapa. |
| 08 Convite final | `225:34` / `239:452` | `06-fundo-transparente.png` é candidato ao grupo de três jogadoras. Reuso de `LandingClosing` e `LandingCta`. | Papel, retículas, troféu, arcos, símbolos táticos e faixa de conversão. Conferir o recorte e o tratamento da foto. |
| 09 Rodapé | `226:33` / `239:592` | Escudo original, links e ícones disponíveis no projeto. `LandingClosing` reúne o rodapé atual. | Papel grafite e ícones sociais aprovados se o equivalente local divergir. A composição final prevê rodapé independente. |

Os recortes isolados e a galeria citados acima permanecem no acervo local não rastreado. As seis texturas existentes formam o fundo da prévia atual. Os papéis, contornos e grafismos independentes do Figma são recursos da próxima composição.

## Texturas da prévia

As versões WebP sem perda ficam ao lado dos PNGs originais em `frontend/src/assets/landing/textures/`. A comparação dos pixels decodificados confirmou igualdade RGB e dimensões de 2172 × 724 em todos os pares. `landing.css` referencia os WebP.

| Textura | PNG em bytes | WebP em bytes | Redução |
|---|---:|---:|---:|
| `bg-hero` | 1.639.389 | 1.051.044 | 35,9% |
| `bg-projeto` | 1.969.155 | 1.312.938 | 33,3% |
| `bg-beneficios` | 1.843.201 | 1.314.480 | 28,7% |
| `bg-como-funciona` | 2.018.996 | 1.417.248 | 29,8% |
| `bg-orgulho` | 1.949.464 | 1.367.030 | 29,9% |
| `bg-cta-final` | 2.014.871 | 1.433.736 | 28,8% |
| **Total** | **11.435.076** | **7.896.476** | **30,9%** |

## Próxima entrega · Cabeçalho e Hero

- Cabeçalho desktop de 84 px no frame e mobile de 72 px. Aplicar Inter 600 à navegação desktop e Barlow Condensed 700 normal à marca mobile. Definir abertura, fechamento e interação por teclado do menu mobile, mantendo as âncoras da landing.
- Preparar as camadas independentes do Hero e conferir qual recorte local corresponde a cada frame. Aplicar Barlow Semi Condensed 900 itálico ao título e Barlow Condensed 700 itálico às ações, com os CTAs nas posições aprovadas em cada viewport. O contato desktop precisa de destino oficial.
- Verificar o recorte em larguras intermediárias. A captura de referência a 1440 px mostra a atleta atual fora da área visível do Hero.
