package com.campaignpro.controller;

import com.campaignpro.repository.CampaignLogRepository;
import com.campaignpro.repository.ContactRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.time.Instant;
import java.util.Base64;

@RestController
@RequestMapping("/api/track")
@RequiredArgsConstructor
public class TrackingController {
    private final CampaignLogRepository logRepo;
    private final ContactRepository contactRepo;

    // 1x1 transparent GIF
    private static final byte[] PIXEL_BYTES = Base64.getDecoder().decode(
            "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7");

    @GetMapping("/open/{token}")
    public ResponseEntity<byte[]> trackOpen(@PathVariable String token) {
        logRepo.findByTrackingToken(token).ifPresent(entry -> {
            if (!entry.isOpened()) {
                entry.setOpened(true);
                entry.setOpenedAt(Instant.now());
                logRepo.save(entry);
            }
        });
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.IMAGE_GIF);
        headers.setCacheControl(CacheControl.noCache());
        return new ResponseEntity<>(PIXEL_BYTES, headers, HttpStatus.OK);
    }

    @GetMapping("/click/{token}")
    public ResponseEntity<Void> trackClick(@PathVariable String token, @RequestParam String url) {
        logRepo.findByTrackingToken(token).ifPresent(entry -> {
            if (!entry.isClicked()) {
                entry.setClicked(true);
                entry.setClickedAt(Instant.now());
                logRepo.save(entry);
            }
        });
        return ResponseEntity.status(HttpStatus.FOUND).location(URI.create(url)).build();
    }

    @GetMapping(value = "/unsubscribe/{token}", produces = MediaType.TEXT_HTML_VALUE)
    public String unsubscribe(@PathVariable String token) {
        logRepo.findByTrackingToken(token).ifPresent(entry -> {
            if (entry.getContactId() != null) {
                contactRepo.findById(entry.getContactId()).ifPresent(contact -> {
                    contact.setSubscribed(false);
                    contactRepo.save(contact);
                });
            }
        });
        return "<div style='font-family:sans-serif;text-align:center;margin-top:80px;'>"
                + "<h2>You have been unsubscribed</h2>"
                + "<p>You will no longer receive marketing emails from this sender.</p></div>";
    }
}
