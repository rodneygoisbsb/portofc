package br.com.portofc.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI portoFcOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("PORTO FC — API de Pré-Cadastro e Gestão")
                        .version("1.0.0")
                        .description("API oficial do projeto social PORTO FC. "
                                + "Nesta versão 1.0 estão disponíveis os endpoints públicos de configuração "
                                + "e envio de pré-cadastro/lista de interesse. Os endpoints administrativos "
                                + "(/api/admin/pre-cadastros/**) permanecem bloqueados até a implementação "
                                + "de autenticação e autorização reais no servidor.")
                        .contact(new Contact().name("PORTO FC")));
    }
}
