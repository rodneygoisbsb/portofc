# PORTO FC — Especificação da landing page institucional

**Versão:** 1.0 — 01/12/2026  
**Status:** brainstorming, estrutura e direção visual aprovados; especificação consolidada para validação antes do planejamento técnico.  
**Projeto:** `portofc`

## 1\. Contexto e objetivo

O PORTO FC é um projeto social esportivo que promove o acesso ao futebol e ao futsal feminino, a inclusão, a convivência e o desenvolvimento pessoal e esportivo de meninas e mulheres.

A landing page deve apresentar o projeto de maneira clara, acolhedora e confiável, valorizando o protagonismo feminino e demonstrando às famílias o propósito e a organização do Porto. A comunicação deve combinar a força de uma marca esportiva com a sensibilidade de um projeto social.

**Objetivo principal atual:** captar manifestações de interesse de futuras atletas até a abertura oficial das inscrições.

**Objetivo futuro:** permitir a realização da pré-matrícula, sujeita à análise e aprovação administrativa.

**Públicos:** meninas da categoria Sub-15/17, mulheres da categoria Adulto, pais e responsáveis. Para menores de idade, considerar a participação do responsável no processo de inscrição.

**Participação:** 100% gratuita. Não comunicar cobrança de matrícula, mensalidade ou uniforme.

**Ações secundárias:** contato pelo WhatsApp, acesso ao Instagram e compartilhamento do projeto.

## 2\. Escopo funcional

|ID|Requisito|Comportamento esperado|
|-|-|-|
|RF01|Apresentação institucional|Exibir propósito, atuação e valores do PORTO FC.|
|RF02|Modalidades|Apresentar futebol e futsal feminino.|
|RF03|Categorias|Exibir somente Sub-15/17 e Adulto. Sub-15/17 é uma única categoria na comunicação pública.|
|RF04|Gratuidade|Comunicar de forma inequívoca que a participação é gratuita.|
|RF05|Lista de interesse|Permitir registrar interesse pelo formulário próprio integrado ao sistema existente, sem garantir vaga.|
|RF06|Pré-matrícula|Quando as inscrições estiverem abertas, disponibilizar o formulário integrado de pré-matrícula, sem efetivação automática.|
|RF07|Comunicação|Disponibilizar WhatsApp, Instagram e possibilidade de compartilhamento.|
|RF08|Gestão de conteúdo|Permitir que a equipe administrativa atualize conteúdos e o estado das inscrições sem alteração de código.|
|RF09|Informações práticas|Apresentar locais, dias, horários e orientações de participação quando confirmados.|
|RF10|Dúvidas frequentes|Disponibilizar respostas objetivas para dúvidas das atletas e responsáveis, sem inventar regras ainda não definidas.|

### 2.1. Estados de captação

|Estado|CTA principal|Resultado esperado|
|-|-|-|
|Lista de interesse (inicial)|Entrar na lista de interesse|Registrar interesse no sistema. Não equivale a inscrição, pré-matrícula ou reserva de vaga.|
|Inscrições abertas (futuro)|Realizar pré-matrícula|Encaminhar a solicitação para análise administrativa. Não efetiva a matrícula automaticamente.|

A equipe administrativa poderá alternar entre esses estados. O texto e o destino dos dois CTAs principais devem acompanhar o estado vigente.

Fluxo conceitual:

1. A atleta ou responsável manifesta interesse.
2. O projeto abre oficialmente as inscrições.
3. A atleta ou responsável realiza a pré-matrícula.
4. A equipe administrativa analisa a solicitação.
5. A matrícula é efetivada somente após aprovação.

O cadastro de interesse não deve ser tratado automaticamente como pré-matrícula. Campos, critérios de elegibilidade, validações, comunicação de abertura, consentimentos, regras de aprovação e demais detalhes dos formulários serão definidos em especificação própria. Não assumir envio automático por e-mail ou WhatsApp sem aprovação.

## 3\. Estrutura da página e conteúdo

A landing page é uma página única, organizada em oito blocos narrativos. A ordem abaixo consolida o wireframe expandido aprovado. A imagem conceitual final é referência estética, não substitui esta arquitetura.

