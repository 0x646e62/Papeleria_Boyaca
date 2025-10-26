package com.papeleria.usuarios.infrastructure.repository;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "roles", schema = "roles_service")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RolEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String name;
}
