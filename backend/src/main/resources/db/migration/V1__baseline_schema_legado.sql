-- ==============================================================================
-- V1: Baseline do esquema legado do PORTO FC
-- Preserva integralmente as 8 tabelas existentes sem alteracoes destrutivas.
-- Em bancos de producao ja populados, executar flyway baseline (versao 1)
-- manualmente apos validacao, nunca via baseline-on-migrate automatico.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS alunos (
    id BIGSERIAL PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    cpf VARCHAR(20),
    data_nascimento DATE NOT NULL,
    telefone VARCHAR(255),
    responsavel VARCHAR(255) NOT NULL,
    categoria VARCHAR(20) NOT NULL,
    turma VARCHAR(255),
    horario_treino VARCHAR(255),
    turma_horario VARCHAR(255),
    status VARCHAR(20) NOT NULL DEFAULT 'ATIVO',
    foto_url VARCHAR(255),
    data_matricula DATE DEFAULT CURRENT_DATE,
    observacoes_medicas TEXT
);

CREATE TABLE IF NOT EXISTS colaboradores (
    id BIGSERIAL PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    cpf VARCHAR(20),
    email VARCHAR(255),
    telefone VARCHAR(255),
    funcao VARCHAR(255) NOT NULL,
    tipo_contratacao VARCHAR(30) NOT NULL,
    valor_hora NUMERIC(10, 2),
    salario_fixo NUMERIC(10, 2),
    beneficios NUMERIC(10, 2) DEFAULT 0.00,
    status VARCHAR(20) NOT NULL DEFAULT 'ATIVO',
    foto_url VARCHAR(255),
    data_admissao DATE DEFAULT CURRENT_DATE,
    data_nascimento DATE,
    chave_pix VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS frequencias (
    id BIGSERIAL PRIMARY KEY,
    aluno_id BIGINT NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
    data_aula DATE NOT NULL,
    presente BOOLEAN NOT NULL DEFAULT FALSE,
    categoria VARCHAR(20) NOT NULL,
    observacao VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS folhas_aulas (
    id BIGSERIAL PRIMARY KEY,
    colaborador_id BIGINT NOT NULL REFERENCES colaboradores(id) ON DELETE CASCADE,
    mes_referencia VARCHAR(7) NOT NULL,
    horas_registradas NUMERIC(8, 2) DEFAULT 0.00,
    valor_hora NUMERIC(10, 2) DEFAULT 0.00,
    total_bruto NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    beneficios NUMERIC(10, 2) DEFAULT 0.00,
    passagem NUMERIC(10, 2),
    dias_transporte INTEGER,
    valor_diario_transporte NUMERIC(10, 2),
    outros_beneficios NUMERIC(10, 2),
    descontos NUMERIC(10, 2) DEFAULT 0.00,
    liquido_pagar NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDENTE',
    data_pagamento DATE
);

CREATE TABLE IF NOT EXISTS lancamentos_financeiros (
    id BIGSERIAL PRIMARY KEY,
    tipo VARCHAR(20) NOT NULL,
    descricao VARCHAR(255) NOT NULL,
    categoria VARCHAR(255) NOT NULL,
    valor NUMERIC(12, 2) NOT NULL,
    data_vencimento DATE NOT NULL,
    data_pagamento DATE,
    forma_pagamento VARCHAR(30),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDENTE',
    comprovante_url VARCHAR(255),
    data_criacao DATE DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS uniformes (
    id BIGSERIAL PRIMARY KEY,
    tamanho VARCHAR(20) NOT NULL,
    quantidade_comprada INTEGER NOT NULL DEFAULT 0,
    quantidade_entregue INTEGER NOT NULL DEFAULT 0,
    saldo_estoque INTEGER NOT NULL DEFAULT 0,
    descricao VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS materiais (
    id BIGSERIAL PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    categoria VARCHAR(255) NOT NULL,
    quantidade_estoque INTEGER NOT NULL DEFAULT 0,
    quantidade_minima INTEGER NOT NULL DEFAULT 5,
    local_armazenamento VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS orcamentos_metas (
    id BIGSERIAL PRIMARY KEY,
    mes_referencia VARCHAR(7) NOT NULL,
    categoria VARCHAR(255) NOT NULL,
    valor_previsto NUMERIC(12, 2) NOT NULL,
    valor_executado NUMERIC(12, 2) NOT NULL DEFAULT 0.00
);

CREATE INDEX IF NOT EXISTS idx_alunos_categoria ON alunos(categoria);
CREATE INDEX IF NOT EXISTS idx_alunos_status ON alunos(status);
CREATE INDEX IF NOT EXISTS idx_frequencias_aluno ON frequencias(aluno_id);
CREATE INDEX IF NOT EXISTS idx_frequencias_data ON frequencias(data_aula);
CREATE INDEX IF NOT EXISTS idx_lancamentos_tipo_status ON lancamentos_financeiros(tipo, status);
CREATE INDEX IF NOT EXISTS idx_lancamentos_categoria ON lancamentos_financeiros(categoria);
CREATE INDEX IF NOT EXISTS idx_folhas_mes ON folhas_aulas(mes_referencia);
