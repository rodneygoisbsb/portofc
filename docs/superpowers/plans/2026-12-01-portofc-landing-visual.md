# PORTO FC — Plano de implementação do protótipo visual

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Entregar uma landing page navegável, fiel à direção visual aprovada, para validar o espaçamento real antes de integrar os formulários e o painel.

**Architecture:** Reutilizar o frontend React existente, isolando os componentes e estilos públicos do painel. O protótipo será acessível em `/site` (rota provisória proposta), sem alterar o acesso administrativo atual em `/`. O conteúdo provisório será tipado e separado da apresentação, sem simular gravação de dados.

**Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS 4 e Lucide React, conforme `frontend/package.json` na main consultada. Proposta de verificação: Playwright apenas no frontend, sujeito à aprovação; não adicionar outras dependências sem necessidade.

**Spec:** `docs/landing-page/PORTO-FC-landing-page-spec.md` e `docs/landing-page/PORTO-FC-referencia-visual.png` (ajustar os caminhos se os arquivos locais estiverem em outra pasta).

## Escopo e pré-condições

Este plano cobre a primeira entrega, visual e navegável. A especificação completa também contempla persistência da lista de interesse, pré-matrícula e edição administrativa. Essas funcionalidades exigem planos próprios e regras de formulário aprovadas. Não declarar RF05, RF06, RF08, CA06, CA07 ou CA08 concluídos com este protótipo.

A árvore `main` consultada em 01/12/2026 contém `frontend/src/App.tsx`, `context/AuthContext.tsx`, `components/auth/LoginPage.tsx`, `components/layout/` e `components/modules/`; o aplicativo atual usa estado de abas, sem biblioteca de roteamento declarada. Não encontrei `docs/landing-page/` na main remota. Antes de executar, conferir a branch local, a localização dos documentos, `agent.md`, arquivos originais de mídia e alterações não commitadas. Se a arquitetura local divergir, atualizar este plano antes de implementar.

A rota `/site`, o isolamento de CSS, a decomposição dos componentes e o uso de Playwright são propostas técnicas para aprovação, não decisões já aprovadas. O endereço público definitivo e o acesso ao painel deverão ser decididos antes da publicação. A revisão da página em navegador local não autoriza deploy.

## Global Constraints

- Preservar escudo original e fotografias reais; não usar a imagem conceitual inteira como página, nem recriar rostos ou escudo com IA.
- Confirmar autorização de publicação e categoria das atletas retratadas; usar placeholders neutros quando não houver mídia confirmada. Não inferir idade pela aparência.
- Somente Sub-15/17 e Adulto na página pública. Não alterar categorias internas ou registros existentes neste plano.
- Participação 100% gratuita; lista de interesse não garante vaga; pré-matrícula não efetiva matrícula automaticamente.
- Oito seções na ordem da especificação. Exatamente dois CTAs principais: menu e seção final. Nenhum no hero ou nos cards.
- Menu e botões da primeira proposta; cards diagonais com atletas sobressaindo; tipografia esportiva condensada, caixa alta e inclinada; textos curtos.
- Hero aproximadamente 100% da altura útil; seções principais 85–100% da viewport no desktop; cards 420–550 px; espaçamento 80–120 px; títulos 56–80 px; textos 18–22 px; largura de conteúdo aproximadamente 1440 px. São referências, não alturas rígidas.
- Scroll natural, sem scroll snap ou interceptação da roda. Mobile segue o conteúdo, sem cortes ou rolagem horizontal. Respeitar `prefers-reduced-motion`.
- Paleta inicial de referência: #0B172A, #192F50, #D5A13C, #F5CB72, #F2F2F0, #101820. Confirmar contraste e família tipográfica antes de fechar os tokens.
- Não inventar horários, endereços, contatos, FAQ, números de impacto ou regras. Não publicar nem persistir dados pessoais neste protótipo.
- Não modificar o backend, banco, login, permissões ou estilos globais do painel para atender à landing.

## Review Focus

1. Visitante sem sessão acessa `/site`; `/` continua com o fluxo administrativo atual.
2. Tela estreita ou zoom alto: conteúdo cresce sem cortes e sem rolagem horizontal.
3. Mídia, horários ou contatos ausentes: ausência honesta, sem imagens atribuídas à categoria errada ou links falsos.
4. Os dois CTAs mantêm o mesmo texto e destino; protótipo não coleta dados nem confirma cadastro.
5. Teclado e movimento reduzido: foco visível, navegação acessível e ausência de animação obrigatória.

## Arquivos propostos

