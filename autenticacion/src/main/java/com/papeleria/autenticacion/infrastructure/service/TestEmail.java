package com.papeleria.autenticacion.infrastructure.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

@Component
public class TestEmail implements CommandLineRunner {

    @Autowired
    private JavaMailSender mailSender;

    @Override
    public void run(String... args) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setTo("lauritayuliethalbino@gmail.com");
            msg.setSubject("📨 Test SMTP Papelería Boyacá");
            msg.setText("✅ Si ves este mensaje, Gmail SMTP funciona correctamente.");
            mailSender.send(msg);
            System.out.println("✅ Correo enviado correctamente con Gmail SMTP.");
        } catch (Exception e) {
            System.err.println("❌ Error enviando correo: " + e.getMessage());
        }
    }
}
