package com.example.SIST25.pi.repository;

import com.example.SIST25.pi.model.Cadastro;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CadastroRepository extends JpaRepository<Cadastro, Long> {
    List<Cadastro> findByAtivoTrueOrderByIdDesc();
    Optional<Cadastro> findByIdAndAtivoTrue(Long id);
}