- Modificar `frontend/src/App.tsx`: selecionar a página pública antes de montar `AuthProvider`; preservar o fluxo administrativo.
- Criar `frontend/src/components/landing/LandingPage.tsx`: composição das oito seções.
- Criar `frontend/src/components/landing/LandingHeader.tsx`, `LandingHero.tsx`, `LandingProject.tsx`, `LandingBenefits.tsx`, `LandingCategories.tsx`, `LandingSteps.tsx`, `LandingTeam.tsx`, `LandingPractical.tsx`, `LandingClosing.tsx`: componentes por responsabilidade.
- Criar `frontend/src/components/landing/LandingCta.tsx`, `landingContent.ts`, `landing.css`: CTA compartilhado, conteúdo tipado e estilos isolados.
- Criar `frontend/public/landing/`: mídia autorizada e otimizada, sem copiar o mockup como conteúdo.
- Se aprovado Playwright: criar `frontend/playwright.config.ts`, `frontend/tests/landing.spec.ts`; atualizar `frontend/package.json` e lockfile somente para a dependência e comando de teste.

## Task 1 — Entrada pública isolada

**Arquivos:** `App.tsx`, `LandingPage.tsx`, configuração e teste Playwright (se aprovados).

**Interfaces:** `LandingPage(): React.JSX.Element`. Rota provisória `/site` e `/site/`; `/` permanece administrativo.

- [ ] Antes de alterar arquivos, conferir pré-condições e rodar `cd frontend && npm run build && npm run lint` para estabelecer a linha de base. Registrar falhas existentes, sem corrigi-las fora do escopo.
- [ ] Se aprovado o runner, configurar `@playwright/test` com servidor Vite local, sem exigir backend para o protótipo. Criar teste `public page is independent from admin authentication`: `await page.goto('/site'); await expect(page.getByRole('main')).toBeVisible(); await expect(page.getByRole('heading', {name: /seu lugar também é na quadra/i})).toBeVisible();`. Acrescentar teste de regressão do login em `/` sem sessão, usando os seletores reais do `LoginPage` local.
- [ ] Executar `npx playwright test -g 'public page is independent'` e verificar falha antes da implementação.
- [ ] Implementar a seleção de rota em `App` antes do `AuthProvider` e o esqueleto semântico de `LandingPage`, com título do hero. Não introduzir roteador só para esta rota provisória.
- [ ] Executar os testes da tarefa, build e lint; verificar página pública e login preservado. Commit local sugerido: `feat: isolate public landing preview`.

## Task 2 — Identidade, conteúdo e oito seções

**Arquivos:** componentes `Landing*.tsx`, `landingContent.ts`, `landing.css`, `public/landing/`.

**Interfaces:** `LandingContent` contém `projectDescription: string`, `categories: readonly { id: 'sub-15-17' | 'adulto'; title: string; description: string; image?: {src: string; alt: string} }[]`, `benefits: readonly string[]`, `contacts: {whatsapp?: string; instagram?: string}`, `schedule?: readonly {label: string; detail: string}[]`, `faq: readonly {question: string; answer: string}[]`. Exportar `previewContent: LandingContent`. Imagens adicionais de hero, projeto e equipe poderão ser propriedades opcionais do mesmo tipo `{src, alt}`. `LandingPage` consome esse conteúdo; componentes recebem os campos de que precisam por props.

- [ ] Criar teste `renders approved sections and categories`: conferir IDs de seção na ordem `hero`, `projeto`, `beneficios`, `categorias`, `como-funciona`, `equipe`, `informacoes`, `contato`; conferir que os títulos dos cards são `SUB-15/17` e `ADULTO`, que há texto `100% gratuito` e que nenhum horário não confirmado é exibido. Usar `data-testid="category-card"` apenas para localizar os dois cards. Executar e observar falha.
- [ ] Implementar conteúdo e componentes conforme a tabela da seção 3 da especificação. Usar quatro benefícios: desenvolvimento esportivo, disciplina e foco, trabalho em equipe, autoestima e confiança. Preservar frases “Seu lugar também é na quadra.”, “Orgulho em pertencer.” e “Faça parte dessa história.”. Fluxo: lista de interesse, abertura das inscrições, pré-matrícula; informar aprovação administrativa.
- [ ] Aplicar estilos sob `.porto-landing` com tokens próprios. Menu azul-marinho, títulos expressivos, diagonais e pinceladas douradas discretas. Cards com geometria diagonal e recorte da fotografia em camada separada, sem inclinar o texto. Usar mídia real confirmada ou placeholders neutros. Não usar imagens geradas do mockup como fotografias.
- [ ] Conferir os testes da tarefa e build. Commit local sugerido: `feat: build approved landing sections`.

## Task 3 — Altura, responsividade e acessibilidade

**Arquivos:** `landing.css`, componentes afetados, `tests/landing.spec.ts`.

