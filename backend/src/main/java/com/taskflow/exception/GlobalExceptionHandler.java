package com.taskflow.exception;

import com.taskflow.dto.ErrorResponse;
import com.taskflow.dto.ErrorResponse.FieldError;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.List;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<ErrorResponse> validation(MethodArgumentNotValidException ex) {
        List<FieldError> errors = ex.getBindingResult().getFieldErrors().stream()
                .map(e -> new FieldError(toSnakeCase(e.getField()), e.getDefaultMessage()))
                .toList();
        return ResponseEntity.unprocessableEntity().body(new ErrorResponse("Ошибка валидации", errors));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    ResponseEntity<ErrorResponse> unreadable(HttpMessageNotReadableException ex) {
        return ResponseEntity.badRequest().body(ErrorResponse.of("Некорректное тело запроса"));
    }

    @ExceptionHandler(ApiException.class)
    ResponseEntity<ErrorResponse> api(ApiException ex) {
        List<FieldError> errors = ex.getField() == null
                ? List.of()
                : List.of(new FieldError(ex.getField(), ex.getMessage()));
        return ResponseEntity.status(ex.getStatus()).body(new ErrorResponse(ex.getMessage(), errors));
    }

    private static String toSnakeCase(String s) {
        return s.replaceAll("([a-z])([A-Z])", "$1_$2").toLowerCase();
    }

}
