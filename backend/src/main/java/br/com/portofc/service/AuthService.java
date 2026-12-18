package br.com.portofc.service;

import br.com.portofc.dto.LoginRequestDTO;
import br.com.portofc.dto.LoginResponseDTO;
import br.com.portofc.exception.UnauthorizedAccessException;
import br.com.portofc.model.UsuarioSistema;
import br.com.portofc.model.enums.StatusUsuario;
import br.com.portofc.repository.UsuarioSistemaRepository;
import br.com.portofc.security.JwtTokenService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final String MENSAGEM_CREDENCIAIS_INVALIDAS = "E-mail ou senha inválidos.";

    private final UsuarioSistemaRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenService jwtTokenService;

    @Transactional(readOnly = true)
    public LoginResponseDTO autenticar(LoginRequestDTO request) {
        String email = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : "";
        String senha = request.getSenha() != null ? request.getSenha() : "";

        if (email.isBlank() || senha.isBlank()) {
            throw new UnauthorizedAccessException(MENSAGEM_CREDENCIAIS_INVALIDAS);
        }

        UsuarioSistema usuario = usuarioRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new UnauthorizedAccessException(MENSAGEM_CREDENCIAIS_INVALIDAS));

        if (usuario.getStatus() != StatusUsuario.ATIVO) {
            throw new UnauthorizedAccessException("Conta inativa ou aguardando aprovação administrativa.");
        }

        if (!passwordEncoder.matches(senha, usuario.getSenhaHash())) {
            throw new UnauthorizedAccessException(MENSAGEM_CREDENCIAIS_INVALIDAS);
        }

        String token = jwtTokenService.generateToken(usuario);
        return LoginResponseDTO.builder()
                .token(token)
                .id(usuario.getId())
                .nome(usuario.getNome())
                .email(usuario.getEmail())
                .cargo(usuario.getCargo())
                .perfil(usuario.getPerfil().name())
                .fotoUrl(usuario.getFotoUrl())
                .build();
    }

    @Transactional(readOnly = true)
    public LoginResponseDTO obterUsuarioAutenticado(String emailAutenticado) {
        UsuarioSistema usuario = usuarioRepository.findByEmailIgnoreCase(emailAutenticado)
                .orElseThrow(() -> new UnauthorizedAccessException("Sessão inválida."));

        if (usuario.getStatus() != StatusUsuario.ATIVO) {
            throw new UnauthorizedAccessException("Conta inativa.");
        }

        return LoginResponseDTO.builder()
                .id(usuario.getId())
                .nome(usuario.getNome())
                .email(usuario.getEmail())
                .cargo(usuario.getCargo())
                .perfil(usuario.getPerfil().name())
                .fotoUrl(usuario.getFotoUrl())
                .build();
    }
}
