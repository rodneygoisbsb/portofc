package br.com.portofc.dto;

import br.com.portofc.model.enums.StatusPreCadastro;
import br.com.portofc.model.enums.TipoPreCadastro;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.OffsetDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PreCadastroResponseDTO {
    private UUID id;
    private TipoPreCadastro tipo;
    private StatusPreCadastro status;
    private OffsetDateTime criadoEm;
    private String mensagem;
}
