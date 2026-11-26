package com.campaignpro.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection = "activity_logs")
public class ActivityLog {
    @Id
    private String id;
    private String userId;
    private String userEmail;
    private String action;
    private String details;
    @Builder.Default
    private Instant timestamp = Instant.now();
}
