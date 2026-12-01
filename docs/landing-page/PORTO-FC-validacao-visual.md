# Validação local do Plano 01

O protótipo está disponível em [`/site`](http://127.0.0.1:5174/site). A [raiz](http://127.0.0.1:5174/) continua abrindo o login administrativo em uma sessão nova. O desenvolvimento foi feito na branch local `feat/landing-visual`.

Para reiniciar o protótipo, execute a partir de `frontend/`:

```powershell
npm run dev -- --host 127.0.0.1 --port 5174 --strictPort
```

## Evidências

- Capturas de cada seção em 1920×1080, 1440×900, 1366×768 e 390×844. As capturas foram comparadas com a especificação e a referência visual disponível.
- Em 1440×900, as seções mediram de 792 a 817 px. Os cards mediram 441 px nessa resolução, 420 px em 1366×768 e 529 px em 1920×1080.
- Sem rolagem horizontal nas larguras verificadas, incluindo 320 px. A configuração real de zoom do Chrome em 200% resultou em 683 px de viewport, com 683 px de largura de documento. O teste adicional de tamanho do texto a 200% também passou em larguras de 390 px e 320 px.
- Playwright executado fora das dependências do projeto com Chrome local. As verificações cobriram as duas formas da rota pública, o login na raiz, a ordem das seções, as categorias, âncoras, teclado, movimento reduzido, os dois CTAs, retorno de foco e a alternativa de copiar o link.
- `npm run build` e `npm run lint` passaram. O aviso de bundle acima de 500 kB e os 88 avisos de lint já existiam na linha de base.

A revisão independente encontrou rolagem horizontal ao ampliar apenas o texto. A correção foi verificada em 390 px e 320 px com o tamanho da fonte-base dobrado. A descrição do HTML continua sendo a descrição administrativa, o que pode afetar a prévia de compartilhamento gerada por serviços externos.

## Revisão fotográfica

- No hero, o retrato de `01.jpeg` aparece à direita no desktop e acima da chamada no celular. A pincelada dourada fica lateral ao rosto.
- Nos cards, `03.png` e `04.png` seguem a sequência da referência. Os recortes em CSS atravessam a borda superior dos cards e preservam os pixels dos rostos, cabelos e uniformes. Em 320 px, o texto fica abaixo do retrato para manter a leitura.
- O Projeto usa `02.png`, com o abraço na quadra. Equipe usa `05.png`, a fotografia de atletas e comissão em frente ao gol, ao lado de “Orgulho em pertencer”.
- As fotos foram verificadas no Chrome em 1920×1080, 1440×900, 1366×768, 390×844 e 320×700. Os testes também cobriram texto ampliado a 200% em 320 e 390 px, os dois CTAs e o login na raiz.

## Correção do header institucional

- O escudo original foi ampliado à esquerda. No desktop, ele avança ligeiramente sobre o início do hero, como na [referência visual aprovada](PORTO-FC-referencia-visual.png).
- “PORTO FC” usa negrito em branco gelo, com “PROJETO SOCIAL ESPORTIVO” em dourado logo abaixo e alinhado à esquerda. A linha dourada fina fecha o bloco institucional antes dos links.
- Em 1024 px, a faixa do header mede aproximadamente 70 px de altura e o quadro do escudo mede 61 × 78 px. Em 1440 px, as medidas são 99 px e 84 × 107 px.
- Verificado no Chrome entre 320 e 1920 px, incluindo as transições do menu. O header também foi conferido com texto ampliado a 200%, e o CTA do menu abriu o aviso com fechamento por Escape.

As regras de composição estão no [design system](PORTO-FC-design-system.md). A aprovação visual final segue pendente.

## Critérios de aceitação

| Critério | Estado | Evidência |
|---|---|---|
| CA01 | Atendido | Modalidades no hero. Propósito social na seção do projeto. Gratuidade no fluxo e no FAQ. |
| CA02 | Atendido | A seção apresenta somente Sub-15/17 e Adulto. |
| CA03 | Parcial | Escudo do repositório e fotografias reais fornecidas para validação local. A confirmação para publicação e a correspondência das categorias continuam pendentes. |
| CA04 | Parcial | Menu marinho, botões dourados, tipografia inclinada e cards diagonais conferidos com a especificação e o PNG disponível. Os retratos ultrapassam a borda dos cards. A comparação com os recortes da primeira proposta e a aprovação final continuam pendentes. |
| CA05 | Atendido | Dois botões principais com texto idêntico, no menu e no encerramento. |
| CA06 | Pendente | Os dois botões abrem o mesmo aviso de protótipo. A integração da lista depende do Plano 03. |
| CA07 | Pendente | Abertura oficial e pré-matrícula integrada pertencem ao Plano 04. |
| CA08 | Pendente | Edição do site pelo painel pertence ao Plano 02. |
| CA09 | Atendido | Seções expandidas no desktop. Todas atingiram pelo menos 85% da viewport em 1440×900. |
| CA10 | Atendido | Rolagem natural e navegação por âncoras. |
| CA11 | Atendido | Cards empilhados e menu adaptado em 390 px. Sem transbordamento horizontal também em 320 px e com zoom de 200%. |
| CA12 | Atendido | Descrições curtas, títulos de destaque e quatro benefícios com rótulos. |
| CA13 | Parcial | Âncoras e cópia de link verificadas. Os contatos oficiais aguardam confirmação. O compartilhamento nativo depende da disponibilidade no navegador. |
| CA14 | Atendido | Locais, dias e horários indicados como a confirmar. O FAQ se limita à gratuidade e à ausência de reserva de vaga. |
| CA15 | Atendido | Foco visível, salto ao conteúdo e retorno de foco do aviso verificados. As fotografias informativas têm alternativas textuais. |
| CA16 | Atendido | Preferência por movimento reduzido verificada. O hero tem prioridade de carregamento e as fotos abaixo da dobra são carregadas sob demanda. |
| CA17 | Parcial | Revisão técnica e visual feita em desktop e mobile. A aprovação visual da equipe está pendente. |
