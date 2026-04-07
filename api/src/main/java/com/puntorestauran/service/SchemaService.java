package com.puntorestauran.service;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.puntorestauran.dto.SchemaJson;
import com.puntorestauran.dto.SchemaJson.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import jakarta.annotation.PostConstruct;
import java.io.*;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.regex.*;

@Service
public class SchemaService {
    
    @Value("${schema.file.path:../schema_punto_restaurat.sql}")
    private String schemaFilePath;
    
    @Value("${schema.json.path:../schema_punto_restauran.json}")
    private String schemaJsonPath;
    
    private SchemaJson schemaJson;
    
    @PostConstruct
    public void init() {
        File jsonFile = new File(schemaJsonPath);
        if (jsonFile.exists()) {
            loadSchemaJson();
        } else {
            generateSchemaJson();
        }
    }
    
    public SchemaJson getSchemaJson() {
        if (schemaJson == null) {
            loadSchemaJson();
        }
        return schemaJson;
    }
    
    public void generateSchemaJson() {
        try {
            File sqlFile = new File(schemaFilePath);
            if (!sqlFile.exists()) {
                ClassPathResource resource = new ClassPathResource("schema.sql");
                if (resource.exists()) {
                    sqlFile = resource.getFile();
                }
            }
            
            String content = Files.readString(sqlFile.toPath());
            schemaJson = parseSqlToSchema(content);
            saveSchemaJson();
        } catch (Exception e) {
            throw new RuntimeException("Error generating schema JSON: " + e.getMessage(), e);
        }
    }
    
