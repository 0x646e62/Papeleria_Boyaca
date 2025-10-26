package com.papeleria.usuarios.application.usecase;

import com.papeleria.usuarios.domain.model.Usuario;
import com.papeleria.usuarios.domain.ports.UsuarioRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ListUsuariosUseCase {

    private final UsuarioRepository repository;

    public ListUsuariosUseCase(UsuarioRepository repository) {
        this.repository = repository;
    }

    public List<Usuario> execute() {
        return repository.findAll();
    }
}
