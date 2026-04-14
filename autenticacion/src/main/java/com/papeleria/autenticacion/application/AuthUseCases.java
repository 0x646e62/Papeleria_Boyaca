package com.papeleria.autenticacion.application;

import com.papeleria.autenticacion.domain.model.Usuario;
import com.papeleria.autenticacion.infrastructure.web.dto.LoginResponse;

public interface AuthUseCases {

    LoginResponse login(String email, String password);

    void register(Usuario usuario);

    boolean validateToken(String token);
}