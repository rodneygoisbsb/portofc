package br.com.portofc.model;

import br.com.portofc.model.enums.StatusPreCadastro;
import jakarta.persistence.*;
import lombok.*;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "pre_cadastro_historico")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString(of = {"id", "statusAnterior", "novoStatus", "alteradoEm"})
public class PreCadastroHistorico {

    @Id
    @Column(nullable = false, updatable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pre_cadastro_id", nullable = false)
    private PreCadastro preCadastro;

    @Enumerated(EnumType.STRING)
    @Column(name = "status_anterior", length = 30)
    private StatusPreCadastro statusAnterior;

    @Enumerated(EnumType.STRING)
    @Column(name = "novo_status", nullable = false, length = 30)
    private StatusPreCadastro novoStatus;

    @Column(name = "usuario_autenticado", nullable = false, length = 150)
    private String usuarioAutenticado;

    @Column(name = "alterado_em", nullable = false, updatable = false)
    private OffsetDateTime alteradoEm;
}
