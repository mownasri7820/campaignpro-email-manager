package com.campaignpro.repository;

import com.campaignpro.model.Campaign;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.time.Instant;
import java.util.List;

public interface CampaignRepository extends MongoRepository<Campaign, String> {
    List<Campaign> findByUserIdOrderByCreatedAtDesc(String userId);
    List<Campaign> findByStatusAndScheduledAtLessThanEqual(String status, Instant now);
}
