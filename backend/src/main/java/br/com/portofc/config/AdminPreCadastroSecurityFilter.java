package br.com.portofc.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Bloqueia integralmente o acesso HTTP aos endpoints administrativos de pre-cadastro
 * enquanto a infraestrutura real de autenticacao e autorizacao (Spring Security)
 * nao estiver implementada e validada no servidor.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
@RequiredArgsConstructor
public class AdminPreCadastroSecurityFilter extends OncePerRequestFilter {

    private static final String ADMIN_PRE_CADASTROS_PREFIX = "/api/admin/pre-cadastros";

    private final ObjectMapper objectMapper;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String uri = request.getRequestURI();
        return uri == null
                || (!uri.equals(ADMIN_PRE_CADASTROS_PREFIX)
                && !uri.startsWith(ADMIN_PRE_CADASTROS_PREFIX + "/"));
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        response.setStatus(HttpStatus.UNAUTHORIZED.value());
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("timestamp", OffsetDateTime.now(ZoneOffset.UTC));
        body.put("status", HttpStatus.UNAUTHORIZED.value());
        body.put("code", "NAO_AUTORIZADO");
        body.put("error", HttpStatus.UNAUTHORIZED.getReasonPhrase());
        body.put("message", "Acesso administrativo não autorizado: autenticação e autorização reais no servidor ainda pendentes.");

        objectMapper.writeValue(response.getWriter(), body);
    }
}
