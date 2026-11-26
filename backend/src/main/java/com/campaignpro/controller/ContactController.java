package com.campaignpro.controller;

import com.campaignpro.model.Contact;
import com.campaignpro.repository.ContactRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/contacts")
@RequiredArgsConstructor
public class ContactController {
    private final ContactRepository contactRepo;

    @GetMapping
    public List<Contact> getContacts(
            Authentication auth,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String group) {
        List<Contact> list = contactRepo.findByUserIdOrderByCreatedAtDesc(auth.getName());
        return list.stream()
                .filter(c -> group == null || group.isBlank() || "ALL".equalsIgnoreCase(group)
                        || group.equalsIgnoreCase(c.getGroupName()))
                .filter(c -> {
                    if (search == null || search.isBlank()) return true;
                    String q = search.toLowerCase();
                    return (c.getFirstName() != null && c.getFirstName().toLowerCase().contains(q))
                            || (c.getLastName() != null && c.getLastName().toLowerCase().contains(q))
                            || (c.getEmail() != null && c.getEmail().toLowerCase().contains(q));
                })
                .collect(Collectors.toList());
    }

    @PostMapping
    public Contact createContact(Authentication auth, @RequestBody Contact contact) {
        contact.setId(null);
        contact.setUserId(auth.getName());
        if (contact.getGroupName() == null || contact.getGroupName().isBlank()) {
            contact.setGroupName("General");
        }
        return contactRepo.save(contact);
    }

    @PostMapping("/upload-csv")
    public ResponseEntity<?> uploadCsv(Authentication auth, @RequestParam("file") MultipartFile file) {
        List<Contact> saved = new ArrayList<>();
        try (BufferedReader br = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            boolean header = true;
            while ((line = br.readLine()) != null) {
                if (header && line.toLowerCase().contains("email")) {
                    header = false;
                    continue;
                }
                header = false;
                String[] parts = line.split(",");
                if (parts.length >= 3 && parts[2].contains("@")) {
                    Contact c = Contact.builder()
                            .userId(auth.getName())
                            .firstName(parts[0].trim())
                            .lastName(parts[1].trim())
                            .email(parts[2].trim().toLowerCase())
                            .groupName(parts.length >= 4 && !parts[3].isBlank() ? parts[3].trim() : "General")
                            .build();
                    saved.add(contactRepo.save(c));
                }
            }
            return ResponseEntity.ok(Map.of("imported", saved.size(), "contacts", saved));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "CSV parsing failed: " + e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateContact(Authentication auth, @PathVariable String id, @RequestBody Contact req) {
        return contactRepo.findById(id)
                .filter(c -> c.getUserId().equals(auth.getName()))
                .map(c -> {
                    c.setFirstName(req.getFirstName());
                    c.setLastName(req.getLastName());
                    c.setEmail(req.getEmail());
                    c.setGroupName(req.getGroupName());
                    c.setSubscribed(req.isSubscribed());
                    return ResponseEntity.ok(contactRepo.save(c));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteContact(Authentication auth, @PathVariable String id) {
        return contactRepo.findById(id)
                .filter(c -> c.getUserId().equals(auth.getName()))
                .map(c -> {
                    contactRepo.delete(c);
                    return ResponseEntity.ok(Map.of("deleted", true));
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
