package br.com.portofc.controller;

import br.com.portofc.dto.AtualizarStatusPreCadastroRequestDTO;
import br.com.portofc.dto.PreCadastroAdminDetalheDTO;
import br.com.portofc.dto.PreCadastroHistoricoDTO;
import br.com.portofc.model.enums.CategoriaPreCadastro;
import br.com.portofc.model.enums.StatusPreCadastro;
import br.com.portofc.model.enums.TipoPreCadastro;
import br.com.portofc.service.PreCadastroAdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/pre-cadastros")
@PreAuthorize("hasAnyRole('ADMIN', 'GESTOR')")
@RequiredArgsConstructor
@Tag(name = "Pré-Cadastro Administrativo", description = "Gestão administrativa protegida por autenticação JWT e autorização ADMIN/GESTOR.")
public class PreCadastroAdminController {

    private final PreCadastroAdminService preCadastroAdminService;

    @GetMapping
    @Operation(summary = "Listar pré-cadastros com paginação e filtros")
    public ResponseEntity<Page<PreCadastroAdminDetalheDTO>> listar(
            @RequestParam(required = false) CategoriaPreCadastro categoria,
            @RequestParam(required = false) TipoPreCadastro tipo,
            @RequestParam(required = false) StatusPreCadastro status,
            @PageableDefault(size = 20) Pageable pageable
    ) {
        return ResponseEntity.ok(preCadastroAdminService.listar(categoria, tipo, status, pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consultar detalhes de um pré-cadastro")
    public ResponseEntity<PreCadastroAdminDetalheDTO> buscarPorId(@PathVariable UUID id) {
        return ResponseEntity.ok(preCadastroAdminService.buscarPorId(id));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Atualizar status de um pré-cadastro com auditoria")
    public ResponseEntity<PreCadastroAdminDetalheDTO> atualizarStatus(
            @PathVariable UUID id,
            @Valid @RequestBody AtualizarStatusPreCadastroRequestDTO request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                preCadastroAdminService.atualizarStatus(id, request.getStatus(), authentication.getName())
        );
    }

    @GetMapping("/{id}/historico")
    @Operation(summary = "Consultar histórico de transições de status")
    public ResponseEntity<List<PreCadastroHistoricoDTO>> listarHistorico(@PathVariable UUID id) {
        return ResponseEntity.ok(preCadastroAdminService.listarHistorico(id));
    }
}
