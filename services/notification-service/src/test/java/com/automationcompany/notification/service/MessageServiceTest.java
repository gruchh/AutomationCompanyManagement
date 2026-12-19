package com.automationcompany.notification.service;

import com.automationcompany.commondomain.dto.NotificationEventDto;
import com.automationcompany.notification.mapper.UserMessageMapper;
import com.automationcompany.notification.model.UserMessage;
import com.automationcompany.notification.repository.UserMessageRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MessageServiceTest {

    @Mock
    private UserMessageRepository userMessageRepository;

    @Mock
    private UserMessageMapper userMessageMapper;

    @Mock
    private KafkaTemplate<String, NotificationEventDto> kafkaTemplate;

    private MessageService messageService;

    @BeforeEach
    void setUp() {
        messageService = new MessageService(userMessageRepository, userMessageMapper, kafkaTemplate);
    }

    @Test
    void shouldMarkOnlyTheAuthenticatedUsersMessageAsRead() {
        UserMessage message = UserMessage.builder()
                .id("message-1")
                .recipientEmail("person@example.com")
                .build();
        when(userMessageRepository.findByIdAndRecipientEmail("message-1", "person@example.com"))
                .thenReturn(Optional.of(message));

        messageService.markAsRead("message-1", "person@example.com");

        assertTrue(message.isRead());
        assertNotNull(message.getReadAt());
        verify(userMessageRepository).save(message);
    }

    @Test
    void shouldMarkAllUnreadMessagesAsRead() {
        UserMessage first = UserMessage.builder().id("message-1").build();
        UserMessage second = UserMessage.builder().id("message-2").build();
        when(userMessageRepository.findByRecipientEmailAndIsReadFalse("person@example.com"))
                .thenReturn(List.of(first, second));

        messageService.markAllAsRead("person@example.com");

        assertTrue(first.isRead());
        assertTrue(second.isRead());
        assertNotNull(first.getReadAt());
        assertNotNull(second.getReadAt());
        verify(userMessageRepository).saveAll(List.of(first, second));
    }

    @Test
    void shouldNotDeleteAMessageThatDoesNotBelongToTheUser() {
        when(userMessageRepository.findByIdAndRecipientEmail("message-1", "person@example.com"))
                .thenReturn(Optional.empty());

        assertThrows(ResponseStatusException.class,
                () -> messageService.deleteMessage("message-1", "person@example.com"));
    }

    @Test
    void shouldDeleteOnlyTheAuthenticatedUsersMessage() {
        UserMessage message = UserMessage.builder()
                .id("message-1")
                .recipientEmail("person@example.com")
                .build();
        when(userMessageRepository.findByIdAndRecipientEmail("message-1", "person@example.com"))
                .thenReturn(Optional.of(message));

        messageService.deleteMessage("message-1", "person@example.com");

        verify(userMessageRepository).delete(message);
    }
}
