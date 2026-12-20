# PORTO FC — Governança de Privacidade, Retenção e Conformidade (v1.0)

Este documento consolida o procedimento operacional de retenção e descarte manual, o registro de pendências de validação jurídica (LGPD / ANPD) e a verificação dos instrumentos contratuais dos fornecedores de infraestrutura para a release `v1.0.0`.

> **Importante:** este procedimento é documental e operacional. Nenhuma exclusão ou anonimização de dados reais de produção foi executada ou automatizada nesta release.

---

## 1. Procedimento Operacional de Retenção e Descarte Manual (30 dias)

**Regra institucional:** dados de interessadas que não efetivarem inscrição devem ser mantidos por **no máximo 30 dias após o encerramento do respectivo processo de atendimento ou inscrição**, ressalvadas as hipóteses legais de conservação.

### 1.1 Frequência e Responsabilidades
- **Acompanhamento:** **semanal** (dia fixo da semana definido pela coordenação).
- **Execução da conferência:** coordenação autorizada (`ADMIN` / `GESTOR`) + administrador técnico do banco de dados.
- **Autorização para descarte:** **obrigatória e expressa** pela responsável pelo projeto (**Nayara Santos Sousa Morais**) antes de qualquer exclusão.

### 1.2 Passo a Passo Semanal
1. **Identificação antecipada de registros próximos ao vencimento (janela preventiva — 20 a 29 dias após `ENCERRADO`):**
   ```sql
   SELECT p.id, p.categoria, p.tipo, MAX(h.alterado_em) AS encerrado_em,
          NOW() - MAX(h.alterado_em) AS tempo_desde_encerramento
   FROM portofc.pre_cadastros p
   JOIN portofc.pre_cadastro_historico h
     ON h.pre_cadastro_id = p.id AND h.novo_status = 'ENCERRADO'
   WHERE p.status = 'ENCERRADO'
   GROUP BY p.id, p.categoria, p.tipo
   HAVING MAX(h.alterado_em) <= NOW() - INTERVAL '20 days'
   ORDER BY encerrado_em ASC;
   ```
2. **Revisão de registros parados sem movimentação:** verificar no Painel Administrativo (*Lista de Interesse*) registros em `RECEBIDO`, `EM_CONTATO` ou `AGUARDANDO_FICHA` sem atualização há mais de 30 dias para que a coordenação conclua o atendimento ou encerre formalmente (`ENCERRADO`), iniciando a contagem de 30 dias.
3. **Verificação de exceções legais de conservação:** antes de qualquer eliminação, confirmar se há solicitação de titular em aberto, obrigação legal/regulatória ou necessidade de exercício regular de direitos que exija guarda temporária.
4. **Autorização expressa e nova conferência de elegibilidade:**
   - Submeter a lista de UUIDs elegíveis (sem expor PII fora de canal restrito) à responsável pelo projeto.
   - Somente após **autorização expressa registrada**, realizar uma **nova conferência imediatamente antes da execução** confirmando que cada UUID continua em `status = 'ENCERRADO'` há até 30 dias e sem exceção legal.
5. **Eliminação segura (preferencial para não convertidos):**
   - Utilizar exclusão definitiva por UUID explicitamente aprovado (`ON DELETE CASCADE` remove o histórico vinculado):
     ```sql
     DELETE FROM portofc.pre_cadastros WHERE id IN ('<uuid-aprovado>');
     ```
   - **Atenção sobre anonimização:** a simples substituição de nome e telefone (por exemplo, por valores genéricos) **não deve ser considerada anonimização definitiva** sem avaliação técnica prévia de risco de reidentificação (ex.: combinação de data de nascimento, categoria, horário de criação, posição e histórico). Na dúvida, optar pela **eliminação definitiva** após exportar apenas totais agregados sem dados pessoais.
6. **Cópias de segurança (backups):** snapshots automáticos do Supabase expiram conforme o ciclo de retenção da plataforma e possuem acesso restrito; em eventual restauração de backup, reaplicar a eliminação dos UUIDs já descartados conforme o registro de auditoria.
7. **Registro de auditoria sem PII:** registrar em log operacional restrito da coordenação: data/hora da execução, responsável pela autorização, responsável pela execução, quantidade de registros descartados, UUIDs técnicos descartados (sem nomes, WhatsApp ou datas de nascimento) e declaração de verificação de exceções legais.

---

## 2. Verificação de Instrumentos Contratuais e Resolução CD/ANPD nº 19/2024

A infraestrutura atual realiza processamento fora do Brasil:
- **Render** (backend Spring Boot): **Estados Unidos — Oregon**.
- **Supabase** (PostgreSQL 17 `portofc-prod`, `sslmode=verify-full`): **Estados Unidos — Oregon**.
- **Cloudflare Pages** (hospedagem e CDN estática): **rede global (edge)**.
- **WhatsApp / Instagram (Meta):** links externos acionados explicitamente pela usuária (regidos pelas políticas da Meta).

### Situação dos Instrumentos Contratuais
| Fornecedor | Instrumentos padrão disponibilizados | Situação frente à Resolução CD/ANPD nº 19/2024 |
|---|---|---|
| **Render** | DPA padrão + Cláusulas Contratuais Padrão (SCCs UE/Reino Unido) disponíveis mediante solicitação/adesão ao DPA da plataforma. | **Pendente de validação jurídica:** SCCs europeias/norte-americanas não substituem automaticamente as Cláusulas-Padrão Contratuais (CPC) da ANPD nem decisão de adequação brasileira. |
| **Supabase** | DPA padrão + SCCs (UE/UK/Suíça) disponíveis nos termos de privacidade/DPA da Supabase. | **Pendente de validação jurídica:** requer verificação da aderência ao mecanismo brasileiro da Res. CD/ANPD nº 19/2024 e formalização do aceite do DPA na conta de produção. |
| **Cloudflare** | DPA padrão Cloudflare + SCCs + certificações de segurança; entrega estática de ativos públicos e tráfego HTTP. | **Pendente de validação jurídica:** requer confirmação do aceite do DPA e enquadramento da transferência técnica (logs de borda/IP) sob a Res. CD/ANPD nº 19/2024. |

---

## 3. Pendências de Validação Jurídica (Antes da Ampliação da Coleta Pública)

Registrar e acompanhar antes de ampliar campanhas ou volume de coleta pública:
1. **Transferência internacional de dados (Res. CD/ANPD nº 19/2024):** validar juridicamente o mecanismo aplicável às transferências para os EUA (Oregon) no Render e Supabase e à rede global da Cloudflare (ex.: adoção de Cláusulas-Padrão da ANPD, cláusulas equivalentes reconhecidas ou avaliação de migração de região, quando viável).
2. **Bases legais por finalidade e tratamento de adolescentes (14–17 anos):** validar juridicamente o enquadramento definitivo entre art. 7º, V (procedimentos preliminares), art. 7º, I (consentimento), art. 7º, II/VI (obrigação legal / exercício regular de direitos) e art. 14 da LGPD (melhor interesse de adolescentes).
3. **Aprovação institucional definitiva dos documentos complementares:** confirmar institucionalmente os textos revisados de **Termos de Uso v1.0** e **Política de Cookies v1.0**, bem como cravar a **data efetiva de publicação** como vigência oficial no momento do deploy.
4. **Formalização institucional (CNPJ):** atualizar os documentos legais assim que a formalização do instituto PORTO FC for concluída.
