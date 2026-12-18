package br.com.portofc.repository;

import br.com.portofc.model.PreCadastroHistorico;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PreCadastroHistoricoRepository extends JpaRepository<PreCadastroHistorico, UUID> {

    List<PreCadastroHistorico> findByPreCadastroIdOrderByAlteradoEmDesc(UUID preCadastroId);
}
