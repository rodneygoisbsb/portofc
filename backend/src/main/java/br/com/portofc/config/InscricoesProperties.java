package br.com.portofc.config;

import br.com.portofc.model.enums.TipoPreCadastro;
import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "app.inscricoes")
@Getter
@Setter
public class InscricoesProperties {

    private boolean habilitado = false;
    private TipoPreCadastro modo = TipoPreCadastro.LISTA_INTERESSE;
    private String versaoPoliticaPrivacidade = "1.0-minuta";
    private RateLimit rateLimit = new RateLimit();

    @Getter
    @Setter
    public static class RateLimit {
        private boolean enabled = true;
        private int maxRequests = 10;
        private int windowSeconds = 60;
    }
}