|Seção|Objetivo|Conteúdo e composição|
|-|-|-|
|01 — Hero|Causar impacto e identificar o projeto|Menu, escudo original, chamada de grande escala “Seu lugar também é na quadra.”, identificação de futebol e futsal feminino e fotografia real de atleta. Sem CTA adicional no corpo do hero.|
|02 — O projeto|Explicar o propósito|Título “PORTO FC — Projeto social esportivo”, parágrafo curto e fotografia de convivência, como o abraço entre atletas.|
|03 — Benefícios|Mostrar por que participar|Desenvolvimento esportivo, disciplina e foco, trabalho em equipe, autoestima e confiança. Ícones ou elementos gráficos com rótulos curtos; evitar parágrafos por benefício.|
|04 — Categorias|Apresentar as opções de participação|Dois cards grandes, diagonais, com fotografias em destaque e texto curto: Sub-15/17 e Adulto.|
|05 — Como funciona|Explicar a entrada no projeto|Fluxo visual de três etapas: lista de interesse, abertura das inscrições e pré-matrícula. Informar gratuidade e necessidade de aprovação, sem excesso de microtextos.|
|06 — Equipe e pertencimento|Reforçar confiança e comunidade|Fotografia real da equipe reunida, valorizando atletas e comissão, com a frase “Orgulho em pertencer.”|
|07 — Locais, horários e dúvidas|Esclarecer informações práticas|Local, dias, horários e orientações quando disponíveis; FAQ objetivo. Conteúdo não confirmado não deve ser inventado.|
|08 — Conversão final|Convidar à participação|“Faça parte dessa história.”, mensagem breve, CTA principal e rodapé com canais de contato.|

A seção 07 permanece no escopo do wireframe aprovado, embora não esteja representada na última imagem conceitual. Seu conteúdo depende da confirmação da equipe. A organização interna de locais e FAQ pode ser adaptada para preservar a leitura e evitar compressão.

### 3.1. Navegação e CTAs

* Menu com escudo original, identificação PORTO FC, links para O Projeto, Categorias, Como Funciona e Contato.
* Usar como referência o menu da primeira proposta visual: fundo azul-marinho, composição horizontal, tipografia esportiva e detalhes dourados.
* **Exatamente dois CTAs principais na página:** um no menu e outro na seção final. Não repetir o botão no hero, nos cards ou nas seções intermediárias.
* Preservar o estilo do botão da primeira proposta: dourado, texto escuro em caixa alta, tipografia esportiva condensada e inclinada, seta à direita e cantos discretamente arredondados. Evitar o estilo de botão genérico ou excessivamente arredondado das alternativas rejeitadas.
* Links de navegação e contatos secundários não são CTAs principais e podem existir sem competir visualmente com eles.

## 4\. Identidade visual aprovada

**Direção artística:** combinação A + B — esportivo editorial e social contemporâneo. A primeira proposta é a referência para menu, tipografia, botões e cards diagonais; a última proposta aprovada consolida a composição e a redução de texto.

### 4.1. Escudo e fotografias

* Utilizar o arquivo do escudo original enviado pelo PORTO FC, sem redesenho, simplificação, alteração de cores ou substituição pela versão digital rejeitada.
* Utilizar fotografias reais fornecidas pelo projeto, preservando rostos, características das atletas, uniformes e identidade da equipe. Não substituir as fotografias por versões recriadas por IA.
* Valorizar imagens de ação, retratos, convivência e equipe reunida. Nos cards das categorias, explorar recortes das atletas que sobressaiam visualmente à geometria diagonal.
* Confirmar a correspondência das fotografias com as categorias antes da publicação. Não presumir idade ou categoria pela aparência.
* Priorizar arquivos originais de alta resolução, sem controles ou elementos da interface do Instagram. Confirmar autorização de uso de imagem e direitos aplicáveis, especialmente quando houver menores de idade.

### 4.2. Paleta

Aprovada a linguagem cromática azul-marinho, dourado e branco gelo. Os HEX abaixo foram apresentados para a primeira proposta como referências aproximadas, não como tokens finais obrigatórios.

|Cor|HEX de referência|Aplicação|
|-|-|-|
|Azul-marinho profundo|`#0B172A`|Fundo principal, menu e seções escuras|
|Azul petróleo|`#192F50`|Fundos secundários e grafismos|
|Dourado esportivo|`#D5A13C`|Destaques, linhas e identidade|
|Dourado claro|`#F5CB72`|CTAs e destaques de alto contraste|
|Branco gelo|`#F2F2F0`|Seções claras e texto sobre fundos escuros|
|Preto azulado|`#101820`|Textos sobre fundos claros|

A definição final dos tokens e dos contrastes deve ocorrer durante a implementação, preservando a aparência aprovada.

