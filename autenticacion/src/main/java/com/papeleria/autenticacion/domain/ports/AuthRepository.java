package com.papeleria.autenticacion.domain.ports;

import com.papeleria.autenticacion.domain.model.Usuario;
import java.util.Optional;

public interface AuthRepository {

    Optional<String> login(String email, String password);

    Optional<String> register(Usuario usuario); 

    boolean validateToken(String token);
}