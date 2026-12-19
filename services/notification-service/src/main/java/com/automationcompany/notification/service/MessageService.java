package com.automationcompany.notification.service;

import com.automationcompany.commondomain.dto.NotificationEventDto;
import com.automationcompany.notification.mapper.UserMessageMapper;
import com.automationcompany.notification.model.UserMessage;
import com.automationcompany.notification.repository.UserMessageRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class MessageService {

    private final UserMessageRepository userMessageRepository;
    private final UserMessageMapper userMessageMapper;

    private final KafkaTemplate<String, NotificationEventDto> kafkaTemplate;
    private static final String NOTIFICATION_TOPIC = "notification-events";

    public void saveMessageFromKafka(NotificationEventDto event) {
        UserMessage message = userMessageMapper.toEntity(event);

        userMessageRepository.save(message);
        log.info("Message saved to MongoDB for recipient: {}", event.getRecipientEmail());
    }

    public List<UserMessage> getMessagesForUserByEmail(String email) {
        return userMessageRepository.findByRecipientEmailOrderBySentAtDesc(email);
    }

    public long countUnreadByEmail(String email) {
        return userMessageRepository.countByRecipientEmailAndIsReadFalse(email);
    }

    public void markAsRead(String messageId, String email) {
        UserMessage message = getMessageForUser(messageId, email);
        if (!message.isRead()) {
            message.setRead(true);
            message.setReadAt(LocalDateTime.now());
            userMessageRepository.save(message);
            log.info("Message {} marked as read", messageId);
        }
    }

    public void markAllAsRead(String email) {
        List<UserMessage> unreadMessages = userMessageRepository.findByRecipientEmailAndIsReadFalse(email);
        LocalDateTime readAt = LocalDateTime.now();
        unreadMessages.forEach(message -> {
            message.setRead(true);
            message.setReadAt(readAt);
        });
        userMessageRepository.saveAll(unreadMessages);
    }

    public void deleteMessage(String messageId, String email) {
        userMessageRepository.delete(getMessageForUser(messageId, email));
    }

    private UserMessage getMessageForUser(String messageId, String email) {
        return userMessageRepository.findByIdAndRecipientEmail(messageId, email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }
}