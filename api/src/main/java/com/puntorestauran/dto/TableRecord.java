package com.puntorestauran.dto;

import lombok.Data;
import java.util.Map;

@Data
public class TableRecord {
    private String tableName;
    private Map<String, Object> data;
    private String id;
}
