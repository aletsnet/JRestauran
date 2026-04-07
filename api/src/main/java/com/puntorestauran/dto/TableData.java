package com.puntorestauran.dto;

import lombok.Data;
import java.util.List;

@Data
public class TableData {
    private String tableName;
    private List<String> columns;
    private List<List<Object>> rows;
    private int totalRows;
}
