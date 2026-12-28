package com.codearena.codearena.exception;


import java.util.LinkedHashMap;
import java.util.Map;
import com.codearena.codearena.ai.AiFeatureUnavailableException;
import com.codearena.codearena.ai.AiProviderException;
import com.codearena.codearena.ai.AiRateLimitException;
import com.codearena.codearena.ai.AiServiceUnavailableException;
import org.springframework.security.authorization.AuthorizationDeniedException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(AiFeatureUnavailableException.class)
    public ResponseEntity<ErrorResponse> handleAiFeatureUnavailable(
            AiFeatureUnavailableException exception) {
        ErrorResponse error = new ErrorResponse(503, exception.getMessage(), null);
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(error);
    }

    @ExceptionHandler(AiProviderException.class)
    public ResponseEntity<ErrorResponse> handleAiProviderFailure(
            AiProviderException exception) {
        ErrorResponse error = new ErrorResponse(
                502,
                "AI Coach could not get a response. Please try again.",
                null
        );
        return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(error);
    }

    @ExceptionHandler(AiRateLimitException.class)
    public ResponseEntity<ErrorResponse> handleAiRateLimit(
            AiRateLimitException exception) {
        ErrorResponse error = new ErrorResponse(429, exception.getMessage(), null);
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                .header("Retry-After", exception.getRetryAfterSeconds())
                .body(error);
    }

    @ExceptionHandler(AiServiceUnavailableException.class)
    public ResponseEntity<ErrorResponse> handleAiServiceUnavailable(
            AiServiceUnavailableException exception) {
        ErrorResponse error = new ErrorResponse(503, exception.getMessage(), null);
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(error);
    }

    @ExceptionHandler(EmailAlreadyExistsException.class)
    public ResponseEntity<ErrorResponse> handleEmailAlreadyExists(
        EmailAlreadyExistsException exception) {

        ErrorResponse error = new ErrorResponse(
                409,
                exception.getMessage(),
                null
        );

        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(error);
    }

   @ExceptionHandler(UserNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleUserNotFound(
        UserNotFoundException exception) {

    ErrorResponse error =
            new ErrorResponse(
                    404,
                    exception.getMessage(),
                    null
            );

    return ResponseEntity
            .status(HttpStatus.NOT_FOUND)
            .body(error);
}

   @ExceptionHandler(MethodArgumentNotValidException.class)
public ResponseEntity<ErrorResponse> handleValidationException(
        MethodArgumentNotValidException exception) {

    Map<String, String> errors = new LinkedHashMap<>();

    exception.getBindingResult()
            .getFieldErrors()
            .forEach(error ->
                    errors.put(
                            error.getField(),
                            error.getDefaultMessage()
                    )
            );

    ErrorResponse errorResponse =
            new ErrorResponse(
                    400,
                    "Validation failed",
                    errors
            );

    return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .body(errorResponse);
}

    @ExceptionHandler(RefreshTokenNotFoundException.class)
public ResponseEntity<ErrorResponse> handleRefreshTokenNotFound(
        RefreshTokenNotFoundException exception) {

    ErrorResponse error = new ErrorResponse(
            401,
            exception.getMessage(),
            null
    );

    return ResponseEntity
            .status(HttpStatus.UNAUTHORIZED)
            .body(error);
}

@ExceptionHandler(RefreshTokenExpiredException.class)
public ResponseEntity<ErrorResponse> handleRefreshTokenExpired(
        RefreshTokenExpiredException exception) {

    ErrorResponse error =
            new ErrorResponse(
                    401,
                    "Invalid refresh token",
                    null
            );

    return ResponseEntity
            .status(HttpStatus.UNAUTHORIZED)
            .body(error);
}

@ExceptionHandler(InvalidPasswordException.class)
public ResponseEntity<ErrorResponse> handleInvalidPassword(
        InvalidPasswordException exception) {

    ErrorResponse error = new ErrorResponse(
            400,
            exception.getMessage(),
            null
    );

    return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .body(error);
}

@ExceptionHandler(AuthorizationDeniedException.class)
public ResponseEntity<ErrorResponse> handleAuthorizationDenied(
        AuthorizationDeniedException exception) {

    ErrorResponse error = new ErrorResponse(
            403,
            "Access denied",
            null
    );

    return ResponseEntity
            .status(HttpStatus.FORBIDDEN)
            .body(error);
}


@ExceptionHandler(Exception.class)
public ResponseEntity<ErrorResponse> handleGenericException(
        Exception exception) {

    ErrorResponse error = new ErrorResponse(
            500,
            "Internal server error",
            null
    );

    return ResponseEntity
            .status(HttpStatus.INTERNAL_SERVER_ERROR)
            .body(error);
}

@ExceptionHandler(InvalidCredentialsException.class)
public ResponseEntity<ErrorResponse> handleInvalidCredentials(
        InvalidCredentialsException exception) {

    ErrorResponse error =
            new ErrorResponse(
                    401,
                    exception.getMessage(),
                    null
            );

    return ResponseEntity
            .status(HttpStatus.UNAUTHORIZED)
            .body(error);
}

@ExceptionHandler(ProblemNotFoundException.class)
public ResponseEntity<ErrorResponse> handleProblemNotFound(
        ProblemNotFoundException exception) {

    ErrorResponse errorResponse =
            new ErrorResponse(
                    404,
                    exception.getMessage(),
                    null
            );

    return ResponseEntity
            .status(HttpStatus.NOT_FOUND)
            .body(errorResponse);
}

@ExceptionHandler(MethodArgumentTypeMismatchException.class)
public ResponseEntity<ErrorResponse> handleTypeMismatch(
        MethodArgumentTypeMismatchException exception) {

    ErrorResponse errorResponse =
            new ErrorResponse(
                    400,
                    "Invalid request parameter",
                    null
            );

    return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .body(errorResponse);
}

@ExceptionHandler(IllegalArgumentException.class)
public ResponseEntity<ErrorResponse> handleIllegalArgumentException(
        IllegalArgumentException exception) {

    ErrorResponse errorResponse =
            new ErrorResponse(
                    400,
                    exception.getMessage(),
                    null
            );

    return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .body(errorResponse);
}
@ExceptionHandler(ProblemTestCaseNotFoundException.class)
public ResponseEntity<ErrorResponse> handleProblemTestCaseNotFound(
        ProblemTestCaseNotFoundException exception) {

    ErrorResponse errorResponse =
            new ErrorResponse(
                    404,
                    exception.getMessage(),
                    null
            );

    return ResponseEntity
            .status(HttpStatus.NOT_FOUND)
            .body(errorResponse);
}

@ExceptionHandler(ProblemTestCaseOwnershipException.class)
public ResponseEntity<ErrorResponse> handleProblemTestCaseOwnership(
        ProblemTestCaseOwnershipException exception) {

    ErrorResponse errorResponse =
            new ErrorResponse(
                    403,
                    exception.getMessage(),
                    null
            );

    return ResponseEntity
            .status(HttpStatus.FORBIDDEN)
            .body(errorResponse);
}

@ExceptionHandler(SubmissionNotFoundException.class)
public ResponseEntity<ErrorResponse> handleSubmissionNotFoundException(
        SubmissionNotFoundException exception) {

    ErrorResponse errorResponse =
            new ErrorResponse(
                    404,
                    exception.getMessage(),
                    null
            );

    return ResponseEntity
            .status(HttpStatus.NOT_FOUND)
            .body(errorResponse);
}

}