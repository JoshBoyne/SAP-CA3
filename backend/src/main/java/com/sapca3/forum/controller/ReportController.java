package com.sapca3.forum.controller;
import com.sapca3.forum.dto.ReportRequest;
import com.sapca3.forum.model.Report;
import com.sapca3.forum.model.User;
import com.sapca3.forum.service.AuthService;
import com.sapca3.forum.service.ModerationService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/posts/{postId}/report")
public class ReportController {
    private final ModerationService moderationService;
    private final AuthService authService;

    public ReportController(ModerationService moderationService, AuthService authService){
        this.moderationService = moderationService;
        this.authService = authService;
    }

    @PostMapping
    public ResponseEntity<Map<String, String>> report(@PathVariable Long postId,
                                                     @Valid @RequestBody ReportRequest request,
                                                     HttpSession session){
        User reporter = authService.requireCurrentUser(session);
        moderationService.reportPost(postId, request, reporter);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("message", "Report submitted"));
    }
}
