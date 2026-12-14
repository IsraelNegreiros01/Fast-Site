package com.example.SIST25.pi.config;

import com.example.SIST25.pi.model.Usuario;
import com.example.SIST25.pi.repository.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initDefaultUser(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (usuarioRepository.findByUsername("admin").isEmpty()) {
                Usuario admin = new Usuario();
                admin.setNome("Administrador Sistema");
                admin.setUsername("admin");
                admin.setSenha(passwordEncoder.encode("123456"));
                usuarioRepository.save(admin);
            }
        };
    }
}
