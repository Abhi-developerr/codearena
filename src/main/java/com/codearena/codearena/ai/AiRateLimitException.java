package com.codearena.codearena.ai;

public class AiRateLimitException extends RuntimeException {

    public AiRateLimitException() {
        super("AI Coach request limit reached. Please try again shortly.");
    }
}
