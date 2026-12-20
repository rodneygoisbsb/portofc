package br.com.portofc.dto;

import br.com.portofc.model.enums.CategoriaPreCadastro;
import br.com.portofc.model.enums.PosicaoAtleta;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PreCadastroRequestDTO {

    @NotNull(message = "A categoria é obrigatória.")
    private CategoriaPreCadastro categoria;

    @NotBlank(message = "O nome completo da atleta é obrigatório.")
    @Size(min = 3, max = 150, message = "O nome completo da atleta deve ter entre 3 e 150 caracteres.")
    private String nomeAtleta;

    @NotNull(message = "A data de nascimento é obrigatória.")
    @Past(message = "A data de nascimento deve ser anterior à data atual.")
    private LocalDate dataNascimento;

    @NotBlank(message = "O WhatsApp é obrigatório.")
    @Size(max = 30, message = "O WhatsApp informado excede o tamanho permitido.")
    private String whatsapp;

    @Size(max = 150, message = "O nome do responsável deve ter no máximo 150 caracteres.")
    private String nomeResponsavel;

    private Boolean declaracaoResponsavel;

    @NotNull(message = "Informe se a atleta possui experiência no futsal.")
    private Boolean possuiExperiencia;

    private PosicaoAtleta posicao;

    @NotNull(message = "A ciência da Política de Privacidade é obrigatória.")
    private Boolean cienciaPrivacidade;

    @NotBlank(message = "A versão da Política de Privacidade é obrigatória.")
    @Size(max = 30, message = "A versão da Política de Privacidade excede o tamanho permitido.")
    private String versaoPoliticaPrivacidade;
}
