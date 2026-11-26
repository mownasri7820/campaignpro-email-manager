package com.campaignpro.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection = "campaign_logs")
public class CampaignLog {
    @Id
    private String id;
    @Indexed
    private String campaignId;
    @Indexed
    private String userId;
    private String contactId;
    private String recipientEmail;
    @Indexed(unique = true)
    private String trackingToken;
    @Builder.Default
    private String deliveryStatus = "PENDING"; // PENDING, SENT, FAILED, SKIPPED_UNSUBSCRIBED
    @Builder.Default
    private int retryCount = 0;
    private String errorMessage;
    @Builder.Default
    private boolean opened = false;
    private Instant openedAt;
    @Builder.Default
    private boolean clicked = false;
    private Instant clickedAt;
    @Builder.Default
    private Instant createdAt = Instant.now();
}