### 4.3. Tipografia e elementos gráficos

* Títulos grandes, condensados, expressivos, preferencialmente em caixa alta e com inclinação esportiva, conforme referência visual.
* Textos corridos em fonte legível, com contraste e tamanho confortável. Família tipográfica exata ainda não definida.
* Geometrias diagonais, linhas inspiradas na quadra, pinceladas douradas e texturas sutis, sem prejudicar a leitura.
* Composição editorial, com fotografias grandes, hierarquia clara e espaço negativo.
* Evitar excesso de cards retangulares arredondados, ícones decorativos, sombras, gradientes, textos pequenos e blocos visualmente repetitivos.

## 5\. Layout expandido e comportamento responsivo

**Regra central: uma seção, uma mensagem.** Cada assunto principal deve dominar a área visível da tela quando o visitante chegar à seção. Não reproduzir a compressão vertical da imagem estática, que exibe vários assuntos simultaneamente.

|Elemento|Referência de dimensionamento desktop|
|-|-|
|Hero|Aproximadamente 100% da altura útil da tela, considerando o menu|
|Seções narrativas principais|Aproximadamente 85–100% da altura da viewport|
|Cards de categorias|420–550 px de altura como ponto de partida|
|Espaçamento vertical|80–120 px como referência|
|Títulos principais|56–80 px como referência|
|Textos descritivos|18–22 px como referência|
|Largura máxima do conteúdo|Aproximadamente 1440 px|

Os valores são referências aprovadas de direção, não alturas fixas. As seções devem crescer quando necessário para acomodar conteúdo, zoom e diferentes proporções de tela. Considerar unidades de viewport adequadas e a altura do menu, caso seja persistente. Evitar grandes espaços vazios sem função visual: usar fotografias, composição e alinhamento para ocupar a área com intenção.

**Rolagem natural (opção A):** sem Scroll Snap, sem interceptar a roda do mouse e sem obrigar o visitante a navegar como em slides. É normal visualizar o início ou o fim de duas seções durante a transição; o objetivo é evitar que duas mensagens principais disputem a atenção quando uma seção estiver em foco.

**Mobile:** reorganizar as composições em uma coluna quando necessário, preservar a identidade diagonal dos cards quando viável, adaptar menu e tipografia, manter os dois pontos de CTA e deixar as alturas seguirem o conteúdo. Não forçar 100vh em todas as seções móveis, nem cortar textos ou fotografias essenciais. Evitar rolagem horizontal.

**Movimento:** animações sutis de entrada e transição podem ser exploradas. Não utilizar efeitos que prejudiquem a navegação, a leitura ou o desempenho. Respeitar a preferência por movimento reduzido.

## 6\. Gestão administrativa

Módulo conceitual: **Site Institucional**, integrado ao sistema administrativo existente. O nome e a organização interna podem ser ajustados após análise do repositório.

Escopo inicial proposto para edição:

* Informações institucionais e textos que mudam com frequência.
* Fotografias e imagens.
* Informações das categorias, locais, dias e horários.
* Estado da captação: lista de interesse ou inscrições abertas.
* Contatos e redes sociais.

O objetivo é permitir manutenção do conteúdo sem depender de alteração de código. Não criar um CMS genérico, editor visual de páginas, construtor de layouts ou criação dinâmica de seções neste escopo. A identidade visual e a arquitetura permanecem definidas no frontend.

A implementação deve respeitar as permissões e os padrões de segurança existentes no sistema. Papéis específicos, modelo de dados, APIs e regras de publicação serão definidos no planejamento técnico, após inspeção do projeto.

## 7\. Critérios de aceitação

