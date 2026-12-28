package com.codearena.codearena.ai;

public interface AiCoachProvider {

    String complete(AiCoachAction action, String systemPrompt, String userPrompt);
}
