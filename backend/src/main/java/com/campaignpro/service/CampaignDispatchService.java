package com.campaignpro.service;

import com.campaignpro.model.*;
import com.campaignpro.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
@Slf4j
public class CampaignDispatchService {
    
    private final CampaignRepository campaignRepo;
    private final TemplateRepository templateRepo;
    private final ContactRepository contactRepo;
    private final CampaignLogRepository logRepo;
    private final EmailSenderService emailSenderService;

    @Value("${app.backend-url}")
    private String backendUrl;

    @Async
    public void dispatchCampaignAsync(String campaignId) {
        Campaign campaign = campaignRepo.findById(campaignId).orElse(null);
        if (campaign == null || "CANCELLED".equals(campaign.getStatus())) return;

        EmailTemplate template = templateRepo.findById(campaign.getTemplateId()).orElse(null);
        if (template == null) {
            campaign.setStatus("FAILED");
            campaignRepo.save(campaign);
            return;
        }

        campaign.setStatus("SENDING");
        campaignRepo.save(campaign);

        List<Contact> recipients = resolveRecipients(campaign);
        for (Contact contact : recipients) {
            String token = UUID.randomUUID().toString();
            CampaignLog entry = CampaignLog.builder()
                    .campaignId(campaign.getId())
                    .userId(campaign.getUserId())
                    .contactId(contact.getId())
                    .recipientEmail(contact.getEmail())
                    .trackingToken(token)
                    .build();

            if (!contact.isSubscribed()) {
                entry.setDeliveryStatus("SKIPPED_UNSUBSCRIBED");
                logRepo.save(entry);
                continue;
            }

            logRepo.save(entry);

            String personalizedSubject = applyPlaceholders(template.getSubject(), contact);
            String personalizedHtml = applyPlaceholders(template.getHtmlContent(), contact);
            String trackedHtml = injectTracking(personalizedHtml, token);

            try {
                emailSenderService.sendHtmlEmailWithRetry(entry, personalizedSubject, trackedHtml);
            } catch (Exception e) {
                log.error("Dispatch exception for {}: {}", contact.getEmail(), e.getMessage());
            }
        }

        campaign.setStatus("SENT");
        campaign.setSentAt(Instant.now());
        campaignRepo.save(campaign);
    }

    @Scheduled(fixedRate = 60000)
    public void processScheduledCampaigns() {
        List<Campaign> dueCampaigns = campaignRepo.findByStatusAndScheduledAtLessThanEqual("SCHEDULED", Instant.now());
        for (Campaign c : dueCampaigns) {
            log.info("Triggering scheduled campaign: {}", c.getName());
            dispatchCampaignAsync(c.getId());
        }
    }

    private List<Contact> resolveRecipients(Campaign campaign) {
        if (campaign.getRecipientIds() != null && !campaign.getRecipientIds().isEmpty()) {
            return contactRepo.findAllById(campaign.getRecipientIds());
        }
        if (campaign.getTargetGroup() != null && !campaign.getTargetGroup().isBlank()
                && !"ALL".equalsIgnoreCase(campaign.getTargetGroup())) {
            return contactRepo.findByUserIdAndGroupName(campaign.getUserId(), campaign.getTargetGroup());
        }
        return contactRepo.findByUserIdOrderByCreatedAtDesc(campaign.getUserId());
    }

    public String applyPlaceholders(String text, Contact c) {
        if (text == null) return "";
        return text
                .replace("{{firstName}}", c.getFirstName() != null ? c.getFirstName() : "")
                .replace("{{lastName}}", c.getLastName() != null ? c.getLastName() : "")
                .replace("{{email}}", c.getEmail() != null ? c.getEmail() : "")
                .replace("{{groupName}}", c.getGroupName() != null ? c.getGroupName() : "");
    }

   private String injectTracking(String html, String token) {
        // Rewrite <a href="..."> links for click tracking
        Pattern linkPattern = Pattern.compile("href=(['\"])(https?://[^'\"]+)\\1", Pattern.CASE_INSENSITIVE);
        Matcher matcher = linkPattern.matcher(html);
        StringBuffer sb = new StringBuffer();
        while (matcher.find()) {
            String originalUrl = matcher.group(2);
            String encoded = URLEncoder.encode(originalUrl, StandardCharsets.UTF_8);
            String trackedUrl = backendUrl + "/api/track/click/" + token + "?url=" + encoded;
            matcher.appendReplacement(sb, Matcher.quoteReplacement("href=\"" + trackedUrl + "\""));
        }
        matcher.appendTail(sb);

        // Append 1x1 open pixel + 1-click unsubscribe footer
        String pixel = "<img src=\"" + backendUrl + "/api/track/open/" + token + "\" width=\"1\" height=\"1\" alt=\"\" style=\"display:none;\" />";
        String unsub = "<div style=\"margin-top:24px;padding-top:12px;border-top:1px solid #eee;font-size:12px;color:#888;text-align:center;\">"
                + "Sent via CampaignPro &bull; <a href=\"" + backendUrl + "/api/track/unsubscribe/" + token + "\">Unsubscribe</a></div>";
        return sb.toString() + unsub + pixel;
    }
}