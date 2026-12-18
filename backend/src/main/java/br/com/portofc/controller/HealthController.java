package br.com.portofc.controller;

import br.com.portofc.service.HealthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
@RequiredArgsConstructor
@Tag(name = "Health Check", description = "Verificação de disponibilidade da aplicação e conectividade com o banco de dados.")
public class HealthController {

    private final HealthService healthService;

    @GetMapping
    @Operation(
            summary = "Verificar disponibilidade do backend e do PostgreSQL",
            description = "Retorna HTTP 200 quando aplicação e banco de dados estão disponíveis, ou HTTP 503 quando o banco está indisponível. Não expõe credenciais nem dados internos."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Aplicação e banco de dados disponíveis"),
            @ApiResponse(responseCode = "503", description = "Banco de dados indisponível")
    })
    public ResponseEntity<Map<String, Object>> checkHealth() {
        boolean databaseUp = healthService.isDatabaseAvailable();

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", databaseUp ? "UP" : "DOWN");
        body.put("database", databaseUp ? "UP" : "DOWN");
        body.put("timestamp", OffsetDateTime.now(ZoneOffset.UTC));

        HttpStatus httpStatus = databaseUp ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE;
        return ResponseEntity.status(httpStatus)
                .cacheControl(CacheControl.noStore())
                .body(body);
    }
}
