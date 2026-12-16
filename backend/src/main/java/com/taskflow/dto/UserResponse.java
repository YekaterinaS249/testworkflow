package com.taskflow.dto;

import com.taskflow.entity.User;

import java.time.Instant;

public record UserResponse(Long id, String email, String username, String fullName, Instant createdAt) {
    public static UserResponse from(User u) {
        return new UserResponse(u.getId(), u.getEmail(), u.getUsername(), u.getFullName(), u.getCreatedAt());
    }
}
