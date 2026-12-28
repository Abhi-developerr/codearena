package com.codearena.codearena.ai;

public class AiRateLimitException extends RuntimeException {

    private final String retryAfterSeconds;

    public AiRateLimitException(String retryAfterSeconds) {
        super("AI Coach request limit reached. Please try again shortly.");
        this.retryAfterSeconds = retryAfterSeconds != null
                && retryAfterSeconds.matches("\\d+")
                ? retryAfterSeconds
                : "60";
    }

    public String getRetryAfterSeconds() {
        return retryAfterSeconds;
    }
}
