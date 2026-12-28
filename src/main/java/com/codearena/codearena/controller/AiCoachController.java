package com.codearena.codearena.controller;

import com.codearena.codearena.dto.AiCoachRequest;
import com.codearena.codearena.dto.AiCoachResponse;
import com.codearena.codearena.security.CustomUserDetails;
import com.codearena.codearena.service.AiCoachService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/problems/{problemId}/ai-coach")
@SecurityRequirement(name = "bearerAuth")
public class AiCoachController {

    private final AiCoachService aiCoachService;

    public AiCoachController(AiCoachService aiCoachService) {
        this.aiCoachService = aiCoachService;
    }

    @PostMapping
    public AiCoachResponse coach(
            @PathVariable Long problemId,
            @AuthenticationPrincipal CustomUserDetails user,
            @Valid @RequestBody AiCoachRequest request) {
        return aiCoachService.coach(problemId, user.getId(), request);
    }
}
