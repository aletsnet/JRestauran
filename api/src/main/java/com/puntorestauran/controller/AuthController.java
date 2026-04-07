package com.puntorestauran.controller;

import com.puntorestauran.dto.ApiResponse;
import com.puntorestauran.dto.LoginRequest;
import com.puntorestauran.dto.LoginResponse;
import com.puntorestauran.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    
    private final AuthService authService;
    
    public AuthController(AuthService authService) {
        this.authService = authService;
    }
    
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@RequestBody LoginRequest request) {
        try {
            Map<String, Object> result = authService.login(request.getUsername(), request.getPassword());
            LoginResponse response = new LoginResponse(
                    (String) result.get("token"),
                    (String) result.get("userId"),
                    (String) result.get("username"),
                    (String) result.get("role"),
                    (Long) result.get("expiresIn")
            );
            return ResponseEntity.ok(ApiResponse.success("Login exitoso", response));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
    
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(HttpServletRequest request) {
        String token = extractToken(request);
        authService.logout(token);
        return ResponseEntity.ok(ApiResponse.success("Sesión cerrada exitosamente", null));
    }
    
    @GetMapping("/validate")
    public ResponseEntity<ApiResponse<Map<String, Object>>> validate(HttpServletRequest request) {
        String token = extractToken(request);
        boolean valid = authService.validateToken(token);
        
        Map<String, Object> result = Map.of(
                "valid", valid,
                "userId", valid ? authService.getUserIdFromToken(token) : ""
        );
        
        if (valid) {
            return ResponseEntity.ok(ApiResponse.success("Token válido", result));
        } else {
            return ResponseEntity.status(401).body(ApiResponse.error("Token inválido o expirado", result));
        }
    }
    
    private String extractToken(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return "";
    }
}
