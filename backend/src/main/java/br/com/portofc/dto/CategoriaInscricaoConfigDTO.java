package br.com.portofc.dto;

import br.com.portofc.model.enums.CategoriaPreCadastro;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CategoriaInscricaoConfigDTO {
    private CategoriaPreCadastro codigo;
    private String label;
    private int idadeMinima;
    private Integer idadeMaxima;
    private String horarioTreino;
    private String localTreino;
    private boolean exigeResponsavel;
}
