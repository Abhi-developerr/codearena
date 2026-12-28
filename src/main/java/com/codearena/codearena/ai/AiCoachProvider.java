package com.codearena.codearena.ai;

public interface AiCoachProvider {

    String complete(
            AiCoachAction action,
            Long callerId,
            String systemPrompt,
            String userPrompt);
}
