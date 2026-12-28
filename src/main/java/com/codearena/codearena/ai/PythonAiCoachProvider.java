package com.codearena.codearena.ai;

import java.util.Map;

import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

@Component
public class PythonAiCoachProvider implements AiCoachProvider {

    private final RestClient restClient;
    private final String serviceUrl;
    private final String serviceToken;

    public PythonAiCoachProvider(
            RestClient.Builder restClientBuilder,
            @Value("${ai.service-url:${AI_SERVICE_URL:http://localhost:8001}}")
            String serviceUrl,
            @Value("${ai.service-token:${AI_SERVICE_TOKEN:}}")
            String serviceToken) {
        this.restClient = restClientBuilder.build();
        this.serviceUrl = serviceUrl;
        this.serviceToken = serviceToken;
    }

    @Override
    public String complete(
            AiCoachAction action,
            Long callerId,
            String systemPrompt,
            String userPrompt) {
        if (serviceToken.isBlank()) {
            throw new AiFeatureUnavailableException();
        }

        try {
            JsonNode response = restClient.post()
                    .uri(serviceUrl + "/v1/coach")
                    .contentType(MediaType.APPLICATION_JSON)
                    .header("X-AI-Service-Token", serviceToken)
                    .header("X-AI-Caller-ID", callerId.toString())
                    .body(Map.of(
                            "action", action.name(),
                            "system_prompt", systemPrompt,
                            "user_prompt", userPrompt
                    ))
                    .retrieve()
                    .body(JsonNode.class);

            JsonNode content = response == null ? null : response.path("response");
            if (content == null || !content.isTextual() || content.asText().isBlank()) {
                throw new AiProviderException("AI service returned an empty response.");
            }
            return content.asText().trim();
        } catch (RestClientResponseException exception) {
            HttpStatusCode status = exception.getStatusCode();
            if (status.value() == 429) {
                throw new AiRateLimitException(
                        exception.getResponseHeaders().getFirst("Retry-After")
                );
            }
            if (status.value() == 503) {
                throw new AiServiceUnavailableException();
            }
            throw new AiProviderException("AI service request failed.", exception);
        } catch (RestClientException exception) {
            throw new AiProviderException("AI service request failed.", exception);
        }
    }
}
