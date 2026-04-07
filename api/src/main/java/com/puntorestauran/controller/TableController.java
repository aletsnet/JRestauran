package com.puntorestauran.controller;

import com.puntorestauran.dto.ApiResponse;
import com.puntorestauran.dto.TableData;
import com.puntorestauran.service.TableService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tables")
public class TableController {
    
    private final TableService tableService;
    
    public TableController(TableService tableService) {
        this.tableService = tableService;
    }
    
    @GetMapping
    public ResponseEntity<ApiResponse<List<String>>> getTables() {
        List<String> tables = tableService.getAllowedTables();
        return ResponseEntity.ok(ApiResponse.success("Tablas permitidas: " + tables.size(), tables));
    }
    
    @GetMapping("/{tableName}")
    public ResponseEntity<ApiResponse<TableData>> getTableData(
            @PathVariable String tableName,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {
        try {
            TableData data = tableService.getTableData(tableName, page, size);
            return ResponseEntity.ok(ApiResponse.success(data));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
    
    @GetMapping("/{tableName}/columns")
    public ResponseEntity<ApiResponse<List<String>>> getTableColumns(@PathVariable String tableName) {
        try {
            List<String> columns = tableService.getTableColumns(tableName);
            return ResponseEntity.ok(ApiResponse.success(columns));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
    
    @GetMapping("/{tableName}/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRecord(
            @PathVariable String tableName,
            @PathVariable String id) {
        try {
            Map<String, Object> record = tableService.getRecord(tableName, id);
            return ResponseEntity.ok(ApiResponse.success(record));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(ApiResponse.error(e.getMessage()));
        }
    }
    
    @PostMapping("/{tableName}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createRecord(
            @PathVariable String tableName,
            @RequestBody Map<String, Object> data) {
        try {
            Map<String, Object> record = tableService.createRecord(tableName, data);
            return ResponseEntity.ok(ApiResponse.success("Registro creado exitosamente", record));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
    
    @PutMapping("/{tableName}/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateRecord(
            @PathVariable String tableName,
            @PathVariable String id,
            @RequestBody Map<String, Object> data) {
        try {
            Map<String, Object> record = tableService.updateRecord(tableName, id, data);
            return ResponseEntity.ok(ApiResponse.success("Registro actualizado exitosamente", record));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
    
    @DeleteMapping("/{tableName}/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteRecord(
            @PathVariable String tableName,
            @PathVariable String id) {
        try {
            tableService.deleteRecord(tableName, id);
            return ResponseEntity.ok(ApiResponse.success("Registro eliminado exitosamente", null));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(ApiResponse.error(e.getMessage()));
        }
    }
}
