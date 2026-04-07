package com.puntorestauran.service;

import com.puntorestauran.dto.SchemaJson;
import com.puntorestauran.model.Session;
import com.puntorestauran.model.User;
import com.puntorestauran.repository.SessionRepository;
import com.puntorestauran.repository.UserRepository;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import jakarta.annotation.PostConstruct;
import java.nio.charset.StandardCharsets;
import javax.crypto.SecretKey;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class AuthService {
    
    @Value("${jwt.secret}")
    private String jwtSecret;
    
    @Value("${jwt.expiration:604800000}")
    private long jwtExpiration;
    
    private final UserRepository userRepository;
    private final SessionRepository sessionRepository;
    private final PasswordEncoder passwordEncoder;
    private final SchemaService schemaService;
    private SecretKey signingKey;
    
    public AuthService(UserRepository userRepository, SessionRepository sessionRepository, 
                       PasswordEncoder passwordEncoder, SchemaService schemaService) {
        this.userRepository = userRepository;
        this.sessionRepository = sessionRepository;
        this.passwordEncoder = passwordEncoder;
        this.schemaService = schemaService;
    }
    
    @PostConstruct
    public void init() {
        this.signingKey = Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
        createDefaultAdminIfNeeded();
    }
    
    private void createDefaultAdminIfNeeded() {
        if (userRepository.count() == 0) {
            User admin = new User();
            admin.setId(UUID.randomUUID().toString());
            admin.setName("admin");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setPinHash(passwordEncoder.encode("1234"));
            admin.setRole("ADMIN");
            admin.setActive(1);
            admin.setCreatedAt(LocalDateTime.now().toString());
            admin.setUpdatedAt(LocalDateTime.now().toString());
            userRepository.save(admin);
        }
    }
    
    @Transactional
    public Map<String, Object> login(String username, String password) {
        Optional<User> userOpt = userRepository.findByName(username);
        
        if (userOpt.isEmpty()) {
            throw new RuntimeException("Usuario no encontrado");
        }
        
        User user = userOpt.get();
        if (user.getActive() != 1) {
            throw new RuntimeException("Usuario inactivo");
        }
        
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Contraseña incorrecta");
        }
        
        String token = generateToken(user);
        
        Session session = new Session();
        session.setId(UUID.randomUUID().toString());
        session.setUserId(user.getId());
        session.setToken(token);
        session.setCreatedAt(LocalDateTime.now());
        session.setLastActivity(LocalDateTime.now());
        session.setExpiresAt(LocalDateTime.now().plusDays(7));
        session.setActive(true);
        sessionRepository.save(session);
        
        user.setLastActivity(LocalDateTime.now());
        userRepository.save(user);
        
        Map<String, Object> result = new HashMap<>();
        result.put("token", token);
        result.put("userId", user.getId());
        result.put("username", user.getName());
        result.put("role", user.getRole());
        result.put("expiresIn", jwtExpiration);
        
        return result;
    }
    
    private String generateToken(User user) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", user.getId());
        claims.put("username", user.getName());
        claims.put("role", user.getRole());
        
        return Jwts.builder()
                .setClaims(claims)
                .setSubject(user.getName())
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + jwtExpiration))
                .signWith(signingKey)
                .compact();
    }
    
    @Transactional
    public void logout(String token) {
        Optional<Session> sessionOpt = sessionRepository.findByTokenAndActiveTrue(token);
        if (sessionOpt.isPresent()) {
            Session session = sessionOpt.get();
            session.setActive(false);
            sessionRepository.save(session);
        }
    }
    
    @Transactional
    public boolean validateToken(String token) {
        try {
            var parser = Jwts.parser().verifyWith(signingKey).build();
            parser.parseSignedClaims(token);
            
            Optional<Session> sessionOpt = sessionRepository.findByTokenAndActiveTrue(token);
            if (sessionOpt.isEmpty()) {
                return false;
            }
            
            Session session = sessionOpt.get();
            if (session.getExpiresAt().isBefore(LocalDateTime.now())) {
                session.setActive(false);
                sessionRepository.save(session);
                return false;
            }
            
            if (session.getLastActivity().plusDays(7).isBefore(LocalDateTime.now())) {
                session.setActive(false);
                sessionRepository.save(session);
                return false;
            }
            
            session.setLastActivity(LocalDateTime.now());
            sessionRepository.save(session);
            
            return true;
        } catch (Exception e) {
            return false;
        }
    }
    
    @Transactional
    public void cleanupExpiredSessions() {
        sessionRepository.deactivateInactiveSessions(LocalDateTime.now().minusDays(7));
    }
    
    public String getUserIdFromToken(String token) {
        try {
            var parser = Jwts.parser().verifyWith(signingKey).build();
            var claims = parser.parseSignedClaims(token).getPayload();
            return claims.get("userId", String.class);
        } catch (Exception e) {
            return null;
        }
    }
}
