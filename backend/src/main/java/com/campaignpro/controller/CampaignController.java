package com.campaignpro.controller;

import com.campaignpro.model.ActivityLog;
import com.campaignpro.model.Campaign;
import com.campaignpro.model.CampaignLog;
import com.campaignpro.repository.ActivityLogRepository;
import com.campaignpro.repository.CampaignLogRepository;
import com.campaignpro.repository.CampaignRepository;
import com.campaignpro.service.CampaignDispatchService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/campaigns")
@RequiredArgsConstructor
public class CampaignController {
    private final CampaignRepository campaignRepo;
    private final CampaignLogRepository logRepo;
    private final ActivityLogRepository activityRepo;
    private final CampaignDispatchService dispatchService;

    @GetMapping
    public List<Campaign> getCampaigns(Authentication auth) {
        return campaignRepo.findByUserIdOrderByCreatedAtDesc(auth.getName());
    }

    @PostMapping
    public Campaign createCampaign(Authentication auth, @RequestBody Campaign campaign) {
        campaign.setId(null);
        campaign.setUserId(auth.getName());
        campaign.setCreatedAt(Instant.now());
        if (campaign.getScheduledAt() != null && campaign.getScheduledAt().isAfter(Instant.now())) {
            campaign.setStatus("SCHEDULED");
        } else if (campaign.getStatus() == null || campaign.getStatus().isBlank()) {
            campaign.setStatus("DRAFT");
        }
        Campaign saved = campaignRepo.save(campaign);
        activityRepo.save(ActivityLog.builder().userId(auth.getName())
                .action("CAMPAIGN_CREATED").details("Campaign: " + saved.getName()).build());
        return saved;
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCampaign(Authentication auth, @PathVariable String id, @RequestBody Campaign req) {
        return campaignRepo.findById(id)
                .filter(c -> c.getUserId().equals(auth.getName()) && !"SENT".equals(c.getStatus()))
                .map(c -> {
                    c.setName(req.getName());
                    c.setTemplateId(req.getTemplateId());
                    c.setTargetGroup(req.getTargetGroup());
                    c.setRecipientIds(req.getRecipientIds());
                    c.setScheduledAt(req.getScheduledAt());
                    if (req.getScheduledAt() != null && req.getScheduledAt().isAfter(Instant.now())) {
                        c.setStatus("SCHEDULED");
                    }
                    return ResponseEntity.ok(campaignRepo.save(c));
                })
                .orElse(ResponseEntity.badRequest().build());
    }

    @PostMapping("/{id}/send")
    public ResponseEntity<?> sendNow(Authentication auth, @PathVariable String id) {
        return campaignRepo.findById(id)
                .filter(c -> c.getUserId().equals(auth.getName()))
                .map(c -> {
                    dispatchService.dispatchCampaignAsync(c.getId());
                    activityRepo.save(ActivityLog.builder().userId(auth.getName())
                            .action("CAMPAIGN_SENT").details("Triggered campaign: " + c.getName()).build());
                    return ResponseEntity.ok(Map.of("message", "Campaign dispatch started", "campaignId", c.getId()));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/logs")
    public List<CampaignLog> getCampaignLogs(Authentication auth, @PathVariable String id) {
        return logRepo.findByCampaignId(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCampaign(Authentication auth, @PathVariable String id) {
        return campaignRepo.findById(id)
                .filter(c -> c.getUserId().equals(auth.getName()))
                .map(c -> {
                    campaignRepo.delete(c);
                    return ResponseEntity.ok(Map.of("deleted", true));
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
