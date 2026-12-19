package com.automationcompany.notification.controller;

import com.automationcompany.notification.service.MessageService;
import com.automationcompany.notification.model.UserMessage;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(MessageController.class)
class MessageControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private MessageService messageService;

    @Test
    void shouldReturn401WhenNoToken() throws Exception {
        mockMvc.perform(get("/api/notifications/messages"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldRetrieveMessagesForAuthenticatedUser() throws Exception {
        when(messageService.getMessagesForUserByEmail("person@example.com"))
                .thenReturn(List.of(UserMessage.builder().id("message-1").subject("Hello").build()));

        mockMvc.perform(get("/api/notifications/messages")
                        .with(jwt().jwt(token -> token.claim("email", "person@example.com"))))
                .andExpect(status().isOk())
                .andExpect(content().json("[{\"id\":\"message-1\",\"subject\":\"Hello\"}]"));

        verify(messageService).getMessagesForUserByEmail("person@example.com");
    }

    @Test
    void shouldMarkMessageAsReadForAuthenticatedUser() throws Exception {
        mockMvc.perform(patch("/api/notifications/messages/message-1/read")
                        .with(jwt().jwt(token -> token.claim("email", "person@example.com"))))
                .andExpect(status().isNoContent());

        verify(messageService).markAsRead("message-1", "person@example.com");
    }

    @Test
    void shouldMarkAllMessagesAsReadForAuthenticatedUser() throws Exception {
        mockMvc.perform(patch("/api/notifications/messages/read-all")
                        .with(jwt().jwt(token -> token.claim("email", "person@example.com"))))
                .andExpect(status().isNoContent());

        verify(messageService).markAllAsRead("person@example.com");
    }

    @Test
    void shouldDeleteMessageForAuthenticatedUser() throws Exception {
        mockMvc.perform(delete("/api/notifications/messages/message-1")
                        .with(jwt().jwt(token -> token.claim("email", "person@example.com"))))
                .andExpect(status().isNoContent());

        verify(messageService).deleteMessage("message-1", "person@example.com");
    }
}