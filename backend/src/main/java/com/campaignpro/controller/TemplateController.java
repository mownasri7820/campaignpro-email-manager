package com.campaignpro.controller;

import com.campaignpro.model.Contact;
import com.campaignpro.model.EmailTemplate;
import com.campaignpro.repository.TemplateRepository;
import com.campaignpro.service.CampaignDispatchService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/templates")
@RequiredArgsConstructor
public class TemplateController {
    private final TemplateRepository templateRepo;
    private final CampaignDispatchService dispatchService;

    @GetMapping
    public List<EmailTemplate> getTemplates(Authentication auth) {
        return templateRepo.findByUserIdOrderByUpdatedAtDesc(auth.getName());
    }

    @PostMapping
    public EmailTemplate createTemplate(Authentication auth, @RequestBody EmailTemplate template) {
        template.setId(null);
        template.setUserId(auth.getName());
        template.setUpdatedAt(Instant.now());
        return templateRepo.save(template);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateTemplate(Authentication auth, @PathVariable String id, @RequestBody EmailTemplate req) {
        return templateRepo.findById(id)
                .filter(t -> t.getUserId().equals(auth.getName()))
                .map(t -> {
                    t.setName(req.getName());
                    t.setSubject(req.getSubject());
                    t.setHtmlContent(req.getHtmlContent());
                    t.setUpdatedAt(Instant.now());
                    return ResponseEntity.ok(templateRepo.save(t));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTemplate(Authentication auth, @PathVariable String id) {
        return templateRepo.findById(id)
                .filter(t -> t.getUserId().equals(auth.getName()))
                .map(t -> {
                    templateRepo.delete(t);
                    return ResponseEntity.ok(Map.of("deleted", true));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/preview")
    public Map<String, String> previewTemplate(@RequestBody Map<String, String> req) {
        Contact sample = Contact.builder()
                .firstName(req.getOrDefault("firstName", "Mownasri"))
                .lastName(req.getOrDefault("lastName", "K"))
                .email(req.getOrDefault("email", "mownasri@example.com"))
                .groupName(req.getOrDefault("groupName", "VIP"))
                .build();
        String renderedSubject = dispatchService.applyPlaceholders(req.getOrDefault("subject", ""), sample);
        String renderedHtml = dispatchService.applyPlaceholders(req.getOrDefault("htmlContent", ""), sample);
        return Map.of("subject", renderedSubject, "htmlContent", renderedHtml);
    }

    @PostMapping("/ai-generate")
    public Map<String, String> generateSmartTemplate(@RequestBody Map<String, String> req) {
        String topic = req.getOrDefault("topic", "Special Product Launch");
        String subject = "Exclusive Update for {{firstName}}: " + topic;
        String html = "<div style='font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px;'>"
                + "<h2 style='color:#4f46e5;'>Hi {{firstName}},</h2>"
                + "<p>We are thrilled to share something special with our <strong>{{groupName}}</strong> members regarding <strong>" + topic + "</strong>.</p>"
                + "<p>Claim your priority access today before spots fill up!</p>"
                + "<p style='margin:24px 0;'><a href='https://example.com' style='background:#4f46e5;color:#fff;padding:12px 24px;text-decoration:none;border-radius:8px;font-weight:bold;'>Explore Now</a></p>"
                + "<p style='color:#6b7280;font-size:14px;'>Best regards,<br/>The CampaignPro Team</p>"
                + "</div>";
        return Map.of("subject", subject, "htmlContent", html);
    }
}
