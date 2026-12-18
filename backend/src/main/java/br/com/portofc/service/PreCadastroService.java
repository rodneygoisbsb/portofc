package br.com.portofc.service;

import br.com.portofc.config.InscricoesProperties;
import br.com.portofc.dto.CategoriaInscricaoConfigDTO;
import br.com.portofc.dto.InscricoesConfigResponseDTO;
import br.com.portofc.dto.PreCadastroRequestDTO;
import br.com.portofc.dto.PreCadastroResponseDTO;
import br.com.portofc.exception.BusinessValidationException;
import br.com.portofc.exception.ColetaDesabilitadaException;
import br.com.portofc.exception.IdempotencyConflictException;
import br.com.portofc.exception.VersaoPoliticaDesatualizadaException;
import br.com.portofc.model.PreCadastro;
import br.com.portofc.model.enums.CategoriaPreCadastro;
import br.com.portofc.model.enums.PosicaoAtleta;
import br.com.portofc.model.enums.StatusPreCadastro;
import br.com.portofc.model.enums.TipoPreCadastro;
import br.com.portofc.repository.PreCadastroRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.Period;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;

@Service
public class PreCadastroService {

    private static final ZoneId ZONA_BRASILIA = ZoneId.of("America/Sao_Paulo");
    private static final int IDADE_MAXIMA_PERMITIDA = 120;
    private static final String MENSAGEM_SUCESSO_GENERICA =
            "Solicitação registrada com sucesso. A equipe do Porto FC entrará em contato pelos canais oficiais.";

    private final PreCadastroRepository preCadastroRepository;
    private final InscricoesProperties inscricoesProperties;
    private final TransactionTemplate requiresNewTxTemplate;
    private final TransactionTemplate readOnlyTxTemplate;

    public PreCadastroService(
            PreCadastroRepository preCadastroRepository,
            InscricoesProperties inscricoesProperties,
            PlatformTransactionManager transactionManager
    ) {
        this.preCadastroRepository = preCadastroRepository;
        this.inscricoesProperties = inscricoesProperties;

        this.requiresNewTxTemplate = new TransactionTemplate(transactionManager);
        this.requiresNewTxTemplate.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);

