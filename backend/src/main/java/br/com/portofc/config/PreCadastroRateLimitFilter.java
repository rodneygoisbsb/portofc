package br.com.portofc.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Limitacao de requisicoes (sliding window em memoria por IP) para POST /api/publico/pre-cadastros.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
@RequiredArgsConstructor
public class PreCadastroRateLimitFilter extends OncePerRequestFilter {

    private static final String PRE_CADASTROS_PATH = "/api/publico/pre-cadastros";

    private final InscricoesProperties inscricoesProperties;
    private final ObjectMapper objectMapper;
    private final Map<String, Deque<Instant>> historicoPorCliente = new ConcurrentHashMap<>();

    public void limparRegistros() {
        historicoPorCliente.clear();
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        if (!inscricoesProperties.getRateLimit().isEnabled()) {
            return true;
        }
        if (!HttpMethod.POST.matches(request.getMethod())) {
            return true;
        }
        String uri = request.getRequestURI();
        return uri == null || !uri.equals(PRE_CADASTROS_PATH);
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        int maxRequests = Math.max(1, inscricoesProperties.getRateLimit().getMaxRequests());
        int windowSeconds = Math.max(1, inscricoesProperties.getRateLimit().getWindowSeconds());

        String clientKey = extrairChaveCliente(request);
        Instant agora = Instant.now();
        Instant limiteJanela = agora.minusSeconds(windowSeconds);

        Deque<Instant> timestamps = historicoPorCliente.computeIfAbsent(clientKey, k -> new ArrayDeque<>());
        boolean permitido;
        long retryAfterSeconds = windowSeconds;

        synchronized (timestamps) {
            while (!timestamps.isEmpty() && timestamps.peekFirst().isBefore(limiteJanela)) {
                timestamps.pollFirst();
            }
            if (timestamps.size() < maxRequests) {
                timestamps.addLast(agora);
                permitido = true;
            } else {
                permitido = false;
                Instant maisAntigo = timestamps.peekFirst();
                if (maisAntigo != null) {
                    long restante = maisAntigo.plusSeconds(windowSeconds).getEpochSecond() - agora.getEpochSecond();
                    retryAfterSeconds = Math.max(1, restante);
                }
            }
        }

        if (!permitido) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setHeader("Retry-After", String.valueOf(retryAfterSeconds));
            response.setCharacterEncoding(StandardCharsets.UTF_8.name());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);

            Map<String, Object> body = new LinkedHashMap<>();
            body.put("timestamp", OffsetDateTime.now(ZoneOffset.UTC));
            body.put("status", HttpStatus.TOO_MANY_REQUESTS.value());
            body.put("code", "MUITAS_REQUISICOES");
            body.put("error", HttpStatus.TOO_MANY_REQUESTS.getReasonPhrase());
            body.put("message", "Muitas tentativas em um curto intervalo. Aguarde alguns instantes antes de tentar novamente.");
            objectMapper.writeValue(response.getWriter(), body);
            return;
        }

        filterChain.doFilter(request, response);
    }

    private String extrairChaveCliente(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            int comma = forwarded.indexOf(',');
            return (comma >= 0 ? forwarded.substring(0, comma) : forwarded).trim();
        }
        String remote = request.getRemoteAddr();
        return remote != null ? remote : "unknown";
    }
}
