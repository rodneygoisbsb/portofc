package br.com.portofc.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingRequestHeaderException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleNotFound(ResourceNotFoundException ex) {
        return buildResponse(HttpStatus.NOT_FOUND, "RECURSO_NAO_ENCONTRADO", ex.getMessage(), null);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationExceptions(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new LinkedHashMap<>();
        for (FieldError fieldError : ex.getBindingResult().getFieldErrors()) {
            errors.putIfAbsent(fieldError.getField(), fieldError.getDefaultMessage());
        }
        return buildResponse(HttpStatus.BAD_REQUEST, "ERRO_VALIDACAO", "Verifique os dados informados.", errors);
    }

    @ExceptionHandler(BusinessValidationException.class)
    public ResponseEntity<Map<String, Object>> handleBusinessValidation(BusinessValidationException ex) {
        Map<String, String> errors = ex.getFieldErrors().isEmpty() ? null : ex.getFieldErrors();
        return buildResponse(HttpStatus.BAD_REQUEST, "ERRO_VALIDACAO", ex.getMessage(), errors);
    }

    @ExceptionHandler(MissingRequestHeaderException.class)
    public ResponseEntity<Map<String, Object>> handleMissingHeader(MissingRequestHeaderException ex) {
        Map<String, String> errors = Map.of(ex.getHeaderName(), "Cabeçalho obrigatório ausente.");
        return buildResponse(HttpStatus.BAD_REQUEST, "CABECALHO_OBRIGATORIO", "Cabeçalho obrigatório ausente.", errors);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, Object>> handleTypeMismatch(MethodArgumentTypeMismatchException ex) {
        String field = ex.getName() != null ? ex.getName() : "parametro";
        Map<String, String> errors = Map.of(field, "Valor em formato inválido.");
        return buildResponse(HttpStatus.BAD_REQUEST, "FORMATO_INVALIDO", "Parâmetro ou cabeçalho em formato inválido.", errors);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> handleUnreadableBody(HttpMessageNotReadableException ex) {
        return buildResponse(HttpStatus.BAD_REQUEST, "CORPO_INVALIDO", "Corpo da requisição inválido ou com valores incompatíveis.", null);
    }

    @ExceptionHandler(IdempotencyConflictException.class)
    public ResponseEntity<Map<String, Object>> handleIdempotencyConflict(IdempotencyConflictException ex) {
        return buildResponse(HttpStatus.CONFLICT, "CONFLITO_IDEMPOTENCIA", ex.getMessage(), null);
    }

    @ExceptionHandler(VersaoPoliticaDesatualizadaException.class)
    public ResponseEntity<Map<String, Object>> handleVersaoPoliticaDesatualizada(VersaoPoliticaDesatualizadaException ex) {
        return buildResponse(HttpStatus.CONFLICT, "VERSAO_POLITICA_DESATUALIZADA", ex.getMessage(), null);
    }

    @ExceptionHandler(ColetaDesabilitadaException.class)
    public ResponseEntity<Map<String, Object>> handleColetaDesabilitada(ColetaDesabilitadaException ex) {
        return buildResponse(HttpStatus.SERVICE_UNAVAILABLE, "COLETA_DESABILITADA", ex.getMessage(), null);
    }

    @ExceptionHandler(UnauthorizedAccessException.class)
    public ResponseEntity<Map<String, Object>> handleUnauthorized(UnauthorizedAccessException ex) {
        return buildResponse(HttpStatus.UNAUTHORIZED, "NAO_AUTORIZADO", ex.getMessage(), null);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneral(Exception ex) {
        // Loga apenas a classe da excecao para evitar exposicao acidental de dados pessoais
        log.error("Falha interna nao tratada: {}", ex.getClass().getSimpleName());
        return buildResponse(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "ERRO_INTERNO",
                "Não foi possível concluir a solicitação no momento. Tente novamente mais tarde.",
                null
        );
    }

    private ResponseEntity<Map<String, Object>> buildResponse(
            HttpStatus status,
            String code,
            String message,
            Map<String, String> errors
    ) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("timestamp", OffsetDateTime.now(ZoneOffset.UTC));
        body.put("status", status.value());
        body.put("code", code);
        body.put("error", status.getReasonPhrase());
        body.put("message", message);
        if (errors != null && !errors.isEmpty()) {
            body.put("errors", errors);
        }
        return ResponseEntity.status(status).body(body);
    }
}
