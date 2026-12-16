package com.taskflow;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.taskflow.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.HashMap;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class AuthApiTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @Autowired UserRepository users;

    @BeforeEach
    void clean() {
        users.deleteAll();
    }

    private Map<String, Object> user(Object... overrides) {
        Map<String, Object> m = new HashMap<>(Map.of(
                "email", "katya@example.com",
                "username", "katya_qa",
                "password", "Secret123",
                "confirm_password", "Secret123"));
        for (int i = 0; i < overrides.length; i += 2) m.put((String) overrides[i], overrides[i + 1]);
        return m;
    }

    private ResultActions post(String url, Object body, String token) throws Exception {
        var req = org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post(url)
                .contentType(MediaType.APPLICATION_JSON).content(mapper.writeValueAsString(body));
        if (token != null) req.header("Authorization", "Bearer " + token);
        return mvc.perform(req);
    }

    private String login(String email, String password) throws Exception {
        String body = post("/api/auth/login", Map.of("email", email, "password", password), null)
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        JsonNode node = mapper.readTree(body);
        return node.get("access_token").asText();
    }

    @Test
    void registerLoginAndMe() throws Exception {
        post("/api/auth/register", user(), null)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.username").value("katya_qa"))
                .andExpect(jsonPath("$.password_hash").doesNotExist());
        String token = login("KATYA@example.com", "Secret123");
        mvc.perform(get("/api/users/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("katya@example.com"));
    }

    @Test
    void duplicateEmail() throws Exception {
        post("/api/auth/register", user(), null).andExpect(status().isCreated());
        post("/api/auth/register", user("username", "other", "email", "Katya@Example.com"), null)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.errors[0].field").value("email"));
    }

    @Test
    void validationErrors() throws Exception {
        post("/api/auth/register", user("password", "short", "confirm_password", "short"), null)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.errors[?(@.field == 'password')]").exists());
        post("/api/auth/register", user("confirm_password", "Different1"), null)
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.errors[0].message").value("Пароли не совпадают"));
    }

    @Test
    void wrongPassword() throws Exception {
        post("/api/auth/register", user(), null);
        post("/api/auth/login", Map.of("email", "katya@example.com", "password", "Wrong1234"), null)
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("Неверный email или пароль"));
    }

    @Test
    void meRequiresToken() throws Exception {
        mvc.perform(get("/api/users/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("Требуется авторизация"));
        mvc.perform(get("/api/users/me").header("Authorization", "Bearer bad"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("Недействительный токен"));
    }

    @Test
    void changePasswordUpdateAndDelete() throws Exception {
        post("/api/auth/register", user(), null);
        String token = login("katya@example.com", "Secret123");
        post("/api/users/me/password", Map.of("current_password", "Secret123", "new_password", "NewSecret1"), token)
                .andExpect(status().isOk());
        token = login("katya@example.com", "NewSecret1");
        mvc.perform(patch("/api/users/me").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"full_name\":\"Екатерина\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.full_name").value("Екатерина"));
        mvc.perform(delete("/api/users/me").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"password\":\"NewSecret1\"}"))
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/users/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("Пользователь не найден"));
    }
}
