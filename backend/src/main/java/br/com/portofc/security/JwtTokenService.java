package br.com.portofc.security;

import br.com.portofc.config.SecurityProperties;
import br.com.portofc.model.UsuarioSistema;
import br.com.portofc.model.enums.PerfilUsuario;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class JwtTokenService {

    private static final Logger log = LoggerFactory.getLogger(JwtTokenService.class);
    private static final String HMAC_ALGORITHM = "HmacSHA256";
    private static final int MIN_SECRET_BYTES = 32;
    private static final Base64.Encoder URL_ENCODER = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder URL_DECODER = Base64.getUrlDecoder();

    private final SecurityProperties securityProperties;
    private final ObjectMapper objectMapper;

    private byte[] signingKeyBytes;

    @PostConstruct
    void initKey() {
        String configured = securityProperties.getJwtSecret();
        if (configured != null && !configured.isBlank()) {
            byte[] bytes = configured.trim().getBytes(StandardCharsets.UTF_8);
            if (bytes.length < MIN_SECRET_BYTES) {
                throw new IllegalStateException(
                        "JWT_SECRET configurado possui menos de 32 bytes. Defina uma chave forte."
                );
            }
            this.signingKeyBytes = bytes;
            return;
        }

        if (securityProperties.isRequireConfiguredSecret()) {
            throw new IllegalStateException(
                    "JWT_SECRET obrigatorio nao configurado no ambiente de producao."
            );
        }

        // Em dev/test local sem JWT_SECRET definido, gera chave efemera segura em memoria
        byte[] ephemeral = new byte[48];
        new SecureRandom().nextBytes(ephemeral);
        this.signingKeyBytes = ephemeral;
        log.info("Chave JWT efemera gerada em memoria para ambiente nao-produtivo.");
    }

    public String generateToken(UsuarioSistema usuario) {
        try {
            long now = Instant.now().getEpochSecond();
            long exp = now + Math.max(300L, securityProperties.getJwtExpirationSeconds());

            Map<String, Object> header = Map.of("alg", "HS256", "typ", "JWT");
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("sub", usuario.getEmail());
            payload.put("uid", usuario.getId());
            payload.put("role", usuario.getPerfil().name());
            payload.put("iat", now);
            payload.put("exp", exp);

            String encodedHeader = URL_ENCODER.encodeToString(objectMapper.writeValueAsBytes(header));
            String encodedPayload = URL_ENCODER.encodeToString(objectMapper.writeValueAsBytes(payload));
            String signingInput = encodedHeader + "." + encodedPayload;
            String signature = URL_ENCODER.encodeToString(hmacSha256(signingInput));

            return signingInput + "." + signature;
        } catch (Exception ex) {
            throw new IllegalStateException("Falha ao emitir token JWT.", ex);
        }
    }

    public Optional<AuthenticatedPrincipal> parseAndValidate(String token) {
        if (token == null || token.isBlank()) {
            return Optional.empty();
        }
        String[] parts = token.split("\\.");
        if (parts.length != 3) {
            return Optional.empty();
        }

        try {
            String signingInput = parts[0] + "." + parts[1];
            byte[] expectedSignature = hmacSha256(signingInput);
            byte[] providedSignature = URL_DECODER.decode(parts[2]);
            if (!MessageDigest.isEqual(expectedSignature, providedSignature)) {
                return Optional.empty();
            }

            byte[] payloadBytes = URL_DECODER.decode(parts[1]);
            @SuppressWarnings("unchecked")
            Map<String, Object> claims = objectMapper.readValue(payloadBytes, Map.class);

            Object expObj = claims.get("exp");
            Object subObj = claims.get("sub");
            Object uidObj = claims.get("uid");
            Object roleObj = claims.get("role");

            if (!(expObj instanceof Number expNum) || !(subObj instanceof String email)
                    || !(uidObj instanceof Number uidNum) || !(roleObj instanceof String roleName)) {
                return Optional.empty();
            }

            if (Instant.now().getEpochSecond() >= expNum.longValue()) {
                return Optional.empty();
            }

            PerfilUsuario perfil = PerfilUsuario.valueOf(roleName);
            return Optional.of(new AuthenticatedPrincipal(uidNum.longValue(), email, perfil));
        } catch (Exception ex) {
            return Optional.empty();
        }
    }

    private byte[] hmacSha256(String data) throws Exception {
        Mac mac = Mac.getInstance(HMAC_ALGORITHM);
        mac.init(new SecretKeySpec(signingKeyBytes, HMAC_ALGORITHM));
        return mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
    }

    public record AuthenticatedPrincipal(Long userId, String email, PerfilUsuario perfil) {
    }
}
