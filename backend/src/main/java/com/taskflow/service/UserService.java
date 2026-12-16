package com.taskflow.service;

import com.taskflow.dto.*;
import com.taskflow.entity.User;
import com.taskflow.exception.ApiException;
import com.taskflow.repository.UserRepository;
import com.taskflow.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public UserService(UserRepository users, PasswordEncoder encoder, JwtService jwt) {
        this.users = users;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    @Transactional
    public User register(RegisterRequest req) {
        if (!req.password().equals(req.confirmPassword())) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "Пароли не совпадают", "confirm_password");
        }
        if (users.existsByEmailIgnoreCase(req.email())) {
            throw new ApiException(HttpStatus.CONFLICT, "Пользователь с таким email уже существует", "email");
        }
        if (users.existsByUsernameIgnoreCase(req.username())) {
            throw new ApiException(HttpStatus.CONFLICT, "Этот логин уже занят", "username");
        }
        User u = new User();
        u.setEmail(req.email().toLowerCase());
        u.setUsername(req.username());
        u.setFullName(blankToNull(req.fullName()));
        u.setPasswordHash(encoder.encode(req.password()));
        return users.save(u);
    }

    public TokenResponse login(LoginRequest req) {
        User u = users.findByEmailIgnoreCase(req.email())
                .filter(user -> encoder.matches(req.password(), user.getPasswordHash()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Неверный email или пароль"));
        return new TokenResponse(jwt.createToken(u.getId()), "bearer", jwt.getExpirationSeconds());
    }

    public User get(Long id) {
        return users.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Пользователь не найден"));
    }

    @Transactional
    public User update(Long id, UpdateProfileRequest req) {
        User u = get(id);
        if (req.username() != null) {
            if (users.existsByUsernameIgnoreCaseAndIdNot(req.username(), id)) {
                throw new ApiException(HttpStatus.CONFLICT, "Этот логин уже занят", "username");
            }
            u.setUsername(req.username());
        }
        if (req.fullName() != null) {
            u.setFullName(blankToNull(req.fullName()));
        }
        return users.save(u);
    }

    @Transactional
    public void changePassword(Long id, ChangePasswordRequest req) {
        User u = get(id);
        if (!encoder.matches(req.currentPassword(), u.getPasswordHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Текущий пароль указан неверно", "current_password");
        }
        if (req.currentPassword().equals(req.newPassword())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Новый пароль должен отличаться от текущего", "new_password");
        }
        u.setPasswordHash(encoder.encode(req.newPassword()));
        users.save(u);
    }

    @Transactional
    public void delete(Long id, DeleteAccountRequest req) {
        User u = get(id);
        if (!encoder.matches(req.password(), u.getPasswordHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Пароль указан неверно", "password");
        }
        users.delete(u);
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
