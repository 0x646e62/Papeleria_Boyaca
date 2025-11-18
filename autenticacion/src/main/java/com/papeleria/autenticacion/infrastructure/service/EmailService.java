package com.papeleria.autenticacion.infrastructure.service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    /**
     * Envía un correo de bienvenida de manera asíncrona.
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
                "Ya puedes iniciar sesión y explorar todos nuestros productos y servicios.\n\n" +
                "Atentamente,\n" +
                "Equipo Papelería Boyacá ✨"
            );
            mailSender.send(message);
            System.out.println("✅ [EMAIL] Correo enviado correctamente a " + to);
        } catch (Exception e) {
            System.err.println("⚠️ [EMAIL] Error al enviar correo a " + to + ": " + e.getMessage());
        }
    }

    /**
     * Envía un correo genérico (puedes usarlo para recuperación u otras notificaciones).
     */
    @Async
    public void sendEmail(String to, String subject, String body) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setTo(to);
            msg.setSubject(subject);
            msg.setText(body);
            mailSender.send(msg);
            System.out.println("✅ [EMAIL] " + subject + " enviado a " + to);
        } catch (Exception e) {
            System.err.println("⚠️ [EMAIL] Error enviando correo a " + to + ": " + e.getMessage());
        }
    }
}
