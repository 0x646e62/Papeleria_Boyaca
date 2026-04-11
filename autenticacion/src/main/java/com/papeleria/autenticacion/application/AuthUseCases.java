package com.papeleria.autenticacion.application;

import com.papeleria.autenticacion.domain.model.Usuario;

public interface AuthUseCases {

    String login(String email, String password);

    void register(Usuario usuario);

    boolean validateToken(String token);
}