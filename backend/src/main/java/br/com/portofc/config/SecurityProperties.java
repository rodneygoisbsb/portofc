package br.com.portofc.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "app.security")
@Getter
@Setter
public class SecurityProperties {

    /**
     * Segredo HMAC-SHA256 para assinatura de tokens JWT.
     * Em producao (requireConfiguredSecret=true), deve ser fornecido via JWT_SECRET (>= 32 chars).
     */
    private String jwtSecret;
    private long jwtExpirationSeconds = 28_800L; // 8 horas
    private boolean requireConfiguredSecret = false;
}
