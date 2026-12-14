package com.example.SIST25.pi.service;

import com.example.SIST25.pi.model.Cadastro;
import com.example.SIST25.pi.repository.CadastroRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CadastroService {

    private final CadastroRepository cadastroRepository;

    public CadastroService(CadastroRepository cadastroRepository) {
        this.cadastroRepository = cadastroRepository;
    }

    public Cadastro salvar(Cadastro cadastro) {
        cadastro.setId(null);
        cadastro.setAtivo(true);
        return cadastroRepository.save(cadastro);
    }

    public List<Cadastro> listarTodos() {
        return cadastroRepository.findByAtivoTrueOrderByIdDesc();
    }

    public Optional<Cadastro> buscarPorId(Long id) {
        return cadastroRepository.findByIdAndAtivoTrue(id);
    }

    public boolean inativar(Long id) {
        return cadastroRepository.findByIdAndAtivoTrue(id).map(cadastro -> {
            cadastro.setAtivo(false);
            cadastroRepository.save(cadastro);
            return true;
        }).orElse(false);
    }
}
