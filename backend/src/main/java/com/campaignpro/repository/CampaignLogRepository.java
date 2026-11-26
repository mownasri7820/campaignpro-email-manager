package com.campaignpro.repository;

import com.campaignpro.model.CampaignLog;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface CampaignLogRepository extends MongoRepository<CampaignLog, String> {
    Optional<CampaignLog> findByTrackingToken(String trackingToken);
    List<CampaignLog> findByCampaignId(String campaignId);
    List<CampaignLog> findByUserId(String userId);
}
