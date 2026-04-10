package com.ecommerce.userservice.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Random;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.ConcurrentHashMap;
import java.util.Map;

@Service
@Slf4j
public class OtpService {

    private final Map<String, String> store = new ConcurrentHashMap<>();

    private static final String OTP_PREFIX = "otp:";
    private static final int OTP_LENGTH = 6;
    private static final int OTP_EXPIRY_MINUTES = 5;

    public String generateOtp(String email) {
        String otp = generateRandomOtp();
        String key = OTP_PREFIX + email;
        
        // Store OTP in Redis with expiry
        store.put(key, otp);
        
        log.info("Generated OTP for email: {}", email);
        return otp;
    }

    public boolean verifyOtp(String email, String otp) {
        String key = OTP_PREFIX + email;
        String storedOtp = store.get(key);
        
        if (storedOtp == null) {
            log.warn("No OTP found for email: {}", email);
            return false;
        }
        
        boolean isValid = storedOtp.equals(otp);
        if (isValid) {
            // Remove OTP after successful verification
            store.remove(key);
            log.info("OTP verified successfully for email: {}", email);
        } else {
            log.warn("Invalid OTP for email: {}", email);
        }
        
        return isValid;
    }

    public void clearOtp(String email) {
        String key = OTP_PREFIX + email;
        store.remove(key);
        log.info("Cleared OTP for email: {}", email);
    }

    private String generateRandomOtp() {
        Random random = new Random();
        StringBuilder otp = new StringBuilder();
        
        for (int i = 0; i < OTP_LENGTH; i++) {
            otp.append(random.nextInt(10));
        }
        
        return otp.toString();
    }
}
