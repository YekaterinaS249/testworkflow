package com.taskflow.dto;

/** Правила валидации. Те же правила продублированы на фронтенде (frontend/src/validation.ts). */
public final class Rules {
    public static final String USERNAME_REGEX = "^[A-Za-z0-9_]{3,30}$";
    public static final String USERNAME_MESSAGE = "Логин: 3–30 символов, латиница, цифры и _";
    public static final String PASSWORD_REGEX = "^(?=.*[A-Za-z])(?=.*\\d).*$";
    public static final String PASSWORD_MESSAGE = "Пароль должен содержать латинскую букву и цифру";
    public static final String PASSWORD_SIZE_MESSAGE = "Пароль должен быть от 8 до 64 символов";

    private Rules() {}
}
