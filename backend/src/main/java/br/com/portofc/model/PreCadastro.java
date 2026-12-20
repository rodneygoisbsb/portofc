package br.com.portofc.model;

import br.com.portofc.model.enums.CategoriaPreCadastro;
import br.com.portofc.model.enums.PosicaoAtleta;
import br.com.portofc.model.enums.StatusPreCadastro;
import br.com.portofc.model.enums.TipoPreCadastro;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "pre_cadastros")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString(of = {"id", "tipo", "categoria", "status"})
public class PreCadastro {

    @Id
    @Column(nullable = false, updatable = false)
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TipoPreCadastro tipo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private CategoriaPreCadastro categoria;

    @Column(name = "nome_atleta", nullable = false, length = 150)
    private String nomeAtleta;

    @Column(name = "data_nascimento", nullable = false)
    private LocalDate dataNascimento;

    @Column(nullable = false, length = 16)
    private String whatsapp;

    @Column(name = "nome_responsavel", length = 150)
    private String nomeResponsavel;

    @Column(name = "declaracao_responsavel")
    private Boolean declaracaoResponsavel;

    @Column(name = "possui_experiencia", nullable = false)
    private Boolean possuiExperiencia;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private PosicaoAtleta posicao;

    @Column(name = "versao_politica_privacidade", nullable = false, length = 30)
    private String versaoPoliticaPrivacidade;

    @Column(name = "ciencia_privacidade_em", nullable = false)
    private OffsetDateTime cienciaPrivacidadeEm;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private StatusPreCadastro status;

    @Column(name = "chave_idempotencia", nullable = false, unique = true, updatable = false)
    private UUID chaveIdempotencia;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private OffsetDateTime criadoEm;

    @Column(name = "atualizado_em", nullable = false)
    private OffsetDateTime atualizadoEm;
}
