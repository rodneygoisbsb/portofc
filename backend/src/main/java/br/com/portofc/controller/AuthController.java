package br.com.portofc.controller;

import br.com.portofc.dto.LoginRequestDTO;
import br.com.portofc.dto.LoginResponseDTO;
import br.com.portofc.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Autenticação", description = "Autenticação real com hash BCrypt e emissão de token JWT assinado.")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    @Operation(summary = "Autenticar usuário administrativo", description = "Valida e-mail e senha contra o banco de dados (BCrypt) e emite token JWT assinado.")
    public ResponseEntity<LoginResponseDTO> login(@Valid @RequestBody LoginRequestDTO request) {
        return ResponseEntity.ok(authService.autenticar(request));
    }

    @GetMapping("/me")
    @Operation(summary = "Consultar usuário autenticado", description = "Valida o token Bearer atual e retorna o perfil do usuário autenticado.")
    public ResponseEntity<LoginResponseDTO> me(Authentication authentication) {
        return ResponseEntity.ok(authService.obterUsuarioAutenticado(authentication.getName()));
    }
}
