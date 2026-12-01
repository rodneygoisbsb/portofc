# PORTO FC — Design system da landing page

## Header institucional

A composição segue o cabeçalho da [referência visual aprovada](PORTO-FC-referencia-visual.png). Na faixa azul-marinho, o bloco da marca vem antes da navegação e do CTA.

| Elemento | Diretriz |
|---|---|
| Escudo | Usar o arquivo original, à esquerda. O enquadramento compensa as margens do arquivo e preserva as proporções do escudo. |
| Nome | “PORTO FC” à direita do escudo, em caixa alta, branco gelo e negrito, com tipografia sem inclinação. |
| Subtítulo | “PROJETO SOCIAL ESPORTIVO” abaixo do nome, alinhado à esquerda, em caixa alta e dourado claro. |
| Divisória | Linha dourada de 1 px, levemente inclinada, centralizada na altura da marca. Faz parte do fechamento do bloco institucional, antes da navegação. |

### Proporções e comportamento responsivo

- No desktop, escudo, nome e subtítulo formam uma unidade horizontal. O escudo ocupa cerca de 59 a 84 px de largura e seu contorno se estende um pouco abaixo da faixa do menu. A altura da divisória acompanha a escala do header, de 29 a 48 px.
- O nome usa tamanho fluido de `1.55rem` a `2.45rem` e o subtítulo de `.66rem` a `1rem`. As duas linhas têm o mesmo alinhamento à esquerda e um intervalo de `.24rem`.
- Até `60rem`, a marca mantém a composição interna e o escudo fica contido na sua linha. A navegação passa para baixo. Até `34rem`, o CTA ocupa uma linha própria.
- As cores do bloco são fundo azul-marinho `#081426`, nome branco gelo `#F2F2F0` e subtítulo e divisória em dourado claro `#F5CB72`.

A implementação está em `frontend/src/components/landing/LandingHeader.tsx` e `frontend/src/components/landing/landing.css`. As medidas observadas no protótipo estão no [relatório de validação visual](PORTO-FC-validacao-visual.md).
