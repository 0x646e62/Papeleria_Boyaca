package com.papeleria.autenticacion;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import jakarta.annotation.PostConstruct;

@SpringBootApplication
public class AutenticacionApplication {

	public static void main(String[] args) {
		SpringApplication.run(AutenticacionApplication.class, args);
	}

	@PostConstruct
	public void showActiveProfile() {
		String env = System.getenv("SPRING_PROFILES_ACTIVE");
		System.out.println("🌍 Entorno activo: " + (env != null ? env : "default"));
	}

}
