package br.com.portofc.dto;

import br.com.portofc.model.enums.CategoriaPreCadastro;
import br.com.portofc.model.enums.PosicaoAtleta;
import br.com.portofc.model.enums.StatusPreCadastro;
import br.com.portofc.model.enums.TipoPreCadastro;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PreCadastroAdminDetalheDTO {
    private UUID id;
    private TipoPreCadastro tipo;
    private CategoriaPreCadastro categoria;
    private String nomeAtleta;
    private LocalDate dataNascimento;
    private String whatsapp;
    private String nomeResponsavel;
    private Boolean declaracaoResponsavel;
    private Boolean possuiExperiencia;
    private PosicaoAtleta posicao;
    private String versaoPoliticaPrivacidade;
    private OffsetDateTime cienciaPrivacidadeEm;
    private StatusPreCadastro status;
    private OffsetDateTime criadoEm;
    private OffsetDateTime atualizadoEm;
}
