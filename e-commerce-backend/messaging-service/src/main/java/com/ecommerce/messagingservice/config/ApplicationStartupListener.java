package com.ecommerce.messagingservice.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class ApplicationStartupListener {

    private final Environment environment;

    public ApplicationStartupListener(Environment environment) {
        this.environment = environment;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void onApplicationReady() {
        String port = environment.getProperty("server.port", "8086");
        String applicationName = environment.getProperty("spring.application.name", "messaging-service");
        
        log.info("===============================================");
        log.info("🚀 {} is running on port {}", applicationName, port);
        log.info("📧 Messaging Service API endpoints:");
        log.info("   POST   /api/v1/messages                    - Send a message");
        log.info("   GET    /api/v1/messages                    - Get user messages (paginated)");
        log.info("   GET    /api/v1/messages/unread             - Get unread messages");
        log.info("   GET    /api/v1/messages/{id}               - Get message by ID");
        log.info("   GET    /api/v1/messages/conversation/{id}  - Get conversation (paginated)");
        log.info("   GET    /api/v1/messages/conversation/{id}/full - Get full conversation");
        log.info("   PUT    /api/v1/messages/{id}/read          - Mark message as read");
        log.info("   PUT    /api/v1/messages/read               - Mark message as read (with body)");
        log.info("===============================================");
    }
}
