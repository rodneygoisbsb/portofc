package br.com.portofc.repository;

import br.com.portofc.model.PreCadastro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.Optional;
import java.util.UUID;

public interface PreCadastroRepository extends JpaRepository<PreCadastro, UUID>, JpaSpecificationExecutor<PreCadastro> {

    Optional<PreCadastro> findByChaveIdempotencia(UUID chaveIdempotencia);
}
