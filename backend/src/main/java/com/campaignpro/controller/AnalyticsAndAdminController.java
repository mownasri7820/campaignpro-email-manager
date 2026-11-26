package com.campaignpro.controller;

import com.campaignpro.model.*;
import com.campaignpro.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AnalyticsAndAdminController {
    private final CampaignRepository campaignRepo;
    private final CampaignLogRepository logRepo;
    private final ContactRepository contactRepo;
    private final UserRepository userRepo;
    private final ActivityLogRepository activityRepo;

    @GetMapping("/analytics/summary")
    public Map<String, Object> getUserAnalytics(Authentication auth) {
        String userId = auth.getName();
        List<Campaign> campaigns = campaignRepo.findByUserIdOrderByCreatedAtDesc(userId);
        List<CampaignLog> logs = logRepo.findByUserId(userId);
        long totalContacts = contactRepo.findByUserIdOrderByCreatedAtDesc(userId).size();

        long totalAttempted = logs.size();
        long sent = logs.stream().filter(l -> "SENT".equals(l.getDeliveryStatus())).count();
        long opened = logs.stream().filter(CampaignLog::isOpened).count();
        long clicked = logs.stream().filter(CampaignLog::isClicked).count();

        double deliveryRate = totalAttempted > 0 ? Math.round((sent * 1000.0 / totalAttempted)) / 10.0 : 0.0;
        double openRate = sent > 0 ? Math.round((opened * 1000.0 / sent)) / 10.0 : 0.0;
        double clickRate = sent > 0 ? Math.round((clicked * 1000.0 / sent)) / 10.0 : 0.0;

        List<Map<String, Object>> campaignStats = new ArrayList<>();
        for (Campaign c : campaigns) {
            List<CampaignLog> cLogs = logRepo.findByCampaignId(c.getId());
            long cSent = cLogs.stream().filter(l -> "SENT".equals(l.getDeliveryStatus())).count();
            long cOpen = cLogs.stream().filter(CampaignLog::isOpened).count();
            long cClick = cLogs.stream().filter(CampaignLog::isClicked).count();
            campaignStats.add(Map.of(
                    "name", c.getName(),
                    "status", c.getStatus(),
                    "sent", cSent,
                    "opened", cOpen,
                    "clicked", cClick
            ));
        }

        return Map.of(
                "totalCampaigns", campaigns.size(),
                "totalContacts", totalContacts,
                "totalSent", sent,
                "deliveryRate", deliveryRate,
                "openRate", openRate,
                "clickRate", clickRate,
                "campaignPerformance", campaignStats
        );
    }

    @GetMapping("/admin/overview")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> getAdminOverview() {
        List<User> users = userRepo.findAll();
        List<Campaign> campaigns = campaignRepo.findAll();
        List<CampaignLog> allLogs = logRepo.findAll();
        long totalSent = allLogs.stream().filter(l -> "SENT".equals(l.getDeliveryStatus())).count();

        List<Map<String, Object>> safeUsers = users.stream().map(u -> Map.<String, Object>of(
                "id", u.getId(),
                "name", u.getName(),
                "email", u.getEmail(),
                "role", u.getRole(),
                "active", u.isActive(),
                "createdAt", u.getCreatedAt().toString()
        )).toList();

        return Map.of(
                "totalUsers", users.size(),
                "totalCampaigns", campaigns.size(),
                "totalEmailsSent", totalSent,
                "users", safeUsers,
                "campaigns", campaigns,
                "activityLogs", activityRepo.findTop50ByOrderByTimestampDesc()
        );
    }

    @PatchMapping("/admin/users/{id}/toggle-status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> toggleUserStatus(@PathVariable String id) {
        return userRepo.findById(id).map(u -> {
            u.setActive(!u.isActive());
            userRepo.save(u);
            return ResponseEntity.ok(Map.of("id", u.getId(), "active", u.isActive()));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/admin/campaigns/{id}/cancel")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> cancelCampaign(@PathVariable String id) {
        return campaignRepo.findById(id).map(c -> {
            c.setStatus("CANCELLED");
            campaignRepo.save(c);
            return ResponseEntity.ok(Map.of("id", c.getId(), "status", c.getStatus()));
        }).orElse(ResponseEntity.notFound().build());
    }
}
