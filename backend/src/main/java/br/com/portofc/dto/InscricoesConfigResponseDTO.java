package br.com.portofc.dto;

import br.com.portofc.model.enums.TipoPreCadastro;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InscricoesConfigResponseDTO {
    private TipoPreCadastro modo;
    private boolean habilitado;
    private List<CategoriaInscricaoConfigDTO> categorias;
    private String versaoPoliticaPrivacidade;
}
