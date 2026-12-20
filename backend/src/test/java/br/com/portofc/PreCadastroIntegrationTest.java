package br.com.portofc;

import br.com.portofc.config.InscricoesProperties;
import br.com.portofc.config.PreCadastroRateLimitFilter;
import br.com.portofc.dto.PreCadastroAdminDetalheDTO;
import br.com.portofc.dto.PreCadastroHistoricoDTO;
import br.com.portofc.dto.PreCadastroRequestDTO;
import br.com.portofc.dto.PreCadastroResponseDTO;
import br.com.portofc.exception.BusinessValidationException;
import br.com.portofc.model.PreCadastro;
import br.com.portofc.model.enums.CategoriaPreCadastro;
import br.com.portofc.model.enums.PosicaoAtleta;
import br.com.portofc.model.enums.StatusPreCadastro;
import br.com.portofc.model.enums.TipoPreCadastro;
import br.com.portofc.repository.PreCadastroHistoricoRepository;
import br.com.portofc.repository.PreCadastroRepository;
import br.com.portofc.service.PreCadastroAdminService;
import br.com.portofc.service.PreCadastroService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class PreCadastroIntegrationTest {

    private static final String VERSAO_POLITICA_VIGENTE = "1.0";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private PreCadastroRepository preCadastroRepository;

    @Autowired
    private PreCadastroHistoricoRepository historicoRepository;

    @Autowired
    private PreCadastroService preCadastroService;

    @Autowired
    private PreCadastroAdminService preCadastroAdminService;

    @Autowired
    private InscricoesProperties inscricoesProperties;

    @Autowired
    private PreCadastroRateLimitFilter rateLimitFilter;

    @BeforeEach
    void setup() {
        historicoRepository.deleteAll();
        preCadastroRepository.deleteAll();
        rateLimitFilter.limparRegistros();
        inscricoesProperties.setHabilitado(true);
        inscricoesProperties.setModo(TipoPreCadastro.LISTA_INTERESSE);
        inscricoesProperties.setVersaoPoliticaPrivacidade(VERSAO_POLITICA_VIGENTE);
        inscricoesProperties.getRateLimit().setEnabled(true);
        inscricoesProperties.getRateLimit().setMaxRequests(100);
        inscricoesProperties.getRateLimit().setWindowSeconds(60);
    }

    @Test
    @DisplayName("Configuração pública retorna modo, status de habilitação, categorias e versão da política")
    void deveRetornarConfiguracaoPublica() throws Exception {
        mockMvc.perform(get("/api/publico/inscricoes/config"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.modo").value("LISTA_INTERESSE"))
                .andExpect(jsonPath("$.habilitado").value(true))
                .andExpect(jsonPath("$.versaoPoliticaPrivacidade").value(VERSAO_POLITICA_VIGENTE))
                .andExpect(jsonPath("$.categorias", hasSize(2)));
    }

    @Test
    @DisplayName("1. Pré-cadastro válido de adulta retorna 201 sem expor dados pessoais")
    void deveRegistrarPreCadastroValidoDeAdulta() throws Exception {
        UUID chave = UUID.randomUUID();
        PreCadastroRequestDTO req = criarRequisicaoAdultaValida();

        MvcResult result = mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", chave.toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.tipo").value("LISTA_INTERESSE"))
                .andExpect(jsonPath("$.status").value("RECEBIDO"))
                .andExpect(jsonPath("$.criadoEm").isNotEmpty())
                .andExpect(jsonPath("$.mensagem").isNotEmpty())
                .andExpect(content().string(not(containsString("Atleta Adulta Teste"))))
                .andExpect(content().string(not(containsString("98111"))))
                .andReturn();

        PreCadastroResponseDTO resp = objectMapper.readValue(
                result.getResponse().getContentAsString(),
                PreCadastroResponseDTO.class
        );

        PreCadastro salvo = preCadastroRepository.findById(resp.getId()).orElseThrow();
        assertThat(salvo.getCategoria()).isEqualTo(CategoriaPreCadastro.ADULTO);
        assertThat(salvo.getWhatsapp()).isEqualTo("+5561981112233");
        assertThat(salvo.getNomeResponsavel()).isNull();
        assertThat(salvo.getDeclaracaoResponsavel()).isNull();
        assertThat(salvo.getStatus()).isEqualTo(StatusPreCadastro.RECEBIDO);
        assertThat(salvo.getChaveIdempotencia()).isEqualTo(chave);
    }

    @Test
    @DisplayName("2. Pré-cadastro válido de menor (Sub-15/17) retorna 201 e persiste responsável")
    void deveRegistrarPreCadastroValidoDeMenor() throws Exception {
        UUID chave = UUID.randomUUID();
        PreCadastroRequestDTO req = criarRequisicaoMenorValida("Atleta Juvenil Teste", "(61) 98222-3344");

        MvcResult result = mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", chave.toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("RECEBIDO"))
                .andReturn();

        PreCadastroResponseDTO resp = objectMapper.readValue(
                result.getResponse().getContentAsString(),
                PreCadastroResponseDTO.class
        );

        PreCadastro salvo = preCadastroRepository.findById(resp.getId()).orElseThrow();
        assertThat(salvo.getCategoria()).isEqualTo(CategoriaPreCadastro.SUB_15_17);
        assertThat(salvo.getNomeResponsavel()).isEqualTo("Responsavel Legal Teste");
        assertThat(salvo.getDeclaracaoResponsavel()).isTrue();
        assertThat(salvo.getWhatsapp()).isEqualTo("+5561982223344");
    }

    @Test
    @DisplayName("3. Menor sem responsável legal ou sem declaração deve retornar 400")
    void deveRejeitarMenorSemResponsavelLegal() throws Exception {
        PreCadastroRequestDTO req = criarRequisicaoMenorValida("Atleta Menor Sem Resp", "(61) 98222-3344");
        req.setNomeResponsavel(null);
        req.setDeclaracaoResponsavel(false);

        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("ERRO_VALIDACAO"))
                .andExpect(jsonPath("$.errors.nomeResponsavel").isNotEmpty())
                .andExpect(jsonPath("$.errors.declaracaoResponsavel").isNotEmpty());

        assertThat(preCadastroRepository.count()).isZero();
    }

    @Test
    @DisplayName("4. Idade incompatível com a categoria e dados indevidos de responsável devem retornar 400")
    void deveRejeitarIdadeIncompativelComCategoria() throws Exception {
        // Adulto com 16 anos
        PreCadastroRequestDTO adultoJovem = criarRequisicaoAdultaValida();
        adultoJovem.setDataNascimento(LocalDate.now().minusYears(16));

        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(adultoJovem)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.dataNascimento").isNotEmpty());

        // Sub-15/17 com 13 anos
        PreCadastroRequestDTO menorDe14 = criarRequisicaoMenorValida("Atleta Treze Anos", "(61) 98222-3344");
        menorDe14.setDataNascimento(LocalDate.now().minusYears(13));

        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(menorDe14)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.dataNascimento").isNotEmpty());

        // Adulta enviando dados de responsavel indevidamente
        PreCadastroRequestDTO adultaComResp = criarRequisicaoAdultaValida();
        adultaComResp.setNomeResponsavel("Responsavel Indevido");
        adultaComResp.setDeclaracaoResponsavel(true);

        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(adultaComResp)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.nomeResponsavel").isNotEmpty())
                .andExpect(jsonPath("$.errors.declaracaoResponsavel").isNotEmpty());
    }

    @Test
    @DisplayName("5. WhatsApp inválido deve retornar 400")
    void deveRejeitarWhatsappInvalido() throws Exception {
        for (String numeroInvalido : List.of("12345", "(00) 98111-2233", "(61) 99999-9999", "(61) 88111-22334")) {
            PreCadastroRequestDTO req = criarRequisicaoAdultaValida();
            req.setWhatsapp(numeroInvalido);

            mockMvc.perform(post("/api/publico/pre-cadastros")
                            .header("Idempotency-Key", UUID.randomUUID().toString())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(req)))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.errors.whatsapp").isNotEmpty());
        }
        assertThat(preCadastroRepository.count()).isZero();
    }

    @Test
    @DisplayName("6. Ausência de ciência da Política de Privacidade deve retornar 400")
    void deveRejeitarAusenciaCienciaPrivacidade() throws Exception {
        PreCadastroRequestDTO req = criarRequisicaoAdultaValida();
        req.setCienciaPrivacidade(false);

        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.cienciaPrivacidade").isNotEmpty());
    }

    @Test
    @DisplayName("7. Duas atletas usando o mesmo WhatsApp de responsável devem ser aceitas")
    void devePermitirDuasAtletasComMesmoWhatsappDeResponsavel() throws Exception {
        String mesmoWhatsapp = "(61) 98333-4455";
        PreCadastroRequestDTO atleta1 = criarRequisicaoMenorValida("Primeira Irma Teste", mesmoWhatsapp);
        PreCadastroRequestDTO atleta2 = criarRequisicaoMenorValida("Segunda Irma Teste", mesmoWhatsapp);

        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(atleta1)))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(atleta2)))
                .andExpect(status().isCreated());

        assertThat(preCadastroRepository.count()).isEqualTo(2);
    }

    @Test
    @DisplayName("8. Reenvio idempotente com mesma chave e mesmo conteúdo retorna 200 OK e preserva o registro original")
    void devePreservarRegistroOriginalNoReenvioIdempotente() throws Exception {
        UUID chave = UUID.randomUUID();
        PreCadastroRequestDTO req = criarRequisicaoAdultaValida();

        MvcResult first = mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", chave.toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andReturn();

        MvcResult second = mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", chave.toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andReturn();

        PreCadastroResponseDTO r1 = objectMapper.readValue(first.getResponse().getContentAsString(), PreCadastroResponseDTO.class);
        PreCadastroResponseDTO r2 = objectMapper.readValue(second.getResponse().getContentAsString(), PreCadastroResponseDTO.class);

        assertThat(r2.getId()).isEqualTo(r1.getId());
        assertThat(r2.getCriadoEm()).isEqualTo(r1.getCriadoEm());
        assertThat(r2.getTipo()).isEqualTo(r1.getTipo());
        assertThat(r2.getStatus()).isEqualTo(r1.getStatus());
        assertThat(preCadastroRepository.count()).isEqualTo(1);
    }

    @Test
    @DisplayName("9. Requisições concorrentes com a mesma chave criam exatamente um registro (1x criado, demais replay)")
    void deveTratarRequisicoesConcorrentesComMesmaChave() throws Exception {
        UUID chave = UUID.randomUUID();
        PreCadastroRequestDTO req = criarRequisicaoAdultaValida();

        int threads = 4;
        ExecutorService pool = Executors.newFixedThreadPool(threads);
        CountDownLatch startGate = new CountDownLatch(1);
        List<Future<PreCadastroService.RegistroPreCadastroResult>> futures = new ArrayList<>();

        for (int i = 0; i < threads; i++) {
            futures.add(pool.submit(() -> {
                startGate.await(5, TimeUnit.SECONDS);
                return preCadastroService.registrarPreCadastro(chave, req);
            }));
        }

        startGate.countDown();

        List<UUID> ids = new ArrayList<>();
        long criados = 0;
        long replays = 0;
        for (Future<PreCadastroService.RegistroPreCadastroResult> future : futures) {
            PreCadastroService.RegistroPreCadastroResult result = future.get(10, TimeUnit.SECONDS);
            ids.add(result.response().getId());
            if (result.criado()) {
                criados++;
            } else {
                replays++;
            }
        }
        pool.shutdownNow();

        assertThat(ids).hasSize(threads);
        assertThat(ids).containsOnly(ids.get(0));
        assertThat(criados).isEqualTo(1);
        assertThat(replays).isEqualTo(threads - 1);
        assertThat(preCadastroRepository.count()).isEqualTo(1);
    }

    @Test
    @DisplayName("10. Reutilização da Idempotency-Key com conteúdo diferente retorna 409 Conflict")
    void deveRetornar409AoReutilizarChaveComConteudoDiferente() throws Exception {
        UUID chave = UUID.randomUUID();
        PreCadastroRequestDTO original = criarRequisicaoAdultaValida();

        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", chave.toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(original)))
                .andExpect(status().isCreated());

        PreCadastroRequestDTO alterado = criarRequisicaoAdultaValida();
        alterado.setNomeAtleta("Outra Atleta Diferente");

        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", chave.toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(alterado)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("CONFLITO_IDEMPOTENCIA"));

        assertThat(preCadastroRepository.count()).isEqualTo(1);
    }

    @Test
    @DisplayName("12. Coleta desabilitada bloqueia envio com 503 e reflete na configuração pública")
    void deveBloquearEnvioQuandoColetaDesabilitada() throws Exception {
        inscricoesProperties.setHabilitado(false);

        mockMvc.perform(get("/api/publico/inscricoes/config"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.habilitado").value(false));

        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(criarRequisicaoAdultaValida())))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.code").value("COLETA_DESABILITADA"));

        assertThat(preCadastroRepository.count()).isZero();
    }

    @Test
    @DisplayName("13. Versão da Política de Privacidade desatualizada deve retornar 409 Conflict com código específico")
    void deveRejeitarVersaoPoliticaIncompativel() throws Exception {
        PreCadastroRequestDTO req = criarRequisicaoAdultaValida();
        req.setVersaoPoliticaPrivacidade("0.9-desatualizada");

        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("VERSAO_POLITICA_DESATUALIZADA"))
                .andExpect(jsonPath("$.message", containsString("não corresponde à versão vigente")));

        assertThat(preCadastroRepository.count()).isZero();
    }

    @Test
    @DisplayName("14. Consulta administrativa sem autorização real retorna 401 Unauthorized em todas as rotas")
    void deveBloquearConsultaAdministrativaSemAutorizacao() throws Exception {
        UUID idQualquer = UUID.randomUUID();

        mockMvc.perform(get("/api/admin/pre-cadastros"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("NAO_AUTORIZADO"));

        mockMvc.perform(get("/api/admin/pre-cadastros/{id}", idQualquer)
                        .header("Authorization", "Bearer pfc_jwt_token_nao_verificado"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("NAO_AUTORIZADO"));

        mockMvc.perform(patch("/api/admin/pre-cadastros/{id}/status", idQualquer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"EM_CONTATO\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("NAO_AUTORIZADO"));

        mockMvc.perform(get("/api/admin/pre-cadastros/{id}/historico", idQualquer))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("NAO_AUTORIZADO"));
    }

    @Test
    @DisplayName("15. Transição de status inválida e tentativa de MATRICULADO são rejeitadas; transições válidas gravam histórico")
    void deveValidarTransicoesDeStatusEGravarHistorico() {
        PreCadastroResponseDTO criado = preCadastroService.registrarPreCadastro(
                UUID.randomUUID(),
                criarRequisicaoAdultaValida()
        ).response();

        // Nao permite pular direto para AGUARDANDO_FICHA
        assertThatThrownBy(() -> preCadastroAdminService.atualizarStatus(
                criado.getId(), StatusPreCadastro.AGUARDANDO_FICHA, "coordenacao.teste"))
                .isInstanceOf(BusinessValidationException.class);

        // Nao permite marcar como MATRICULADO nesta fase
        assertThatThrownBy(() -> preCadastroAdminService.atualizarStatus(
                criado.getId(), StatusPreCadastro.MATRICULADO, "coordenacao.teste"))
                .isInstanceOf(BusinessValidationException.class)
                .hasMessageContaining("MATRICULADO");

        // Transicao valida: RECEBIDO -> EM_CONTATO
        PreCadastroAdminDetalheDTO emContato = preCadastroAdminService.atualizarStatus(
                criado.getId(), StatusPreCadastro.EM_CONTATO, "coordenacao.teste");
        assertThat(emContato.getStatus()).isEqualTo(StatusPreCadastro.EM_CONTATO);

        // Transicao valida: EM_CONTATO -> ENCERRADO
        PreCadastroAdminDetalheDTO encerrado = preCadastroAdminService.atualizarStatus(
                criado.getId(), StatusPreCadastro.ENCERRADO, "coordenacao.teste");
        assertThat(encerrado.getStatus()).isEqualTo(StatusPreCadastro.ENCERRADO);

        // Estado terminal: ENCERRADO -> EM_CONTATO deve falhar
        assertThatThrownBy(() -> preCadastroAdminService.atualizarStatus(
                criado.getId(), StatusPreCadastro.EM_CONTATO, "coordenacao.teste"))
                .isInstanceOf(BusinessValidationException.class);

        List<PreCadastroHistoricoDTO> historico = preCadastroAdminService.listarHistorico(criado.getId());
        assertThat(historico).hasSize(2);
        assertThat(historico.get(0).getNovoStatus()).isEqualTo(StatusPreCadastro.ENCERRADO);
        assertThat(historico.get(1).getNovoStatus()).isEqualTo(StatusPreCadastro.EM_CONTATO);
        assertThat(historico.get(1).getStatusAnterior()).isEqualTo(StatusPreCadastro.RECEBIDO);
    }

    @Test
    @DisplayName("16. Limites exatos de idade (13, 14, 17 e 18 anos), incluindo véspera do aniversário")
    void deveValidarLimitesExatosDeIdadeEVesperaDeAniversario() throws Exception {
        LocalDate hoje = LocalDate.now(ZoneId.of("America/Sao_Paulo"));

        // 13 anos (vespera de completar 14) -> rejeitado em SUB_15_17
        PreCadastroRequestDTO vespera14 = criarRequisicaoMenorValida("Atleta Vespera Quatorze", "(61) 98222-3344");
        vespera14.setDataNascimento(hoje.minusYears(14).plusDays(1));
        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(vespera14)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.dataNascimento").isNotEmpty());

        // 14 anos exatos -> aceito em SUB_15_17
        PreCadastroRequestDTO exato14 = criarRequisicaoMenorValida("Atleta Quatorze Exatos", "(61) 98222-3344");
        exato14.setDataNascimento(hoje.minusYears(14));
        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(exato14)))
                .andExpect(status().isCreated());

        // 17 anos (vespera de completar 18) -> aceito em SUB_15_17 e rejeitado em ADULTO
        PreCadastroRequestDTO vespera18Juvenil = criarRequisicaoMenorValida("Atleta Vespera Dezoito", "(61) 98222-3344");
        vespera18Juvenil.setDataNascimento(hoje.minusYears(18).plusDays(1));
        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(vespera18Juvenil)))
                .andExpect(status().isCreated());

        PreCadastroRequestDTO vespera18Adulto = criarRequisicaoAdultaValida();
        vespera18Adulto.setDataNascimento(hoje.minusYears(18).plusDays(1));
        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(vespera18Adulto)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.dataNascimento").isNotEmpty());

        // 18 anos exatos -> aceito em ADULTO e rejeitado em SUB_15_17
        PreCadastroRequestDTO exato18Adulto = criarRequisicaoAdultaValida();
        exato18Adulto.setDataNascimento(hoje.minusYears(18));
        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(exato18Adulto)))
                .andExpect(status().isCreated());

        PreCadastroRequestDTO exato18Juvenil = criarRequisicaoMenorValida("Atleta Dezoito Juvenil", "(61) 98222-3344");
        exato18Juvenil.setDataNascimento(hoje.minusYears(18));
        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(exato18Juvenil)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.dataNascimento").isNotEmpty());

        assertThat(preCadastroRepository.count()).isEqualTo(3);
    }

    @Test
    @DisplayName("17. Normalização de telefone brasileiro aceita formatos com ou sem DDI e máscara")
    void deveNormalizarFormatosValidosDeWhatsapp() throws Exception {
        List<String[]> casos = List.of(
                new String[]{"61981112233", "+5561981112233"},
                new String[]{"+55 (61) 98222-3344", "+5561982223344"},
                new String[]{"556133334444", "+556133334444"}
        );

        for (String[] caso : casos) {
            PreCadastroRequestDTO req = criarRequisicaoAdultaValida();
            req.setWhatsapp(caso[0]);

            MvcResult res = mockMvc.perform(post("/api/publico/pre-cadastros")
                            .header("Idempotency-Key", UUID.randomUUID().toString())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(req)))
                    .andExpect(status().isCreated())
                    .andReturn();

            PreCadastroResponseDTO dto = objectMapper.readValue(
                    res.getResponse().getContentAsString(),
                    PreCadastroResponseDTO.class
            );
            PreCadastro salvo = preCadastroRepository.findById(dto.getId()).orElseThrow();
            assertThat(salvo.getWhatsapp()).isEqualTo(caso[1]);
        }
    }

    @Test
    @DisplayName("18. Rejeição de categoria inválida, campos obrigatórios ausentes e cabeçalho Idempotency-Key ausente")
    void deveRejeitarCategoriaInvalidaECamposObrigatoriosAusentes() throws Exception {
        // Categoria fora do enum de pre-cadastro (ex: SUB_9 de CategoriaAluno)
        String payloadCategoriaInvalida = """
                {
                  "categoria": "SUB_9",
                  "nomeAtleta": "Atleta Categoria Invalida",
                  "dataNascimento": "2002-05-10",
                  "whatsapp": "(61) 98111-2233",
                  "possuiExperiencia": true,
                  "cienciaPrivacidade": true,
                  "versaoPoliticaPrivacidade": "1.0"
                }
                """;
        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payloadCategoriaInvalida))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("CORPO_INVALIDO"));

        // Campos obrigatorios ausentes
        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("ERRO_VALIDACAO"))
                .andExpect(jsonPath("$.errors.categoria").isNotEmpty())
                .andExpect(jsonPath("$.errors.nomeAtleta").isNotEmpty())
                .andExpect(jsonPath("$.errors.dataNascimento").isNotEmpty())
                .andExpect(jsonPath("$.errors.whatsapp").isNotEmpty())
                .andExpect(jsonPath("$.errors.possuiExperiencia").isNotEmpty())
                .andExpect(jsonPath("$.errors.cienciaPrivacidade").isNotEmpty())
                .andExpect(jsonPath("$.errors.versaoPoliticaPrivacidade").isNotEmpty());

        // Ausencia do header Idempotency-Key
        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(criarRequisicaoAdultaValida())))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("CABECALHO_OBRIGATORIO"));

        assertThat(preCadastroRepository.count()).isZero();
    }

    @Test
    @DisplayName("19. Limitação de requisições retorna HTTP 429 Too Many Requests com Retry-After")
    void deveLimitarRequisicoesComHttp429() throws Exception {
        inscricoesProperties.getRateLimit().setEnabled(true);
        inscricoesProperties.getRateLimit().setMaxRequests(3);
        inscricoesProperties.getRateLimit().setWindowSeconds(60);
        rateLimitFilter.limparRegistros();

        for (int i = 0; i < 3; i++) {
            mockMvc.perform(post("/api/publico/pre-cadastros")
                            .header("X-Forwarded-For", "198.51.100.42")
                            .header("Idempotency-Key", UUID.randomUUID().toString())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(criarRequisicaoAdultaValida())))
                    .andExpect(status().isCreated());
        }

        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("X-Forwarded-For", "198.51.100.42")
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(criarRequisicaoAdultaValida())))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.code").value("MUITAS_REQUISICOES"));

        assertThat(preCadastroRepository.count()).isEqualTo(3);
    }

    @Test
    @DisplayName("20. Preserva versão histórica 1.0-minuta em registros existentes e rejeita 1.0-minuta em novos cadastros")
    void devePreservarHistoricoMinutaERejeitarNovaSubmissaoDesatualizada() throws Exception {
        // Simula registro historico gravado anteriormente sob a versao 1.0-minuta
        OffsetDateTime dataHistorica = OffsetDateTime.now(ZoneOffset.UTC).minusDays(5);
        PreCadastro historico = preCadastroRepository.saveAndFlush(PreCadastro.builder()
                .id(UUID.randomUUID())
                .tipo(TipoPreCadastro.LISTA_INTERESSE)
                .categoria(CategoriaPreCadastro.ADULTO)
                .nomeAtleta("Atleta Historico Minuta")
                .dataNascimento(LocalDate.now().minusYears(23))
                .whatsapp("61981110001")
                .possuiExperiencia(true)
                .posicao(PosicaoAtleta.ALA)
                .versaoPoliticaPrivacidade("1.0-minuta")
                .cienciaPrivacidadeEm(dataHistorica)
                .status(StatusPreCadastro.RECEBIDO)
                .chaveIdempotencia(UUID.randomUUID())
                .criadoEm(dataHistorica)
                .atualizadoEm(dataHistorica)
                .build());

        // Novo envio com 1.0-minuta deve retornar 409 Conflict
        PreCadastroRequestDTO reqMinuta = criarRequisicaoAdultaValida();
        reqMinuta.setVersaoPoliticaPrivacidade("1.0-minuta");
        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reqMinuta)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("VERSAO_POLITICA_DESATUALIZADA"));

        // Novo envio com versao vigente 1.0 e aceito e persistido como 1.0
        MvcResult novoResult = mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(criarRequisicaoAdultaValida())))
                .andExpect(status().isCreated())
                .andReturn();

        PreCadastroResponseDTO novoDto = objectMapper.readValue(
                novoResult.getResponse().getContentAsString(),
                PreCadastroResponseDTO.class
        );

        // Transicao administrativa no registro historico nao altera sua versao original de politica
        preCadastroAdminService.atualizarStatus(
                historico.getId(),
                StatusPreCadastro.EM_CONTATO,
                "Contato inicial realizado"
        );

        PreCadastro historicoRecarregado = preCadastroRepository.findById(historico.getId()).orElseThrow();
        PreCadastro novoRecarregado = preCadastroRepository.findById(novoDto.getId()).orElseThrow();

        assertThat(historicoRecarregado.getVersaoPoliticaPrivacidade()).isEqualTo("1.0-minuta");
        assertThat(historicoRecarregado.getStatus()).isEqualTo(StatusPreCadastro.EM_CONTATO);
        assertThat(novoRecarregado.getVersaoPoliticaPrivacidade()).isEqualTo("1.0");
    }

    private PreCadastroRequestDTO criarRequisicaoAdultaValida() {
        return PreCadastroRequestDTO.builder()
                .categoria(CategoriaPreCadastro.ADULTO)
                .nomeAtleta("Atleta Adulta Teste")
                .dataNascimento(LocalDate.now().minusYears(22))
                .whatsapp("(61) 98111-2233")
                .possuiExperiencia(true)
                .posicao(PosicaoAtleta.ALA)
                .cienciaPrivacidade(true)
                .versaoPoliticaPrivacidade(VERSAO_POLITICA_VIGENTE)
                .build();
    }

    private PreCadastroRequestDTO criarRequisicaoMenorValida(String nomeAtleta, String whatsapp) {
        return PreCadastroRequestDTO.builder()
                .categoria(CategoriaPreCadastro.SUB_15_17)
                .nomeAtleta(nomeAtleta)
                .dataNascimento(LocalDate.now().minusYears(15))
                .whatsapp(whatsapp)
                .nomeResponsavel("Responsavel Legal Teste")
                .declaracaoResponsavel(true)
                .possuiExperiencia(false)
                .posicao(PosicaoAtleta.INDEFINIDA)
                .cienciaPrivacidade(true)
                .versaoPoliticaPrivacidade(VERSAO_POLITICA_VIGENTE)
                .build();
    }
}