* \[ ] CA01 — A página identifica o PORTO FC como projeto social esportivo de futebol e futsal feminino e comunica a participação 100% gratuita.
* \[ ] CA02 — Somente as categorias Sub-15/17 e Adulto são apresentadas como categorias previstas.
* \[ ] CA03 — O escudo original é utilizado sem alterações, e as fotografias publicadas são reais e autorizadas.
* \[ ] CA04 — Menu, botões e cards diagonais preservam a linguagem da primeira proposta visual.
* \[ ] CA05 — Existem somente dois CTAs principais: menu e seção final; nenhum CTA duplicado no corpo do hero ou nas seções intermediárias.
* \[ ] CA06 — No estado inicial, os dois CTAs conduzem à lista de interesse integrada ao sistema e não comunicam garantia de vaga.
* \[ ] CA07 — Ao abrir inscrições pelo painel, os dois CTAs passam a conduzir à pré-matrícula, sem efetivação automática da matrícula.
* \[ ] CA08 — A equipe administrativa consegue atualizar os conteúdos previstos e o estado das inscrições sem alterar o código.
* \[ ] CA09 — Em desktop, as seções principais são expandidas e apresentam uma mensagem dominante por viewport; a composição não reproduz as faixas estreitas do mockup estático.
* \[ ] CA10 — A rolagem é natural, sem Scroll Snap ou bloqueio da navegação.
* \[ ] CA11 — Em mobile, o conteúdo é legível, não é cortado e não exige rolagem horizontal; os cards e o menu se adaptam à largura disponível.
* \[ ] CA12 — Os textos são objetivos, com hierarquia visual clara e sem excesso de textos pequenos ou elementos decorativos concorrentes.
* \[ ] CA13 — WhatsApp, Instagram, compartilhamento e navegação interna funcionam quando seus destinos estiverem configurados.
* \[ ] CA14 — Informações práticas e FAQ não apresentam dados inventados; conteúdos não confirmados recebem tratamento adequado.
* \[ ] CA15 — A interface permite navegação por teclado, apresenta foco visível, contraste legível e alternativas textuais adequadas para imagens informativas.
* \[ ] CA16 — As animações respeitam movimento reduzido e as imagens são otimizadas para carregamento sem comprometer a qualidade visual.
* \[ ] CA17 — O protótipo navegável é revisado em desktop e mobile, verificando especialmente o espaçamento vertical, a fidelidade dos cards e os dois CTAs, antes da aprovação visual final da implementação.

CA15–CA17 formalizam recomendações de qualidade e validação para revisão, sem representar aprovação prévia de tecnologias ou ferramentas específicas.

## 8\. Pendências e limites

* Confirmar endereços, horários, dias de treino, contatos oficiais, regras de participação e conteúdo do FAQ.
* Confirmar faixas etárias exatas e critérios de elegibilidade de cada categoria.
* Obter os arquivos originais do escudo e das fotografias e confirmar as autorizações necessárias.
* Definir os campos, validações, consentimentos, comunicação e fluxo administrativo da lista de interesse e da pré-matrícula em especificação própria.
* Inspecionar o repositório antes de definir rotas, componentes, banco de dados, endpoints, autenticação, permissões e armazenamento de imagens.
* Definir família tipográfica e tokens finais, mantendo a direção visual aprovada.
* Validar o layout expandido em protótipo navegável: a imagem conceitual aprovada não reproduz fielmente a altura das seções e contém versões ilustrativas de escudo e fotografias. Usar os originais na implementação.

Fora do escopo atual: redesign do escudo, novas categorias, cobrança, matrícula automática, CMS completo e decisões técnicas sem análise do projeto.

## 9\. Referência visual e próximos passos

Referência visual final: `PORTO-FC-referencia-visual.png` (imagem conceitual aprovada na conversa). Complementar com os recortes da primeira proposta referentes ao menu, botões e categorias.

**Precedência em caso de divergência:** decisões explícitas desta especificação e wireframe expandido > referência visual final para composição > primeira proposta para menu, botões e geometria dos cards. O mockup não é fonte de verdade para alturas, escudo ou fotografias.

Próximo passo: validar esta especificação e utilizar Superpowers — Writing Plans para elaborar o plano de implementação, com base na arquitetura real do repositório. Em seguida, implementar frontend, integração administrativa e formulários conforme suas especificações; realizar refinamento visual e code review.

Não iniciar alterações de código apenas com base na imagem conceitual. Esta especificação não pressupõe que funcionalidades já estejam implementadas.

## Header institucional

O header deve seguir a composição aprovada da primeira referência visual.

### Estrutura
- Escudo do PORTO FC à esquerda
- Nome "PORTO FC" em destaque ao lado do escudo
- Subtítulo "PROJETO SOCIAL ESPORTIVO" abaixo do nome principal
- Linha vertical dourada ao final do bloco institucional

### Diretrizes
- O escudo deve ter presença visual forte, não reduzida excessivamente
- O conjunto deve funcionar como bloco institucional principal do menu
- As proporções entre escudo, nome e subtítulo devem seguir a referência aprovada
- Não reinterpretar livremente o bloco da marca
- Priorizar fidelidade visual em vez de simplificação excessiva
