package com.puntorestauran.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.puntorestauran.dto.ApiResponse;
import com.puntorestauran.dto.SchemaJson;
import com.puntorestauran.service.SchemaService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/schema")
public class SchemaController {
    
    private final SchemaService schemaService;
    private final ObjectMapper objectMapper;
    
    public SchemaController(SchemaService schemaService) {
        this.schemaService = schemaService;
        this.objectMapper = new ObjectMapper();
        this.objectMapper.findAndRegisterModules();
    }
    
    @GetMapping
    public ResponseEntity<ApiResponse<SchemaJson>> getSchema() {
        SchemaJson schema = schemaService.getSchemaJson();
        return ResponseEntity.ok(ApiResponse.success(schema));
    }
    
    @PostMapping("/generate")
    public ResponseEntity<ApiResponse<SchemaJson>> generateSchema() {
        schemaService.generateSchemaJson();
        SchemaJson schema = schemaService.getSchemaJson();
        return ResponseEntity.ok(ApiResponse.success("Schema JSON generado exitosamente", schema));
    }
    
    @PutMapping
    public ResponseEntity<ApiResponse<SchemaJson>> updateSchema(@RequestBody SchemaJson schema) {
        schemaService.updateSchemaJson(schema);
        return ResponseEntity.ok(ApiResponse.success("Schema JSON actualizado exitosamente", schema));
    }
    
    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<SchemaJson>> uploadSchema(@RequestParam("file") MultipartFile file) {
        try {
            SchemaJson schema = objectMapper.readValue(file.getInputStream(), SchemaJson.class);
            schemaService.updateSchemaJson(schema);
            return ResponseEntity.ok(ApiResponse.success("Schema JSON cargado exitosamente", schema));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Error al cargar el archivo: " + e.getMessage()));
        }
    }
    
    @GetMapping("/validate")
    public ResponseEntity<ApiResponse<Boolean>> validateDatabase() {
        boolean valid = schemaService.validateDatabaseSchema();
        String message = valid ? "La estructura de la base de datos es válida" : "La estructura de la base de datos no es válida";
        return ResponseEntity.ok(new ApiResponse<>(valid, message, valid));
    }
    
    @GetMapping("/tables")
    public ResponseEntity<ApiResponse<java.util.List<SchemaJson.TableSchema>>> getTables() {
        SchemaJson schema = schemaService.getSchemaJson();
        return ResponseEntity.ok(ApiResponse.success(schema.getTables()));
    }
    
    @GetMapping("/tables/{tableName}")
    public ResponseEntity<ApiResponse<SchemaJson.TableSchema>> getTable(@PathVariable String tableName) {
        SchemaJson schema = schemaService.getSchemaJson();
        SchemaJson.TableSchema table = schema.getTables().stream()
                .filter(t -> t.getName().equalsIgnoreCase(tableName))
                .findFirst()
                .orElse(null);
        
        if (table == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(ApiResponse.success(table));
    }
}