- [ ] Criar teste `desktop sections dominate viewport`: viewport 1440×900; para as oito seções verificar `boundingBox().height >= 0.85 * 900` como alvo inicial (hero pode descontar a altura do menu, se necessário); verificar que o estilo computado de `scrollSnapType` não força encaixe. Criar teste `mobile has no horizontal overflow`: viewport 390×844; verificar `document.documentElement.scrollWidth <= innerWidth + 1`, títulos visíveis e cards empilhados. Executar e observar falhas.
- [ ] Aplicar `min-height` responsivo (não `height` fixo), usando viewport adequada; limitar largura interna, ampliar fotos e cards, alternar fundos e usar espaço negativo. Não criar faixas estreitas. Em mobile, altura automática e espaçamentos fluidos; acomodar texto ampliado.
- [ ] Criar teste `keyboard and reduced motion`: em contexto com `reducedMotion: 'reduce'`, navegar por Tab e verificar foco visível no primeiro link; conferir que os links do menu levam aos IDs corretos e que não há animação de entrada obrigatória. Implementar foco, semântica, alternativas textuais e regra de movimento reduzido.
- [ ] Executar testes da tarefa; revisar manualmente em 1920×1080, 1440×900, 1366×768 e 390×844, além de zoom de 200%. Capturar cada seção separadamente. Ajustar composição quando dois assuntos dominarem a mesma viewport, sem bloquear scroll.
- [ ] Commit local sugerido: `feat: expand landing sections and responsive layout`.

## Task 4 — CTAs e navegação de demonstração

**Arquivos:** `LandingCta.tsx`, `LandingHeader.tsx`, `LandingClosing.tsx`, `LandingPractical.tsx`, `landingContent.ts`, `tests/landing.spec.ts`.

**Interfaces:** `LandingCta({onActivate}: {onActivate: () => void}): React.JSX.Element`. Ambos os pontos usam o mesmo componente e handler. Neste protótipo, o handler abre um aviso acessível de demonstração, sem formulário, envio ou persistência. A integração real substitui o handler em plano posterior.

- [ ] Criar teste `only two interest CTAs and no fake registration`: `await expect(page.getByRole('button', {name: /entrar na lista de interesse/i})).toHaveCount(2);` clicar em cada botão e verificar a mensagem `Protótipo: cadastro de interesse ainda não disponível.`; fechar o aviso entre os cliques. Conferir ausência de campos pessoais e de mensagem de cadastro concluído. Testar contatos ausentes: não renderizar links vazios, `#` ou destinos inventados. Executar e observar falha.
- [ ] Implementar CTA dourado, texto escuro condensado e inclinado, seta à direita e cantos discretos. Renderizar somente no menu e no encerramento. Implementar aviso acessível com retorno de foco. Navegação interna e contatos confirmados devem funcionar; compartilhar usando recurso nativo quando disponível, com cópia de link como alternativa. Não prometer comunicação automática.
- [ ] Executar testes da tarefa, build e lint. Commit local sugerido: `feat: add landing navigation and preview CTAs`.

## Task 5 — Revisão visual e entrega local

- [ ] Rodar `cd frontend && npm run build && npm run lint` e, se aprovado e configurado, `npx playwright test`. Registrar saídas reais e eventuais falhas. Sem runner aprovado, executar as mesmas verificações manualmente e declarar que não há automação.
- [ ] Comparar capturas por seção com a primeira proposta e a referência final: menu, botões, recortes, cards diagonais, densidade textual, proporções e contraste. Verificar também a seção de informações práticas, ausente no mockup mas presente na especificação.
- [ ] Abrir o protótipo via `npm run dev` e apresentar à equipe para aprovação visual. Não avançar para backend ou publicar sem essa aprovação.
- [ ] Registrar critérios CA01–CA17 como atendidos, parciais ou pendentes, com evidências; não marcar mídia não autorizada, formulários reais ou gestão administrativa como concluídos.

## Planos seguintes (não executáveis ainda)

| Plano | Entrega | Dependências de decisão |
|---|---|---|
| 02 — Site Institucional | Conteúdo editável, mídia, estado da captação, leitura pública | Inspecionar autenticação/autorização, serviços, armazenamento e persistência reais; definir campos editáveis, permissões e publicação. |
| 03 — Lista de interesse | Formulário público integrado, registro e consulta administrativa | Aprovar campos mínimos, consentimento, menores/responsáveis, duplicidade, retenção, proteção contra abuso e comportamento de falha. |
| 04 — Pré-matrícula | Abertura de inscrições, solicitação, análise e aprovação | Aprovar regras de elegibilidade, campos, transição de estados, comunicação e vínculo com cadastro de alunos. |

A ordem de 02 e 03 pode ser ajustada após especificar contratos comuns. Não criar CMS genérico, novas categorias internas ou migrações antes de definir os requisitos. Antes da publicação, decidir rota pública definitiva e garantir que APIs administrativas não sejam expostas a visitantes.

## Cobertura da especificação

- RF01–RF04: tarefas 2–3; RF07: tarefa 4 (destinos confirmados); RF09–RF10: tarefa 2, dependentes de conteúdo confirmado.
- RF05–RF06: somente representação visual na tarefa 4; integração real nos planos 03–04. RF08: plano 02.
- CA01–CA05, CA09–CA12, CA14–CA17: tarefas 2–5, com mídia e revisão humana como condições; CA13: tarefa 4; CA06–CA08: pendentes de integração real.

## Handoff

Revisar e aprovar este plano antes da execução. Recomendo execução nativa pelo Codex local para o protótipo, seguida de revisão independente, por ser um conjunto pequeno de componentes com forte dependência visual e necessidade de validação humana. Nenhuma implementação foi iniciada; os testes descritos ainda não foram executados.
