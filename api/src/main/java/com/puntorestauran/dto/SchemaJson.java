package com.puntorestauran.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SchemaJson {
    private String version;
    private String generatedAt;
    private List<TableSchema> tables;
    private Map<String, String> settings;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TableSchema {
        private String name;
        private String description;
        private List<ColumnSchema> columns;
        private List<String> primaryKeys;
        private List<IndexSchema> indexes;
        private List<ForeignKeySchema> foreignKeys;
    }
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ColumnSchema {
        private String name;
        private String type;
        private boolean nullable;
        private Object defaultValue;
        private String description;
    }
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class IndexSchema {
        private String name;
        private List<String> columns;
    }
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ForeignKeySchema {
        private String column;
        private String references;
    }
}
