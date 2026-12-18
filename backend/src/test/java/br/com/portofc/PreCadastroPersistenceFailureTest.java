package br.com.portofc;

import br.com.portofc.dto.PreCadastroRequestDTO;
import br.com.portofc.model.enums.CategoriaPreCadastro;
import br.com.portofc.model.enums.PosicaoAtleta;
import br.com.portofc.repository.PreCadastroRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class PreCadastroPersistenceFailureTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private PreCadastroRepository preCadastroRepository;

    @Test
    @DisplayName("11. Falha de persistência retorna HTTP 500 padronizado sem vazar detalhes internos nem dados pessoais")
    void deveRetornarErroPadronizadoEmFalhaDePersistencia() throws Exception {
        when(preCadastroRepository.findByChaveIdempotencia(any())).thenReturn(Optional.empty());
        when(preCadastroRepository.saveAndFlush(any()))
                .thenThrow(new DataAccessResourceFailureException("detalhe interno sensivel do banco"));

        PreCadastroRequestDTO req = PreCadastroRequestDTO.builder()
                .categoria(CategoriaPreCadastro.ADULTO)
                .nomeAtleta("Atleta Falha Persistencia")
                .dataNascimento(LocalDate.now().minusYears(21))
                .whatsapp("(61) 98444-5566")
                .possuiExperiencia(true)
                .posicao(PosicaoAtleta.FIXA)
                .cienciaPrivacidade(true)
                .versaoPoliticaPrivacidade("1.0-minuta")
                .build();

        mockMvc.perform(post("/api/publico/pre-cadastros")
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.code").value("ERRO_INTERNO"))
                .andExpect(content().string(not(containsString("detalhe interno sensivel"))))
                .andExpect(content().string(not(containsString("Atleta Falha Persistencia"))));
    }
}
