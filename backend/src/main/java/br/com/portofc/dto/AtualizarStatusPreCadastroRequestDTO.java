package br.com.portofc.dto;

import br.com.portofc.model.enums.StatusPreCadastro;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AtualizarStatusPreCadastroRequestDTO {

    @NotNull(message = "O novo status é obrigatório.")
    private StatusPreCadastro status;
}
