package com.taskflow.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;

import static com.taskflow.dto.Rules.*;

public record RegisterRequest(
        @Schema(example = "katya@example.com")
        @NotBlank(message = "Введите email") @Email(message = "Некорректный email") String email,

        @Schema(example = "katya_qa")
        @NotBlank(message = "Введите логин") @Pattern(regexp = USERNAME_REGEX, message = USERNAME_MESSAGE) String username,

        @Schema(example = "Екатерина")
        @Size(max = 100, message = "Имя должно быть не длиннее 100 символов") String fullName,

        @Schema(example = "Secret123")
        @NotBlank(message = "Введите пароль")
        @Size(min = 8, max = 64, message = PASSWORD_SIZE_MESSAGE)
        @Pattern(regexp = PASSWORD_REGEX, message = PASSWORD_MESSAGE) String password,

        @Schema(example = "Secret123")
        @NotBlank(message = "Повторите пароль") String confirmPassword
) {}
