package com.papeleria.autenticacion.application;

import com.papeleria.autenticacion.domain.model.Usuario;
import java.util.Optional;

public interface AuthUseCases {
    Optional<String> login(String email, String password);
    Optional<Usuario> register(Usuario usuario);
    boolean validateToken(String token);
}
