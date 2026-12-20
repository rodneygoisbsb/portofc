package br.com.portofc.controller;

import br.com.portofc.dto.InscricoesConfigResponseDTO;
import br.com.portofc.dto.PreCadastroRequestDTO;
import br.com.portofc.dto.PreCadastroResponseDTO;
import br.com.portofc.service.PreCadastroService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/publico")
@RequiredArgsConstructor
@Tag(name = "Pré-Cadastro Público", description = "Configuração pública de inscrições e envio de pré-cadastro / lista de interesse do PORTO FC.")
public class PreCadastroPublicoController {

    private final PreCadastroService preCadastroService;

    @GetMapping("/inscricoes/config")
    @Operation(
            summary = "Consultar configuração pública de inscrições",
            description = "Retorna o modo vigente (LISTA_INTERESSE ou PRE_INSCRICAO), se a coleta está habilitada, as categorias disponíveis e a versão vigente da Política de Privacidade."
    )
    @ApiResponse(responseCode = "200", description = "Configuração retornada com sucesso")
    public ResponseEntity<InscricoesConfigResponseDTO> obterConfiguracao() {
        return ResponseEntity.ok(preCadastroService.obterConfiguracaoPublica());
    }

    @PostMapping("/pre-cadastros")
    @Operation(
            summary = "Registrar pré-cadastro ou lista de interesse",
            description = "Persiste um novo pré-cadastro com idempotência transacional garantida pelo cabeçalho Idempotency-Key (UUID). "
                    + "Retorna HTTP 201 Created na criação, HTTP 200 OK no reenvio idempotente com o mesmo conteúdo e HTTP 409 Conflict em conflito de idempotência ou versão desatualizada da Política de Privacidade."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Reenvio idempotente com a mesma chave e conteúdo idêntico (registro original preservado)"),
            @ApiResponse(responseCode = "201", description = "Novo pré-cadastro registrado com sucesso"),
            @ApiResponse(responseCode = "400", description = "Erro de validação nos dados informados, ausência de ciência da privacidade ou cabeçalho ausente/inválido"),
            @ApiResponse(responseCode = "409", description = "Conflito de idempotência (conteúdo diferente para a mesma chave) ou versão desatualizada da Política de Privacidade"),
            @ApiResponse(responseCode = "429", description = "Limite de requisições excedido temporariamente"),
            @ApiResponse(responseCode = "503", description = "Coleta temporariamente desabilitada"),
            @ApiResponse(responseCode = "500", description = "Erro interno padronizado sem exposição de dados pessoais")
    })
    public ResponseEntity<PreCadastroResponseDTO> registrar(
            @Parameter(description = "Chave UUID única para garantia de idempotência", required = true)
            @RequestHeader("Idempotency-Key") UUID idempotencyKey,
            @Valid @RequestBody PreCadastroRequestDTO request
    ) {
        PreCadastroService.RegistroPreCadastroResult resultado =
                preCadastroService.registrarPreCadastro(idempotencyKey, request);
        HttpStatus status = resultado.criado() ? HttpStatus.CREATED : HttpStatus.OK;
        return ResponseEntity.status(status).body(resultado.response());
    }
}
