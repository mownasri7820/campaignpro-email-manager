package com.campaignpro.repository;

import com.campaignpro.model.EmailTemplate;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface TemplateRepository extends MongoRepository<EmailTemplate, String> {
    List<EmailTemplate> findByUserIdOrderByUpdatedAtDesc(String userId);
}
