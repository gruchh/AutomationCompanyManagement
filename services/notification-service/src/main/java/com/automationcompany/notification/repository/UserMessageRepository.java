package com.automationcompany.notification.repository;

import com.automationcompany.notification.model.UserMessage;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserMessageRepository extends MongoRepository<UserMessage, String> {

    List<UserMessage> findByRecipientEmailOrderBySentAtDesc(String email);

    long countByRecipientEmailAndIsReadFalse(String email);

    Optional<UserMessage> findByIdAndRecipientEmail(String id, String email);

    List<UserMessage> findByRecipientEmailAndIsReadFalse(String email);
}