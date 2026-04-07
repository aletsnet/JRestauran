package com.puntorestauran.controller;

import com.puntorestauran.dto.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class RoutesController {
    
    private final List<RouteInfo> routes = new ArrayList<>();
    
    public RoutesController() {
        registerRoute("GET", "/api/health", "Verificar estado de la API");
        registerRoute("GET", "/api/ping", "Verificar conectividad");
        registerRoute("GET", "/api/routes", "Listar todas las rutas disponibles");
        
        registerRoute("POST", "/api/auth/login", "Iniciar sesión");
        registerRoute("POST", "/api/auth/logout", "Cerrar sesión");
        registerRoute("GET", "/api/auth/validate", "Validar token de sesión");
        
        registerRoute("GET", "/api/schema", "Obtener esquema JSON");
        registerRoute("POST", "/api/schema/generate", "Generar esquema JSON desde SQL");
        registerRoute("PUT", "/api/schema", "Actualizar esquema JSON");
        registerRoute("POST", "/api/schema/upload", "Cargar esquema JSON desde archivo");
        registerRoute("GET", "/api/schema/validate", "Validar estructura de BD");
        registerRoute("GET", "/api/schema/tables", "Listar tablas del esquema");
        registerRoute("GET", "/api/schema/tables/{name}", "Obtener estructura de tabla");
        
        registerRoute("GET", "/api/tables", "Listar tablas permitidas");
        registerRoute("GET", "/api/tables/{table}", "Obtener datos de tabla (con paginación)");
        registerRoute("GET", "/api/tables/{table}/columns", "Obtener columnas de tabla");
        registerRoute("GET", "/api/tables/{table}/{id}", "Obtener registro por ID");
        registerRoute("POST", "/api/tables/{table}", "Crear nuevo registro");
        registerRoute("PUT", "/api/tables/{table}/{id}", "Actualizar registro");
        registerRoute("DELETE", "/api/tables/{table}/{id}", "Eliminar registro");
    }
    
    private void registerRoute(String method, String path, String description) {
        routes.add(new RouteInfo(method, path, description));
    }
    
    @GetMapping("/routes")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRoutes() {
        Map<String, Object> result = new LinkedHashMap<>();
        
        Map<String, List<RouteInfo>> grouped = routes.stream()
                .collect(Collectors.groupingBy(RouteInfo::getGroup));
        
        result.put("total", routes.size());
        result.put("routes", grouped);
        
        return ResponseEntity.ok(ApiResponse.success(result));
    }
    
    public static class RouteInfo {
        private String method;
        private String path;
        private String description;
        private String group;
        
        public RouteInfo(String method, String path, String description) {
            this.method = method;
            this.path = path;
            this.description = description;
            this.group = extractGroup(path);
        }
        
        private String extractGroup(String path) {
            String[] parts = path.split("/");
            if (parts.length >= 3) {
                return "/" + parts[2];
            }
            return "/";
        }
        
        public String getMethod() { return method; }
        public String getPath() { return path; }
        public String getDescription() { return description; }
        public String getGroup() { return group; }
    }
}
