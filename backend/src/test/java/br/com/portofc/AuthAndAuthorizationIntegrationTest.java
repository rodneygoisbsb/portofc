package br.com.portofc;

import br.com.portofc.config.SecurityProperties;
import br.com.portofc.dto.LoginRequestDTO;
import br.com.portofc.dto.LoginResponseDTO;
import br.com.portofc.model.UsuarioSistema;
import br.com.portofc.model.enums.PerfilUsuario;
import br.com.portofc.model.enums.StatusUsuario;
import br.com.portofc.repository.UsuarioSistemaRepository;
import br.com.portofc.security.JwtTokenService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ApplicationContext;
import org.springframework.http.MediaType;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthAndAuthorizationIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UsuarioSistemaRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private ApplicationContext applicationContext;

    @BeforeEach
    void setup() {
        usuarioRepository.deleteAll();
    }

    @Test
    @DisplayName("Login válido retorna 200 com JWT assinado e /api/auth/me valida o token")
    void deveAutenticarUsuarioValidoComBcryptEJwt() throws Exception {
        criarUsuario("admin.teste@portofc.local", "SenhaForte@2026", PerfilUsuario.ADMIN, StatusUsuario.ATIVO);

        LoginRequestDTO loginReq = LoginRequestDTO.builder()
                .email("admin.teste@portofc.local")
                .senha("SenhaForte@2026")
                .build();

        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.email").value("admin.teste@portofc.local"))
                .andExpect(jsonPath("$.perfil").value("ADMIN"))
                .andReturn();

        LoginResponseDTO loginResp = objectMapper.readValue(
                result.getResponse().getContentAsString(),
                LoginResponseDTO.class
        );

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + loginResp.getToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("admin.teste@portofc.local"))
                .andExpect(jsonPath("$.perfil").value("ADMIN"));
    }

    @Test
    @DisplayName("Login inválido (senha errada, usuário inexistente ou inativo) retorna 401 sem fallback")
    void deveRejeitarLoginInvalidoSemFallback() throws Exception {
        criarUsuario("gestor.teste@portofc.local", "SenhaCorreta@2026", PerfilUsuario.GESTOR, StatusUsuario.ATIVO);
        criarUsuario("inativo.teste@portofc.local", "SenhaCorreta@2026", PerfilUsuario.GESTOR, StatusUsuario.INATIVO);

        // Senha incorreta
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                LoginRequestDTO.builder().email("gestor.teste@portofc.local").senha("SenhaErrada").build())))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("NAO_AUTORIZADO"));

        // E-mail inexistente (nenhum fallback generico deve criar sessao)
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                LoginRequestDTO.builder().email("qualquer.pessoa@exemplo.com").senha("123456").build())))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("NAO_AUTORIZADO"));

        // Conta inativa
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                LoginRequestDTO.builder().email("inativo.teste@portofc.local").senha("SenhaCorreta@2026").build())))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("NAO_AUTORIZADO"));
    }

    @Test
    @DisplayName("Acesso administrativo sem autenticação ou com token adulterado retorna 401")
    void deveRejeitarAcessoAdministrativoSemAutenticacao() throws Exception {
        mockMvc.perform(get("/api/admin/pre-cadastros"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("NAO_AUTORIZADO"));

        mockMvc.perform(get("/api/alunos"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("NAO_AUTORIZADO"));

        mockMvc.perform(get("/api/admin/pre-cadastros")
                        .header("Authorization", "Bearer token.invalido.adulterado"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("NAO_AUTORIZADO"));
    }

    @Test
    @DisplayName("Acesso administrativo sem autorização (perfil PROFESSOR) retorna 403; ADMIN/GESTOR retorna 200")
    void deveRejeitarAcessoSemAutorizacaoEPermitirAdmin() throws Exception {
        criarUsuario("prof.teste@portofc.local", "SenhaProf@2026", PerfilUsuario.PROFESSOR, StatusUsuario.ATIVO);
        criarUsuario("admin.auth@portofc.local", "SenhaAdmin@2026", PerfilUsuario.ADMIN, StatusUsuario.ATIVO);

        String profToken = obterToken("prof.teste@portofc.local", "SenhaProf@2026");
        String adminToken = obterToken("admin.auth@portofc.local", "SenhaAdmin@2026");

        // PROFESSOR nao pode acessar /api/admin/** nem /api/colaboradores
        mockMvc.perform(get("/api/admin/pre-cadastros")
                        .header("Authorization", "Bearer " + profToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACESSO_NEGADO"));

        mockMvc.perform(get("/api/colaboradores")
                        .header("Authorization", "Bearer " + profToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACESSO_NEGADO"));

        // PROFESSOR autenticado pode acessar /api/alunos
        mockMvc.perform(get("/api/alunos")
                        .header("Authorization", "Bearer " + profToken))
                .andExpect(status().isOk());

        // ADMIN pode acessar /api/admin/pre-cadastros
        mockMvc.perform(get("/api/admin/pre-cadastros")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Produção exige JWT_SECRET configurado com ao menos 32 bytes")
    void deveExigirJwtSecretEmProducao() {
        SecurityProperties prodProps = new SecurityProperties();
        prodProps.setRequireConfiguredSecret(true);
        prodProps.setJwtSecret("");

        JwtTokenService serviceSemSegredo = new JwtTokenService(prodProps, objectMapper);
        assertThatThrownBy(() -> {
            var method = JwtTokenService.class.getDeclaredMethod("initKey");
            method.setAccessible(true);
            method.invoke(serviceSemSegredo);
        }).hasCauseInstanceOf(IllegalStateException.class);

        SecurityProperties shortProps = new SecurityProperties();
        shortProps.setRequireConfiguredSecret(true);
        shortProps.setJwtSecret("curto-demais");

        JwtTokenService serviceCurto = new JwtTokenService(shortProps, objectMapper);
        assertThatThrownBy(() -> {
            var method = JwtTokenService.class.getDeclaredMethod("initKey");
            method.setAccessible(true);
            method.invoke(serviceCurto);
        }).hasCauseInstanceOf(IllegalStateException.class);

        assertThat(usuarioRepository.count()).isZero();
    }

    @Test
    @DisplayName("Não deve criar usuário padrão em memória (InMemoryUserDetailsManager) nem aceitar HTTP Basic")
    void naoDeveCriarUsuarioPadraoNemAceitarHttpBasic() throws Exception {
        assertThat(applicationContext.getBeansOfType(UserDetailsService.class)).isEmpty();
        assertThat(applicationContext.containsBean("inMemoryUserDetailsManager")).isFalse();

        mockMvc.perform(get("/api/admin/pre-cadastros")
                        .header("Authorization", "Basic dXNlcjpwYXNzd29yZA=="))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("NAO_AUTORIZADO"));
    }

    private void criarUsuario(String email, String senhaPura, PerfilUsuario perfil, StatusUsuario status) {
        UsuarioSistema usuario = UsuarioSistema.builder()
                .nome("Usuario Teste " + perfil.name())
                .email(email)
                .senhaHash(passwordEncoder.encode(senhaPura))
                .cargo(perfil.name())
                .perfil(perfil)
                .status(status)
                .build();
        usuarioRepository.saveAndFlush(usuario);
    }

    private String obterToken(String email, String senha) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                LoginRequestDTO.builder().email(email).senha(senha).build())))
                .andExpect(status().isOk())
                .andReturn();
        LoginResponseDTO resp = objectMapper.readValue(
                result.getResponse().getContentAsString(),
                LoginResponseDTO.class
        );
        return resp.getToken();
    }
}
