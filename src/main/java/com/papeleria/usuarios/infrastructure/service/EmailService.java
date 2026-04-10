package com.papeleria.usuarios.infrastructure.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    /**
     * 📧 Correo de bienvenida
     */
    @Async
    public void sendWelcomeEmail(String to, String nombre) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject("🎉 Bienvenido a Papelería Boyacá");
            message.setText(
                    "Hola " + nombre + ",\n\n" +
                    "Tu cuenta ha sido creada con éxito en Papelería Boyacá.\n" +
                    "Ya puedes iniciar sesión y explorar nuestros productos.\n\n" +
                    "Equipo Papelería Boyacá ✨"
            );

            mailSender.send(message);
            log.info("📨 Correo de bienvenida enviado a {}", to);

        } catch (Exception e) {
            log.error("⚠️ Error enviando correo a {}", to, e);
        }
    }

    /**
     * 📧 Correo genérico
     */
    @Async
    public void sendEmail(String to, String subject, String body) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setTo(to);
            msg.setSubject(subject);
            msg.setText(body);

            mailSender.send(msg);
            log.info("📨 Email '{}' enviado a {}", subject, to);

        } catch (Exception e) {
            log.error("⚠️ Error enviando correo a {}", to, e);
        }
    }
}