package com.campaignpro.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection = "contacts")
public class Contact {
    @Id
    private String id;
    @Indexed
    private String userId;
    private String firstName;
    private String lastName;
    private String email;
    @Builder.Default
    private String groupName = "General";
    @Builder.Default
    private boolean subscribed = true;
    @Builder.Default
    private Instant createdAt = Instant.now();
}
