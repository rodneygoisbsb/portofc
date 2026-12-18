-- ==============================================================================
-- V2: Modulo de Pre-Cadastro / Lista de Interesse (PORTO FC)
-- Cria as tabelas pre_cadastros e pre_cadastro_historico.
-- Regras:
--   - Sem constraint UNIQUE em whatsapp (um responsavel pode cadastrar mais de uma atleta).
--   - Idempotencia garantida por UNIQUE em chave_idempotencia.
--   - Dados de responsavel obrigatorios em SUB_15_17 e nulos em ADULTO.
-- ==============================================================================

CREATE TABLE pre_cadastros (
    id UUID NOT NULL,
    tipo VARCHAR(20) NOT NULL,
    categoria VARCHAR(20) NOT NULL,
    nome_atleta VARCHAR(150) NOT NULL,
    data_nascimento DATE NOT NULL,
    whatsapp VARCHAR(16) NOT NULL,
    nome_responsavel VARCHAR(150),
    declaracao_responsavel BOOLEAN,
    possui_experiencia BOOLEAN NOT NULL,
    posicao VARCHAR(20),
    versao_politica_privacidade VARCHAR(30) NOT NULL,
    ciencia_privacidade_em TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(30) NOT NULL,
    chave_idempotencia UUID NOT NULL,
    criado_em TIMESTAMP WITH TIME ZONE NOT NULL,
    atualizado_em TIMESTAMP WITH TIME ZONE NOT NULL,

    CONSTRAINT pk_pre_cadastros PRIMARY KEY (id),
    CONSTRAINT uk_pre_cadastros_chave_idempotencia UNIQUE (chave_idempotencia),
    CONSTRAINT ck_pre_cadastros_tipo CHECK (tipo IN ('LISTA_INTERESSE', 'PRE_INSCRICAO')),
    CONSTRAINT ck_pre_cadastros_categoria CHECK (categoria IN ('SUB_15_17', 'ADULTO')),
    CONSTRAINT ck_pre_cadastros_posicao CHECK (
        posicao IS NULL OR posicao IN ('GOLEIRA', 'FIXA', 'ALA', 'PIVO', 'INDEFINIDA')
    ),
    CONSTRAINT ck_pre_cadastros_status CHECK (
        status IN ('RECEBIDO', 'EM_CONTATO', 'AGUARDANDO_FICHA', 'MATRICULADO', 'ENCERRADO')
    ),
    CONSTRAINT ck_pre_cadastros_responsavel CHECK (
        (categoria = 'SUB_15_17' AND nome_responsavel IS NOT NULL AND declaracao_responsavel = TRUE)
        OR
        (categoria = 'ADULTO' AND nome_responsavel IS NULL AND declaracao_responsavel IS NULL)
    )
);

CREATE INDEX idx_pre_cadastros_criado_em ON pre_cadastros (criado_em DESC);
CREATE INDEX idx_pre_cadastros_status ON pre_cadastros (status);
CREATE INDEX idx_pre_cadastros_filtros ON pre_cadastros (categoria, tipo, status, criado_em DESC);

CREATE TABLE pre_cadastro_historico (
    id UUID NOT NULL,
    pre_cadastro_id UUID NOT NULL,
    status_anterior VARCHAR(30),
    novo_status VARCHAR(30) NOT NULL,
    usuario_autenticado VARCHAR(150) NOT NULL,
    alterado_em TIMESTAMP WITH TIME ZONE NOT NULL,

    CONSTRAINT pk_pre_cadastro_historico PRIMARY KEY (id),
    CONSTRAINT fk_pre_cadastro_historico_pre_cadastro
        FOREIGN KEY (pre_cadastro_id) REFERENCES pre_cadastros (id) ON DELETE CASCADE,
    CONSTRAINT ck_pre_cadastro_historico_status_anterior CHECK (
        status_anterior IS NULL OR status_anterior IN ('RECEBIDO', 'EM_CONTATO', 'AGUARDANDO_FICHA', 'MATRICULADO', 'ENCERRADO')
    ),
    CONSTRAINT ck_pre_cadastro_historico_novo_status CHECK (
        novo_status IN ('RECEBIDO', 'EM_CONTATO', 'AGUARDANDO_FICHA', 'MATRICULADO', 'ENCERRADO')
    )
);

CREATE INDEX idx_pre_cadastro_historico_pre_cadastro
    ON pre_cadastro_historico (pre_cadastro_id, alterado_em DESC);
