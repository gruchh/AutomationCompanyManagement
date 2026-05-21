package com.automationcompany.notification.model.dto;

import com.automationcompany.commondomain.enums.MessageCategory;
import com.automationcompany.commondomain.enums.MessagePriority;
import lombok.Data;

@Data
public class SendMessageRequest {
    private String recipientEmail;
    private String subject;
    private String content;
    private MessageCategory category;
    private MessagePriority priority;
}