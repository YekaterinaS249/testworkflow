package com.taskflow.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @Schema(example = "katya@example.com") @NotBlank(message = "Введите email") String email,
        @Schema(example = "Secret123") @NotBlank(message = "Введите пароль") String password
) {}
