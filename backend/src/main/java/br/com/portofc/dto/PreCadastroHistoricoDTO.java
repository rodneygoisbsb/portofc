package br.com.portofc.dto;

import br.com.portofc.model.enums.StatusPreCadastro;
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
public class PreCadastroHistoricoDTO {
    private UUID id;
    private StatusPreCadastro statusAnterior;
    private StatusPreCadastro novoStatus;
    private String usuarioAutenticado;
    private OffsetDateTime alteradoEm;
}
