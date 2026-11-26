package com.campaignpro.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@Document(collection = "users")
public class User {
    @Id
    private String id;
    private String name;
    @Indexed(unique = true)
    private String email;
    private String password;
    @Builder.Default
    private String role = "ROLE_USER";
    @Builder.Default
    private boolean active = true;
    @Builder.Default
    private Instant createdAt = Instant.now();
}