        this.readOnlyTxTemplate = new TransactionTemplate(transactionManager);
        this.readOnlyTxTemplate.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
        this.readOnlyTxTemplate.setReadOnly(true);
    }

    public InscricoesConfigResponseDTO obterConfiguracaoPublica() {
        List<CategoriaInscricaoConfigDTO> categorias = Arrays.stream(CategoriaPreCadastro.values())
                .map(cat -> CategoriaInscricaoConfigDTO.builder()
                        .codigo(cat)
                        .label(cat.getLabel())
                        .idadeMinima(cat.getIdadeMinima())
                        .idadeMaxima(cat.getIdadeMaxima())
                        .horarioTreino(cat.getHorarioTreino())
                        .localTreino(cat.getLocalTreino())
                        .exigeResponsavel(cat.isExigeResponsavel())
                        .build())
                .toList();

        return InscricoesConfigResponseDTO.builder()
                .modo(inscricoesProperties.getModo())
                .habilitado(inscricoesProperties.isHabilitado())
                .categorias(categorias)
                .versaoPoliticaPrivacidade(inscricoesProperties.getVersaoPoliticaPrivacidade())
                .build();
    }

    public RegistroPreCadastroResult registrarPreCadastro(UUID chaveIdempotencia, PreCadastroRequestDTO request) {
        if (!inscricoesProperties.isHabilitado()) {
            throw new ColetaDesabilitadaException(
                    "A coleta de inscrições e lista de interesse está temporariamente desabilitada."
            );
        }

        if (chaveIdempotencia == null) {
            throw new BusinessValidationException("Idempotency-Key", "O cabeçalho Idempotency-Key é obrigatório.");
        }

        DadosNormalizados dados = validarENormalizar(request);

        Optional<PreCadastro> existenteAntes = buscarPorChaveIdempotencia(chaveIdempotencia);
        if (existenteAntes.isPresent()) {
            return new RegistroPreCadastroResult(resolverIdempotencia(existenteAntes.get(), dados), false);
        }

        try {
            TentativaPersistencia tentativa = requiresNewTxTemplate.execute(status -> {
                Optional<PreCadastro> existenteNaTx = preCadastroRepository.findByChaveIdempotencia(chaveIdempotencia);
                if (existenteNaTx.isPresent()) {
                    return new TentativaPersistencia(existenteNaTx.get(), false);
                }

                OffsetDateTime agora = OffsetDateTime.now(ZoneOffset.UTC).truncatedTo(ChronoUnit.MICROS);
                PreCadastro novo = PreCadastro.builder()
                        .id(UUID.randomUUID())
                        .tipo(dados.tipo())
                        .categoria(dados.categoria())
                        .nomeAtleta(dados.nomeAtleta())
                        .dataNascimento(dados.dataNascimento())
                        .whatsapp(dados.whatsappNormalizado())
                        .nomeResponsavel(dados.nomeResponsavel())
                        .declaracaoResponsavel(dados.declaracaoResponsavel())
                        .possuiExperiencia(dados.possuiExperiencia())
                        .posicao(dados.posicao())
                        .versaoPoliticaPrivacidade(dados.versaoPoliticaPrivacidade())
                        .cienciaPrivacidadeEm(agora)
                        .status(StatusPreCadastro.RECEBIDO)
                        .chaveIdempotencia(chaveIdempotencia)
                        .criadoEm(agora)
                        .atualizadoEm(agora)
                        .build();

                return new TentativaPersistencia(preCadastroRepository.saveAndFlush(novo), true);
            });

            if (tentativa == null || tentativa.entidade() == null) {
                throw new IllegalStateException("Falha ao persistir o pré-cadastro.");
            }
            return new RegistroPreCadastroResult(
                    resolverIdempotencia(tentativa.entidade(), dados),
                    tentativa.criado()
            );
        } catch (DataIntegrityViolationException ex) {
            // Tratamento de corrida concorrente na constraint UNIQUE (chave_idempotencia)
            Optional<PreCadastro> concorrente = buscarPorChaveIdempotencia(chaveIdempotencia);
            if (concorrente.isPresent()) {
                return new RegistroPreCadastroResult(resolverIdempotencia(concorrente.get(), dados), false);
            }
            throw ex;
        }
    }

    private Optional<PreCadastro> buscarPorChaveIdempotencia(UUID chaveIdempotencia) {
        return readOnlyTxTemplate.execute(status -> preCadastroRepository.findByChaveIdempotencia(chaveIdempotencia));
    }

    private PreCadastroResponseDTO resolverIdempotencia(PreCadastro existente, DadosNormalizados dados) {
        if (!mesmoConteudo(existente, dados)) {
            throw new IdempotencyConflictException(
                    "A chave de idempotência informada já foi utilizada com dados diferentes."
            );
        }

        return PreCadastroResponseDTO.builder()
                .id(existente.getId())
                .tipo(existente.getTipo())
                .status(existente.getStatus())
                .criadoEm(existente.getCriadoEm())
                .mensagem(MENSAGEM_SUCESSO_GENERICA)
                .build();
    }

    private boolean mesmoConteudo(PreCadastro existente, DadosNormalizados dados) {
        return existente.getCategoria() == dados.categoria()
                && Objects.equals(existente.getNomeAtleta(), dados.nomeAtleta())
                && Objects.equals(existente.getDataNascimento(), dados.dataNascimento())
                && Objects.equals(existente.getWhatsapp(), dados.whatsappNormalizado())
                && Objects.equals(existente.getNomeResponsavel(), dados.nomeResponsavel())
                && Objects.equals(existente.getDeclaracaoResponsavel(), dados.declaracaoResponsavel())
                && Objects.equals(existente.getPossuiExperiencia(), dados.possuiExperiencia())
                && existente.getPosicao() == dados.posicao()
                && Objects.equals(existente.getVersaoPoliticaPrivacidade(), dados.versaoPoliticaPrivacidade());
    }

    private DadosNormalizados validarENormalizar(PreCadastroRequestDTO request) {
        Map<String, String> erros = new LinkedHashMap<>();

        CategoriaPreCadastro categoria = request.getCategoria();
        if (categoria == null) {
            erros.put("categoria", "A categoria é obrigatória.");
        }

        String nomeAtleta = normalizarTexto(request.getNomeAtleta());
        if (nomeAtleta == null || !isNomeCompletoValido(nomeAtleta)) {
            erros.put("nomeAtleta", "Informe o nome completo da atleta (nome e sobrenome).");
        }

        LocalDate dataNascimento = request.getDataNascimento();
        LocalDate hoje = LocalDate.now(ZONA_BRASILIA);
        if (dataNascimento == null) {
            erros.put("dataNascimento", "A data de nascimento é obrigatória.");
        } else if (!dataNascimento.isBefore(hoje)) {
            erros.put("dataNascimento", "A data de nascimento deve ser anterior à data atual.");
        } else {
            int idade = Period.between(dataNascimento, hoje).getYears();
            if (idade > IDADE_MAXIMA_PERMITIDA) {
                erros.put("dataNascimento", "Informe uma data de nascimento válida.");
            } else if (categoria == CategoriaPreCadastro.SUB_15_17 && (idade < 14 || idade > 17)) {
                erros.put("dataNascimento", "A categoria Sub-15/17 é destinada a atletas de 14 a 17 anos.");
            } else if (categoria == CategoriaPreCadastro.ADULTO && idade < 18) {
                erros.put("dataNascimento", "A categoria Adulto é destinada a atletas com 18 anos ou mais.");
            }
        }

        String whatsappNormalizado = normalizarEValidarWhatsapp(request.getWhatsapp());
        if (whatsappNormalizado == null) {
            erros.put("whatsapp", "Informe um número de WhatsApp brasileiro válido com DDD.");
        }

        String nomeResponsavel = normalizarTexto(request.getNomeResponsavel());
        Boolean declaracaoResponsavel = request.getDeclaracaoResponsavel();

        if (categoria == CategoriaPreCadastro.SUB_15_17) {
            if (nomeResponsavel == null || !isNomeCompletoValido(nomeResponsavel)) {
                erros.put("nomeResponsavel", "Informe o nome completo do responsável legal.");
            }
            if (!Boolean.TRUE.equals(declaracaoResponsavel)) {
                erros.put("declaracaoResponsavel", "A declaração do responsável legal é obrigatória para menores.");
            }
        } else if (categoria == CategoriaPreCadastro.ADULTO) {
            if (nomeResponsavel != null) {
                erros.put("nomeResponsavel", "Dados de responsável não devem ser informados para a categoria Adulto.");
            }
            if (declaracaoResponsavel != null) {
                erros.put("declaracaoResponsavel", "Declaração de responsável não deve ser informada para a categoria Adulto.");
            }
        }

        if (request.getPossuiExperiencia() == null) {
            erros.put("possuiExperiencia", "Informe se a atleta possui experiência esportiva.");
        }

        if (!Boolean.TRUE.equals(request.getCienciaPrivacidade())) {
            erros.put("cienciaPrivacidade", "É obrigatório confirmar ciência da Política de Privacidade.");
        }

        String versaoInformada = normalizarTexto(request.getVersaoPoliticaPrivacidade());
        String versaoVigente = inscricoesProperties.getVersaoPoliticaPrivacidade();
        if (versaoInformada == null) {
            erros.put("versaoPoliticaPrivacidade", "A versão da Política de Privacidade é obrigatória.");
        }

        if (!erros.isEmpty()) {
            throw new BusinessValidationException("Existem inconsistências nos dados informados.", erros);
        }

        if (!versaoInformada.equals(versaoVigente)) {
            throw new VersaoPoliticaDesatualizadaException(
                    String.format(
                            "A versão da Política de Privacidade informada (%s) não corresponde à versão vigente (%s).",
                            versaoInformada,
                            versaoVigente
                    )
            );
        }

        return new DadosNormalizados(
                inscricoesProperties.getModo(),
                categoria,
                nomeAtleta,
                dataNascimento,
                whatsappNormalizado,
                categoria == CategoriaPreCadastro.SUB_15_17 ? nomeResponsavel : null,
                categoria == CategoriaPreCadastro.SUB_15_17 ? Boolean.TRUE : null,
                request.getPossuiExperiencia(),
                request.getPosicao(),
                versaoInformada
        );
    }

    private String normalizarTexto(String valor) {
        if (valor == null) {
            return null;
        }
        String limpo = valor.trim().replaceAll("\\s+", " ");
        return limpo.isEmpty() ? null : limpo;
    }

    private boolean isNomeCompletoValido(String nome) {
        if (nome.length() < 3 || nome.length() > 150) {
            return false;
        }
        String[] partes = nome.split(" ");
        return partes.length >= 2 && partes[0].length() >= 2 && partes[partes.length - 1].length() >= 2;
    }

    /**
     * Normaliza telefone/WhatsApp brasileiro para o formato E.164 (+55DDNNNNNNNNN ou +55DDNNNNNNNN).
     */
    private String normalizarEValidarWhatsapp(String bruto) {
        if (bruto == null) {
            return null;
        }
        String digitos = bruto.replaceAll("\\D", "");
        String nacional;

        if (digitos.length() == 10 || digitos.length() == 11) {
            nacional = digitos;
        } else if ((digitos.length() == 12 || digitos.length() == 13) && digitos.startsWith("55")) {
            nacional = digitos.substring(2);
        } else {
            return null;
        }

        String ddd = nacional.substring(0, 2);
        String numero = nacional.substring(2);

        // DDD brasileiro valido: dois digitos de 1 a 9 (ex: 11 a 99 sem zeros)
        if (!ddd.matches("^[1-9]{2}$")) {
            return null;
        }

        // Celular de 9 digitos deve iniciar com 9
        if (numero.length() == 9 && !numero.startsWith("9")) {
            return null;
        }

        // Rejeita sequencias com todos os digitos iguais
        if (numero.matches("^(\\d)\\1+$")) {
            return null;
        }

        return "+55" + nacional;
    }

    public record RegistroPreCadastroResult(PreCadastroResponseDTO response, boolean criado) {
    }

    private record TentativaPersistencia(PreCadastro entidade, boolean criado) {
    }

    private record DadosNormalizados(
            TipoPreCadastro tipo,
            CategoriaPreCadastro categoria,
            String nomeAtleta,
            LocalDate dataNascimento,
            String whatsappNormalizado,
            String nomeResponsavel,
            Boolean declaracaoResponsavel,
            Boolean possuiExperiencia,
            PosicaoAtleta posicao,
            String versaoPoliticaPrivacidade
    ) {
    }
}
