package com.automationcompany.notification.controller;

import com.automationcompany.notification.model.UserMessage;
import com.automationcompany.notification.service.MessageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(path = "/api/notifications/messages", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
@Tag(name = "Notification Management", description = "API for managing notification data")
public class MessageController {

    private final MessageService messageService;

    @GetMapping
    @Operation(summary = "Get my messages")
    public ResponseEntity<List<UserMessage>> getMyMessages(
            @Parameter(hidden = true) @AuthenticationPrincipal Jwt jwt) {

        String email = jwt.getClaimAsString("email");
        return ResponseEntity.ok(messageService.getMessagesForUserByEmail(email));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<Long> getUnreadCount(@Parameter(hidden = true) @AuthenticationPrincipal Jwt jwt) {
        String email = jwt.getClaimAsString("email");
        return ResponseEntity.ok(messageService.countUnreadByEmail(email));
    }

    @PatchMapping("/{messageId}/read")
    @Operation(summary = "Mark message as read")
    public ResponseEntity<Void> markAsRead(
            @PathVariable String messageId,
            @Parameter(hidden = true) @AuthenticationPrincipal Jwt jwt) {
        messageService.markAsRead(messageId, jwt.getClaimAsString("email"));
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/read-all")
    @Operation(summary = "Mark all my messages as read")
    public ResponseEntity<Void> markAllAsRead(
            @Parameter(hidden = true) @AuthenticationPrincipal Jwt jwt) {
        messageService.markAllAsRead(jwt.getClaimAsString("email"));
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{messageId}")
    @Operation(summary = "Delete my message")
    public ResponseEntity<Void> deleteMessage(
            @PathVariable String messageId,
            @Parameter(hidden = true) @AuthenticationPrincipal Jwt jwt) {
        messageService.deleteMessage(messageId, jwt.getClaimAsString("email"));
        return ResponseEntity.noContent().build();
    }
}