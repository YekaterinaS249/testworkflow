package com.taskflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import static com.taskflow.dto.Rules.*;

public record ChangePasswordRequest(
        @NotBlank(message = "Введите текущий пароль") String currentPassword,
        @NotBlank(message = "Введите новый пароль")
        @Size(min = 8, max = 64, message = PASSWORD_SIZE_MESSAGE)
        @Pattern(regexp = PASSWORD_REGEX, message = PASSWORD_MESSAGE) String newPassword
) {}
