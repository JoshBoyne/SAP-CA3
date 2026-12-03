package com.sapca3.forum.service;

import com.sapca3.forum.event.SecurityEventAudit;
import com.sapca3.forum.model.SecurityEvent;
import com.sapca3.forum.repository.SecurityEventRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
public class SecurityEventLogger {

    private static final Logger log = LoggerFactory.getLogger(SecurityEventLogger.class);

    private final SecurityEventRepository repository;

    public SecurityEventLogger(SecurityEventRepository repository) {
        this.repository = repository;
    }

    //secure (observer) - notified when a security event has happened
    //auth code never calls this directly
    @EventListener
    public void onSecurityEvent(SecurityEventAudit event) {
        log.warn("SECURITY {} user={} detail={}", event.type(), event.username(), event.detail());
        try {
            repository.save(new SecurityEvent(event.type(), event.username(), event.detail()));
        } catch (Exception ex) {
            //logging should never break the main flow
            log.error("Failed to persist security event", ex);
        }
    }
}