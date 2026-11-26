package com.campaignpro.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection = "templates")
public class EmailTemplate {
    @Id
    private String id;
    @Indexed
    private String userId;
    private String name;
    private String subject;
    private String htmlContent;
    @Builder.Default
    private Instant updatedAt = Instant.now();
}
