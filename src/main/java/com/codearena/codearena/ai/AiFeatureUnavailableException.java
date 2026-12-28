package com.codearena.codearena.ai;

public class AiFeatureUnavailableException extends RuntimeException {

    public AiFeatureUnavailableException() {
        super("AI Coach is not configured on this server.");
    }
}
