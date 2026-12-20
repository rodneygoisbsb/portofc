# PORTO FC — Design system da landing page

A [referência visual aprovada](PORTO-FC-referencia-visual.png) orienta a composição. A [especificação](PORTO-FC-landing-page-spec.md) define o dimensionamento expandido e o comportamento responsivo. As fontes e os estudos de botão abaixo são propostas para validação humana.

## Decisões aprovadas

### Paleta

| Cor | Valor | Uso |
|---|---|---|
| Azul-marinho | `#0B172A` | Base das seções escuras |
| Azul do header | `#081426` | Faixa institucional |
| Azul petróleo | `#192F50` | Base dos cards e superfícies secundárias |
| Dourado esportivo | `#D5A13C` | Divisórias e detalhes |
| Dourado claro | `#F5CB72` | Destaques, subtítulo da marca, ícones e botões |
| Branco gelo | `#F2F2F0` | Textos sobre azul e superfícies claras |
| Preto azulado | `#101820` | Texto sobre branco gelo e dourado |

### Header institucional

- Escudo original à esquerda, em proporção nativa e com as margens do arquivo compensadas. No desktop, seu contorno passa ligeiramente da faixa do header.
- Nome em branco gelo, caixa alta e negrito sem inclinação. Subtítulo dourado logo abaixo, alinhado à esquerda.
- A linha dourada de 1 px, inclinada em 4°, fecha o bloco antes da navegação. No desktop o quadro do escudo mede aproximadamente 59 a 84 px de largura.
- Até `60rem`, a navegação ocupa uma linha abaixo da marca. Até `34rem`, o CTA tem linha própria. A semântica da navegação e do botão se mantém.

### Fotografia, cards e layout

- `01.jpeg` no hero, com recorte da atleta em primeiro plano. `02.png` em O Projeto, em recorte diagonal. `03.png` e `04.png` nos cards de Sub-15/17 e Adulto, com os retratos avançando sobre a borda superior. `05.png` na seção de equipe.
- Cada imagem original, fundo e título ocupa uma camada própria. Os recortes são de composição em CSS e preservam o conteúdo das fotografias originais. A autorização de publicação e a categoria das atletas retratadas continuam sujeitas à confirmação do projeto.
- Seções de aproximadamente 85–100% da viewport no desktop, com altura flexível. Na revisão em 1440 × 900, a landing manteve um hero de 808 px e as sete seções seguintes de 792 px.
- Títulos e conteúdo lado a lado quando o espaço permite, inclusive nas categorias e em Como funciona. Cards em uma coluna no celular, com os retratos sobre o texto nas larguras mais estreitas. Rolagem natural e adaptação ao texto ampliado.

### Fundos, pinceladas e louros

Os fundos ficam em `frontend/src/assets/landing/textures/`. São exibidos com proporção nativa e enquadramento responsivo. As pinceladas de borda vêm dos próprios fundos.

| Seção | Arquivo |
|---|---|
| Hero | `bg-hero.png` |
| O Projeto | `bg-projeto.png` |
| Benefícios | `bg-beneficios.png` |
| Como funciona | `bg-como-funciona.png` |
| Orgulho em pertencer | `bg-orgulho.png` |
| Encerramento | `bg-cta-final.png` |

**Pendências.** Os sublinhados e os louros à direita de “Orgulho em pertencer” aguardam arquivos próprios. O encontro diagonal entre a foto coletiva e a textura está em demonstração com uma máscara de transição. O acabamento gráfico específico desse encontro aguarda o asset final.

## Propostas em validação

### Hierarquia tipográfica

| Papel | Família na prévia | Tratamento |
|---|---|---|
| Nome institucional e subtítulo | Sans-serif do sistema | Nome forte e vertical. Subtítulo menor, dourado e alinhado ao nome. |
| Títulos editoriais | Montserrat 800 Italic | Caixa alta, largura ampla, quebras intencionais e destaque dourado onde aplicável. |
| Botões e rótulos das etapas | Barlow 800 Italic | Ênfase esportiva com leitura compacta. |
| “Orgulho em pertencer” | Permanent Marker | Escrita de pincel. Linha superior branca e inferior dourada. |
| Texto corrido e navegação | Sans-serif do sistema | Peso e tamanho ajustados à leitura, com menos inclinação. |

A [comparação de fontes](evidencias-refinamento/tipografia.png) mostra por que Montserrat foi usada nos títulos da prévia e Barlow nos rótulos. Permanent Marker é a proposta para o lettering de equipe. Os arquivos WOFF2 estão em `frontend/public/landing/`, com SIL OFL 1.1 para Montserrat e Barlow e Apache 2.0 para Permanent Marker. A definição final depende de aprovação visual.

### Botão de lista de interesse

As propostas são **Esportivo minimalista**, **Esportivo diagonal**, **Editorial premium**, **Esportivo com área para a seta** e **Editorial com detalhe diagonal**. Todas usam azul-marinho e dourado, com seta de ação e rótulo comum. Padrão, hover, foco e pressionado podem ser alternados juntos na [demonstração interativa](http://127.0.0.1:5174/site?demo=cta).

O hover altera o preenchimento, o foco recebe contorno visível e o estado pressionado desloca o botão. Na landing, há dois pontos de CTA com o mesmo componente e destino de demonstração. O tratamento definitivo depende da escolha humana.

### Iconografia dos benefícios

Troféu, alvo com flecha, grupo de três pessoas e coração usam traço uniforme, medida comum e cor dourada. As legendas ocupam duas linhas. No desktop, uma linha branca divide o título dos benefícios, e divisórias douradas separam os itens. No celular, o título precede os ícones.

O resultado por requisito, com evidências de desktop e mobile, está no [relatório de validação](PORTO-FC-validacao-visual.md).
