package com.papeleria.usuarios.infrastructure.supabase;

public class SupabaseEmailExistsException extends RuntimeException {
    private final String existingSupabaseId;

    public SupabaseEmailExistsException(String message, String existingSupabaseId) {
        super(message);
        this.existingSupabaseId = existingSupabaseId;
    }

    public String getExistingSupabaseId() {
        return existingSupabaseId;
    }
}