    private SchemaJson parseSqlToSchema(String sql) {
        List<TableSchema> tables = new ArrayList<>();
        Map<String, String> settings = new HashMap<>();
        
        String[] statements = sql.split(";");
        for (String stmt : statements) {
            stmt = stmt.trim();
            if (stmt.isEmpty()) continue;
            
            if (stmt.toUpperCase().startsWith("CREATE TABLE")) {
                TableSchema table = parseCreateTable(stmt);
                if (table != null) {
                    tables.add(table);
                }
            } else if (stmt.toUpperCase().startsWith("INSERT OR IGNORE INTO SETTINGS")) {
                parseSettings(stmt, settings);
            }
        }
        
        return new SchemaJson("1.0", LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME), tables, settings);
    }
    
    private TableSchema parseCreateTable(String stmt) {
        stmt = stmt.replaceAll("--.*$", "");
        
        Pattern pattern = Pattern.compile("CREATE TABLE\\s+(\\w+)\\s*\\(([\\s\\S]+)\\)", Pattern.CASE_INSENSITIVE);
        Matcher matcher = pattern.matcher(stmt);
        
        if (!matcher.find()) return null;
        
        String tableName = matcher.group(1);
        String body = matcher.group(2);
        
        List<ColumnSchema> columns = new ArrayList<>();
        List<String> primaryKeys = new ArrayList<>();
        List<IndexSchema> indexes = new ArrayList<>();
        List<ForeignKeySchema> foreignKeys = new ArrayList<>();
        
        String[] lines = body.split(",");
        for (String line : lines) {
            line = line.trim();
            if (line.isEmpty()) continue;
            
            String upperLine = line.toUpperCase();
            
            if (upperLine.contains("PRIMARY KEY") && !upperLine.startsWith("FOREIGN")) {
                Pattern pkPattern = Pattern.compile("PRIMARY KEY\\s*\\(([^)]+)\\)", Pattern.CASE_INSENSITIVE);
                Matcher pkMatcher = pkPattern.matcher(line);
                if (pkMatcher.find()) {
                    String pkCols = pkMatcher.group(1);
                    for (String col : pkCols.split(",")) {
                        primaryKeys.add(col.trim());
                    }
                }
            } else if (upperLine.startsWith("FOREIGN KEY")) {
                Pattern fkPattern = Pattern.compile("FOREIGN KEY\\s*\\((\\w+)\\)\\s*REFERENCES\\s*(\\w+)", Pattern.CASE_INSENSITIVE);
                Matcher fkMatcher = fkPattern.matcher(line);
                if (fkMatcher.find()) {
                    foreignKeys.add(new ForeignKeySchema(fkMatcher.group(1), fkMatcher.group(2)));
                }
            } else if (upperLine.startsWith("CREATE INDEX")) {
                Pattern idxPattern = Pattern.compile("CREATE.*INDEX\\s+(\\w+)\\s+ON\\s+\\w+\\s*\\(([^)]+)\\)", Pattern.CASE_INSENSITIVE);
                Matcher idxMatcher = idxPattern.matcher(line);
                if (idxMatcher.find()) {
                    List<String> idxCols = new ArrayList<>();
                    for (String col : idxMatcher.group(2).split(",")) {
                        idxCols.add(col.trim());
                    }
                    indexes.add(new IndexSchema(idxMatcher.group(1), idxCols));
                }
            } else if (!upperLine.startsWith("CONSTRAINT") && !upperLine.startsWith("INDEX")) {
                ColumnSchema col = parseColumn(line);
                if (col != null && !col.getName().isEmpty()) {
                    columns.add(col);
                }
            }
        }
        
        if (primaryKeys.isEmpty() && !columns.isEmpty()) {
            for (ColumnSchema col : columns) {
                if ("id".equalsIgnoreCase(col.getName())) {
                    primaryKeys.add(col.getName());
                    break;
                }
            }
        }
        
        return new TableSchema(tableName, null, columns, primaryKeys, indexes, foreignKeys);
    }
    
    private ColumnSchema parseColumn(String line) {
        line = line.replaceAll("--.*$", "").trim();
        if (line.isEmpty()) return null;
        
        Pattern pattern = Pattern.compile("^(\\w+)\\s+(\\w+(?:\\([^)]+\\))?)", Pattern.CASE_INSENSITIVE);
        Matcher matcher = pattern.matcher(line);
        
        if (matcher.find()) {
            String name = matcher.group(1);
            String type = matcher.group(2);
            boolean nullable = !line.toUpperCase().contains("NOT NULL");
            Object defaultValue = null;
            
            Pattern defaultPattern = Pattern.compile("DEFAULT\\s+(\\S+)", Pattern.CASE_INSENSITIVE);
            Matcher defaultMatcher = defaultPattern.matcher(line);
            if (defaultMatcher.find()) {
                defaultValue = parseDefaultValue(defaultMatcher.group(1));
            }
            
            return new ColumnSchema(name, type, nullable, defaultValue, null);
        }
        return null;
    }
    
    private Object parseDefaultValue(String value) {
        if (value == null || value.isEmpty()) return null;
        value = value.trim();
        if (value.equalsIgnoreCase("NULL")) return null;
        if (value.equalsIgnoreCase("CURRENT_TIMESTAMP")) return "CURRENT_TIMESTAMP";
        if (value.matches("-?\\d+")) return Integer.parseInt(value);
        if (value.matches("-?\\d+\\.\\d+")) return Double.parseDouble(value);
        if (value.startsWith("'") && value.endsWith("'")) return value.substring(1, value.length() - 1);
        return value;
    }
    
    private void parseSettings(String stmt, Map<String, String> settings) {
        Pattern pattern = Pattern.compile("VALUES\\s*\\('([^']+)','([^']+)'", Pattern.CASE_INSENSITIVE);
        Matcher matcher = pattern.matcher(stmt);
        if (matcher.find()) {
            settings.put(matcher.group(1), matcher.group(2));
        }
    }
    
    private void loadSchemaJson() {
        try {
            ObjectMapper mapper = new ObjectMapper();
            mapper.findAndRegisterModules();
            mapper.configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
            schemaJson = mapper.readValue(new File(schemaJsonPath), SchemaJson.class);
        } catch (Exception e) {
            throw new RuntimeException("Error loading schema JSON: " + e.getMessage(), e);
        }
    }
    
    public void saveSchemaJson() {
        try {
            ObjectMapper mapper = new ObjectMapper();
            mapper.configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
            mapper.writerWithDefaultPrettyPrinter().writeValue(new File(schemaJsonPath), schemaJson);
        } catch (Exception e) {
            throw new RuntimeException("Error saving schema JSON: " + e.getMessage(), e);
        }
    }
    
    public void updateSchemaJson(SchemaJson newSchema) {
        this.schemaJson = newSchema;
        saveSchemaJson();
    }
    
    public boolean validateDatabaseSchema() {
        try {
            if (schemaJson == null || schemaJson.getTables() == null) {
                return false;
            }
            return !schemaJson.getTables().isEmpty();
        } catch (Exception e) {
            return false;
        }
    }
}
