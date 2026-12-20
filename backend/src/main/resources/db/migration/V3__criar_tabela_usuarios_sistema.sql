-- ==============================================================================
-- V3: Tabela de usuarios do sistema administrativo (autenticacao real com BCrypt)
-- Nenhum usuario ou senha padrao e criado nesta migracao.
-- ==============================================================================

CREATE TABLE usuarios_sistema (
    id BIGSERIAL PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    cargo VARCHAR(150) NOT NULL,
    perfil VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ATIVO',
    foto_url VARCHAR(255),
    criado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT uk_usuarios_sistema_email UNIQUE (email),
    CONSTRAINT ck_usuarios_sistema_perfil CHECK (perfil IN ('ADMIN', 'GESTOR', 'PROFESSOR')),
    CONSTRAINT ck_usuarios_sistema_status CHECK (status IN ('ATIVO', 'PENDENTE', 'INATIVO', 'RECUSADO'))
);

CREATE INDEX idx_usuarios_sistema_status ON usuarios_sistema (status);
