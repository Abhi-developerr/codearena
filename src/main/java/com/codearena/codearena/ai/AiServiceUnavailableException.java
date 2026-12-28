package com.codearena.codearena.ai;

public class AiServiceUnavailableException extends RuntimeException {

    public AiServiceUnavailableException() {
        super("AI Coach is temporarily unavailable. Please try again shortly.");
    }
}
