package com.example.SIST25.pi.service;

import com.example.SIST25.pi.dto.LoginRequest;
import com.example.SIST25.pi.dto.UsuarioRegistroRequest;
import com.example.SIST25.pi.model.Usuario;
import com.example.SIST25.pi.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Optional<Usuario> autenticar(LoginRequest request) {
        if (request.getUsuario() == null || request.getSenha() == null) {
            return Optional.empty();
        }
        return usuarioRepository.findByUsername(request.getUsuario().trim())
                .filter(user -> passwordEncoder.matches(request.getSenha(), user.getSenha()));
    }

    public Usuario registrarUsuario(UsuarioRegistroRequest request) {
        if (usuarioRepository.findByUsername(request.getUsuario().trim()).isPresent()) {
            throw new IllegalArgumentException("Nome de usuário já cadastrado.");
        }
        Usuario novo = new Usuario();
        novo.setNome(request.getNome().trim());
        novo.setUsername(request.getUsuario().trim());
        novo.setSenha(passwordEncoder.encode(request.getSenha()));
        return usuarioRepository.save(novo);
    }
}
