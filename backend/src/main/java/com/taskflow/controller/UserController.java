package com.taskflow.controller;

import com.taskflow.dto.*;
import com.taskflow.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users/me")
@Tag(name = "users")
public class UserController {
    private final UserService service;

    public UserController(UserService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Текущий пользователь")
    public UserResponse me(@AuthenticationPrincipal Long userId) {
        return UserResponse.from(service.get(userId));
    }

    @PatchMapping
    @Operation(summary = "Изменить профиль")
    public UserResponse update(@AuthenticationPrincipal Long userId, @Valid @RequestBody UpdateProfileRequest req) {
        return UserResponse.from(service.update(userId, req));
    }

    @PostMapping("/password")
    @Operation(summary = "Сменить пароль")
    public MessageResponse changePassword(@AuthenticationPrincipal Long userId, @Valid @RequestBody ChangePasswordRequest req) {
        service.changePassword(userId, req);
        return new MessageResponse("Пароль изменён");
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Удалить аккаунт (нужен пароль)")
    public void delete(@AuthenticationPrincipal Long userId, @Valid @RequestBody DeleteAccountRequest req) {
        service.delete(userId, req);
    }
}
