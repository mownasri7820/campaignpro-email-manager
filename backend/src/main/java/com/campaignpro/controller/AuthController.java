package com.campaignpro.controller;

import com.campaignpro.model.ActivityLog;
import com.campaignpro.model.User;
import com.campaignpro.repository.ActivityLogRepository;
import com.campaignpro.repository.UserRepository;
import com.campaignpro.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AuthController {
    private final UserRepository userRepo;
    private final ActivityLogRepository activityRepo;
    private final PasswordEncoder encoder;
    private final JwtUtil jwtUtil;

    @PostMapping("/auth/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> req) {
        String email = req.getOrDefault("email", "").toLowerCase().trim();
        if (email.isBlank() || req.getOrDefault("password", "").isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email and password are required"));
        }
        if (userRepo.existsByEmail(email)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email already registered"));
        }
        String role = userRepo.count() == 0 ? "ROLE_ADMIN" : "ROLE_USER";

        User user = User.builder()
                .name(req.getOrDefault("name", "User"))
                .email(email)
                .password(encoder.encode(req.get("password")))
                .role(role)
                .build();
        userRepo.save(user);
        activityRepo.save(ActivityLog.builder().userId(user.getId()).userEmail(email)
                .action("USER_REGISTERED").details("Registered with role " + role).build());

        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole());
        return ResponseEntity.ok(Map.of("token", token, "user", sanitize(user)));
    }

    @PostMapping("/auth/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> req) {
        String email = req.getOrDefault("email", "").toLowerCase().trim();
        User user = userRepo.findByEmail(email).orElse(null);
        if (user == null || !encoder.matches(req.getOrDefault("password", ""), user.getPassword())) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid email or password"));
        }
        if (!user.isActive()) {
            return ResponseEntity.status(403).body(Map.of("error", "Account deactivated by administrator"));
        }
        activityRepo.save(ActivityLog.builder().userId(user.getId()).userEmail(email)
                .action("USER_LOGIN").details("User logged in").build());

        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole());
        return ResponseEntity.ok(Map.of("token", token, "user", sanitize(user)));
    }

    @GetMapping("/users/me")
    public ResponseEntity<?> getProfile(Authentication auth) {
        User user = userRepo.findById(auth.getName()).orElseThrow();
        return ResponseEntity.ok(sanitize(user));
    }

    @PutMapping("/users/me")
    public ResponseEntity<?> updateProfile(Authentication auth, @RequestBody Map<String, String> req) {
        User user = userRepo.findById(auth.getName()).orElseThrow();
        if (req.containsKey("name") && !req.get("name").isBlank()) {
            user.setName(req.get("name"));
        }
        userRepo.save(user);
        return ResponseEntity.ok(sanitize(user));
    }

    private Map<String, Object> sanitize(User u) {
        return Map.of(
                "id", u.getId(),
                "name", u.getName(),
                "email", u.getEmail(),
                "role", u.getRole(),
                "active", u.isActive()
        );
    }
}
