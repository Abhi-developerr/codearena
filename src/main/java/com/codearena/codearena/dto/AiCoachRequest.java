package com.codearena.codearena.dto;

import com.codearena.codearena.ai.AiCoachAction;
import jakarta.validation.constraints.Size;

public class AiCoachRequest {

    private AiCoachAction action;

    @Size(max = 40, message = "Language must not exceed 40 characters")
    private String language;

    @Size(max = 12000, message = "Code must not exceed 12000 characters")
    private String code;

    @Size(max = 500, message = "Question must not exceed 500 characters")
    private String question;

    public AiCoachAction getAction() {
        return action;
    }

    public void setAction(AiCoachAction action) {
        this.action = action;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getQuestion() {
        return question;
    }

    public void setQuestion(String question) {
        this.question = question;
    }
}
