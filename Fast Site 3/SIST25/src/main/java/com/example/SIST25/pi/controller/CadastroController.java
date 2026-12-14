package com.example.SIST25.pi.controller;

import com.example.SIST25.pi.model.Cadastro;
import com.example.SIST25.pi.service.CadastroService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cadastros")
public class CadastroController {

    private final CadastroService cadastroService;

    public CadastroController(CadastroService cadastroService) {
        this.cadastroService = cadastroService;
    }

    @PostMapping
    public ResponseEntity<?> criar(@Valid @RequestBody Cadastro cadastro) {
        Cadastro salvo = cadastroService.salvar(cadastro);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "mensagem", "Cadastro realizado com sucesso!",
                "dados", salvo
        ));
    }

    @GetMapping
    public ResponseEntity<List<Cadastro>> listar() {
        return ResponseEntity.ok(cadastroService.listarTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> buscarPorId(@PathVariable Long id) {
        return cadastroService.buscarPorId(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("erro", "Cadastro não encontrado para o ID: " + id)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> inativar(@PathVariable Long id) {
        if (cadastroService.inativar(id)) {
            return ResponseEntity.ok(Map.of("mensagem", "Cadastro inativado com sucesso."));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("erro", "Cadastro não encontrado."));
    }
}
