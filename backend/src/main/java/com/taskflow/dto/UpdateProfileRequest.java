package com.taskflow.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import static com.taskflow.dto.Rules.*;

/** Поля, равные null, не меняются. Пустая строка в full_name очищает имя. */
public record UpdateProfileRequest(
        @Schema(example = "katya_qa") @Pattern(regexp = USERNAME_REGEX, message = USERNAME_MESSAGE) String username,
        @Schema(example = "Екатерина") @Size(max = 100, message = "Имя должно быть не длиннее 100 символов") String fullName
) {}
