package com.campaignpro.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection = "campaigns")
public class Campaign {
    @Id
    private String id;
    @Indexed
    private String userId;
    private String name;
    private String templateId;
    private String targetGroup;
    private List<String> recipientIds;
    @Builder.Default
    private String status = "DRAFT"; // DRAFT, SCHEDULED, SENDING, SENT, CANCELLED
    private Instant scheduledAt;
    private Instant sentAt;
    @Builder.Default
    private Instant createdAt = Instant.now();
}
