package com.campaignpro.service;

import com.campaignpro.model.CampaignLog;
import com.campaignpro.repository.CampaignLogRepository;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.retry.annotation.Backoff;
import org.springframework.retry.annotation.Recover;
import org.springframework.retry.annotation.Retryable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailSenderService {
    private final JavaMailSender mailSender;
    private final CampaignLogRepository logRepo;

    @Value("${spring.mail.username:noreply@campaignpro.local}")
    private String fromEmail;

    @Retryable(
        retryFor = { MailException.class, Exception.class },
        maxAttempts = 3,
        backoff = @Backoff(delay = 2000, multiplier = 2)
    )
    public void sendHtmlEmailWithRetry(CampaignLog campaignLog, String subject, String htmlBody) throws Exception {
        campaignLog.setRetryCount(campaignLog.getRetryCount() + 1);
        logRepo.save(campaignLog);

        if (fromEmail == null || fromEmail.isBlank()) {
            // Mock delivery fallback when SMTP credentials are not configured yet
            log.info("[MOCK SMTP] Delivered email to {} | Subject: {}", campaignLog.getRecipientEmail(), subject);
            campaignLog.setDeliveryStatus("SENT");
            logRepo.save(campaignLog);
            return;
        }

        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        helper.setFrom(fromEmail);
        helper.setTo(campaignLog.getRecipientEmail());
        helper.setSubject(subject);
        helper.setText(htmlBody, true);
        mailSender.send(message);

        campaignLog.setDeliveryStatus("SENT");
        campaignLog.setErrorMessage(null);
        logRepo.save(campaignLog);
    }

    @Recover
    public void recover(Exception ex, CampaignLog campaignLog, String subject, String htmlBody) {
        log.error("Failed to send email to {} after retries: {}", campaignLog.getRecipientEmail(), ex.getMessage());
        campaignLog.setDeliveryStatus("FAILED");
        campaignLog.setErrorMessage(ex.getMessage());
        logRepo.save(campaignLog);
    }
}
