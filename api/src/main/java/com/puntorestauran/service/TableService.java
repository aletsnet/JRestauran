package com.puntorestauran.service;

import com.puntorestauran.dto.TableData;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class TableService {
    
    private final JdbcTemplate jdbcTemplate;
    private final SchemaService schemaService;
    private Set<String> allowedTables;
    
    public TableService(JdbcTemplate jdbcTemplate, SchemaService schemaService) {
        this.jdbcTemplate = jdbcTemplate;
        this.schemaService = schemaService;
        loadAllowedTables();
    }
    
    private void loadAllowedTables() {
        allowedTables = new HashSet<>();
        try {
            schemaService.getSchemaJson().getTables().forEach(t -> allowedTables.add(t.getName().toLowerCase()));
        } catch (Exception e) {
            allowedTables = new HashSet<>(Arrays.asList(
                "users", "cash_sessions", "sales", "sale_items", "categories",
                "products", "products_items", "settings", "audit_log", "restaurant_tables",
                "table_sales", "sync_queue"
            ));
        }
    }
    
    public boolean isTableAllowed(String tableName) {
        return allowedTables.contains(tableName.toLowerCase());
    }
    
    public List<String> getAllowedTables() {
        return new ArrayList<>(allowedTables);
    }
    
    public List<String> getTableColumns(String tableName) {
        if (!isTableAllowed(tableName)) {
            throw new RuntimeException("Tabla no permitida: " + tableName);
        }
        
        String sql = "SELECT * FROM " + tableName + " LIMIT 0";
        try {
            return jdbcTemplate.queryForObject(sql, (rs, rowNum) -> {
                List<String> columns = new ArrayList<>();
                int columnCount = rs.getMetaData().getColumnCount();
                for (int i = 1; i <= columnCount; i++) {
                    columns.add(rs.getMetaData().getColumnName(i));
                }
                return columns;
            });
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }
    
    public TableData getTableData(String tableName, Integer page, Integer size) {
        if (!isTableAllowed(tableName)) {
            throw new RuntimeException("Tabla no permitida: " + tableName);
        }
        
        List<String> columns = getTableColumns(tableName);
        int total = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM " + tableName, Integer.class);
        
        int offset = (page != null ? page : 0) * (size != null ? size : 20);
        int limit = size != null ? size : 20;
        
        String sql = "SELECT * FROM " + tableName + " LIMIT " + limit + " OFFSET " + offset;
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql);
        
        List<List<Object>> rowData = rows.stream()
                .map(row -> columns.stream()
                        .map(col -> row.get(col))
                        .collect(Collectors.toList()))
                .collect(Collectors.toList());
        
        TableData data = new TableData();
        data.setTableName(tableName);
        data.setColumns(columns);
        data.setRows(rowData);
        data.setTotalRows(total);
        return data;
    }
    
    public Map<String, Object> getRecord(String tableName, String id) {
        if (!isTableAllowed(tableName)) {
            throw new RuntimeException("Tabla no permitida: " + tableName);
        }
        
        List<String> columns = getTableColumns(tableName);
        
        String idColumn = columns.stream()
                .filter(col -> col.equalsIgnoreCase("id") || col.endsWith("_id"))
                .findFirst()
                .orElse("id");
        
        String sql = "SELECT * FROM " + tableName + " WHERE " + idColumn + " = ?";
        try {
            Map<String, Object> record = jdbcTemplate.queryForMap(sql, id);
            return record;
        } catch (Exception e) {
            throw new RuntimeException("Registro no encontrado");
        }
    }
    
    public Map<String, Object> createRecord(String tableName, Map<String, Object> data) {
        if (!isTableAllowed(tableName)) {
            throw new RuntimeException("Tabla no permitida: " + tableName);
        }
        
        if (!data.containsKey("id") || data.get("id") == null) {
            data.put("id", UUID.randomUUID().toString());
        }
        
        List<String> columns = new ArrayList<>(data.keySet());
        List<String> placeholders = columns.stream().map(c -> "?").collect(Collectors.toList());
        
        String sql = "INSERT INTO " + tableName + " (" + String.join(",", columns) + 
                     ") VALUES (" + String.join(",", placeholders) + ")";
        
        jdbcTemplate.update(sql, data.values().toArray());
        return getRecord(tableName, data.get("id").toString());
    }
    
    public Map<String, Object> updateRecord(String tableName, String id, Map<String, Object> data) {
        if (!isTableAllowed(tableName)) {
            throw new RuntimeException("Tabla no permitida: " + tableName);
        }
        
        List<String> columns = getTableColumns(tableName);
        String idColumn = columns.stream()
                .filter(col -> col.equalsIgnoreCase("id") || col.endsWith("_id"))
                .findFirst()
                .orElse("id");
        
        data.put("updated_at", LocalDateTime.now().toString());
        
        List<String> setClauses = data.keySet().stream()
                .map(col -> col + " = ?")
                .collect(Collectors.toList());
        
        String sql = "UPDATE " + tableName + " SET " + String.join(",", setClauses) + 
                     " WHERE " + idColumn + " = ?";
        
        List<Object> params = new ArrayList<>(data.values());
        params.add(id);
        
        int updated = jdbcTemplate.update(sql, params.toArray());
        if (updated == 0) {
            throw new RuntimeException("Registro no encontrado");
        }
        
        return getRecord(tableName, id);
    }
    
    public void deleteRecord(String tableName, String id) {
        if (!isTableAllowed(tableName)) {
            throw new RuntimeException("Tabla no permitida: " + tableName);
        }
        
        List<String> columns = getTableColumns(tableName);
        String idColumn = columns.stream()
                .filter(col -> col.equalsIgnoreCase("id") || col.endsWith("_id"))
                .findFirst()
                .orElse("id");
        
        String sql = "DELETE FROM " + tableName + " WHERE " + idColumn + " = ?";
        int deleted = jdbcTemplate.update(sql, id);
        
        if (deleted == 0) {
            throw new RuntimeException("Registro no encontrado");
        }
    }
}
