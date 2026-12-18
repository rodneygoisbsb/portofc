package br.com.portofc.service;

import br.com.portofc.dto.PreCadastroAdminDetalheDTO;
import br.com.portofc.dto.PreCadastroHistoricoDTO;
import br.com.portofc.exception.BusinessValidationException;
import br.com.portofc.exception.ResourceNotFoundException;
import br.com.portofc.model.PreCadastro;
import br.com.portofc.model.PreCadastroHistorico;
import br.com.portofc.model.enums.CategoriaPreCadastro;
import br.com.portofc.model.enums.StatusPreCadastro;
import br.com.portofc.model.enums.TipoPreCadastro;
import br.com.portofc.repository.PreCadastroHistoricoRepository;
import br.com.portofc.repository.PreCadastroRepository;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/**
 * Camada de servico administrativa de pre-cadastros.
 * Permanece sem exposicao HTTP ate que autenticacao e autorizacao reais
 * sejam implementadas no servidor.
 */
@Service
@RequiredArgsConstructor
public class PreCadastroAdminService {

    private static final Map<StatusPreCadastro, Set<StatusPreCadastro>> TRANSICOES_PERMITIDAS =
            criarMapaTransicoes();

    private final PreCadastroRepository preCadastroRepository;
    private final PreCadastroHistoricoRepository historicoRepository;

    private static Map<StatusPreCadastro, Set<StatusPreCadastro>> criarMapaTransicoes() {
        Map<StatusPreCadastro, Set<StatusPreCadastro>> mapa = new EnumMap<>(StatusPreCadastro.class);
        mapa.put(StatusPreCadastro.RECEBIDO, EnumSet.of(StatusPreCadastro.EM_CONTATO, StatusPreCadastro.ENCERRADO));
        mapa.put(StatusPreCadastro.EM_CONTATO, EnumSet.of(StatusPreCadastro.AGUARDANDO_FICHA, StatusPreCadastro.ENCERRADO));
        mapa.put(StatusPreCadastro.AGUARDANDO_FICHA, EnumSet.of(StatusPreCadastro.EM_CONTATO, StatusPreCadastro.ENCERRADO));
        mapa.put(StatusPreCadastro.MATRICULADO, EnumSet.noneOf(StatusPreCadastro.class));
        mapa.put(StatusPreCadastro.ENCERRADO, EnumSet.noneOf(StatusPreCadastro.class));
        return mapa;
    }

    @Transactional(readOnly = true)
    public Page<PreCadastroAdminDetalheDTO> listar(
            CategoriaPreCadastro categoria,
            TipoPreCadastro tipo,
            StatusPreCadastro status,
            Pageable pageable
    ) {
        Pageable ordenacaoPadrao = PageRequest.of(
                pageable.getPageNumber(),
                pageable.getPageSize(),
                Sort.by(Sort.Direction.DESC, "criadoEm")
        );

        Specification<PreCadastro> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (categoria != null) {
                predicates.add(cb.equal(root.get("categoria"), categoria));
            }
            if (tipo != null) {
                predicates.add(cb.equal(root.get("tipo"), tipo));
            }
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return preCadastroRepository.findAll(spec, ordenacaoPadrao).map(this::toDetalheDTO);
    }

    @Transactional(readOnly = true)
    public PreCadastroAdminDetalheDTO buscarPorId(UUID id) {
        PreCadastro registro = preCadastroRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pré-cadastro não encontrado."));
        return toDetalheDTO(registro);
    }

    @Transactional
    public PreCadastroAdminDetalheDTO atualizarStatus(
            UUID id,
            StatusPreCadastro novoStatus,
            String usuarioAutenticado
    ) {
        if (novoStatus == null) {
            throw new BusinessValidationException("status", "O novo status é obrigatório.");
        }
        if (usuarioAutenticado == null || usuarioAutenticado.isBlank()) {
            throw new BusinessValidationException("usuarioAutenticado", "Usuário autenticado obrigatório para registrar histórico.");
        }
        if (novoStatus == StatusPreCadastro.MATRICULADO) {
            throw new BusinessValidationException(
                    "status",
                    "A transição para MATRICULADO não é permitida nesta fase; aguarda implementação da homologação e vínculo com Aluno."
            );
        }

        PreCadastro registro = preCadastroRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pré-cadastro não encontrado."));

        StatusPreCadastro statusAtual = registro.getStatus();
        Set<StatusPreCadastro> permitidos = TRANSICOES_PERMITIDAS.getOrDefault(
                statusAtual,
                EnumSet.noneOf(StatusPreCadastro.class)
        );

        if (!permitidos.contains(novoStatus)) {
            throw new BusinessValidationException(
                    "status",
                    String.format("Transição de status inválida: %s -> %s.", statusAtual, novoStatus)
            );
        }

        OffsetDateTime agora = OffsetDateTime.now(ZoneOffset.UTC).truncatedTo(ChronoUnit.MICROS);
        registro.setStatus(novoStatus);
        registro.setAtualizadoEm(agora);
        preCadastroRepository.save(registro);

        PreCadastroHistorico historico = PreCadastroHistorico.builder()
                .id(UUID.randomUUID())
                .preCadastro(registro)
                .statusAnterior(statusAtual)
                .novoStatus(novoStatus)
                .usuarioAutenticado(usuarioAutenticado.trim())
                .alteradoEm(agora)
                .build();
        historicoRepository.save(historico);

        return toDetalheDTO(registro);
    }

    @Transactional(readOnly = true)
    public List<PreCadastroHistoricoDTO> listarHistorico(UUID preCadastroId) {
        if (!preCadastroRepository.existsById(preCadastroId)) {
            throw new ResourceNotFoundException("Pré-cadastro não encontrado.");
        }
        return historicoRepository.findByPreCadastroIdOrderByAlteradoEmDesc(preCadastroId).stream()
                .map(h -> PreCadastroHistoricoDTO.builder()
                        .id(h.getId())
                        .statusAnterior(h.getStatusAnterior())
                        .novoStatus(h.getNovoStatus())
                        .usuarioAutenticado(h.getUsuarioAutenticado())
                        .alteradoEm(h.getAlteradoEm())
                        .build())
                .toList();
    }

    private PreCadastroAdminDetalheDTO toDetalheDTO(PreCadastro p) {
        return PreCadastroAdminDetalheDTO.builder()
                .id(p.getId())
                .tipo(p.getTipo())
                .categoria(p.getCategoria())
                .nomeAtleta(p.getNomeAtleta())
                .dataNascimento(p.getDataNascimento())
                .whatsapp(p.getWhatsapp())
                .nomeResponsavel(p.getNomeResponsavel())
                .declaracaoResponsavel(p.getDeclaracaoResponsavel())
                .possuiExperiencia(p.getPossuiExperiencia())
                .posicao(p.getPosicao())
                .versaoPoliticaPrivacidade(p.getVersaoPoliticaPrivacidade())
                .cienciaPrivacidadeEm(p.getCienciaPrivacidadeEm())
                .status(p.getStatus())
                .criadoEm(p.getCriadoEm())
                .atualizadoEm(p.getAtualizadoEm())
                .build();
    }
}
