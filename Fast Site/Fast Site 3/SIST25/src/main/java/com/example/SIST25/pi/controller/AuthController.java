package com.example.SIST25.pi.controller;

import com.example.SIST25.pi.dto.LoginRequest;
import com.example.SIST25.pi.dto.UsuarioRegistroRequest;
import com.example.SIST25.pi.model.Usuario;
import com.example.SIST25.pi.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        return authService.autenticar(request)
                .<ResponseEntity<?>>map(user -> ResponseEntity.ok(Map.of(
                        "mensagem", "Login realizado com sucesso!",
                        "id", user.getId(),
                        "nome", user.getNome(),
                        "usuario", user.getUsername()
                )))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("erro", "Usuário ou senha incorretos.")));
    }

    @PostMapping("/usuarios")
    public ResponseEntity<?> criarUsuario(@RequestBody UsuarioRegistroRequest request) {
        try {
            Usuario criado = authService.registrarUsuario(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                    "mensagem", "Usuário criado com senha encriptada (BCrypt).",
                    "id", criado.getId(),
                    "usuario", criado.getUsername()
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("erro", e.getMessage()));
        }
    }
}
