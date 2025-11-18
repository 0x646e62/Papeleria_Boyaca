package com.papeleria.autenticacion.infrastructure.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import io.jsonwebtoken.Claims;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtils jwtUtils;

    public JwtAuthenticationFilter(JwtUtils jwtUtils) {
        this.jwtUtils = jwtUtils;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        final String authHeader = request.getHeader("Authorization");

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        final String token = authHeader.substring(7);

        try {
            if (jwtUtils.validateJwtToken(token)) {
                Claims claims = jwtUtils.getAllClaimsFromToken(token);

                String email = claims.getSubject();
                String role = claims.get("role", String.class); // 👈 lo agregamos en el JWT

                if (email != null && role != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                    // Crear autoridad basada en el rol (Spring requiere el prefijo "ROLE_")
                    var authorities = List.of(new SimpleGrantedAuthority("ROLE_" + role.toUpperCase()));

                    var authentication = new UsernamePasswordAuthenticationToken(
                            email, null, authorities
                    );
                    authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                    SecurityContextHolder.getContext().setAuthentication(authentication);
                    System.out.printf("✅ [AuthFilter] Usuario %s autenticado con rol %s%n", email, role);
                }
            }
        } catch (Exception ex) {
            System.err.println("❌ [AuthFilter] JWT inválido: " + ex.getMessage());
        }

        filterChain.doFilter(request, response);
    }
}
