package com.taskflow.dto;

import java.util.List;

/** Единый формат ошибок: {"detail": "...", "errors": [{"field": "...", "message": "..."}]} */
public record ErrorResponse(String detail, List<FieldError> errors) {
    public record FieldError(String field, String message) {}

    public static ErrorResponse of(String detail) {
        return new ErrorResponse(detail, List.of());
    }
}
