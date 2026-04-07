package com.puntorestauran.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Data
public class User {
    @Id
    private String id;
    
    @Column(nullable = false)
    private String name;
    
    @Column(name = "pin_hash", nullable = false)
    private String pinHash;
    
    private String password;
    private String email;
    
    @Column(nullable = false)
    private String role;
    
    @Column(nullable = false)
    private Integer active = 1;
    
    @Column(name = "created_at", nullable = false)
    private String createdAt;
    
    @Column(name = "updated_at", nullable = false)
    private String updatedAt;
    
    @Column(name = "last_activity")
    private LocalDateTime lastActivity;
}
